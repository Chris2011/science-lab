/** Half sizes of the box; the wall stands at x = 0. */
export const BOX = [2.6, 1.3, 0.9] as const;
export const MOST = 200;

interface Mover {
  at: [number, number, number];
  speed: [number, number, number];
}
export interface Particles {
  movers: Mover[];
  open: boolean;
  /** Seconds since the wall was opened (or since the start). */
  time: number;
  /** −1: every particle flies back the way it came. */
  direction: 1 | -1;
}

/** Folds a straight way into a box from `from` to `to`, as if it bounced off the walls. */
function bounce(value: number, from: number, to: number): { at: number; turned: boolean } {
  const size = to - from;
  const way = (((value - from) % (2 * size)) + 2 * size) % (2 * size);
  return way > size ? { at: to - (way - size), turned: true } : { at: from + way, turned: false };
}

export function newParticles(count: number, random: () => number): Particles {
  const speed = () => (random() + random() + random() - 1.5) * 2.4;
  return {
    movers: Array.from({ length: count }, () => ({
      at: [-random() * BOX[0], (random() * 2 - 1) * BOX[1], (random() * 2 - 1) * BOX[2]],
      speed: [speed(), speed(), speed()],
    })),
    open: false,
    time: 0,
    direction: 1,
  };
}
const stateOf = ({ open, time }: Particles, { at, speed }: Mover) =>
  BOX.map((half, axis) => bounce(at[axis]! + speed[axis]! * time, -half, axis === 0 && !open ? 0 : half));
/** Where particle `i` is now. The particles do not hit each other, so this holds at any time, also backwards. */
export const placeOf = (particles: Particles, i: number) => stateOf(particles, particles.movers[i]!).map(({ at }) => at);
export function openWall(particles: Particles): Particles {
  const movers = particles.movers.map((mover) => {
    const now = stateOf(particles, mover);
    return {
      at: now.map(({ at }) => at) as Mover['at'],
      speed: mover.speed.map((speed, axis) => (now[axis]!.turned ? -speed : speed)) as Mover['speed'],
    };
  });
  return { movers, open: true, time: 0, direction: 1 };
}
export const leftOf = (particles: Particles) => particles.movers.filter((_, i) => placeOf(particles, i)[0]! < 0).length;

/** Decimal logarithm of the number of ways to put `left` of `count` particles into the left half. */
export function waysFor(count: number, left: number): number {
  let sum = 0;
  for (let i = 1; i <= Math.min(left, count - left); i++) {
    sum += Math.log10((count - i + 1) / i);
  }
  return sum;
}
/** Decimal logarithm of the chance to find all of them on the left. */
export const chanceAllLeft = (count: number) => -count * Math.log10(2);

export type Situation = 'closed' | 'spreading' | 'mixed' | 'back';
export function situationOf({ open, direction, time, movers }: Particles, left: number): Situation {
  if (!open) {
    return 'closed';
  }
  if (direction < 0 && time > -0.5) {
    return 'back';
  }
  return Math.abs(left / movers.length - 0.5) > 0.12 && time < 4 ? 'spreading' : 'mixed';
}
