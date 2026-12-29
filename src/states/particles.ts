import { seededRandom } from '@/shared/random';
import type { Phase, SubstanceId } from './phases';

/** Inside of the box, in scene units; the floor is at 0. */
export const BOX = { width: 3.4, height: 3.6, depth: 2 } as const;
export const BALL = 0.17;
const COLUMNS = 7;
const ROWS = 4;
const LAYERS = 5;
export const COUNT = COLUMNS * ROWS * LAYERS;

/** Molecules as soft balls: `at` and `speed` hold x, y, z of one after the other. */
export interface Particles {
  at: Float32Array;
  speed: Float32Array;
  random: () => number;
}

/** Ice needs more room than liquid water; nearly everything else needs less when solid. */
const SPACING: Record<SubstanceId, number> = { water: 0.42, carbonDioxide: 0.355 };

function siteOf(substance: SubstanceId, i: number): [number, number, number] {
  const space = SPACING[substance];
  const layer = Math.floor(i / (COLUMNS * ROWS));
  const shift = (layer % 2) * space * 0.25;
  return [
    ((i % COLUMNS) - (COLUMNS - 1) / 2) * space + shift,
    BALL + layer * space * 0.95,
    ((Math.floor(i / COLUMNS) % ROWS) - (ROWS - 1) / 2) * space + shift,
  ];
}

export function createParticles(substance: SubstanceId): Particles {
  const at = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    at.set(siteOf(substance, i), i * 3);
  }
  return { at, speed: new Float32Array(COUNT * 3), random: seededRandom(11) };
}

const STEP = 1 / 90;
const REACH = 0.6;
const LIMITS = [BOX.width / 2 - BALL, BOX.height - BALL, BOX.depth / 2 - BALL] as const;

/**
 * Moves the balls on. A picture, not a measurement: the diagram decides the phase, and the forces are chosen so that
 * the balls behave like it. `heat` is the temperature in K.
 */
export function moveParticles({ at, speed, random }: Particles, substance: SubstanceId, phase: Phase, heat: number, seconds: number) {
  const kick = () => random() + random() + random() - 1.5;
  const warm = Math.sqrt(heat / 300);
  const sticky = phase === 'liquid' ? 5 : 0;
  // a gas is hardly slowed down by its neighbours
  const drag = { solid: 5, liquid: 4, supercritical: 2, gas: 0.6 }[phase];
  const pace = { solid: 0.35, liquid: 0.75, supercritical: 1.3, gas: 1.7 }[phase] * warm;
  const jolt = pace * 2 * Math.sqrt(2 * drag * STEP);
  for (let left = Math.min(seconds, 0.05); left > 0.001; left -= STEP) {
    for (let i = 0; i < COUNT; i++) {
      const a = i * 3;
      if (phase === 'solid') {
        siteOf(substance, i).forEach((site, axis) => (speed[a + axis]! += (site - at[a + axis]!) * 60 * STEP));
      } else {
        speed[a + 1]! -= (phase === 'liquid' ? 6 : 0.1) * STEP;
        for (let j = i + 1; j < COUNT; j++) {
          const b = j * 3;
          const [x, y, z] = [at[a]! - at[b]!, at[a + 1]! - at[b + 1]!, at[a + 2]! - at[b + 2]!];
          const square = x * x + y * y + z * z;
          if (square > REACH * REACH || square === 0) {
            continue;
          }
          const distance = Math.sqrt(square);
          const push = distance < 2 * BALL ? 260 * (2 * BALL - distance) : -sticky * (distance - 2 * BALL);
          for (const [axis, way] of [x, y, z].entries()) {
            const change = ((push * way) / distance) * STEP;
            speed[a + axis]! += change;
            speed[b + axis]! -= change;
          }
        }
      }
    }
    for (let k = 0; k < at.length; k++) {
      const axis = k % 3;
      speed[k] = speed[k]! * (1 - drag * STEP) + kick() * jolt;
      const next = at[k]! + speed[k]! * STEP;
      const [low, high] = [axis === 1 ? BALL : -LIMITS[axis]!, LIMITS[axis]!];
      if (next < low || next > high) {
        speed[k] = -speed[k]!;
      }
      at[k] = Math.min(high, Math.max(low, next));
    }
  }
}
