import { CylinderGeometry, Group, type Object3D, SphereGeometry } from 'three';
import { seededRandom } from '@/shared/random';
import { copies, meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { heatAt, ORES, stageAt } from './furnace';

export const FURNACE_COLORS = { ore: '#b4603a', iron: '#f2f4ff', oxygen: '#6ea2ff', coke: '#3b3f4c' } as const;
const [TOP, BOTTOM] = [2.6, -2.6];
const LUMPS = 90;
const BUBBLES = 40;

const heightOf = (way: number) => TOP - way * (TOP - BOTTOM);
/** Wide in the middle, narrow at the top and bottom, like a real furnace. */
const widthAt = (way: number) => 0.6 + 1.1 * Math.sin(Math.min(1, way * 1.5) * Math.PI * 0.85);

/** A blast furnace from the side: ore falls, gets hotter and loses its oxygen; at the bottom the iron runs out. */
export function furnaceScene(state: () => { way: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0, 8.6);
    const model = new Group();
    scene.add(model);
    const steps = 22;
    for (let i = 0; i < steps; i++) {
      const [from, to] = [i / steps, (i + 1) / steps];
      const wall = new CylinderGeometry(widthAt(to), widthAt(from), (TOP - BOTTOM) / steps, 24, 1, true);
      const glow = 0.12 + 0.55 * Math.min(1, heatAt((from + to) / 2) / 2000);
      model.add(meshAt(wall, plastic('#ff7a3c', glow), [0, (heightOf(from) + heightOf(to)) / 2, 0]));
    }
    const random = seededRandom(11);
    const coke = copies(new SphereGeometry(0.07, 8, 6), plastic(FURNACE_COLORS.coke), 160, (dummy) => {
      const way = random();
      dummy.position.set((random() * 2 - 1) * widthAt(way) * 0.8, heightOf(way), (random() * 2 - 1) * 0.5);
    });
    model.add(coke);
    const lumps = movingCopies(new SphereGeometry(0.13, 12, 9), plastic(FURNACE_COLORS.ore), LUMPS);
    const metal = movingCopies(new SphereGeometry(0.13, 12, 9), plastic(FURNACE_COLORS.iron), LUMPS);
    const bubbles = movingCopies(new SphereGeometry(0.06, 10, 8), plastic(FURNACE_COLORS.oxygen), BUBBLES);
    for (const { mesh } of [lumps, metal, bubbles]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const spots = Array.from({ length: LUMPS }, () => [random(), random(), random()] as const);
    let time = 0;
    onFrame(({ motion }) => {
      time += motion * 0.1;
      const { way } = state();
      const left = ORES[stageAt(way)].oxygen / 18;
      const fall = (dummy: Object3D, i: number, metalNow: boolean) => {
        const [a, b, c] = spots[i]!;
        const at = (a + time + (metalNow ? 0.5 : 0)) % 1;
        const here = way * 0.55 + at * 0.45;
        dummy.position.set((b * 2 - 1) * widthAt(here) * 0.75, heightOf(here), (c * 2 - 1) * 0.5);
        dummy.scale.setScalar(metalNow === left < 0.3 ? 1 : 0.0001);
      };
      lumps.update((dummy, i) => fall(dummy, i, false));
      metal.update((dummy, i) => fall(dummy, i, true));
      bubbles.update((dummy, i) => {
        const [a, b] = spots[i]!;
        const up = (a + time * 3) % 1;
        const here = way * 0.55 * (1 - up);
        dummy.position.set((b * 2 - 1) * widthAt(here) * 0.7, heightOf(here), 0.6);
        dummy.scale.setScalar(left < 1 && left > 0 ? Math.min(1, up * 6, (1 - up) * 6) : 0.0001);
      });
    });
  };
}
