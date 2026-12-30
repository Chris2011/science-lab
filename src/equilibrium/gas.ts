import { type Conditions, ratesOf } from './flask';

/** Half sizes of the box at volume 1; only the width changes. */
export const BOX = { width: 2.3, height: 1.3, depth: 0.9 } as const;

interface Half {
  at: [number, number, number];
  speed: [number, number, number];
  /** The other half of a pair. */
  partner: Half | null;
}
export interface Gas {
  halves: Half[];
  random: () => number;
}

const HALF = [BOX.width, BOX.height, BOX.depth] as const;
const kick = (random: () => number) => (random() + random() + random() - 1.5) * 1.6;
const newHalf = (random: () => number): Half => ({
  at: HALF.map((size) => (random() * 2 - 1) * size) as Half['at'],
  speed: [kick(random), kick(random), kick(random)],
  partner: null,
});

export const newGas = (count: number, random: () => number): Gas => ({
  halves: Array.from({ length: count }, () => newHalf(random)),
  random,
});
export const pairsIn = ({ halves }: Gas) => halves.filter(({ partner }) => partner).length / 2;
export const add = (gas: Gas, count: number) => gas.halves.push(...Array.from({ length: count }, () => newHalf(gas.random)));
/** Takes single halves out. */
export function takeSingles(gas: Gas, count: number) {
  let left = count;
  gas.halves = gas.halves.filter(({ partner }) => partner !== null || left-- <= 0);
}

function join({ halves }: Gas, one: Half) {
  let nearest: Half | undefined;
  let least = Infinity;
  for (const other of halves) {
    const distance = Math.hypot(...other.at.map((value, axis) => value - one.at[axis]!));
    if (other !== one && !other.partner && distance < least) {
      [nearest, least] = [other, distance];
    }
  }
  if (nearest) {
    one.partner = nearest;
    nearest.partner = one;
  }
}

/** Halves fly about, meet and part as often as the rates say. */
export function moveGas(gas: Gas, conditions: Conditions, seconds: number) {
  const { halves, random } = gas;
  const pace = Math.sqrt((conditions.celsius + 273) / 298);
  const size = [BOX.width * conditions.volume, BOX.height, BOX.depth];
  for (const half of halves) {
    const { at, speed, partner } = half;
    for (let axis = 0; axis < 3; axis++) {
      at[axis] = at[axis]! + speed[axis]! * pace * seconds;
      if (partner) {
        // both halves swim towards their middle until they touch
        at[axis] = at[axis]! + (partner.at[axis]! - at[axis]!) * Math.min(0.4, seconds * 4);
        speed[axis] = partner.speed[axis] = (speed[axis]! + partner.speed[axis]!) / 2;
      }
      if (Math.abs(at[axis]!) > size[axis]!) {
        at[axis] = Math.sign(at[axis]!) * size[axis]!;
        speed[axis] = -Math.sign(at[axis]!) * Math.abs(speed[axis]!);
        if (partner) {
          partner.speed[axis] = speed[axis]!;
        }
      }
    }
  }
  const pairs = pairsIn(gas);
  const { breaking, joining } = ratesOf(halves.length - pairs * 2, pairs, conditions);
  const happens = (perSecond: number) => Math.floor(perSecond * seconds + random());
  const some = (paired: boolean) => {
    const all = halves.filter(({ partner }) => (partner !== null) === paired);
    return all[Math.floor(random() * all.length)];
  };
  for (let i = happens(breaking); i > 0; i--) {
    const half = some(true);
    if (half?.partner) {
      for (const each of [half, half.partner]) {
        each.partner = null;
        each.speed = [kick(random), kick(random), kick(random)];
      }
    }
  }
  for (let i = happens(joining); i > 0; i--) {
    const half = some(false);
    if (half) {
      join(gas, half);
    }
  }
}
