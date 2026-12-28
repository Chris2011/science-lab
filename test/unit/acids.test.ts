// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ACID_ML, INDICATORS, kindOf, phAfter, SAMPLES, shareOf, timesNeutral } from '@/acids/acids';
import { ballsAt } from '@/acids/beakerScene';

describe('acids and bases', () => {
  it('knows the pH of the pure acids', () => {
    expect(phAfter('hydrochloric', 0)).toBeCloseTo(1, 3);
    // the known approximation (pKa − log c) / 2
    expect(phAfter('acetic', 0)).toBeCloseTo((4.756 + 1) / 2, 1);
  });

  it('is neutral at the end point only with the strong acid', () => {
    expect(phAfter('hydrochloric', ACID_ML)).toBeCloseTo(7, 3);
    // same strength on both sides, so acetate is left over at half of it
    expect(phAfter('acetic', ACID_ML)).toBeCloseTo(7 + (4.756 + Math.log10(0.05)) / 2, 1);
  });

  it('has the pKa where half of the weak acid is used up', () => {
    expect(phAfter('acetic', ACID_ML / 2)).toBeCloseTo(4.756, 1);
  });

  it('only ever rises when base is added', () => {
    for (const acid of ['hydrochloric', 'acetic'] as const) {
      const curve = Array.from({ length: 81 }, (_, i) => phAfter(acid, i / 2));
      expect(curve).toEqual(curve.toSorted((a, b) => a - b));
    }
    expect(phAfter('acetic', 40)).toBeCloseTo(phAfter('hydrochloric', 40), 3);
  });

  it('changes the colour of an indicator within its range', () => {
    const { phenolphthalein } = INDICATORS;
    expect([7, 9.15, 12].map((ph) => shareOf(phenolphthalein, ph))).toEqual([0, expect.closeTo(0.5, 5), 1]);
  });

  it('counts tenfold per step and draws both ions evenly in pure water', () => {
    expect(timesNeutral(4)).toBeCloseTo(1000, 6);
    expect(ballsAt(7).proton).toBe(ballsAt(7).hydroxide);
    expect(ballsAt(2).proton).toBeGreaterThan(ballsAt(5).proton);
    expect(SAMPLES.filter(({ ph }) => kindOf(ph) === 'neutral').map(({ id }) => id)).toEqual(['water']);
  });
});
