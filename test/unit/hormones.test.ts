import { expect, test } from 'vitest';
import { HORMONES, leftAfter, minutesAt, readable } from '@/hormones/messengers';
import { type Blood, BODIES, eat, fasting, glucagon, inject, LIMITS, inMmol, pass, run, situationOf } from '@/hormones/sugar';
import { balanceOf, GLANDS, situationOf as thyroidSituation } from '@/hormones/thyroid';

/** Sugar after so many minutes, following a meal. */
const after = (blood: Blood, body: keyof typeof BODIES, minutes: number) => pass(blood, body, minutes).sugar;

test('a healthy body answers a meal as it is measured', () => {
  const rest = fasting('healthy');
  expect(rest.sugar).toBeGreaterThan(80);
  expect(rest.sugar).toBeLessThan(110);
  // it stays there on its own
  expect(pass(rest, 'healthy', 600).sugar).toBeCloseTo(rest.sugar, 0);
  const meal = eat(rest);
  const peak = Math.max(...Array.from({ length: 24 }, (_, i) => after(meal, 'healthy', i * 10)));
  expect(peak).toBeGreaterThan(130);
  expect(peak).toBeLessThan(200);
  // two hours later it is nearly back
  expect(after(meal, 'healthy', 120)).toBeLessThan(145);
  expect(after(meal, 'healthy', 240)).toBeLessThan(115);
});

test('without insulin the sugar climbs, with an injection it comes down', () => {
  const sick = fasting('type1');
  expect(sick.insulin).toBe(0);
  expect(after(sick, 'type1', 120)).toBeGreaterThan(sick.sugar);
  expect(after(inject(sick), 'type1', 90)).toBeLessThan(sick.sugar);
  // a body that hardly listens needs much more insulin for the same work
  const two = fasting('type2');
  expect(two.sugar).toBeGreaterThan(fasting('healthy').sugar);
  expect(BODIES.type2.listens).toBeLessThan(BODIES.healthy.listens);
});

test('running takes sugar without insulin, and glucagon calls when it gets low', () => {
  const rest = fasting('healthy');
  expect(after(run(rest), 'healthy', 20)).toBeLessThan(rest.sugar);
  expect(glucagon(120)).toBe(0);
  expect(glucagon(60)).toBe(1);
  expect(glucagon(80)).toBeGreaterThan(0);
  expect(inMmol(90)).toBeCloseTo(5, 1);
  expect(situationOf({ ...rest, sugar: LIMITS.low - 5 })).toBe('low');
  expect(situationOf({ ...rest, sugar: LIMITS.high + 5 })).toBe('high');
  expect(situationOf(rest)).toBe('fine');
});

test('messengers last from minutes to days', () => {
  expect(leftAfter('adrenaline', HORMONES.adrenaline.half)).toBeCloseTo(0.5, 6);
  expect(leftAfter('thyroxine', 1440)).toBeGreaterThan(0.9);
  expect(leftAfter('adrenaline', 30)).toBeLessThan(0.001);
  expect(minutesAt(0)).toBe(0);
  const times = Array.from({ length: 101 }, (_, i) => minutesAt(i));
  expect(times.every((value, i) => i === 0 || value >= times[i - 1]!)).toBe(true);
  expect(times[100]).toBeCloseTo(40320, 0);
  expect(readable(45)).toEqual({ value: 45, unit: 'minutes' });
  expect(readable(10080)).toEqual({ value: 7, unit: 'days' });
});

test('the thyroid loop holds, and shows what goes wrong when it breaks', () => {
  const healthy = balanceOf({ gland: 'healthy', iodine: 1, tablet: 0 });
  expect(healthy.thyroxine).toBeCloseTo(1, 1);
  expect(healthy.tsh).toBeCloseTo(1, 1);
  // less iodine: thyroxine falls a little, TSH rises steeply, the gland grows
  const little = balanceOf({ gland: 'healthy', iodine: 0.3, tablet: 0 });
  expect(little.thyroxine).toBeLessThan(healthy.thyroxine);
  expect(little.tsh).toBeGreaterThan(5 * healthy.tsh);
  expect(little.size).toBeGreaterThan(healthy.size);
  expect(thyroidSituation({ gland: 'healthy', iodine: 0.5, tablet: 0 })).toBe('goitre');
  expect(thyroidSituation({ gland: 'destroyed', iodine: 1, tablet: 0 })).toBe('low');
  // tablets put a destroyed gland right again
  expect(thyroidSituation({ gland: 'destroyed', iodine: 1, tablet: 0.8 })).toBe('tablet');
  expect(balanceOf({ gland: 'destroyed', iodine: 1, tablet: 0.8 }).thyroxine).toBeCloseTo(1, 1);
  // antibodies drive the gland although the brain has stopped its TSH
  const graves = balanceOf({ gland: 'pushed', iodine: 1, tablet: 0 });
  expect(graves.thyroxine).toBeGreaterThan(1.25);
  expect(graves.tsh).toBeLessThan(0.2);
  expect(thyroidSituation({ gland: 'pushed', iodine: 1, tablet: 0 })).toBe('pushed');
  expect(GLANDS.pushed.pushed).toBeGreaterThan(0);
});
