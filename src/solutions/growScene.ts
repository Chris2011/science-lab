import { BoxGeometry, Color, Group, Vector3 } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { grow, MOST_BLOCKS, placeOf, seedCrystal, smoothness } from './growth';

export interface GrowState {
  /** 0–100 */
  haste: number;
  /** Counts up to start a new crystal. */
  round: number;
  /** Written by the scene. */
  blocks: number;
  smooth: number;
}

/** A crystal that grows particle by particle in an oversaturated solution. */
export function growScene(state: GrowState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(3.2, 3, 6);
    const model = new Group();
    scene.add(model);
    const cubes = movingCopies(new BoxGeometry(0.98, 0.98, 0.98), plastic('#ffffff'), MOST_BLOCKS);
    cubes.mesh.frustumCulled = false;
    model.add(cubes.mesh);
    for (let i = 0; i < MOST_BLOCKS; i++) {
      cubes.mesh.setColorAt(i, new Color(i % 2 === 0 ? '#e8dcff' : '#d6f5ff'));
    }
    let growth = seedCrystal();
    let round = state.round;
    let drawn = 0;
    let due = 0;
    const [middle, place] = [new Vector3(), new Vector3()];
    let time = 0;
    onFrame(({ delta, motion }) => {
      if (round !== state.round) {
        round = state.round;
        growth = seedCrystal(round + 5);
        drawn = 0;
      }
      time += motion;
      due += motion * (60 + state.haste * 5);
      const now = Math.min(12, Math.floor(due));
      due -= Math.floor(due);
      grow(growth, state.haste / 100, now);
      if (drawn !== growth.blocks.length) {
        drawn = growth.blocks.length;
        cubes.update((cube, i) => {
          const cell = growth.blocks[i];
          if (cell === undefined) {
            cube.scale.setScalar(0.0001);
          } else {
            cube.position.fromArray(placeOf(cell));
          }
        });
        middle.set(0, 0, 0);
        growth.blocks.forEach((cell) => middle.sub(place.fromArray(placeOf(cell))));
        middle.divideScalar(drawn);
        state.blocks = drawn;
        state.smooth = Math.round(smoothness(growth) * 100);
      }
      const size = Math.min(0.55, 2.7 / drawn ** (1 / 3));
      // it may grow more to one side: keep its middle in the picture
      cubes.mesh.position.lerp(middle, 1 - Math.exp(-delta * 4));
      model.scale.setScalar(model.scale.x + (size - model.scale.x) * (1 - Math.exp(-delta * 4)));
      model.rotation.y = time * 0.2;
    });
  };
}
