import { expect, test } from 'vitest';
import { leftAfter, situationOf as defenceSituation, worksOn } from '@/microbes/defence';
import { DOUBLES, grow, newDish, ROOM, situationOf, START } from '@/microbes/growth';
import { after, AT, BURST, insideAt, situationOf as stepSituation, stepAt, STEPS } from '@/microbes/phage';

test('bacteria wake up, then double, until the dish is full', () => {
  const fresh = newDish();
  expect(fresh.alive).toBe(START);
  expect(situationOf(fresh)).toBe('lag');
  // after the lag phase each doubling time doubles the number
  const going = grow(fresh, 60);
  const later = grow(going, DOUBLES);
  expect(later.alive / going.alive).toBeCloseTo(2, 1);
  expect(situationOf(going)).toBe('log');
  const full = grow(fresh, 600);
  expect(full.alive).toBeGreaterThan(ROOM * 0.6);
  expect(full.alive).toBeLessThanOrEqual(ROOM);
  expect(situationOf(full)).toBe('full');
});

test('medicine holds them, and the tough ones take over', () => {
  const held = grow(newDish(1), 120);
  expect(held.alive).toBeLessThanOrEqual(START);
  expect(situationOf(held)).toMatch(/held|dying/);
  expect(grow(newDish(3), 300).alive).toBeLessThan(START);
  // a dish that already holds a few tough cells ends up full of them
  const mixed = grow({ ...newDish(2), alive: 1e8, tough: 10 }, 720);
  expect(mixed.tough / mixed.alive).toBeGreaterThan(0.9);
  expect(situationOf(mixed)).toBe('resistant');
});

test('a phage goes through its steps and leaves two hundred behind', () => {
  const times = STEPS.map((step) => AT[step]);
  expect(times).toEqual(times.toSorted((a, b) => a - b));
  expect(stepAt(0)).toBe('attach');
  expect(stepAt(AT.burst)).toBe('burst');
  expect(insideAt(1).plans).toBe(0);
  expect(insideAt(AT.build).plans).toBeGreaterThan(0);
  expect(insideAt(AT.build + 5).built).toBeGreaterThan(0);
  const burst = insideAt(AT.burst);
  expect(burst.whole).toBe(false);
  expect(burst.free).toBe(BURST);
  expect(stepSituation(AT.copy)).toBe('copy');
  // each round multiplies by the burst size
  expect(after(1, 1e9).viruses).toBe(BURST);
  expect(after(3, 1e9).viruses).toBe(BURST ** 3);
});

test('soap and heat work on both, an antibiotic only on bacteria', () => {
  expect(worksOn('soap', 'virus')).toBe(true);
  expect(worksOn('heat', 'bacterium')).toBe(true);
  expect(worksOn('antibiotic', 'virus')).toBe(false);
  expect(leftAfter('none', 'bacterium')).toBe(1);
  expect(leftAfter('heat', 'bacterium')).toBeLessThan(leftAfter('soap', 'bacterium'));
  expect([
    defenceSituation('none', 'virus'),
    defenceSituation('soap', 'virus'),
    defenceSituation('antibiotic', 'virus'),
    defenceSituation('vaccine', 'virus'),
  ]).toEqual(['none', 'gone', 'useless', 'ready']);
});
