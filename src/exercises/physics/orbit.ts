import { type Launch, type Outcome, outcomeOf } from '@/planets/launch';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

export type GoalId = 'nearest' | 'farthest' | 'year';
export interface OrbitTask {
  goals: { id: GoalId; value: number }[];
  /** The mass of the star can be chosen too. */
  star: boolean;
  start: Launch;
  solution: Launch;
}
export const SPEED = { min: 1, max: 80, step: 0.1 };
export const STAR = { min: 0.2, max: 3, step: 0.1 };
export const MARGIN = 0.04;

const GOALS: Record<Level, GoalId[][]> = {
  1: [['nearest', 'farthest']],
  2: [['farthest']],
  3: [['nearest']],
  4: [['year']],
  5: [
    ['farthest', 'year'],
    ['nearest', 'year'],
  ],
};
const tenths = (random: Random, from: number, to: number) => whole(random, from * 10, to * 10) / 10;

const meets = (goals: OrbitTask['goals'], outcome: Outcome) =>
  'year' in outcome && goals.every(({ id, value }) => near(outcome[id], value, MARGIN));

export function checkOrbit({ goals }: OrbitTask, launch: Launch): Verdict {
  const outcome = outcomeOf(launch);
  return outcome.kind === 'crash' || outcome.kind === 'escape' ? outcome.kind : meets(goals, outcome) ? 'right' : 'values';
}

export function makeOrbit(level: Level, random: Random): OrbitTask {
  for (;;) {
    const solution: Launch = { speed: tenths(random, 8, 72), star: level === 2 ? 1 : tenths(random, STAR.min, STAR.max) };
    const outcome = outcomeOf(solution);
    if (!('year' in outcome)) {
      continue;
    }
    const goals = pick(random, GOALS[level]).map((id) => ({ id, value: Number(outcome[id].toPrecision(3)) }));
    // a circle, or a clearly stretched way that neither grazes the star nor nearly leaves it
    const [{ id }] = goals as [OrbitTask['goals'][number]];
    const fits =
      level === 1
        ? outcome.farthest / outcome.nearest < 1.02
        : outcome.farthest < 5 &&
          outcome.nearest > 0.15 &&
          (level === 4 || (id === 'farthest' ? outcome.farthest > 1.2 : outcome.nearest < 0.85));
    const start: Launch = { speed: 20, star: level === 5 ? 1 : solution.star };
    const task: OrbitTask = { goals, star: level === 5, start, solution };
    if (fits && checkOrbit(task, solution) === 'right' && checkOrbit(task, start) !== 'right') {
      return task;
    }
  }
}
