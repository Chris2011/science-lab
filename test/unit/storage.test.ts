import { beforeEach, expect, test } from 'vitest';
import { clearProgress, hasProgress, KEPT, PROGRESS } from '@/settings/storage';

beforeEach(() => localStorage.clear());

test('an empty browser has nothing to clear', () => {
  expect(hasProgress(localStorage)).toBe(false);
  localStorage.setItem(KEPT.quiz, '{}');
  expect(hasProgress(localStorage)).toBe(false);
});

test('clearing takes the progress and leaves the settings', () => {
  localStorage.setItem(KEPT.quiz, JSON.stringify({ leaf: [0, 1] }));
  localStorage.setItem(KEPT.exercises, JSON.stringify({ build: { level: 3, row: 1, solved: 7 } }));
  localStorage.setItem(KEPT.level, 'advanced');
  localStorage.setItem(KEPT.locale, 'de');
  localStorage.setItem(KEPT.theme, 'dark');
  expect(hasProgress(localStorage)).toBe(true);

  expect(clearProgress(localStorage).toSorted()).toEqual([...PROGRESS].toSorted());
  expect(hasProgress(localStorage)).toBe(false);
  expect(localStorage.getItem(KEPT.quiz)).toBeNull();
  expect(localStorage.getItem(KEPT.exercises)).toBeNull();
  // the settings are not progress and stay
  expect(localStorage.getItem(KEPT.level)).toBe('advanced');
  expect(localStorage.getItem(KEPT.locale)).toBe('de');
  expect(localStorage.getItem(KEPT.theme)).toBe('dark');
});

test('clearing twice is no error and reports only what was there', () => {
  localStorage.setItem(KEPT.quiz, JSON.stringify({ leaf: [0] }));
  expect(clearProgress(localStorage)).toEqual(['quiz']);
  expect(clearProgress(localStorage)).toEqual([]);
});
