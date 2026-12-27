import type { Group, Vector3 } from 'three';
import type { SceneSetup } from './stage';
import { follow, presentLayers, zoomLayer } from './zoomLayers';

/** The model of one stage. */
export interface StageModel {
  group: Group;
  /** Where the zoom goes in to reach the next stage. */
  focus: Vector3;
  /** `strength` runs softly from 0 to 1 when the switch beside the scene is turned on. */
  update?(motion: number, strength: number): void;
}

/** What the controls around the scene decide; read on every frame. */
export interface StagedState {
  /** Where the zoom should be, 0 to the last stage. */
  readonly depth: number;
  /** The one switch of the scene, such as sunlight. */
  readonly on: boolean;
}

/** A zoom through models from outside to inside. `enter` is called when someone clicks into the scene. */
export function stagedZoom(state: StagedState, createModels: () => StageModel[], enter: () => void): SceneSetup {
  return ({ scene, controls, onFrame, onPick }) => {
    // the wheel moves through the stages instead of the camera
    controls.enableZoom = false;
    let strength = state.on ? 1 : 0;
    const layers = createModels().map(({ group, focus, update }) => zoomLayer(group, focus, (motion) => update?.(motion, strength)));
    scene.add(...layers.map((layer) => layer.group));

    let depth = state.depth;
    onFrame(({ delta, motion }) => {
      strength = follow(strength, state.on ? 1 : 0, delta * 0.6);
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
