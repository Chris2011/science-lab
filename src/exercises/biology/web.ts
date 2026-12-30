import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export type AnimalId = 'hare' | 'fox' | 'vole' | 'owl' | 'grasshopper' | 'shrew' | 'snail' | 'thrush' | 'hawk';
export interface Animal {
  id: AnimalId;
  /** Per animal and year: kg of plants for the first of a chain, animals of the kind before it for all others. */
  eats: number;
  /** Young per animal and year that grow up. */
  young: number;
  /** How many keep the balance. */
  balance: number;
}
export interface WebTask {
  /** From the one that eats plants to the hunter nobody hunts. */
  chain: Animal[];
  /** kg of plants that grow each year. */
  plants: number;
  /** Their number is fixed. */
  sheep: number;
  /** Places in the chain that can be set; the others have the number that keeps the balance. */
  free: number[];
  start: number[];
  solution: number[];
  /** Nothing may fall below the first or rise above the second share of its number at the start. */
  band: readonly [number, number];
}

export const SHEEP_EATS = 1000;
export const YEARS = 12;

interface Habit {
  id: AnimalId;
  eats: [from: number, to: number, step: number];
  young: [from: number, to: number];
}
/** Simplified round numbers, so that one can calculate with them. */
const SHORT: Habit[][] = [
  [
    { id: 'hare', eats: [150, 400, 50], young: [2, 5] },
    { id: 'fox', eats: [30, 60, 10], young: [1, 1] },
  ],
  [
    { id: 'vole', eats: [8, 14, 2], young: [4, 10] },
    { id: 'owl', eats: [600, 1200, 100], young: [1, 1] },
  ],
];
const LONG: Habit[][] = [
  [
    { id: 'grasshopper', eats: [1, 3, 1], young: [5, 10] },
    { id: 'shrew', eats: [100, 300, 50], young: [2, 5] },
    { id: 'owl', eats: [100, 300, 50], young: [1, 1] },
  ],
  [
    { id: 'snail', eats: [1, 3, 1], young: [5, 10] },
    { id: 'thrush', eats: [100, 300, 50], young: [2, 5] },
    { id: 'hawk', eats: [100, 300, 50], young: [1, 1] },
  ],
];
const BANDS: Record<Level, WebTask['band']> = { 1: [0.6, 1.6], 2: [0.6, 1.6], 3: [0.65, 1.5], 4: [0.7, 1.4], 5: [0.7, 1.4] };

export const PER_YEAR = 50;
/**
 * Numbers over the years as shares of the balance, plants first: what is eaten shrinks with the eaters, what eats grows with its food.
 * shortcut: every kind reacts equally fast; take the pace from its young if real times matter.
 */
export function run({ chain, plants, sheep }: Pick<WebTask, 'chain' | 'plants' | 'sheep'>, numbers: number[]): number[][] {
  const others = (sheep * SHEEP_EATS) / plants;
  let now = [1, ...numbers.map((number, i) => number / chain[i]!.balance)];
  const states = [now];
  const slopes = (all: number[]) =>
    all.map((share, i) =>
      i === 0
        ? 1 - share * (others + (1 - others) * all[1]!)
        : (i === all.length - 1 ? 0.6 : 1) * share * (all[i - 1]! - (all[i + 1] ?? 1)),
    );
  const step = 1 / PER_YEAR;
  for (let i = 0; i < YEARS * PER_YEAR; i++) {
    const first = slopes(now);
    const second = slopes(now.map((share, k) => share + (first[k]! * step) / 2));
    now = now.map((share, k) => Math.max(0, share + second[k]! * step));
    states.push(now);
  }
  return states;
}

export function checkWeb(task: WebTask, numbers: number[]): Verdict {
  const states = run(task, numbers);
  const [first] = states;
  for (const state of states) {
    const shares = state.map((share, i) => share / first![i]!);
    if (shares.some((share) => share < task.band[0])) {
      return 'fell';
    }
    if (shares.some((share) => share > task.band[1])) {
      return 'rose';
    }
  }
  return 'right';
}

/** Slider of an animal: round steps, and far more than needed. */
export function scaleOf({ balance }: Animal): { step: number; max: number } {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(balance)) - 1);
  // the end of the slider must not give the number away
  return { step, max: 10 ** Math.ceil(Math.log10(balance * 1.3)) };
}

export function makeWeb(level: Level, random: Random): WebTask {
  for (;;) {
    const habits = pick(random, level === 5 ? LONG : SHORT).slice(0, level === 1 ? 1 : 3);
    const chain = habits.map(({ id, eats: [from, to, step], young }): Animal => ({
      id,
      eats: whole(random, from / step, to / step) * step,
      young: whole(random, ...young),
      balance: 0,
    }));
    chain.at(-1)!.balance = level === 1 ? 5 * whole(random, 4, 60) : whole(random, 4, 20);
    for (let i = chain.length - 2; i >= 0; i--) {
      chain[i]!.balance = (chain[i + 1]!.balance * chain[i + 1]!.eats) / chain[i]!.young;
    }
    const sheep = level === 4 ? whole(random, 2, 20) : 0;
    const plants = chain[0]!.balance * chain[0]!.eats + sheep * SHEEP_EATS;
    const solution = chain.map(({ balance }) => balance);
    const free = level === 2 ? [1] : chain.map((_, i) => i);
    const start = chain.map((animal, i) => (free.includes(i) ? scaleOf(animal).step : animal.balance));
    const task: WebTask = { chain, plants, sheep, free, start, solution, band: BANDS[level] };
    const round = chain.every((animal) => animal.balance % scaleOf(animal).step === 0);
    if (round && (sheep === 0 || (sheep * SHEEP_EATS) / plants < 0.6) && checkWeb(task, start) !== 'right') {
      return task;
    }
  }
}
