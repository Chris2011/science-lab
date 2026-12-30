import { leftAfter, type WayId, WAYS, worksOn } from '@/microbes/defence';
import { DOUBLES, grow, newDish, ROOM, START } from '@/microbes/growth';
import { AT, BURST, STEPS, type StepId } from '@/microbes/phage';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** Each task asks for one number or one choice about microbes. */
export type Job =
  /** How many cells there are after so many minutes, as a power of ten. */
  | { mode: 'count'; minutes: number }
  /** How long it takes to get from `from` to `to` cells, in minutes. */
  | { mode: 'time'; from: number; to: number }
  /** How much medicine it takes so that the dish is smaller after five hours than it started. */
  | { mode: 'drug' }
  /** Which way gets rid of this kind; the list is in `ways`. */
  | { mode: 'way'; bug: 'bacterium' | 'virus'; ways: WayId[] }
  /** How many viruses there are after so many rounds, as a power of ten. */
  | { mode: 'spread'; rounds: number };

export interface CultureTask {
  job: Job;
  start: number;
  solution: number;
}
export const RANGE = {
  count: { min: 3, max: 12, step: 0.1 },
  time: { min: 0, max: 600, step: 5 },
  drug: { min: 0, max: 300, step: 10 },
  spread: { min: 2, max: 14, step: 0.1 },
} as const;
/** How near the power of ten and the time have to be. */
const [POWERS, MINUTES] = [0.25, 25];

export const waysOf = (job: Job) => (job.mode === 'way' ? job.ways : []);
/** Cells after so many minutes in a dish with nothing in it. */
export const cellsAfter = (minutes: number) => grow(newDish(), minutes).alive;
/** Viruses after so many rounds. */
export const virusesAfter = (rounds: number) => BURST ** rounds;

export function checkCulture(task: CultureTask, value: number): Verdict {
  const { job } = task;
  switch (job.mode) {
    case 'count': {
      const right = Math.log10(cellsAfter(job.minutes));
      return Math.abs(value - right) <= POWERS ? 'right' : `count.${value < right ? 'low' : 'high'}`;
    }
    case 'time': {
      const right = task.solution;
      return Math.abs(value - right) <= MINUTES ? 'right' : `time.${value < right ? 'short' : 'long'}`;
    }
    case 'drug': {
      const after = grow(newDish(value / 100), 300).alive;
      if (after > START) {
        return 'drug.low';
      }
      // it must not be more than it takes
      return value <= task.solution + 20 ? 'right' : 'drug.high';
    }
    case 'way': {
      const picked = job.ways[value]!;
      return worksOn(picked, job.bug) ? (value === task.solution ? 'right' : 'way.other') : 'way.useless';
    }
    case 'spread': {
      const right = Math.log10(virusesAfter(job.rounds));
      return near(value, right, 0.08) ? 'right' : `spread.${value < right ? 'low' : 'high'}`;
    }
  }
}

export function makeCulture(level: Level, random: Random): CultureTask {
  for (;;) {
    const task = [count, time, drug, wayTask, spread][level - 1]!(random);
    const span = RANGE[task.job.mode as keyof typeof RANGE];
    const { min, max } = span ?? { min: 0, max: task.solution };
    if (
      task.solution >= min &&
      task.solution <= max &&
      checkCulture(task, task.solution) === 'right' &&
      checkCulture(task, task.start) !== 'right'
    ) {
      return task;
    }
  }
}

function count(random: Random): CultureTask {
  const minutes = whole(random, 2, 9) * 40;
  return { job: { mode: 'count', minutes }, start: RANGE.count.min, solution: Math.round(Math.log10(cellsAfter(minutes)) * 10) / 10 };
}
function time(random: Random): CultureTask {
  const [from, to] = [10 ** whole(random, 3, 4), 10 ** whole(random, 6, 8)];
  // walk the dish forward until it is there
  let minutes = 0;
  while (cellsAfter(minutes) < to && minutes < 600) {
    minutes += 5;
  }
  let started = 0;
  while (cellsAfter(started) < from && started < 600) {
    started += 5;
  }
  return { job: { mode: 'time', from, to }, start: 0, solution: minutes - started };
}
function drug(_random: Random): CultureTask {
  const steps = Array.from({ length: 31 }, (_, i) => i * 10);
  const enough = steps.find((value) => grow(newDish(value / 100), 300).alive < START) ?? 300;
  return { job: { mode: 'drug' }, start: 0, solution: enough };
}
function wayTask(random: Random): CultureTask {
  const bug = pick(random, ['bacterium', 'virus'] as const);
  // a vaccination guards beforehand and does not get rid of anything, so it is left out
  const ways = WAYS.filter((one) => one !== 'vaccine');
  const works = ways.filter((one) => worksOn(one, bug));
  const wanted = works.reduce((best, one) => (leftAfter(one, bug) < leftAfter(best, bug) ? one : best));
  return { job: { mode: 'way', bug, ways }, start: ways.indexOf('none'), solution: ways.indexOf(wanted) };
}
function spread(random: Random): CultureTask {
  const rounds = whole(random, 1, 5);
  return { job: { mode: 'spread', rounds }, start: RANGE.spread.min, solution: Math.round(Math.log10(virusesAfter(rounds)) * 10) / 10 };
}
/** What the tasks lean on, for the texts beside them. */
export const FACTS = { doubles: DOUBLES, room: ROOM, start: START, burst: BURST, steps: STEPS, at: AT } as const;
export type { StepId };
