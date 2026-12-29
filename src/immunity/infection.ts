export const COURSES = ['first', 'memory', 'innate'] as const;
export type CourseId = (typeof COURSES)[number];
/** Days the picture covers. */
export const DAYS = 21;
const PER_DAY = 48;

export interface Moment {
  /** Viruses, compared with the few that came in (at the start 100). */
  readonly viruses: number;
  /** Fast defence that everyone is born with, 0–1. */
  readonly innate: number;
  /** Cells that make fitting antibodies, 0–1. */
  readonly cells: number;
  /** Fitting antibodies, 0–1 and above. */
  readonly antibodies: number;
}

const ROOM = 1e7;
/** Cells and antibodies there at the start; memory cells are left from an illness or a vaccination. */
const START: Record<CourseId, Pick<Moment, 'cells' | 'antibodies'>> = {
  first: { cells: 0.0005, antibodies: 0 },
  memory: { cells: 0.15, antibodies: 0.6 },
  innate: { cells: 0, antibodies: 0 },
};

/**
 * One infection as a chain of moments. A strongly simplified model of virus, innate and adaptive defence; its rates are
 * chosen so that the adaptive one takes the 4 to 7 days it takes in reality. Not the course of a certain illness.
 */
export function infect(course: CourseId): Moment[] {
  const step = 1 / PER_DAY / 10;
  let now: Moment = { viruses: 100, innate: 0.05, ...START[course] };
  const moments = [now];
  for (let i = 1; i <= DAYS * PER_DAY * 10; i++) {
    const { viruses, innate, cells, antibodies } = now;
    const alarm = viruses / (viruses + 1e4);
    const growth = 4.2 * (1 - viruses / ROOM) - 3.6 * innate - 7 * antibodies;
    const next = viruses * Math.exp(growth * step);
    now = {
      viruses: next < 1 ? 0 : next,
      innate: innate + (3 * alarm * (1 - innate) - 0.8 * (innate - 0.05)) * step,
      cells: cells + (1.7 * alarm * cells * (1 - cells) - (1 - alarm) * 0.12 * Math.max(0, cells - START.memory.cells)) * step,
      antibodies: antibodies + (0.7 * cells - 0.12 * antibodies) * step,
    };
    if (i % 10 === 0) {
      moments.push(now);
    }
  }
  return moments;
}

export const momentAt = (moments: Moment[], day: number) => moments[Math.min(moments.length - 1, Math.round(day * PER_DAY))]!;
/** 0–1 for the drawing: each tenfold is an equal step. */
export const levelOf = (viruses: number) => Math.log10(Math.max(1, viruses)) / Math.log10(ROOM);
/** The first day without any virus. */
export function clearedOn(moments: Moment[]): number | undefined {
  const i = moments.findIndex(({ viruses }) => viruses === 0);
  return i < 0 ? undefined : i / PER_DAY;
}
