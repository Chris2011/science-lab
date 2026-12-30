import { BoxGeometry, Group, type Object3D } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type Wear, ZINC } from './rusting';

export const BEAM_COLORS = { steel: '#9aa4b8', zinc: '#dfe6f2', rust: '#b4603a' } as const;
const [LONG, HIGH, DEEP] = [5.2, 1.5, 1.1];
const FLAKES = 110;

/** A steel beam: its skin of zinc wears away, and bare steel grows rust that flakes off. `wear` is in µm. */
export function beamScene(state: () => { wear: Wear; hasZinc: boolean }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0.6, 1.2, 7.6);
    const model = new Group();
    scene.add(model);
    const steel = plastic(BEAM_COLORS.steel);
    const body = meshAt(new BoxGeometry(LONG, HIGH, DEEP), steel, [0, 0, 0]);
    const skin = meshAt(new BoxGeometry(LONG * 1.01, HIGH * 1.03, DEEP * 1.03), plastic(BEAM_COLORS.zinc), [0, 0, 0]);
    const flakes = movingCopies(new BoxGeometry(0.3, 0.3, 0.06), plastic(BEAM_COLORS.rust), FLAKES);
    flakes.mesh.frustumCulled = false;
    model.add(body, skin, flakes.mesh);
    const random = seededRandom(13);
    const spots = Array.from({ length: FLAKES }, () => [random(), random(), random(), random()] as const);
    onFrame(() => {
      const { wear, hasZinc } = state();
      // 1000 µm of steel is a tenth of the beam's height here
      const lost = Math.min(0.6, wear.steel / 1e4);
      body.scale.set(1 - lost / LONG, 1 - lost / HIGH, 1 - lost / DEEP);
      skin.visible = hasZinc && wear.zinc > 0;
      skin.scale.setScalar(1).multiplyScalar(1);
      skin.scale.y = 1 - (1 - wear.zinc / ZINC) * 0.02;
      flakes.update((dummy: Object3D, i) => {
        const [a, b, c, d] = spots[i]!;
        if (a > wear.area || wear.steel < 1) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        const side = c < 0.5;
        dummy.position.set((b - 0.5) * LONG, (d - 0.5) * HIGH, side ? DEEP / 2 : -DEEP / 2);
        dummy.rotation.set(c * 6, d * 6, a * 6);
        // rust takes up more room than the steel it ate
        dummy.scale.setScalar(Math.min(0.8, 0.2 + wear.steel / 900));
      });
    });
  };
}
