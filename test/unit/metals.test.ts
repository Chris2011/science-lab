import { expect, test } from 'vitest';
import { isTorn, kilosOn, METALS, situationOf, slipOf, yieldsNow } from '@/metals/bending';
import { heatAt, ORES, STAGES, stageAt } from '@/metals/furnace';
import { PLACES, situationOf as rustSituation, wearOf, ZINC, zincLasts } from '@/metals/rusting';

test('a metal springs back, then slips, then grows harder and tears', () => {
  const bar = { metal: 'copper' as const, peak: 0 };
  expect(situationOf(bar, 0)).toBe('rest');
  expect(situationOf(bar, 50)).toBe('springs');
  expect(slipOf(bar)).toBe(0);
  const bent = { ...bar, peak: 150 };
  expect(situationOf(bent, 150)).toBe('slips');
  // after bending the same load does nothing any more
  expect(situationOf(bent, 100)).toBe('hard');
  expect(yieldsNow(bent)).toBe(150);
  expect(slipOf(bent)).toBeGreaterThan(0);
  const torn = { ...bar, peak: METALS.copper.tears };
  expect(isTorn(torn)).toBe(true);
  expect(situationOf(torn, 0)).toBe('torn');
  expect(slipOf(torn)).toBe(1);
});

test('alloys are harder than the pure metal, and 10 kg on a square centimetre make 1 MPa', () => {
  expect(METALS.brass.yields).toBeGreaterThan(METALS.copper.yields);
  expect(METALS.steel.yields).toBeGreaterThan(METALS.iron.yields);
  expect(METALS.hardSteel.tears).toBeGreaterThan(METALS.steel.tears);
  expect(kilosOn(1)).toBeCloseTo(10.2, 1);
});

test('the furnace gets hotter downwards and the ore loses its oxygen step by step', () => {
  expect(heatAt(0)).toBe(200);
  expect(heatAt(0.88)).toBe(2000);
  const ways = Array.from({ length: 101 }, (_, i) => heatAt(i / 100));
  expect(Math.max(...ways)).toBe(2000);
  // every stage is reached, in order
  expect([...new Set(Array.from({ length: 101 }, (_, i) => stageAt(i / 100)))]).toEqual([...STAGES]);
  const oxygen = STAGES.map((stage) => ORES[stage].oxygen);
  expect(oxygen).toEqual(oxygen.toSorted((a, b) => b - a));
  expect(ORES.iron.oxygen).toBe(0);
});

test('rust slows down, and zinc is eaten instead of the steel', () => {
  const city = wearOf('city', 'none', 1);
  expect(city.steel).toBeCloseTo(PLACES.city.steel, 5);
  // the second ten years eat less than the first ten
  const [ten, twenty] = [wearOf('city', 'none', 10).steel, wearOf('city', 'none', 20).steel];
  expect(twenty - ten).toBeLessThan(ten);
  expect(wearOf('coast', 'none', 10).steel).toBeGreaterThan(wearOf('country', 'none', 10).steel);
  const guarded = wearOf('city', 'zinc', 10);
  expect(guarded.steel).toBe(0);
  expect(guarded.zinc).toBeLessThan(ZINC);
  expect(wearOf('city', 'zinc', Math.ceil(zincLasts('city')) + 10).steel).toBeGreaterThan(0);
  expect(zincLasts('city')).toBeGreaterThan(zincLasts('coast'));
  expect(wearOf('city', 'paint', 20).area).toBeLessThan(wearOf('city', 'none', 20).area);
});

test('the places and coats each have their own words', () => {
  expect(rustSituation('city', 'none', 0)).toBe('fresh');
  expect(rustSituation('indoors', 'none', 10)).toBe('dry');
  expect(rustSituation('city', 'none', 10)).toBe('bare');
  expect(rustSituation('city', 'paint', 10)).toBe('scratch');
  expect(rustSituation('coast', 'zinc', 5)).toBe('guarded');
  expect(rustSituation('surf', 'zinc', 90)).toBe('usedUp');
});
