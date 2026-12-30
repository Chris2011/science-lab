import { Group, type Object3D, SphereGeometry } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type Burning, FLAME, ZONES, zoneAt, type ZoneId } from './candle';

export const ZONE_COLORS: Record<ZoneId, string> = {
  wick: '#5a4636',
  dark: '#8a4a2a',
  blue: '#5fa8ff',
  luminous: '#ffc24a',
  veil: '#ff8a3c',
};
export const SOOT_COLOR = '#2a2a2e';
const DOTS = 320;
const SOOTS = 90;

/** A candle with its flame: dots stand for the burning gas, dark ones for soot that gets away. */
export function flameScene(state: () => Burning): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.2, 7.2);
    const model = new Group();
    scene.add(model);
    const candle = movingCopies(new SphereGeometry(0.5, 20, 14), plastic('#f2e4c8'), 1);
    candle.update((dummy: Object3D) => {
      dummy.position.set(0, -2.4, 0);
      dummy.scale.set(1.3, 2, 1.3);
    });
    model.add(candle.mesh);
    const random = seededRandom(37);
    const spots = Array.from({ length: DOTS }, () => [random(), random(), random(), random()] as const);
    /** One set of dots per zone, so each can have its own colour. */
    const sets = ZONES.map((zone) => ({ zone, ...movingCopies(new SphereGeometry(0.075, 8, 6), plastic(ZONE_COLORS[zone]), DOTS) }));
    const soot = movingCopies(new SphereGeometry(0.06, 8, 6), plastic(SOOT_COLOR), SOOTS);
    for (const { mesh } of [...sets, soot]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    let time = 0;
    onFrame(({ motion }) => {
      const now = state();
      time += motion;
      for (const set of sets) {
        set.mesh.visible = !now.out;
        set.update((dummy: Object3D, i) => {
          const [a, b, c, d] = spots[i]!;
          const up = ((a + time * (0.25 + b * 0.2)) % 1) * FLAME.height;
          const out = (c * 2 - 1) * FLAME.width * 1.1;
          const zone = zoneAt(up, Math.abs(out));
          // the veil is only a thin skin, so dots far outside are left out
          const inside = zone !== 'veil' || Math.abs(out) < FLAME.width * 1.2;
          if (zone !== set.zone || !inside) {
            dummy.scale.setScalar(0.0001);
            return;
          }
          dummy.position.set(out * 0.8, up - 0.9, (d * 2 - 1) * 0.35);
          dummy.scale.setScalar(zone === 'luminous' ? 0.8 + now.soot * 0.6 : 0.7);
        });
      }
      soot.mesh.visible = !now.out && now.soot > 0.08;
      soot.update((dummy: Object3D, i) => {
        const [a, b, , d] = spots[i]!;
        const up = (a + time * 0.5) % 1;
        dummy.position.set((b * 2 - 1) * 0.5 * up, FLAME.height - 0.9 + up * 2.6, (d * 2 - 1) * 0.3);
        dummy.scale.setScalar(i < now.soot * SOOTS ? 0.8 : 0.0001);
      });
    });
  };
}
