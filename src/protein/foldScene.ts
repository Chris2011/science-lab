import { CylinderGeometry, Group, SphereGeometry, Vector3 } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { between } from './copyScene';
import { isOily, LENGTH, moveChain, sizeOf, stretched } from './folding';
import { KIND_COLORS } from './gene';

export interface FoldState {
  celsius: number;
  /** Counts up to start again with a stretched chain. */
  round: number;
  /** Written by the scene: size of the chain in tenths of the picture. */
  size: number;
}

/** A chain of beads finding its shape in water. */
export function foldScene(state: FoldState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.2, 8);
    const model = new Group();
    model.scale.setScalar(1.3);
    scene.add(model);
    const places = Array.from({ length: LENGTH }, (_, i) => i);
    const groups = [places.filter(isOily), places.filter((i) => !isOily(i))].map((group, which) => ({
      group,
      ...movingCopies(new SphereGeometry(0.2, 24, 18), plastic(which === 0 ? KIND_COLORS.oily : KIND_COLORS.negative), group.length),
    }));
    const bonds = movingCopies(new CylinderGeometry(0.07, 0.07, 1, 8), plastic('#eef3ee'), LENGTH - 1);
    for (const { mesh } of [...groups, bonds]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    let chain = stretched();
    let round = state.round;
    let time = 0;
    const at = (i: number) => new Vector3().fromArray(chain.at, i * 3);
    onFrame(({ motion }) => {
      if (round !== state.round) {
        round = state.round;
        chain = stretched(round + 3);
      }
      if (motion > 0) {
        // two small moves per picture: the chain folds within seconds
        moveChain(chain, state.celsius, motion);
        moveChain(chain, state.celsius, motion);
      }
      state.size = Math.round(sizeOf(chain) * 10);
      for (const { group, update } of groups) {
        update((ball, i) => ball.position.copy(at(group[i]!)));
      }
      bonds.update((bond, i) => between(bond, at(i), at(i + 1)));
      time += motion;
      model.rotation.y = Math.sin(time * 0.3) * 0.6;
    });
  };
}
