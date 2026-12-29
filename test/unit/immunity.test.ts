// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ILLNESSES, PEOPLE, spread, threshold } from '@/immunity/herd';
import { clearedOn, infect, levelOf, momentAt } from '@/immunity/infection';

const most = (moments: ReturnType<typeof infect>) => Math.max(...moments.map(({ viruses }) => viruses));

describe('an infection', () => {
  it('needs days for the first antibodies', () => {
    const first = infect('first');
    expect(momentAt(first, 3).antibodies).toBeLessThan(0.05);
    expect(momentAt(first, 7).antibodies).toBeGreaterThan(0.3);
    expect(clearedOn(first)).toBeGreaterThan(7);
  });

  it('is short and mild with memory and does not end without antibodies', () => {
    const [first, memory] = [infect('first'), infect('memory')];
    expect(clearedOn(memory)!).toBeLessThan(clearedOn(first)! - 2);
    expect(most(memory)).toBeLessThan(most(first) / 100);
    expect(clearedOn(infect('innate'))).toBeUndefined();
    expect(levelOf(most(first))).toBeLessThanOrEqual(1);
  });
});

describe('a town', () => {
  const fallIll = (reproduction: number, share: number) => {
    const sizes = Array.from(
      { length: 20 },
      (_, seed) => spread(reproduction, share, seed).round.filter((round) => round < Infinity).length,
    );
    return sizes.reduce((sum, size) => sum + size, 0) / sizes.length;
  };

  it('has the known thresholds', () => {
    expect(threshold(12)).toBeCloseTo(0.92, 2);
    expect(threshold(18)).toBeCloseTo(0.94, 2);
    expect(threshold(ILLNESSES.influenza)).toBeCloseTo(0.23, 2);
  });

  it('is protected above the threshold and not below', () => {
    expect(fallIll(ILLNESSES.measles, 0)).toBeGreaterThan(PEOPLE * 0.99);
    expect(fallIll(ILLNESSES.measles, 0.5)).toBeGreaterThan(PEOPLE * 0.45);
    expect(fallIll(ILLNESSES.measles, 0.97)).toBeLessThan(15);
    expect(fallIll(ILLNESSES.influenza, 0.5)).toBeLessThan(25);
  });

  it('never makes immune people ill', () => {
    const { immune, round } = spread(15, 0.6, 3);
    expect(immune.filter(Boolean).length).toBeCloseTo(PEOPLE * 0.6, -1);
    immune.forEach((protectedOne, i) => expect(protectedOne && round[i]! < Infinity).toBe(false));
  });
});
