import type { Reaction } from '@/reactions/reactions';
import { type Level, pick, type Random, whole } from '../exercises';

/** The largest number in front of a formula. */
export const MOST = 30;

const divisor = (a: number, b: number): number => (b === 0 ? a : divisor(b, a % b));
const part = (symbol: string, count: number) => (count === 0 ? '' : symbol + (count > 1 ? count : ''));

function reaction(left: string[], right: string[], numbers: number[]): Reaction {
  const shared = numbers.reduce(divisor);
  const species = (formula: string) => ({ formula, atoms: [] });
  return { id: 'made', left: left.map(species), right: right.map(species), solution: numbers.map((number) => number / shared) };
}

/** Atoms of metal and oxygen in the oxide of a metal that gives away `charge` electrons. */
const oxideOf = (charge: number): [metal: number, oxygen: number] => (charge % 2 === 0 ? [1, charge / 2] : [2, charge]);
const oxide = (metal: string, charge: number) => {
  const [m, o] = oxideOf(charge);
  return part(metal, m) + part('O', o);
};

type Metal = readonly [symbol: string, charge: number];
const BURNING: Metal[] = [
  ['Li', 1],
  ['Mg', 2],
  ['Ca', 2],
  ['Zn', 2],
  ['Al', 3],
  ['Fe', 3],
  ['Cu', 2],
  ['Ti', 4],
];
const WITH_CHLORINE: Metal[] = [
  ['Na', 1],
  ['K', 1],
  ['Li', 1],
  ['Al', 3],
  ['Fe', 3],
];
const WITH_ACID: Metal[] = [
  ['Mg', 2],
  ['Zn', 2],
  ['Al', 3],
  ['Ca', 2],
  ['Fe', 2],
];
const FROM_ORE: Metal[] = [
  ['Cu', 2],
  ['Fe', 3],
  ['Pb', 2],
  ['W', 6],
  ['Sn', 4],
];
const GREEDY: Metal[] = [
  ['Al', 3],
  ['Mg', 2],
  ['Ca', 2],
];

function burnMetal(random: Random) {
  const [metal, charge] = pick(random, BURNING);
  const [m, o] = oxideOf(charge);
  return reaction([metal, 'O2'], [oxide(metal, charge)], [2 * m, o, 2]);
}
function chlorinate(random: Random) {
  const [metal, charge] = pick(random, WITH_CHLORINE);
  return reaction([metal, 'Cl2'], [metal + part('Cl', charge)], [2, charge, 2]);
}
function dissolve(random: Random) {
  const [metal, charge] = pick(random, WITH_ACID);
  return reaction([metal, 'HCl'], [metal + part('Cl', charge), 'H2'], [2, 2 * charge, 2, charge]);
}
function smelt(random: Random) {
  const [metal, charge] = pick(random, FROM_ORE);
  const [m, o] = oxideOf(charge);
  const [gas, product] = pick(random, [
    ['H2', 'H2O'],
    ['CO', 'CO2'],
  ] as const);
  return reaction([oxide(metal, charge), gas], [metal, product], [1, o, m, o]);
}
function thermite(random: Random) {
  const [taker, high] = pick(random, GREEDY);
  const [metal, charge] = pick(random, FROM_ORE);
  const [[a, aO], [m, mO]] = [oxideOf(high), oxideOf(charge)];
  return reaction([taker, oxide(metal, charge)], [oxide(taker, high), metal], [a * mO, aO, mO, aO * m]);
}
/** Something made of carbon, hydrogen and perhaps oxygen and sulfur burns completely. */
function burn(random: Random, carbons: number, oxygens: number, sulfurs: number) {
  const [c, o, s] = [whole(random, 1, carbons), whole(random, 0, oxygens), whole(random, 0, sulfurs)];
  // at least as much hydrogen as in ethyne, at most as in an alkane; always an even number
  const h = 2 * whole(random, Math.max(1, c - 2), c + 1);
  return reaction(
    [part('C', c) + part('H', h) + part('O', o) + part('S', s), 'O2'],
    ['CO2', 'H2O', ...(s > 0 ? ['SO2'] : [])],
    [4, 4 * c + h - 2 * o + 4 * s, 4 * c, 2 * h, ...(s > 0 ? [4 * s] : [])],
  );
}

const KINDS: Record<Level, ((random: Random) => Reaction)[]> = {
  1: [burnMetal, chlorinate],
  2: [dissolve, (random) => burn(random, 2, 0, 0)],
  3: [smelt, (random) => burn(random, 5, 0, 0)],
  4: [thermite, (random) => burn(random, 6, 3, 0)],
  5: [(random) => burn(random, 10, 4, 0), (random) => burn(random, 6, 2, 2)],
};

export function makeBalance(level: Level, random: Random): Reaction {
  for (;;) {
    const made = pick(random, KINDS[level])(random);
    // not solved from the start, and with numbers one can reach
    if (made.solution.every((number) => number >= 1 && number <= MOST) && Math.max(...made.solution) > 1) {
      return made;
    }
  }
}
