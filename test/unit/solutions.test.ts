import { expect, test } from 'vitest';
import { grow, seedCrystal, smoothness } from '@/solutions/growth';
import { pressureOf, stateOf, volumeAt } from '@/solutions/osmosis';
import { mixOf, MOST, solubilityAt, SUBSTANCE_IDS, SUBSTANCES } from '@/solutions/solubility';

test('solubility goes through the table values and between them', () => {
  expect(solubilityAt('saltpetre', 20)).toBe(31.6);
  expect(solubilityAt('saltpetre', 25)).toBeCloseTo(38.7);
  expect(solubilityAt('lime', 0)).toBe(0.189);
  expect(solubilityAt('sugar', 100)).toBe(476);
});

test('what does not dissolve stays solid, and there is always something left at the most', () => {
  expect(mixOf('salt', 20, 45)).toEqual({ dissolved: 35.89, solid: 45 - 35.89 });
  expect(mixOf('salt', 20, 10)).toEqual({ dissolved: 10, solid: 0 });
  for (const id of SUBSTANCE_IDS) {
    expect(Math.max(...SUBSTANCES[id].points.map(([, grams]) => grams))).toBeLessThan(MOST[id]);
  }
});

test('slow crystals are smoother than fast ones', () => {
  const [slow, middle, fast] = [0.02, 0.5, 1].map((haste) => {
    const crystal = seedCrystal();
    grow(crystal, haste, 1000);
    expect(crystal.blocks).toHaveLength(1001);
    expect(new Set(crystal.blocks).size).toBe(1001);
    return smoothness(crystal);
  });
  expect(slow).toBeGreaterThan(0.85);
  expect(slow).toBeGreaterThan(middle!);
  expect(middle).toBeGreaterThan(fast!);
});

test('blood cells swell, burst or shrink', () => {
  expect(volumeAt(0.9)).toBeCloseTo(1);
  expect([0, 0.6, 0.9, 3.5].map(stateOf)).toEqual(['bursts', 'swells', 'balanced', 'shrinks']);
  // 0.9 % salt: 308 mOsm/l, about 7.6 bar
  expect(pressureOf(0.9)).toBeCloseTo(7.6, 1);
});
