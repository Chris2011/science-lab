import { seededRandom } from '@/shared/random';

/** Inside of the box, in scene units, with the middle at 0. */
export const BOX = { width: 4.6, height: 3, depth: 1.8 } as const;
export const BALL = 0.13;
const HALF = [BOX.width / 2 - BALL, BOX.height / 2 - BALL, BOX.depth / 2 - BALL] as const;

/** Heights in the energy diagram, as energy per molecule divided by Boltzmann's constant (K). Far lower than in reality, or nobody would wait for it. */
export const BARRIER = { plain: 2100, catalyst: 900 } as const;
/** So much lower lies the pair than its two parts. */
export const GAIN = 1300;
/** How often per second a pair shakes hard enough to try to break, before the barrier is counted. */
const SHAKES = 60;

export interface Conditions {
  /** K */
  readonly temperature: number;
  readonly catalyst: boolean;
}

/** Balls 0 to `count` − 1 are of the first kind, the others of the second. `partner` is −1 for a single ball. */
export interface Mix {
  count: number;
  at: Float32Array;
  /** As it would be at 300 K; the temperature is multiplied in when the balls move. */
  speed: Float32Array;
  partner: Int16Array;
  random: () => number;
}

export function createMix(count: number, seed = 5): Mix {
  const random = seededRandom(seed);
  const at = new Float32Array(count * 6);
  const speed = new Float32Array(count * 6);
  const mix = { count, at, speed, partner: new Int16Array(count * 2).fill(-1), random };
  for (let k = 0; k < at.length; k++) {
    at[k] = (random() * 2 - 1) * HALF[k % 3]!;
    speed[k] = kick(mix);
  }
  return mix;
}

const kick = ({ random }: Pick<Mix, 'random'>) => (random() + random() + random() + random() - 2) * 1.7;
export const pairsIn = ({ count, partner }: Mix) => partner.subarray(0, count).reduce((sum, other) => sum + (other < 0 ? 0 : 1), 0);

const barrierOf = ({ catalyst }: Conditions) => (catalyst ? BARRIER.catalyst : BARRIER.plain);
/** Share (0–1) of the collisions that are strong enough. */
export const shareStrong = (conditions: Conditions) => Math.exp(-barrierOf(conditions) / conditions.temperature);

const STEP = 1 / 60;
const TOUCH = 2 * BALL;

/** Moves the balls on: they bounce off each other, some collisions join two balls, and some pairs break. */
export function moveMix(mix: Mix, conditions: Conditions, seconds: number) {
  const { count, at, speed, partner, random } = mix;
  const pace = Math.sqrt(conditions.temperature / 300);
  const joins = shareStrong(conditions);
  const breaks = SHAKES * STEP * Math.exp(-(barrierOf(conditions) + GAIN) / conditions.temperature);
  /** The second ball of a pair is carried along by the first. */
  const carried = (i: number) => i >= count && partner[i]! >= 0;
  for (let left = Math.min(seconds, 0.05); left > 0.001; left -= STEP) {
    for (let i = 0; i < count * 2; i++) {
      if (carried(i)) {
        continue;
      }
      for (let axis = 0; axis < 3; axis++) {
        const k = i * 3 + axis;
        const next = at[k]! + speed[k]! * pace * STEP;
        if (Math.abs(next) > HALF[axis]!) {
          speed[k] = -Math.sign(next) * Math.abs(speed[k]!);
        }
        at[k] = Math.max(-HALF[axis]!, Math.min(HALF[axis]!, next));
      }
      const other = partner[i]!;
      if (other >= 0 && random() < breaks) {
        partner[i] = partner[other] = -1;
        for (let axis = 0; axis < 3; axis++) {
          const [a, b] = [i * 3 + axis, other * 3 + axis];
          const way = kick(mix);
          speed[a] = way;
          speed[b] = -way;
          // apart far enough not to collide at once
          at[b] = Math.max(-HALF[axis]!, Math.min(HALF[axis]!, at[a]! - Math.sign(way) * TOUCH));
        }
      }
    }
    for (let i = 0; i < count * 2; i++) {
      for (let j = i + 1; j < count * 2; j++) {
        if (!carried(i) && !carried(j)) {
          collide(mix, i, j, joins);
        }
      }
    }
  }
}

function collide({ count, at, speed, partner, random }: Mix, i: number, j: number, joins: number) {
  const [a, b] = [i * 3, j * 3];
  const [x, y, z] = [at[a]! - at[b]!, at[a + 1]! - at[b + 1]!, at[a + 2]! - at[b + 2]!];
  const square = x * x + y * y + z * z;
  if (square > TOUCH * TOUCH || square === 0) {
    return;
  }
  const along = (speed[a]! - speed[b]!) * x + (speed[a + 1]! - speed[b + 1]!) * y + (speed[a + 2]! - speed[b + 2]!) * z;
  if (along >= 0) {
    return;
  }
  if (i < count && j >= count && partner[i]! < 0 && partner[j]! < 0 && random() < joins) {
    partner[i] = j;
    partner[j] = i;
    return;
  }
  for (const [axis, way] of [x, y, z].entries()) {
    const change = (along * way) / square;
    speed[a + axis]! -= change;
    speed[b + axis]! += change;
  }
}
