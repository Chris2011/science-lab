import { CylinderGeometry, Group, type Object3D, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import type { Blood } from './sugar';

export const SUGAR_COLORS = { sugar: '#ffd84a', insulin: '#6ea2ff', cell: '#7dd3a0', vessel: '#ff8a9a' } as const;
const [SUGARS, INSULINS] = [160, 90];
const CELLS = 7;
/** Half sizes of the vessel. */
const ROOM = new Vector3(3.4, 0.95, 0.8);

/** A piece of a blood vessel: sugar and insulin float past, and cells let sugar in when insulin knocks. */
export function bodyScene(state: () => { blood: Blood; listens: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.5, 7.2);
    const model = new Group();
    scene.add(model);
    const tube = new CylinderGeometry(ROOM.y * 1.25, ROOM.y * 1.25, ROOM.x * 2, 28, 1, true).rotateZ(Math.PI / 2);
    model.add(meshAt(tube, plastic(SUGAR_COLORS.vessel, 0.16), [0, 0, 0]));
    const cells = movingCopies(new SphereGeometry(0.42, 20, 14), plastic(SUGAR_COLORS.cell, 0.75), CELLS);
    const sugar = movingCopies(new SphereGeometry(0.1, 12, 9), plastic(SUGAR_COLORS.sugar), SUGARS);
    const insulin = movingCopies(new SphereGeometry(0.07, 10, 8), plastic(SUGAR_COLORS.insulin), INSULINS);
    for (const { mesh } of [cells, sugar, insulin]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const random = seededRandom(17);
    const spots = Array.from({ length: SUGARS }, () => [random(), random(), random(), random()] as const);
    cells.update((dummy: Object3D, i) => dummy.position.set((i / (CELLS - 1) - 0.5) * ROOM.x * 1.8, -ROOM.y * 1.75, 0));
    let time = 0;
    onFrame(({ motion }) => {
      const { blood, listens } = state();
      time += motion;
      /** The more there is, the more balls; the full picture stands for 300 mg/dl or 60 µU/ml. */
      const swim = (count: number, speed: number) => (dummy: Object3D, i: number) => {
        const [a, b, c, d] = spots[i % spots.length]!;
        if (i >= count) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        dummy.scale.setScalar(1);
        const along = (a + time * speed * (0.6 + b * 0.5)) % 1;
        dummy.position.set(
          (along - 0.5) * ROOM.x * 2,
          (b * 2 - 1) * ROOM.y * 0.8 + Math.sin(time + c * 6) * 0.08,
          (d * 2 - 1) * ROOM.z * 0.7,
        );
      };
      sugar.update(swim(Math.round(Math.min(1, blood.sugar / 300) * SUGARS), 0.12));
      insulin.update(swim(Math.round(Math.min(1, blood.insulin / 60) * INSULINS), 0.18));
      // cells that get insulin open up and take sugar in
      const open = Math.min(1, (blood.insulin / 20) * listens);
      cells.update((dummy: Object3D, i) => {
        dummy.position.set((i / (CELLS - 1) - 0.5) * ROOM.x * 1.8, -ROOM.y * 1.75, 0);
        dummy.scale.setScalar(1 + open * 0.22 + Math.sin(time * 2 + i) * 0.02 * open);
      });
    });
  };
}
