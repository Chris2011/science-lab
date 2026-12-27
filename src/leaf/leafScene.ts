import type { SceneSetup } from '@/shared/scene/stage';
import { follow, presentLayers, zoomLayer } from '@/shared/scene/zoomLayers';
import { createChloroplast, createLeafCell } from './chloroplastModel';
import { createChlorophyll } from './chlorophyll';
import { createLeaf, createTissue } from './leafModel';
import { createMembrane } from './membraneModel';
import type { LeafModel, NameOf } from './model';
import type { StageId } from './stages';

/** What the controls around the scene decide; read on every frame. */
export interface LeafState {
  /** Where the zoom should be, 0 (the leaf) to the last stage. */
  depth: number;
  day: boolean;
}

/** All models of the journey, by stage. */
export function createStages(nameOf: NameOf): Record<StageId, LeafModel> {
  return {
    leaf: createLeaf(),
    tissue: createTissue(nameOf),
    cell: createLeafCell(),
    chloroplast: createChloroplast(nameOf),
    membrane: createMembrane(nameOf),
    chlorophyll: createChlorophyll(nameOf),
  };
}

/** From the leaf to the chlorophyll. `enter` is called when someone clicks into the scene. */
export function leafScene(state: LeafState, nameOf: NameOf, enter: () => void): SceneSetup {
  return ({ scene, controls, onFrame, onPick }) => {
    // the wheel moves through the stages instead of the camera
    controls.enableZoom = false;
    let light = state.day ? 1 : 0;
    const layers = Object.values(createStages(nameOf)).map(({ group, focus, update }) =>
      zoomLayer(group, focus, (motion) => update?.(motion, light)),
    );
    scene.add(...layers.map((layer) => layer.group));

    let depth = state.depth;
    onFrame(({ delta, motion }) => {
      light = follow(light, state.day ? 1 : 0, delta * 0.6);
      depth = follow(depth, state.depth, delta);
      presentLayers(layers, depth, motion);
    });
    onPick((hits) => {
      if (hits.length > 0) {
        enter();
      }
    });
  };
}
