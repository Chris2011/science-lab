import { type Picture, pictureOf } from '@/light/optics';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** All lengths in cm; `focal` is negative for a lens that spreads light. */
export interface Bench {
  /** From the candle to the first lens. */
  object: number;
  focal: number;
  /** From the last lens to the screen. */
  screen: number;
  second?: { gap: number; focal: number };
}
export type Knob = 'object' | 'screen' | 'focal' | 'gap';

export interface LensTask {
  free: Knob[];
  /** Candle and screen stand still and only the lens moves. */
  total?: number;
  goal: {
    /** Compared to the candle; negative = upside down. */
    size?: number;
    than?: 'bigger' | 'smaller';
    /** The picture has to be on the screen. */
    screen: boolean;
  };
  start: Bench;
  solution: Bench;
}

export const RANGE = { object: [5, 100], screen: [5, 200], gap: [10, 150], focal: [5, 40] } as const satisfies Record<
  Knob,
  readonly [number, number]
>;
const SIZE_MARGIN = 0.05;
/** cm beside the sharp place that still count, near and far away. */
const sharpWithin = (distance: number) => Math.max(1, distance * 0.02);

/** Where the light meets behind the last lens. */
export function pictureIn({ object, focal, second }: Bench): Picture | null {
  const first = pictureOf(object, focal);
  if (!first || !second) {
    return first;
  }
  // the picture of the first lens is what the second one looks at
  const left = second.gap - first.distance;
  const last = left === 0 ? null : pictureOf(left, second.focal);
  return last && { distance: last.distance, size: first.size * last.size };
}
export const screenOf = ({ total }: LensTask, bench: Bench) => (total === undefined ? bench.screen : total - bench.object);
/** With the screen where it really is. */
export const benchOf = (task: LensTask, bench: Bench): Bench => ({ ...bench, screen: screenOf(task, bench) });

export function checkLens(task: LensTask, chosen: Bench): Verdict {
  const bench = benchOf(task, chosen);
  const { goal } = task;
  const picture = pictureIn(bench);
  if (!picture) {
    return 'none';
  }
  if (goal.screen) {
    if (picture.distance < 0) {
      return 'none';
    }
    if (Math.abs(bench.screen - picture.distance) > sharpWithin(picture.distance)) {
      return 'blurred';
    }
  }
  if (goal.than && (Math.abs(picture.size) > 1 ? 'bigger' : 'smaller') !== goal.than) {
    return 'than';
  }
  if (goal.size !== undefined && !near(picture.size, goal.size, SIZE_MARGIN)) {
    return Math.sign(picture.size) === Math.sign(goal.size) ? 'size' : 'turned';
  }
  return 'right';
}

const FREE: Record<Level, Knob[]> = { 1: ['screen'], 2: ['object', 'screen'], 3: ['object'], 4: ['focal'], 5: ['gap', 'screen'] };

export function makeLens(level: Level, random: Random): LensTask {
  for (;;) {
    const focal = level === 4 ? pick(random, [1, -1]) * whole(random, 8, 35) : whole(random, 8, 25);
    const solution: Bench = {
      object: whole(random, 8, 90),
      focal,
      screen: RANGE.screen[0],
      ...(level === 5 && { second: { gap: whole(random, 30, 140), focal: whole(random, 8, 25) } }),
    };
    const first = pictureOf(solution.object, focal);
    const picture = pictureIn(solution);
    const goodSize =
      picture && Math.abs(picture.size) >= 0.3 && Math.abs(picture.size) <= 3.2 && Math.abs(Math.abs(picture.size) - 1) > 0.15;
    if (!goodSize || !first) {
      continue;
    }
    const real = picture.distance > 0 && first.distance > 0 && (!solution.second || solution.second.gap > first.distance + 5);
    // the light must not miss the second lens
    if (solution.second && solution.second.gap > Math.min(3 * solution.object, 4 * focal)) {
      continue;
    }
    if (level === 4 ? picture.distance > 0 : !real || picture.distance > 150 || picture.distance < 8) {
      continue;
    }
    if (level !== 4) {
      solution.screen = Math.round(picture.distance);
    }
    const goal: LensTask['goal'] = {
      screen: level !== 4,
      ...(level === 3 && { than: Math.abs(picture.size) > 1 ? 'bigger' : 'smaller' }),
      ...((level === 2 || level > 3) && { size: Number(picture.size.toPrecision(2)) }),
    };
    const start: Bench = {
      ...solution,
      ...(FREE[level].includes('object') && { object: 50 }),
      ...(level !== 4 && { screen: 50 }),
      ...(level === 4 && { focal: 20 }),
      ...(solution.second && { second: { ...solution.second, gap: 50 } }),
    };
    const task: LensTask = { free: FREE[level], ...(level === 3 && { total: solution.object + solution.screen }), goal, start, solution };
    if (level === 3) {
      start.object = Math.round(task.total! / 3);
    }
    if (checkLens(task, solution) === 'right' && checkLens(task, start) !== 'right') {
      return task;
    }
  }
}
