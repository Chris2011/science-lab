import { expect, test } from 'vitest';
import { distanceFor } from '@/senses/blindSpot';
import { answerOf, catches, colorOf, PEAKS, seenBy } from '@/senses/colour';
import { CELLS, damage, hears, placeOf, placeOfCell, regionOf, swingAt, toneAt } from '@/senses/ear';
import { seededRandom } from '@/shared/random';

test('each kind of cell answers most to its own wavelength', () => {
  for (const [cell, peak] of Object.entries(PEAKS) as [keyof typeof PEAKS, number][]) {
    expect(catches(cell, peak)).toBeCloseTo(1, 1);
    expect(catches(cell, peak - 60)).toBeLessThan(0.95);
    expect(catches(cell, peak + 60)).toBeLessThan(0.7);
  }
});

test('red and green lamps excite the cones like yellow light', () => {
  const yellow = { kind: 'single', length: 575 } as const;
  const mixed = { kind: 'screen', lamps: [1, 1, 0] } as const;
  const ratio = (light: typeof yellow | typeof mixed) => answerOf('long', light) / answerOf('middle', light);
  expect(ratio(mixed)).toBeCloseTo(ratio(yellow), 1);
  expect(answerOf('short', mixed)).toBeLessThan(0.05);
  const [red, green, blue] = colorOf(yellow);
  expect(Math.min(red, green)).toBeGreaterThan(0.9);
  expect(blue).toBe(0);
  for (const length of [400, 700]) {
    expect(colorOf({ kind: 'single', length }).every(Number.isFinite)).toBe(true);
  }
});

test('without one kind of cone red and green look alike, grey stays grey', () => {
  for (const eye of ['noLong', 'noMiddle'] as const) {
    const [red, green] = seenBy(eye, [0.8, 0.5, 0.1]);
    expect(red).toBeCloseTo(green, 6);
    seenBy(eye, [0.5, 0.5, 0.5]).forEach((value) => expect(value).toBeCloseTo(0.5, 2));
  }
  expect(seenBy('all', [0.8, 0.5, 0.1])).toEqual([0.8, 0.5, 0.1]);
});

test('the inner ear sorts tones by place and loses only the place that was too loud', () => {
  expect(toneAt(0)).toBeCloseTo(20, 0);
  expect(toneAt(1)).toBeGreaterThan(20000);
  expect(placeOf(toneAt(0.4))).toBeCloseTo(0.4, 6);
  expect(swingAt(placeOf(1000), 1000)).toBe(1);
  // the wave has passed the entrance side, but not the tip side
  expect(swingAt(placeOf(1000) + 0.1, 1000)).toBeGreaterThan(swingAt(placeOf(1000) - 0.1, 1000));
  let alive: readonly boolean[] = Array.from({ length: CELLS }, () => true);
  expect(hears(alive, 4000)).toBe(1);
  const random = seededRandom(3);
  for (let i = 0; i < 4; i++) {
    alive = damage(alive, 4000, random);
  }
  expect(hears(alive, 4000)).toBeLessThan(0.3);
  expect(hears(alive, 200)).toBeGreaterThan(0.95);
  expect(alive[CELLS - 1]).toBeTypeOf('boolean');
  expect(placeOfCell(CELLS - 1)).toBe(1);
  expect([100, 1000, 9000].map(regionOf)).toEqual(['deep', 'middle', 'high']);
});

test('the blind spot test works at under four times the distance of the marks', () => {
  expect(distanceFor(10)).toBeCloseTo(37.3, 1);
});
