import { answerOf, type ConeId, CONES, type EyeId, LAMPS, type Rgb } from '@/senses/colour';
import { type Level, type Random, type Verdict, whole } from '../exercises';

/** A pure colour or the three lamps of a screen; brightness in percent. */
export type Mix = { kind: 'single'; length: number; strength: number } | { kind: 'screen'; lamps: [number, number, number] };

export interface MatchTask {
  eye: EyeId;
  goal: Mix;
  start: Mix;
  solution: Mix;
}
export const LENGTHS = { min: 440, max: 510 } as const;
/** Answers of the cones may differ by this much. */
const MARGIN = 0.02;

export const conesOf = (eye: EyeId): ConeId[] =>
  CONES.filter((cone) => !(eye === 'noLong' && cone === 'long') && !(eye === 'noMiddle' && cone === 'middle'));
/** How strongly a kind of cone answers, 0–1. */
export const answerTo = (cone: ConeId, mix: Mix) =>
  mix.kind === 'single'
    ? (answerOf(cone, mix) * mix.strength) / 100
    : answerOf(cone, { kind: 'screen', lamps: mix.lamps.map((lamp) => lamp / 100) as unknown as Rgb });

export function checkMatch({ eye, goal }: MatchTask, mix: Mix): Verdict {
  const off = conesOf(eye).map((cone) => ({ cone, by: answerTo(cone, mix) - answerTo(cone, goal) }));
  const worst = off.reduce((most, one) => (Math.abs(one.by) > Math.abs(most.by) ? one : most));
  return Math.abs(worst.by) <= MARGIN ? 'right' : `${worst.cone}.${worst.by > 0 ? 'more' : 'less'}`;
}

/** Answer of each kind of cone (rows) to each lamp at full power. */
const FULL = CONES.map((cone) =>
  LAMPS.map((_, i) => answerTo(cone, { kind: 'screen', lamps: LAMPS.map((__, k) => (k === i ? 100 : 0)) as [number, number, number] })),
);
/** Lamps in percent that give these answers; they may lie outside 0–100. */
export function lampsFor([long, middle, short]: Rgb): [number, number, number] {
  const [[a, b, c], [d, e, f], [, , i]] = FULL as unknown as [Rgb, Rgb, Rgb];
  // hardly anything but the blue lamp reaches the S cones, the rest is two lines with two unknowns
  const blue = short / i;
  const [left, right] = [long - c * blue, middle - f * blue];
  const size = a * e - b * d;
  return [((left * e - b * right) / size) * 100, ((a * right - left * d) / size) * 100, blue * 100];
}
/** A colour for the eyes of the reader: equal answers always give the same one. */
export function patchOf(eye: EyeId, mix: Mix): Rgb {
  const [long, middle, short] = CONES.map((cone) => answerTo(cone, mix)) as [number, number, number];
  const both = eye === 'noLong' ? middle : long;
  const lamps = lampsFor(eye === 'all' ? [long, middle, short] : [both, both, short]);
  return lamps.map((lamp) => Math.min(1, Math.max(0, lamp / 100))) as unknown as Rgb;
}

const fits = (lamps: readonly number[]) => lamps.every((lamp) => lamp >= 0 && lamp <= 100);

export function makeMatch(level: Level, random: Random): MatchTask {
  for (;;) {
    const task: MatchTask = {
      eye: 'all',
      goal: { kind: 'screen', lamps: [0, 0, 0] },
      start: { kind: 'screen', lamps: [50, 50, 50] },
      solution: { kind: 'screen', lamps: [0, 0, 0] },
    };
    if (level === 1 || level === 3) {
      task.goal = { kind: 'single', length: whole(random, 550, 610), strength: 5 * whole(random, 5, 14) };
      const lamps = lampsFor(CONES.map((cone) => answerTo(cone, task.goal)) as unknown as Rgb).map(Math.round) as [number, number, number];
      if (!fits(lamps)) {
        continue;
      }
      task.solution = { kind: 'screen', lamps };
      task.start = { kind: 'screen', lamps: [50, 50, 0] };
    } else if (level < 5) {
      const lamps = [1, 2, 3].map(() => whole(random, 5, 95)) as [number, number, number];
      task.goal = { kind: 'screen', lamps };
      task.solution = task.goal;
    } else {
      const solution = { kind: 'single', length: whole(random, 450, 498), strength: whole(random, 15, 95) } as const;
      task.eye = random() < 0.5 ? 'noLong' : 'noMiddle';
      const seen = task.eye === 'noLong' ? 'middle' : 'long';
      const blue = answerTo('short', solution) / FULL[2]![2]!;
      const row = FULL[CONES.indexOf(seen)]!;
      const lamps = [0, (answerTo(seen, solution) - blue * row[2]!) / row[1]!, blue].map((lamp) => Math.round(lamp * 100));
      if (!fits(lamps) || blue < 0.15) {
        continue;
      }
      task.goal = { kind: 'screen', lamps: lamps as [number, number, number] };
      task.solution = solution;
      task.start = { kind: 'single', length: 475, strength: 50 };
    }
    if (checkMatch(task, task.solution) === 'right' && checkMatch(task, task.start) !== 'right') {
      return task;
    }
  }
}
