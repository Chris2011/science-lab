import { describe, expect, it } from 'vitest';
import { clean, merge, same } from '@/account/merging';
import { EMPTY, type Standing } from '@/account/types';

const at = (level: number, row = 0, solved = 0): Standing => ({ level, row, solved });

describe('merging two copies of the progress', () => {
  it('keeps every solved question of both sides', () => {
    const here = { quiz: { atoms: [0, 2] }, exercises: {} };
    const there = { quiz: { atoms: [1, 2], cells: [0] }, exercises: {} };
    expect(merge(here, there).quiz).toEqual({ atoms: [0, 1, 2], cells: [0] });
  });

  it('takes the higher level, whichever side it is on', () => {
    const here = { quiz: {}, exercises: { aim: at(3), build: at(1) } };
    const there = { quiz: {}, exercises: { aim: at(1), float: at(4) } };
    const merged = merge(here, there).exercises;
    expect([merged.aim?.level, merged.build?.level, merged.float?.level]).toEqual([3, 1, 4]);
  });

  it('drops the row of the side that is a level behind, because it was counted elsewhere', () => {
    const ahead = { quiz: {}, exercises: { aim: at(3, 1, 9) } };
    const behind = { quiz: {}, exercises: { aim: at(2, 2, 7) } };
    expect(merge(ahead, behind).exercises.aim).toEqual(at(3, 1, 9));
  });

  it('keeps the longer row when both are on the same level', () => {
    const a = { quiz: {}, exercises: { aim: at(2, 1, 5) } };
    const b = { quiz: {}, exercises: { aim: at(2, 2, 4) } };
    expect(merge(a, b).exercises.aim).toEqual(at(2, 2, 5));
  });

  it('never loses what one side has and the other does not know', () => {
    const mine = { quiz: { atoms: [5] }, exercises: { aim: at(2, 1, 4) } };
    expect(merge(mine, EMPTY)).toEqual(mine);
    expect(merge(EMPTY, mine)).toEqual(mine);
  });

  it('gives the same answer whichever way round it is asked', () => {
    const a = { quiz: { atoms: [0, 3] }, exercises: { aim: at(2, 1, 6) } };
    const b = { quiz: { atoms: [3, 7], cells: [1] }, exercises: { aim: at(5, 0, 2), float: at(1, 1, 1) } };
    expect(merge(a, b)).toEqual(merge(b, a));
  });
});

describe('telling two copies apart', () => {
  it('sees through a different order', () => {
    expect(same({ quiz: { a: [2, 1] }, exercises: {} }, { quiz: { a: [1, 2] }, exercises: {} })).toBe(true);
  });

  it('notices one solved question more', () => {
    expect(same({ quiz: { a: [1] }, exercises: {} }, { quiz: { a: [1, 2] }, exercises: {} })).toBe(false);
  });

  it('notices a longer row on the same level', () => {
    expect(same({ quiz: {}, exercises: { aim: at(2, 1) } }, { quiz: {}, exercises: { aim: at(2, 2) } })).toBe(false);
  });
});

describe('cleaning what came from outside', () => {
  it('drops anything that is not of the expected shape', () => {
    expect(clean(null)).toEqual(EMPTY);
    expect(clean('nonsense')).toEqual(EMPTY);
    expect(clean({ quiz: 7, exercises: [] })).toEqual(EMPTY);
  });

  it('throws away a question that is not a whole number', () => {
    expect(clean({ quiz: { a: [1, 'two', -3, 2.5, 4] } }).quiz).toEqual({ a: [1, 4] });
  });

  it('throws away a standing that is missing a number or has a wrong one', () => {
    const found = clean({ exercises: { good: at(2, 1, 5), half: { level: 2 }, bad: { level: 0, row: 0, solved: 0 } } });
    expect(Object.keys(found.exercises)).toEqual(['good']);
  });

  it('keeps what is sound', () => {
    const sound = { quiz: { atoms: [0, 1] }, exercises: { aim: at(2, 1, 7) } };
    expect(clean(sound)).toEqual(sound);
  });
});
