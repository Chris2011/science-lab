import { type Conditions, pairsInBalance, ratioOf } from '@/equilibrium/flask';
import { type Level, type Random, type Verdict, whole } from '../exercises';

/** The brown gas in its flask: °C, room in percent, and halves (a pair counts as two). */
export interface Filling {
  celsius: number;
  room: number;
  halves: number;
}
export type Knob = keyof Filling;
export interface Counts {
  singles: number;
  pairs: number;
}

export interface ShiftTask {
  free: Knob[];
  goal: Counts;
  /** What the flask was in balance with before the task began. */
  before: Filling;
  start: Filling;
  solution: Filling;
}

export const RANGE = { celsius: [0, 100], room: [30, 100], halves: [60, 240] } as const satisfies Record<Knob, readonly [number, number]>;
/** So many pairs or single ones beside the goal still count. */
const MARGIN: Counts = { pairs: 1, singles: 3 };
/** Tasks start at least this many pairs away from their goal. */
const APART = 5;

export const conditionsOf = ({ celsius, room }: Filling): Conditions => ({ celsius, volume: room / 100 });
export function balanceOf(filling: Filling): Counts {
  const pairs = Math.round(pairsInBalance(filling.halves, conditionsOf(filling)));
  return { pairs, singles: filling.halves - 2 * pairs };
}

export function checkShift({ goal }: ShiftTask, filling: Filling): Verdict {
  const { pairs, singles } = balanceOf(filling);
  if (Math.abs(pairs - goal.pairs) > MARGIN.pairs) {
    return pairs < goal.pairs ? 'few' : 'many';
  }
  return Math.abs(singles - goal.singles) > MARGIN.singles ? 'singles' : 'right';
}

const FREE: Record<Level, Knob[]> = { 1: ['celsius'], 2: ['room'], 3: ['room'], 4: ['halves'], 5: ['room', 'halves'] };
/** In the cold nearly everything is paired whatever one does. */
const warm = (random: Random) => whole(random, 9, 20) * 5;

export function makeShift(level: Level, random: Random): ShiftTask {
  for (;;) {
    const solution: Filling = {
      celsius: level === 1 ? whole(random, 5, 100) : warm(random),
      room: level === 1 ? 100 : whole(random, 30, 100),
      halves: level > 3 ? 2 * whole(random, 40, 115) : 140,
    };
    const start: Filling = { ...solution };
    for (const knob of FREE[level]) {
      start[knob] = { celsius: 25, room: 100, halves: 140 }[knob];
    }
    let before = start;
    if (level === 3) {
      // another temperature first; the room has to make up for the change
      before = { ...solution, celsius: warm(random), room: whole(random, 30, 100) };
      const room = (before.room * ratioOf({ celsius: before.celsius, volume: 1 })) / ratioOf({ celsius: solution.celsius, volume: 1 });
      if (room < RANGE.room[0] || room > RANGE.room[1]) {
        continue;
      }
      solution.room = Math.round(room);
      start.room = before.room;
    }
    const goal = balanceOf(level === 3 ? before : solution);
    const task: ShiftTask = { free: FREE[level], goal, before, start, solution };
    if (goal.pairs >= 8 && Math.abs(balanceOf(start).pairs - goal.pairs) >= APART && checkShift(task, solution) === 'right') {
      return task;
    }
  }
}
