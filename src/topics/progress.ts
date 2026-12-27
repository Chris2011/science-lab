import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { QUESTIONS } from './quiz';

/** Which quiz questions were answered right, per topic. It stays in this browser and goes nowhere else. */
function progress() {
  const stored = useStorage<Record<string, number[]>>('quiz', {});

  /** The solved questions of a topic. What comes out of the storage may be from an older version or edited by hand. */
  function solved(topic: string): number[] {
    const found: unknown = stored.value?.[topic];
    return Array.isArray(found) ? Array.from({ length: QUESTIONS }, (_, i) => i).filter((i) => found.includes(i)) : [];
  }

  function solve(topic: string, question: number) {
    stored.value = { ...stored.value, [topic]: [...new Set([...solved(topic), question])] };
  }

  return { stored, solved, solve };
}

export const useProgress = defineStore('progress', progress);
