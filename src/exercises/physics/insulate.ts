import { bestFlows, gainOf, REAL_PUMP } from '@/heat/engine';
import { type FillingId, FILLINGS, wallOf } from '@/heat/wall';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** Each task asks for one number about a wall or a machine. */
export type Job =
  /** How thick the layer has to be so that the wall reaches `goal` W/(m²·K), in cm. */
  | { mode: 'thickness'; filling: FillingId; goal: number }
  /** Which filling reaches `goal` with the given thickness, and nothing thicker than needed. */
  | { mode: 'filling'; centimetres: number; goal: number; fillings: FillingId[] }
  /** How many watts leave a wall of `area` m²; the wall is given. */
  | { mode: 'watts'; filling: FillingId; centimetres: number; area: number; inside: number; outside: number }
  /** How hot the fire has to be so that the engine turns `goal` percent of its heat into work. */
  | { mode: 'engine'; cold: number; goal: number }
  /** How warm the water may be so that the heat pump still reaches a real gain of `goal`. */
  | { mode: 'pump'; cold: number; goal: number };

export interface InsulateTask {
  job: Job;
  start: number;
  solution: number;
}
export const RANGE = {
  thickness: { min: 1, max: 60, step: 0.5 },
  filling: { min: 0, max: 0, step: 1 },
  watts: { min: 0, max: 3000, step: 5 },
  engine: { min: 20, max: 1500, step: 5 },
  pump: { min: 20, max: 90, step: 1 },
} as const;
/** Shares that still count. */
const [U_MARGIN, WATT_MARGIN, HEAT_MARGIN] = [0.04, 0.05, 0.03];

export const fillingsOf = (job: Job) => (job.mode === 'filling' ? job.fillings : []);
/** What the chosen number gives: the U-value, the watts, or the share of work. */
export function outcomeOf({ job }: InsulateTask, value: number): number {
  switch (job.mode) {
    case 'thickness':
      return wallOf(job.filling, Math.max(0.5, value), 20, 0).u;
    case 'filling':
      return wallOf(job.fillings[value] ?? 'brick', job.centimetres, 20, 0).u;
    case 'watts':
      return wallOf(job.filling, job.centimetres, job.inside, job.outside).flow * job.area;
    case 'engine':
      return (bestFlows(value, job.cold)?.work ?? 0) / 100;
    case 'pump':
      return gainOf(bestFlows(value, job.cold) ?? { hot: 1, cold: 0, work: 1 }) * REAL_PUMP;
  }
}

export function checkInsulate(task: InsulateTask, value: number): Verdict {
  const { job } = task;
  const outcome = outcomeOf(task, value);
  switch (job.mode) {
    case 'thickness':
      return near(outcome, job.goal, U_MARGIN) ? 'right' : `thickness.${outcome > job.goal ? 'thin' : 'thick'}`;
    case 'filling':
      if (outcome > job.goal) {
        return 'filling.weak';
      }
      return value === task.solution ? 'right' : 'filling.strong';
    case 'watts':
      return near(value, outcome, WATT_MARGIN) ? 'right' : `watts.${value < outcome ? 'low' : 'high'}`;
    case 'engine':
      return near(outcome, job.goal, HEAT_MARGIN) ? 'right' : `engine.${outcome < job.goal ? 'cold' : 'hot'}`;
    case 'pump':
      return near(outcome, job.goal, HEAT_MARGIN) ? 'right' : `pump.${outcome < job.goal ? 'hot' : 'cold'}`;
  }
}

/** Solid materials only; a gap of air or a vacuum does not care how thick it is. */
const SOLIDS = FILLINGS.filter((filling) => filling !== 'air' && filling !== 'vacuum' && filling !== 'mirror');
/** Finds the number that hits the goal, by halving. `rising`: the outcome grows with the value. */
function hunt(aim: (value: number) => number, goal: number, from: number, to: number, rising: boolean): number {
  let [low, high] = [from, to];
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    [low, high] = aim(middle) > goal === rising ? [low, middle] : [middle, high];
  }
  return (low + high) / 2;
}

export function makeInsulate(level: Level, random: Random): InsulateTask {
  for (;;) {
    const task = [thickness, fillingTask, watts, engine, pump][level - 1]!(random);
    const { min, max, step } = RANGE[task.job.mode];
    const fits = task.job.mode === 'filling' || (task.solution >= min && task.solution <= max);
    if (fits && checkInsulate(task, task.solution) === 'right' && checkInsulate(task, task.start) !== 'right') {
      return { ...task, solution: Math.round(task.solution / step) * step };
    }
  }
}

function thickness(random: Random): InsulateTask {
  const filling = pick(random, SOLIDS);
  const goal = whole(random, 3, 16) / 10;
  const job = { mode: 'thickness', filling, goal } as const;
  const found = hunt((value) => wallOf(filling, value, 20, 0).u, goal, 1, 60, false);
  return { job, start: 1, solution: Math.round(found * 2) / 2 };
}
function fillingTask(random: Random): InsulateTask {
  const centimetres = whole(random, 2, 8) * 5;
  const sorted = SOLIDS.toSorted((one, other) => wallOf(other, centimetres, 20, 0).u - wallOf(one, centimetres, 20, 0).u);
  const goal = whole(random, 4, 14) / 10;
  const first = sorted.findIndex((one) => wallOf(one, centimetres, 20, 0).u <= goal);
  if (first <= 0) {
    return { job: { mode: 'filling', centimetres, goal, fillings: sorted }, start: 0, solution: -1 };
  }
  return { job: { mode: 'filling', centimetres, goal, fillings: sorted }, start: 0, solution: first };
}
function watts(random: Random): InsulateTask {
  const job = {
    mode: 'watts',
    filling: pick(random, SOLIDS),
    centimetres: whole(random, 2, 8) * 5,
    area: whole(random, 4, 30) * 5,
    inside: whole(random, 18, 24),
    outside: whole(random, -10, 8),
  } as const;
  return { job, start: 0, solution: Math.round(wallOf(job.filling, job.centimetres, job.inside, job.outside).flow * job.area) };
}
function engine(random: Random): InsulateTask {
  const cold = whole(random, 5, 30);
  const goal = whole(random, 3, 7) / 10;
  const job = { mode: 'engine', cold, goal } as const;
  return {
    job,
    start: RANGE.engine.min,
    solution: Math.round(hunt((value) => (bestFlows(value, cold)?.work ?? 0) / 100, goal, cold + 1, 1500, true)),
  };
}
function pump(random: Random): InsulateTask {
  const cold = whole(random, -10, 10);
  const goal = whole(random, 20, 50) / 10;
  const job = { mode: 'pump', cold, goal } as const;
  const found = hunt((value) => gainOf(bestFlows(value, cold) ?? { hot: 1, cold: 0, work: 1 }) * REAL_PUMP, goal, cold + 1, 90, false);
  return { job, start: RANGE.pump.max, solution: Math.round(found) };
}
