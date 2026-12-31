import { EMPTY, type Saved, type Standing } from './types';

/**
 * Progress here only ever grows: a solved question stays solved, a level reached stays reached. So two
 * copies are merged by taking everything from both – union for the questions, the higher one for the
 * levels. No clock and no last-writer-wins, so nothing is lost when two devices were used offline
 * (ADR-009).
 */
export function merge(a: Saved, b: Saved): Saved {
  const quiz: Record<string, number[]> = {};
  for (const topic of new Set([...Object.keys(a.quiz), ...Object.keys(b.quiz)])) {
    quiz[topic] = [...new Set([...(a.quiz[topic] ?? []), ...(b.quiz[topic] ?? [])])].toSorted((x, y) => x - y);
  }

  const exercises: Record<string, Standing> = {};
  for (const kind of new Set([...Object.keys(a.exercises), ...Object.keys(b.exercises)])) {
    exercises[kind] = better(a.exercises[kind], b.exercises[kind]);
  }

  return { quiz, exercises };
}

/**
 * The further of two standings. A higher level always wins; on the same level the longer row and the
 * larger count win, so nothing a device did offline is thrown away.
 */
function better(a: Standing | undefined, b: Standing | undefined): Standing {
  const one = a ?? { level: 1, row: 0, solved: 0 };
  const two = b ?? { level: 1, row: 0, solved: 0 };
  const level = Math.max(one.level, two.level);
  const rowOf = (s: Standing) => (s.level === level ? s.row : 0);
  return { level, row: Math.max(rowOf(one), rowOf(two)), solved: Math.max(one.solved, two.solved) };
}

/** Whether the two hold the same thing, so nothing need be sent. */
export function same(a: Saved, b: Saved): boolean {
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
}

/** The same content in a fixed order, so two copies can be compared as text. */
function sorted(s: Saved): Saved {
  const quiz: Record<string, number[]> = {};
  for (const k of Object.keys(s.quiz).toSorted()) {
    quiz[k] = (s.quiz[k] ?? []).toSorted((x, y) => x - y);
  }
  const exercises: Record<string, Standing> = {};
  for (const k of Object.keys(s.exercises).toSorted()) {
    const one = s.exercises[k];
    if (one) {
      exercises[k] = { level: one.level, row: one.row, solved: one.solved };
    }
  }
  return { quiz, exercises };
}

/**
 * What came back from the server or out of the browser may be from an older version, or edited by hand.
 * Anything that is not of the expected shape is dropped rather than trusted.
 */
export function clean(found: unknown): Saved {
  if (typeof found !== 'object' || found === null) {
    return EMPTY;
  }
  const raw = found as Record<string, unknown>;

  const quiz: Record<string, number[]> = {};
  if (typeof raw.quiz === 'object' && raw.quiz !== null) {
    for (const [topic, value] of Object.entries(raw.quiz as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        quiz[topic] = value.filter((n): n is number => Number.isInteger(n) && n >= 0);
      }
    }
  }

  const exercises: Record<string, Standing> = {};
  if (typeof raw.exercises === 'object' && raw.exercises !== null) {
    for (const [kind, value] of Object.entries(raw.exercises as Record<string, unknown>)) {
      const standing = asStanding(value);
      if (standing) {
        exercises[kind] = standing;
      }
    }
  }

  return { quiz, exercises };
}

/** A standing, or nothing at all if any of its three numbers is missing or not a whole number. */
function asStanding(value: unknown): Standing | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  const whole = (n: unknown, least: number) => (Number.isInteger(n) && (n as number) >= least ? (n as number) : null);
  const level = whole(raw.level, 1);
  const row = whole(raw.row, 0);
  const solved = whole(raw.solved, 0);
  return level !== null && row !== null && solved !== null ? { level, row, solved } : null;
}
