import { seededRandom } from '@/shared/random';

/** Beads of the chain; `o` avoids water, `p` likes it. A made-up protein with about half of each. */
const PATTERN = 'ppooopooppoopppooopoopppoopooopppoopooppooopoopp';
export const LENGTH = PATTERN.length;
export const isOily = (i: number) => PATTERN[i] === 'o';
const LINK = 0.36;

export interface Chain {
  at: Float32Array;
  speed: Float32Array;
  random: () => number;
}

/** Stretched out in a gentle wave, as it leaves the ribosome. */
export function stretched(seed = 3): Chain {
  const random = seededRandom(seed);
  const at = new Float32Array(LENGTH * 3);
  for (let i = 0; i < LENGTH; i++) {
    at.set([(i - (LENGTH - 1) / 2) * 0.14, Math.sin(i * 1.4) * 0.17 + random() * 0.05, Math.cos(i * 1.4) * 0.17 + random() * 0.05], i * 3);
  }
  return { at, speed: new Float32Array(LENGTH * 3), random };
}

const STEP = 1 / 120;
const DRAG = 1.2;
/** Beads that avoid water feel each other up to here. */
const REACH = 1.6;
/** Above about this temperature (°C) the chain comes apart. A typical figure, not one for a certain protein. */
export const MELTS = 58;

/** How strongly the beads that avoid water hold together, 0–1. */
export const holdAt = (celsius: number) => 1 / (1 + Math.exp((celsius - MELTS) / 3));

/** Moves the beads on. A picture of the principle: links as springs, soft balls, and attraction between the beads that avoid water. */
export function moveChain({ at, speed, random }: Chain, celsius: number, seconds: number) {
  const pull = 3.5 * holdAt(celsius);
  const jolt = Math.sqrt(2 * DRAG * STEP) * (0.28 + 0.006 * celsius);
  const kick = () => (random() + random() + random() - 1.5) * 2;
  for (let left = Math.min(seconds, 0.05); left > 0.001; left -= STEP) {
    for (let i = 0; i < LENGTH; i++) {
      for (let j = i + 1; j < LENGTH; j++) {
        const [a, b] = [i * 3, j * 3];
        const [x, y, z] = [at[a]! - at[b]!, at[a + 1]! - at[b + 1]!, at[a + 2]! - at[b + 2]!];
        const distance = Math.hypot(x, y, z) || 0.001;
        let force = 0;
        if (j === i + 1) {
          force = -220 * (distance - LINK);
        } else if (distance < LINK) {
          force = 160 * (LINK - distance);
        } else if (distance < REACH && isOily(i) && isOily(j)) {
          force = -pull * (REACH - distance);
        } else if (distance < 0.6) {
          force = 2 * (0.6 - distance);
        }
        if (force !== 0) {
          for (const [axis, way] of [x, y, z].entries()) {
            const change = ((force * way) / distance) * STEP;
            speed[a + axis]! += change;
            speed[b + axis]! -= change;
          }
        }
      }
    }
    for (let k = 0; k < at.length; k++) {
      speed[k] = speed[k]! * (1 - DRAG * STEP) + kick() * jolt;
      at[k]! += speed[k]! * STEP;
    }
  }
  // stays in the middle of the picture
  for (let axis = 0; axis < 3; axis++) {
    let sum = 0;
    for (let i = 0; i < LENGTH; i++) {
      sum += at[i * 3 + axis]!;
    }
    for (let i = 0; i < LENGTH; i++) {
      at[i * 3 + axis]! -= sum / LENGTH;
    }
  }
}

/** Mean distance of the beads from the middle, in scene units. */
export function sizeOf({ at }: Chain, which: (i: number) => boolean = () => true): number {
  let [sum, count] = [0, 0];
  for (let i = 0; i < LENGTH; i++) {
    if (which(i)) {
      sum += Math.hypot(at[i * 3]!, at[i * 3 + 1]!, at[i * 3 + 2]!);
      count++;
    }
  }
  return sum / count;
}
