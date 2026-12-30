import { CylinderGeometry, Group, type Object3D } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type Dish, ROOM } from './growth';

export const DISH_COLORS = { usual: '#8fe3a0', tough: '#ff6b5e', jelly: '#f6e7b4' } as const;
const RODS = 300;

/** A dish seen from above: each rod stands for many cells, red ones laugh at the medicine. */
export function dishScene(state: () => Dish): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.2, 7.4);
    const model = new Group();
    scene.add(model);
    model.add(meshAt(new CylinderGeometry(3, 3, 0.25, 48).rotateX(Math.PI / 2), plastic(DISH_COLORS.jelly, 0.5), [0, 0, -0.4]));
    const rod = new CylinderGeometry(0.055, 0.055, 0.26, 8);
    const usual = movingCopies(rod, plastic(DISH_COLORS.usual), RODS);
    const tough = movingCopies(rod, plastic(DISH_COLORS.tough), RODS);
    for (const { mesh } of [usual, tough]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const random = seededRandom(41);
    const spots = Array.from({ length: RODS }, () => {
      const turn = random() * Math.PI * 2;
      const far = Math.sqrt(random()) * 2.8;
      return { x: Math.cos(turn) * far, y: Math.sin(turn) * far, lean: random() * Math.PI };
    });
    onFrame(() => {
      const dish = state();
      // the dish fills up as the logarithm does, so a thousand and a billion look different
      const full = Math.max(0, Math.min(1, Math.log10(Math.max(1, dish.alive)) / Math.log10(ROOM)));
      const shown = Math.round(full * RODS);
      const red = Math.round((dish.tough / Math.max(1, dish.alive)) * shown);
      const place = (which: 'usual' | 'tough') => (dummy: Object3D, i: number) => {
        const visible = which === 'tough' ? i < red : i >= red && i < shown;
        if (!visible) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        const spot = spots[i]!;
        dummy.position.set(spot.x, spot.y, 0);
        dummy.rotation.set(Math.PI / 2, 0, spot.lean);
      };
      usual.update(place('usual'));
      tough.update(place('tough'));
    });
  };
}
