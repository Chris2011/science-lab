import { type NuclideId, NUCLIDES, type UnitId } from '@/radioactivity/decay';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

export const THINGS = ['wood', 'bone', 'cloth'] as const;
/** What has been measured, and how the age follows from it. */
export type Finding =
  /** Clicks of the counter in one hour. `background` comes from the surroundings and is in both numbers. */
  | { mode: 'clicks'; thing: (typeof THINGS)[number]; fresh: number; now: number; background: number }
  /** Share that is left of several nuclides, 0–1. */
  | { mode: 'shares'; left: Record<NuclideId, number> }
  /** Lead atoms for each uranium atom. */
  | { mode: 'lead'; ratio: number };

export interface DateTask {
  finding: Finding;
  /** The nuclide can be chosen. */
  choice: boolean;
  start: Dating;
  solution: Dating;
}
export interface Dating {
  nuclide: NuclideId;
  /** Age in half-lives of that nuclide. */
  halves: number;
}
export const MOST_HALVES = 6;
export const STEP = 0.01;
export const NUCLIDE_IDS = Object.keys(NUCLIDES) as NuclideId[];

const HOURS: Record<UnitId, number> = { hours: 1, days: 24, years: 8766, billionYears: 8766e9 };
export const hoursOf = ({ nuclide, halves }: Dating) => halves * NUCLIDES[nuclide].half * HOURS[NUCLIDES[nuclide].unit];
/** Share of a nuclide that is left after some hours. */
export const leftAfter = (nuclide: NuclideId, hours: number) => 2 ** (-hours / hoursOf({ nuclide, halves: 1 }));
/** With less nothing can be counted any more, with more nothing has happened yet. */
const useful = (share: number) => share > 0.01 && share < 0.98;

export function checkDate({ finding, solution }: DateTask, dating: Dating): Verdict {
  if (finding.mode === 'shares' && !useful(finding.left[dating.nuclide])) {
    return 'nuclide';
  }
  const [age, right] = [hoursOf(dating), hoursOf(solution)];
  // very young things: a few hundredths of a half-life cannot be told apart
  if (near(age, right, 0.04) || Math.abs(age - right) <= 0.03 * hoursOf({ ...dating, halves: 1 })) {
    return 'right';
  }
  return age < right ? 'young' : 'old';
}

export function makeDate(level: Level, random: Random): DateTask {
  for (;;) {
    const nuclide = level === 3 ? pick(random, NUCLIDE_IDS) : level === 5 ? 'uranium' : 'carbon';
    const halves = level === 1 ? whole(random, 1, 5) : whole(random, 15, level === 5 ? 100 : 450) / 100;
    const solution: Dating = { nuclide, halves };
    const task: DateTask = {
      finding: findingOf(level, solution, random),
      choice: level === 3,
      start: { nuclide: 'carbon', halves: 0 },
      solution,
    };
    if (level === 5) {
      task.start.nuclide = 'uranium';
    }
    if (checkDate(task, solution) === 'right') {
      return task;
    }
  }
}

function findingOf(level: Level, solution: Dating, random: Random): Finding {
  if (level === 5) {
    return { mode: 'lead', ratio: Number((2 ** solution.halves - 1).toPrecision(3)) };
  }
  if (level === 3) {
    const hours = hoursOf(solution);
    return { mode: 'shares', left: Object.fromEntries(NUCLIDE_IDS.map((id) => [id, leftAfter(id, hours)])) as Record<NuclideId, number> };
  }
  const fresh = 160 * whole(random, 5, 12);
  const background = level === 4 ? 10 * whole(random, 6, 30) : 0;
  return {
    mode: 'clicks',
    thing: pick(random, THINGS),
    fresh: fresh + background,
    now: Math.round(fresh * 2 ** -solution.halves) + background,
    background,
  };
}
