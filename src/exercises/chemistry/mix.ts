import { type AcidId, phOf } from '@/acids/acids';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export interface Liquid {
  acid: AcidId;
  /** What is in the beaker; the other one can be poured in. */
  first: 'acid' | 'base';
  ml: number;
  /** mol/l */
  strength: number;
}
/** What has been added, in ml. */
export interface Added {
  water: number;
  other: number;
}

export interface MixTask {
  liquid: Liquid;
  free: keyof Added;
  /** mol/l of what is poured in. */
  otherStrength: number;
  most: number;
  step: number;
  goal: number;
  solution: Added;
}

const STRENGTHS = [0.01, 0.02, 0.05, 0.1, 0.2] as const;
export const MARGIN = 0.05;
export const NOTHING: Added = { water: 0, other: 0 };

export function phIn({ liquid, otherStrength }: Pick<MixTask, 'liquid' | 'otherStrength'>, { water, other }: Added): number {
  const volume = liquid.ml + water + other;
  const [first, second] = [(liquid.ml * liquid.strength) / volume, (other * otherStrength) / volume];
  return liquid.first === 'acid' ? phOf(liquid.acid, first, second) : phOf(liquid.acid, second, first);
}

export const checkMix = (task: MixTask, added: Added): Verdict => {
  const ph = phIn(task, added);
  return Math.abs(ph - task.goal) <= MARGIN ? 'right' : ph < task.goal ? 'low' : 'high';
};

/** Diluting, neutralising exactly, and stopping before or after that point; on the last level with a weak acid. */
export function makeMix(level: Level, random: Random): MixTask {
  for (;;) {
    const liquid: Liquid = {
      acid: level === 5 ? 'acetic' : 'hydrochloric',
      first: level === 1 || level === 5 ? 'acid' : pick(random, ['acid', 'base'] as const),
      ml: 5 * whole(random, 2, 10),
      strength: level === 1 ? 0.1 : pick(random, STRENGTHS),
    };
    const otherStrength = pick(random, STRENGTHS);
    /** ml that use up what is in the beaker. */
    const enough = (liquid.ml * liquid.strength) / otherStrength;
    const [most, step] = level <= 2 ? [990, 5] : [100, 1];
    const solution =
      level <= 2
        ? { water: 5 * whole(random, 4, 198), other: 0 }
        : { water: 0, other: level === 3 ? Math.round(enough) : whole(random, 2, most) };
    const task: MixTask = { liquid, free: level <= 2 ? 'water' : 'other', otherStrength, most, step, goal: 0, solution };
    task.goal = level === 3 ? 7 : Math.round(phIn(task, solution) * 100) / 100;
    const share = solution.other / enough;
    const fits =
      level <= 2 ||
      (enough >= 8 &&
        enough <= 90 &&
        (level === 3 || (level === 4 ? Math.abs(share - 1) > 0.15 && share > 0.3 : share > 0.12 && share < 0.88)));
    if (fits && checkMix(task, solution) === 'right' && checkMix(task, NOTHING) !== 'right') {
      return task;
    }
  }
}
