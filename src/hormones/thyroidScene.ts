import { Group, Mesh, type Object3D, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import type { Balance } from './thyroid';

export const THYROID_COLORS = { gland: '#ff9bb0', brain: '#cbb2ff', tsh: '#8f6fd6', thyroxine: '#ffd84a' } as const;
const MESSENGERS = 60;

/** Brain above, thyroid gland below: TSH goes down, thyroxine goes up, and the gland grows while it is pushed. */
export function thyroidScene(state: () => Balance): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0, 8);
    const model = new Group();
    scene.add(model);
    const brain = meshAt(new SphereGeometry(0.85, 24, 16), plastic(THYROID_COLORS.brain), [0, 2.1, 0]);
    model.add(brain);
    const gland = new Group();
    const wing = (side: number) => {
      const half = new Mesh(new SphereGeometry(0.75, 24, 16), plastic(THYROID_COLORS.gland, 0.92));
      half.position.set(side * 0.62, -1.9, 0);
      half.scale.set(0.72, 1.25, 0.8);
      return half;
    };
    const bridge = meshAt(new TorusGeometry(0.5, 0.18, 10, 20), plastic(THYROID_COLORS.gland, 0.92), [0, -2.4, 0]);
    gland.add(wing(-1), wing(1), bridge);
    model.add(gland);
    const random = seededRandom(23);
    const paths = Array.from({ length: MESSENGERS }, () => [random(), random(), random()] as const);
    const down = movingCopies(new SphereGeometry(0.075, 10, 8), plastic(THYROID_COLORS.tsh), MESSENGERS);
    const up = movingCopies(new SphereGeometry(0.075, 10, 8), plastic(THYROID_COLORS.thyroxine), MESSENGERS);
    for (const { mesh } of [down, up]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    let time = 0;
    const from = new Vector3();
    onFrame(({ motion }) => {
      const now = state();
      time += motion * 0.4;
      gland.scale.setScalar(now.size);
      const travel = (count: number, downwards: boolean) => (dummy: Object3D, i: number) => {
        if (i >= count) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        dummy.scale.setScalar(1);
        const [a, b, c] = paths[i]!;
        const share = (a + time * (0.4 + b * 0.3)) % 1;
        const side = (b * 2 - 1) * 1.5;
        from.set(0, downwards ? 1.4 : -1.6, 0);
        const to = new Vector3(0, downwards ? -1.6 : 1.4, 0);
        dummy.position.copy(from).lerp(to, share);
        // they swing out to the side on their way, so both streams can be told apart
        dummy.position.x += Math.sin(share * Math.PI) * side * (downwards ? -1 : 1);
        dummy.position.z = (c * 2 - 1) * 0.4;
      };
      down.update(travel(Math.round(Math.min(1, Math.log10(1 + now.tsh * 9)) * MESSENGERS), true));
      up.update(travel(Math.round(Math.min(1, now.thyroxine / 2) * MESSENGERS), false));
    });
  };
}
