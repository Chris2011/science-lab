import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import type { ExerciseId } from '@/topics/topics';
import { type Level, LEVELS } from './exercises';

/** Solved in a row on one level until the next one begins. */
export const ROW = 3;

export interface Standing {
  level: Level;
  /** Solved in a row on this level without looking at the solution. */
  row: number;
  /** Solved in all. */
  solved: number;
}

const count = (value: unknown) => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0);

/** How far someone has come with each kind of exercise. It stays in this browser and goes nowhere else. */
function training() {
  const stored = useStorage<Partial<Record<string, Standing>>>('exercises', {});

  /** What comes out of the storage may be from an older version or edited by hand. */
  function of(kind: ExerciseId): Standing {
    const found: Partial<Standing> | undefined = stored.value?.[kind];
    return { level: LEVELS.find((level) => level === found?.level) ?? 1, row: count(found?.row), solved: count(found?.solved) };
  }
  function set(kind: ExerciseId, standing: Standing) {
    stored.value = { ...stored.value, [kind]: standing };
  }

  /** Returns whether the next level begins. */
  function solve(kind: ExerciseId): boolean {
    const { level, row, solved } = of(kind);
    const next = LEVELS.find((one) => one === level + 1);
    const up = next !== undefined && row + 1 >= ROW;
    set(kind, { level: up ? next : level, row: up ? 0 : row + 1, solved: solved + 1 });
    return up;
  }
  const giveUp = (kind: ExerciseId) => set(kind, { ...of(kind), row: 0 });
  const choose = (kind: ExerciseId, level: Level) => set(kind, { ...of(kind), level, row: 0 });

  return { stored, of, solve, giveUp, choose };
}

export const useTraining = defineStore('training', training);
