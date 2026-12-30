import { expect, test } from 'vitest';
import { hueOf, leftover, limitOf, photonEnergy, speedOf } from '@/quantum/photo';
import { BINS, binOf, chanceAt, landing, type Slits, stripeGap } from '@/quantum/slits';
import { solve } from '@/quantum/tunnel';
import { seededRandom } from '@/shared/random';

const slits: Slits = { gap: 3, length: 2, open: 'both', watched: false };

test('two open slits give dark stripes, a detector removes them', () => {
  const dark = stripeGap(slits) / 2;
  expect(chanceAt(0, slits)).toBe(1);
  expect(chanceAt(dark, slits)).toBeCloseTo(0);
  expect(chanceAt(2 * dark, slits)).toBeGreaterThan(0.5);
  expect(chanceAt(dark, { ...slits, watched: true })).toBeGreaterThan(0.5);
  expect(chanceAt(dark, { ...slits, open: 'one' })).toBeGreaterThan(0.5);
});

test('particles land where the wave says', () => {
  const random = seededRandom(1);
  const bins = Array.from({ length: BINS }, () => 0);
  for (let i = 0; i < 20000; i++) {
    bins[binOf(landing(slits, random))]!++;
  }
  const chances = bins.map((_, i) => chanceAt(((i + 0.5) / BINS) * 2 - 1, slits));
  const total = chances.reduce((sum, chance) => sum + chance, 0);
  bins.forEach((hits, i) => expect(Math.abs(hits / 20000 - chances[i]! / total)).toBeLessThan(0.006));
});

test('only photons with enough energy free electrons', () => {
  expect(photonEnergy(500)).toBeCloseTo(2.48, 2);
  expect(leftover('zinc', 650)).toBeLessThan(0);
  expect(leftover('zinc', 250)).toBeGreaterThan(0);
  expect(leftover('potassium', limitOf('potassium'))).toBeCloseTo(0);
  expect(speedOf(1)).toBeCloseTo(593.1);
  expect([hueOf(250), hueOf(490), hueOf(700)]).toEqual([275, 180, 0]);
});

test('tunnelling agrees with the textbook formula', () => {
  for (const [energy, height, width] of [
    [2, 4, 0.2],
    [1, 8, 0.5],
    [9, 4, 0.35],
  ] as const) {
    const k = Math.sqrt(Math.abs(height - energy) / 0.0380998) * width;
    const wave = energy < height ? Math.sinh(k) : Math.sin(k);
    const expected = 1 / (1 + (height ** 2 * wave ** 2) / (4 * energy * Math.abs(height - energy)));
    expect(solve({ energy, height, width }).through / expected).toBeCloseTo(1, 6);
  }
  expect(solve({ energy: 4, height: 4, width: 0.2 }).through).toBeGreaterThan(0);
});

test('the wave has no jumps, and behind the barrier its square is the chance to get through', () => {
  const wave = solve({ energy: 2, height: 4, width: 0.2 });
  for (const edge of [0, 0.2]) {
    const [left, right] = [wave.at(edge - 1e-7), wave.at(edge + 1e-7)];
    expect(left[0]).toBeCloseTo(right[0], 4);
    expect(left[1]).toBeCloseTo(right[1], 4);
  }
  const [re, im] = wave.at(1);
  expect(re ** 2 + im ** 2).toBeCloseTo(wave.through);
  // in front of the barrier: what comes minus what goes back is what gets through
  const sizes = Array.from({ length: 2000 }, (_, i) => Math.hypot(...wave.at(-i / 1000)));
  const [most, least] = [Math.max(...sizes), Math.min(...sizes)];
  expect((most + least) / 2).toBeCloseTo(1, 3);
  expect(1 - ((most - least) / 2) ** 2).toBeCloseTo(wave.through, 3);
});
