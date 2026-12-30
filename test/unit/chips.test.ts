import { expect, test } from 'vitest';
import { ATOMS, carriersIn, GAP, INTRINSIC, intrinsicAt, oneIn, situationOf } from '@/chips/crystal';
import { addBits, addNumbers, addingCosts, answerOf, GATES, SIMPLE, transistorsIn, TRANSISTORS } from '@/chips/gates';
import { currentAt, lightOf, MATERIALS, MOST_CURRENT, situationOf as diodeSituation, zoneWidth } from '@/chips/junction';

test('doping lifts the carriers by orders, and heat does it by itself', () => {
  expect(intrinsicAt(27)).toBeCloseTo(INTRINSIC, -9);
  expect(intrinsicAt(100)).toBeGreaterThan(10 * intrinsicAt(27));
  const pure = carriersIn('pure', 0, 27);
  expect(pure.electrons).toBeCloseTo(pure.holes, 5);
  expect(pure.conducts).toBeCloseTo(1, 5);
  const doped = carriersIn('n', 1e16, 27);
  expect(doped.electrons).toBeCloseTo(1e16, -14);
  // electrons times holes always gives the same value
  expect(doped.electrons * doped.holes).toBeCloseTo(intrinsicAt(27) ** 2, -16);
  expect(carriersIn('p', 1e16, 27).holes).toBeGreaterThan(carriersIn('p', 1e16, 27).electrons);
  expect(oneIn(1e16)).toBe(Math.round(ATOMS / 1e16));
  expect(GAP).toBeCloseTo(1.12, 2);
  expect([situationOf('pure', 0, 27), situationOf('n', 1e16, 27), situationOf('p', 1e16, 27), situationOf('pure', 0, 250)]).toEqual([
    'pure',
    'n',
    'p',
    'hot',
  ]);
});

test('a diode blocks one way, opens at its own voltage and an LED glows', () => {
  expect(currentAt('silicon', -2)).toBeLessThanOrEqual(0);
  expect(currentAt('silicon', 0)).toBeCloseTo(0, 4);
  expect(currentAt('silicon', MATERIALS.silicon.drop)).toBeCloseTo(10, 0);
  expect(currentAt('silicon', 1.5)).toBe(MOST_CURRENT);
  // germanium opens earlier than silicon, blue light needs the most
  expect(currentAt('germanium', 0.4)).toBeGreaterThan(currentAt('silicon', 0.4));
  expect(MATERIALS.nitride.drop).toBeGreaterThan(MATERIALS.gallium.drop);
  expect(lightOf('silicon')).toBeNull();
  expect(lightOf('nitride')).toBeLessThan(lightOf('gallium')!);
  expect(diodeSituation('silicon', -1)).toBe('blocks');
  expect(diodeSituation('silicon', 1.5)).toBe('conducts');
  expect(diodeSituation('gallium', 2.5)).toBe('glows');
  // pushed the wrong way the empty zone grows
  expect(zoneWidth('silicon', -3)).toBeGreaterThan(zoneWidth('silicon', 0.7));
});

test('gates answer as their tables say, and NAND alone can do everything', () => {
  expect(GATES.every((gate) => typeof answerOf(gate, true, false) === 'boolean')).toBe(true);
  expect(answerOf('nand', true, true)).toBe(false);
  expect(answerOf('nand', true, false)).toBe(true);
  // both inputs tied together make a NOT out of a NAND
  expect(answerOf('nand', true, true)).toBe(answerOf('not', true, true));
  expect(answerOf('nand', false, false)).toBe(answerOf('not', false, false));
  expect(answerOf('xor', true, true)).toBe(false);
  expect(SIMPLE).toContain('nand');
  expect(TRANSISTORS.nand).toBeLessThan(TRANSISTORS.and);
});

test('switches add, and the count of them doubles every two years', () => {
  expect(addBits(true, true, false)).toEqual({ sum: false, carry: true });
  expect(addBits(true, true, true)).toEqual({ sum: true, carry: true });
  expect(addNumbers(5, 3, 8)).toEqual({ sum: 8, overflow: false });
  expect(addNumbers(255, 1, 8)).toEqual({ sum: 0, overflow: true });
  expect(addNumbers(9, 6, 4)).toEqual({ sum: 15, overflow: false });
  expect(addingCosts(4)).toBeGreaterThan(addingCosts(2));
  expect(transistorsIn(1973) / transistorsIn(1971)).toBeCloseTo(2, 5);
});
