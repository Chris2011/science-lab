import { Group } from 'three';
import { createAtom, createNucleus } from '@/elements/atomModel';
import { elementOf, ionShellsOf, neutronsOf } from '@/elements/elements';
import { disposeObject, type SceneSetup } from '@/shared/scene/stage';
import { follow, MAGNIFY, presentLayers, type ZoomLayer, zoomLayer } from '@/shared/scene/zoomLayers';
import { createLook } from './looks';
import { createParticles } from './particles';
import { createProton } from './proton';
import { STAGES } from './stages';
import { chargeOf, type Substance, unitOf } from './substances';
import { createUnit, unitScale } from './unit';

/** What the controls around the scene decide; read on every frame. */
export interface ZoomState {
  /** Where the zoom should be, 0 (the thing) to the last stage; between two whole numbers while moving. */
  depth: number;
  celsius: number;
  /** Index of the atom that gets opened. */
  atom: number;
  /** Atoms at full size instead of ball and stick. */
  touching: boolean;
}

/** The journey from a thing down to the quarks. `enter` is called when someone clicks into the scene, with the atom if one was hit. */
export function zoomScene(substance: Substance, state: ZoomState, enter: (atom?: number) => void): SceneSetup {
  return ({ scene, controls, onFrame, onPick }) => {
    // the wheel moves through the stages instead of the camera
    controls.enableZoom = false;

    const particles = createParticles(substance, unitScale(substance) / MAGNIFY);
    const unit = createUnit(substance);
    const proton = createProton(2);

    /** Atom and nucleus depend on the chosen atom. */
    function atomLayers(index: number): [ZoomLayer, ZoomLayer] {
      const symbol = unitOf(substance)[index]![0];
      const element = elementOf(symbol);
      const atom = createAtom(ionShellsOf(element, chargeOf(substance, symbol)), element.number, neutronsOf(element), 2.6);
      const nucleus = createNucleus(element.number, neutronsOf(element), 1.9);
      const spinning = new Group();
      spinning.add(nucleus.group);
      return [zoomLayer(atom.group, undefined, atom.update), zoomLayer(spinning, nucleus.proton)];
    }

    let atomIndex = state.atom;
    const unitLayer = zoomLayer(unit.group, unit.positionOf(atomIndex), (motion) => unit.update(motion, state.touching));
    const layers = [
      zoomLayer(createLook(substance)),
      zoomLayer(particles.group, undefined, (motion) => particles.update(motion, state.celsius)),
      unitLayer,
      ...atomLayers(atomIndex),
      zoomLayer(proton.group, undefined, proton.update),
    ];
    scene.add(...layers.map((one) => one.group));

    let depth = state.depth;
    onFrame(({ delta, motion }) => {
      if (state.atom !== atomIndex) {
        atomIndex = state.atom;
        unitLayer.focus = unit.positionOf(atomIndex);
        for (const [i, fresh] of atomLayers(atomIndex).entries()) {
          const place = STAGES.indexOf('atom') + i;
          scene.remove(layers[place]!.group);
          disposeObject(layers[place]!.group);
          layers[place] = fresh;
          scene.add(fresh.group);
        }
      }
      depth = follow(depth, state.depth, delta);
      presentLayers(layers, depth, motion);
    });

    onPick((hits) => {
      const hit = hits.find(({ object }) => object.visible && object.userData.atom !== undefined);
      if (Math.round(depth) === STAGES.indexOf('unit')) {
        if (hit) {
          enter(hit.object.userData.atom as number);
        }
      } else if (hits.length > 0) {
        enter();
      }
    });
  };
}
