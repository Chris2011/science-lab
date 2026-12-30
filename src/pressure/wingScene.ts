import { Color, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, Vector2 } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { bend, flowAt, isFree, outline, STALL, unbend } from './wing';

export const AIR_COLORS = { slow: '#ffe23f', normal: '#e8ecf8', fast: '#38a8ff' } as const;
const DOTS = 700;
const [FRONT, HALF] = [-4.6, 2.3];

/** Air flows from left to right past the cut through a wing; colour = how fast. After the stall the eddies are only drawn. */
export function wingScene(state: () => { degrees: number; kmh: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0.3, 0.4, 7.6);
    const model = new Group();
    scene.add(model);
    const body = new Mesh(
      new ExtrudeGeometry(new Shape(outline(120).map(([x, y]) => new Vector2(x, y))), { depth: 0.5, bevelEnabled: false }).translate(
        0,
        0,
        -0.5,
      ),
      plastic('#aab4c8'),
    );
    const dots = movingCopies(new SphereGeometry(0.045, 8, 6), plastic('#ffffff'), DOTS);
    dots.mesh.frustumCulled = false;
    model.add(body, dots.mesh);
    const random = seededRandom(7);
    let tilt = 4;
    /** From the wind's view to the wing's, which is tilted. */
    const intoWing = (x: number, y: number): [number, number] => {
      const angle = (tilt * Math.PI) / 180;
      return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
    };
    const start = (x: number) => unbend(intoWing(x, (random() * 2 - 1) * HALF));
    // rows of the air start together, so one sees which ones arrive first
    const air = Array.from({ length: DOTS }, (_, i) => ({ at: start(FRONT + (i / DOTS) * 9), shake: [0, 0] as [number, number], fast: 1 }));
    for (const dot of air) {
      if (!isFree(dot.at)) {
        dot.at = start(FRONT);
      }
    }
    const [slow, normal, fast, color] = [AIR_COLORS.slow, AIR_COLORS.normal, AIR_COLORS.fast, '#ffffff'].map((each) => new Color(each));
    onFrame(({ delta, motion }) => {
      const { degrees, kmh } = state();
      tilt += (degrees - tilt) * (1 - Math.exp(-delta * 5));
      model.rotation.z = (-tilt * Math.PI) / 180;
      const pace = 0.25 + kmh / 90;
      const torn = Math.max(0, Math.min(1, (tilt - STALL + 0.5) / 2));
      dots.update((one, i) => {
        const dot = air[i]!;
        // several small steps, as the air turns sharply at the front edge
        for (let k = 0; k < 4; k++) {
          const { air: wind, pace: step } = flowAt(dot.at, tilt);
          const limit = Math.min(1, 6 / Math.hypot(...step));
          const next: [number, number] = [
            dot.at[0] + step[0] * limit * motion * pace * 0.25,
            dot.at[1] + step[1] * limit * motion * pace * 0.25,
          ];
          dot.fast = Math.hypot(...wind);
          if (isFree(next)) {
            dot.at = next;
          }
        }
        const [x, y] = bend(dot.at);
        const angle = (-tilt * Math.PI) / 180;
        const across = x * Math.cos(angle) - y * Math.sin(angle);
        // behind the front edge and above the wing the air whirls
        const whirl = torn > 0 && x > -1.6 && y > 0 && y < 1.1 + (x + 1.6) * 0.15 ? torn : 0;
        dot.shake = [
          dot.shake[0] * 0.97 + (random() - 0.5) * 0.09 * whirl * Math.min(1, motion * 60),
          dot.shake[1] * 0.97 + (random() - 0.35) * 0.09 * whirl * Math.min(1, motion * 60),
        ];
        if (across > 4.6 || !Number.isFinite(across) || Math.abs(y) > 4) {
          dot.at = start(FRONT);
          dot.shake = [0, 0];
        }
        one.position.set(x + dot.shake[0], y + dot.shake[1], ((i % 5) - 4) * 0.12);
        const speed = whirl ? 0.6 : dot.fast;
        color!.copy(normal!).lerp(speed > 1 ? fast! : slow!, Math.min(1, Math.abs(speed - 1) * 3));
        dots.mesh.setColorAt(i, color!);
      });
      dots.mesh.instanceColor!.needsUpdate = true;
    });
  };
}
