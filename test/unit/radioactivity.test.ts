// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { COUNT, drawDecays, expectedAt, leftAt } from '@/radioactivity/decay';
import { alphaRange, betaRange, halfThickness, MATERIALS, RAYS, shareThrough } from '@/radioactivity/shielding';

describe('decay', () => {
  it('leaves half after each half-life, within the play of chance', () => {
    for (const seed of [1, 2, 3]) {
      const decays = drawDecays(seed);
      expect(leftAt(decays, 0)).toBe(COUNT);
      for (const time of [1, 2, 3]) {
        // four standard deviations
        const share = 2 ** -time;
        expect(Math.abs(leftAt(decays, time) - expectedAt(time))).toBeLessThan(4 * Math.sqrt(COUNT * share * (1 - share)));
      }
    }
  });
});

describe('shielding', () => {
  it('stops alpha with paper, beta with a few millimetres of aluminium and gamma never quite', () => {
    expect(alphaRange('paper')).toBeLessThan(0.1);
    expect(shareThrough('alpha', 'paper', 0.1)).toBe(0);
    expect(shareThrough('beta', 'paper', 0.1)).toBeGreaterThan(0.9);
    expect(betaRange('aluminium')).toBeCloseTo(4, 0);
    expect(shareThrough('beta', 'aluminium', 5)).toBe(0);
    expect(shareThrough('gamma', 'aluminium', 5)).toBeGreaterThan(0.8);
    expect(shareThrough('gamma', 'lead', 100)).toBeGreaterThan(0);
  });

  it('halves gamma rays with every half thickness', () => {
    expect(halfThickness('lead')).toBeCloseTo(5.5, 1);
    for (const material of MATERIALS) {
      expect(shareThrough('gamma', material, 2 * halfThickness(material))).toBeCloseTo(1 / 4, 6);
    }
  });

  it('never lets more through a thicker plate', () => {
    for (const ray of RAYS) {
      for (const material of MATERIALS) {
        const all = [0.01, 0.05, 0.1, 1, 5, 20, 100].map((thickness) => shareThrough(ray, material, thickness));
        expect(all).toEqual(all.toSorted((a, b) => b - a));
      }
    }
  });
});
