import { type Level, LEVELS } from '@/exercises/exercises';
import { type Standing as Trained, useTraining } from '@/exercises/progress';
import { useProgress } from '@/topics/progress';
import type { Result } from '@/shared/errors';
import { clean, merge, same } from './merging';
import { load, save } from './store';
import type { Saved } from './types';

/**
 * Brings the two copies together: what this browser holds and what the server holds are merged, and both
 * sides end up with the result. The browser is written first, so the page is right even if the server is
 * away (ADR-009).
 */
export async function sync(userId: string): Promise<Result<Saved>> {
  const here = read();
  const there = await load(userId);
  if (!there.ok) {
    return there;
  }

  const merged = merge(here, there.value);
  write(merged);

  if (same(merged, there.value)) {
    return { ok: true, value: merged };
  }
  const written = await save(userId, merged);
  return written.ok ? { ok: true, value: merged } : written;
}

/** What this browser holds, in the shape that travels. */
export function read(): Saved {
  return clean({ quiz: useProgress().stored, exercises: useTraining().stored });
}

/**
 * Puts a merged copy back into this browser. A level the server does not know – from a newer version, or
 * tampered with – is pulled back to one this build has.
 */
export function write(saved: Saved): void {
  const exercises: Record<string, Trained> = {};
  for (const [kind, standing] of Object.entries(saved.exercises)) {
    exercises[kind] = { ...standing, level: asLevel(standing.level) };
  }
  useProgress().stored = saved.quiz;
  useTraining().stored = exercises;
}

const asLevel = (level: number): Level => LEVELS.find((one) => one === level) ?? 1;
