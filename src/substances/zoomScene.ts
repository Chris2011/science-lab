import { Group, type Material, type Mesh, Vector3 } from 'three';
import { createAtom, createNucleus } from '@/elements/atomModel';
import { elementOf, ionShellsOf, neutronsOf } from '@/elements/elements';
import { disposeObject, type SceneSetup } from '@/shared/scene/stage';
import { createLook } from './looks';
import { createParticles } from './particles';
import { createProton } from './proton';
import { STAGES } from './stages';
import { chargeOf, type Substance, unitOf } from './substances';
import { createUnit, unitScale } from './unit';

/** How much bigger the picture gets from one stage to the next. The real steps are far bigger; the ruler tells them. */
const MAGNIFY = 4;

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

interface Layer {
  group: Group;
  /** The point the zoom goes into to reach the next layer. */
  focus: Vector3;
  update?: (motion: number) => void;
  /** Materials with their own look, to fade the layer as a whole and bring it back. */
  materials: Map<Material, { opacity: number; transparent: boolean }>;
}

function layer(group: Group, focus = new Vector3(), update?: (motion: number) => void): Layer {
  const materials = new Map<Material, { opacity: number; transparent: boolean }>();
  group.traverse((object) => {
    const material = (object as Mesh).material as Material | undefined;
    if (material) {
      materials.set(material, { opacity: material.opacity, transparent: material.transparent });
    }
  });
  // scaling happens around the origin, the model keeps its own rotation inside
  const outer = new Group();
  outer.add(group);
  return { group: outer, focus, update, materials };
}

/** Shows a layer by its distance to the current depth: small before it is reached, growing past the viewer afterwards. */
function present({ group, focus, materials }: Layer, distance: number) {
  const visibility = 1 - Math.min(1, Math.max(0, (Math.abs(distance) - 0.3) / 0.55));
  group.visible = visibility > 0;
  if (!group.visible) {
    return;
  }
  const scale = MAGNIFY ** distance;
  group.scale.setScalar(scale);
  group.position.copy(focus).multiplyScalar(-scale * Math.min(1, Math.max(0, distance)));
  for (const [material, { opacity, transparent }] of materials) {
    const blended = transparent || visibility < 1;
    if (material.transparent !== blended) {
      material.transparent = blended;
      material.needsUpdate = true;
    }
    material.opacity = opacity * visibility;
  }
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
    function atomLayers(index: number): [Layer, Layer] {
      const symbol = unitOf(substance)[index]![0];
      const element = elementOf(symbol);
      const atom = createAtom(ionShellsOf(element, chargeOf(substance, symbol)), element.number, neutronsOf(element), 2.6);
      const nucleus = createNucleus(element.number, neutronsOf(element), 1.9);
      const spinning = new Group();
      spinning.add(nucleus.group);
      return [layer(atom.group, undefined, atom.update), layer(spinning, nucleus.proton)];
    }

    let atomIndex = state.atom;
    const unitLayer = layer(unit.group, unit.positionOf(atomIndex), (motion) => unit.update(motion, state.touching));
    const layers = [
      layer(createLook(substance)),
      layer(particles.group, undefined, (motion) => particles.update(motion, state.celsius)),
      unitLayer,
      ...atomLayers(atomIndex),
      layer(proton.group, undefined, proton.update),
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
      depth += (state.depth - depth) * (1 - Math.exp(-delta * 4.5));
      layers.forEach((one, i) => {
        present(one, depth - i);
        if (one.group.visible) {
          one.update?.(motion);
        }
      });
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
