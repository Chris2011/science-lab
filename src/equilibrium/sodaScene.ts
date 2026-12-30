import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';

const BUBBLES = 160;
const DOTS = 140;
const [BOTTOM, LEVEL] = [-2, 1];

export interface SodaPicture {
  /** 0–1: how lively it bubbles. */
  bubbling: number;
  /** 0–1: how much is still dissolved. */
  dissolved: number;
  /** 0–1: how much gas is above. */
  above: number;
  open: boolean;
  shaken: boolean;
}

/** A bottle: small dots are dissolved gas, bubbles rise, dots above press against the cap. */
export function sodaScene(tick: (seconds: number) => SodaPicture): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 8);
    const bottle = new Group();
    scene.add(bottle);
    const outline = [
      [0, -2.1],
      [0.95, -2.1],
      [1, -1.9],
      [1, 0.7],
      [0.42, 1.6],
      [0.4, 2.1],
    ].map(([x, y]) => new Vector2(x, y));
    const glass = meshAt(new LatheGeometry(outline, 48), plastic('#cfeaff', 0.25), [0, 0, 0]);
    const drink = meshAt(new CylinderGeometry(0.8, 0.95, LEVEL - BOTTOM, 40), plastic('#7cc4ff', 0.3), [0, (LEVEL + BOTTOM) / 2, 0]);
    const cap = meshAt(new CylinderGeometry(0.47, 0.47, 0.25, 32), plastic('#ff5e6c'), [0, 2.2, 0]);
    const random = seededRandom(3);
    const bubbles = movingCopies(new SphereGeometry(0.06, 12, 8), plastic('#ffffff', 0.8), BUBBLES);
    const dots = movingCopies(new SphereGeometry(0.028, 8, 6), plastic('#ffe14d'), DOTS);
    const gas = movingCopies(new SphereGeometry(0.035, 8, 6), plastic('#ffe14d'), 40);
    const seeds = Array.from({ length: BUBBLES }, () => [random(), random(), random(), random()] as const);
    for (const { mesh } of [bubbles, dots, gas]) {
      mesh.frustumCulled = false;
      bottle.add(mesh);
    }
    bottle.add(drink, cap, glass);
    let time = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      const now = tick(motion);
      const ease = 1 - Math.exp(-delta * 8);
      cap.position.y += ((now.open ? 3.1 : 2.2) - cap.position.y) * ease;
      cap.position.x += ((now.open ? 1.1 : 0) - cap.position.x) * ease;
      bottle.rotation.z = now.shaken ? Math.sin(time * 22) * 0.12 : bottle.rotation.z * (1 - ease);
      bubbles.update((one, i) => {
        const [a, b, c, d] = seeds[i]!;
        const share = (time * (0.35 + d * 0.3) + c) % 1;
        const far = Math.sqrt(a) * 0.75;
        one.position.set(
          Math.cos(b * 6.3) * far + Math.sin(time * 5 + i) * 0.03,
          BOTTOM + share * (LEVEL - BOTTOM),
          Math.sin(b * 6.3) * far,
        );
        one.scale.setScalar(i < now.bubbling * BUBBLES ? 0.4 + share * 0.9 : 0.0001);
      });
      const float =
        (count: number, low: number, high: number, wide: number) =>
        (one: { position: typeof bottle.position; scale: typeof bottle.scale }, i: number) => {
          const [a, b, c, d] = seeds[i]!;
          const angle = b * 6.3 + time * (d - 0.5) * 0.8;
          const far = Math.sqrt(a) * wide;
          one.position.set(
            Math.cos(angle) * far,
            low + (0.5 + 0.5 * Math.sin(time * (0.2 + d * 0.5) + c * 6.3)) * (high - low),
            Math.sin(angle) * far,
          );
          one.scale.setScalar(i < count ? 1 : 0.0001);
        };
      dots.update(float(now.dissolved * DOTS, BOTTOM + 0.1, LEVEL - 0.1, 0.8));
      gas.update(float(now.above * 40, LEVEL + 0.15, 1.95, 0.32));
    });
  };
}
