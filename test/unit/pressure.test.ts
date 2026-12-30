import { expect, test } from 'vitest';
import { heightOf, pressureAt, RANGE, volumeAt, ZONES, zoneOf } from '@/pressure/depth';
import { float, situationOf as floatSituation } from '@/pressure/floating';
import { bend, flowAt, isFree, lift, liftNumber, outline, situationOf, STALL, unbend, WEIGHT } from '@/pressure/wing';

test('a block sinks in until it displaces its own weight', () => {
  const ice = float('ice', 'sea', 0);
  expect(ice.below).toBeCloseTo(0.895, 2);
  expect(ice.buoyancy).toBeCloseTo(ice.weight, 6);
  const iron = float('iron', 'water', 0);
  expect(iron.sinks).toBe(true);
  expect(iron.buoyancy).toBeCloseTo(9.81, 2);
  expect(floatSituation(iron, 'iron', 'water')).toBe('sinks');
  expect(floatSituation(float('iron', 'water', 0.9), 'iron', 'water')).toBe('ship');
  expect(floatSituation(float('iron', 'mercury', 0), 'iron', 'mercury')).toBe('high');
  expect(floatSituation(float('gold', 'mercury', 0), 'gold', 'mercury')).toBe('sinks');
  expect(floatSituation(float('oak', 'water', 0), 'oak', 'water')).toBe('deep');
});

test('pressure doubles 10 m under water and halves at 5,500 m', () => {
  expect(pressureAt(-10) / pressureAt(0)).toBeCloseTo(2, 1);
  expect(pressureAt(5500) / pressureAt(0)).toBeCloseTo(0.5, 1);
  expect(pressureAt(11000)).toBeCloseTo(0.226, 2);
  expect(pressureAt(RANGE.deepest)).toBeGreaterThan(1050);
  expect(volumeAt(-10)).toBeCloseTo(0.5, 1);
});

test('the slider covers every zone in order', () => {
  expect([heightOf(-100), heightOf(0), heightOf(100)]).toEqual([RANGE.deepest, 0, RANGE.highest]);
  const heights = Array.from({ length: 201 }, (_, i) => heightOf(i - 100));
  expect(heights.every((height, i) => i === 0 || height >= heights[i - 1]!)).toBe(true);
  expect([...new Set(heights.map(zoneOf))]).toEqual([...ZONES]);
});

test('air follows the wing: faster above, smooth at the trailing edge, undisturbed far away', () => {
  const degrees = 6;
  const speed = (x: number, y: number) => Math.hypot(...flowAt(unbend([x, y]), degrees).air);
  expect(speed(-1, 0.6)).toBeGreaterThan(1.1);
  expect(speed(-1, 0.6)).toBeGreaterThan(speed(-1, -0.4));
  expect(speed(40, 30)).toBeCloseTo(1, 1);
  expect(speed(2.05, 0)).toBeLessThan(1.5);
  // no air through the wing: at the surface it runs along it
  const wing = outline(200);
  for (const i of [30, 80, 130, 150]) {
    const [x, y] = wing[i]!;
    const [[fromX, fromY], [toX, toY]] = [wing[i - 1]!, wing[i + 1]!];
    const [u, v] = flowAt(unbend([x, y]), degrees).air;
    const cross = u * (toY - fromY) - v * (toX - fromX);
    expect(Math.abs(cross) / (Math.hypot(u, v) * Math.hypot(toX - fromX, toY - fromY))).toBeLessThan(0.06);
  }
});

test('bending and back again gives the same point outside the wing', () => {
  for (const point of [
    [-3, 1],
    [2, -2],
    [0.2, 1.5],
    [-0.3, -1.4],
    [-1.4, 0.01],
  ] as const) {
    expect(isFree(point)).toBe(true);
    const [x, y] = unbend(bend(point));
    expect(x).toBeCloseTo(point[0], 6);
    expect(y).toBeCloseTo(point[1], 6);
  }
});

test('lift grows with the square of the speed and breaks down after the stall', () => {
  expect(lift(5, 200)).toBeCloseTo(lift(5, 100) * 4, 6);
  expect(liftNumber(STALL)).toBeGreaterThan(1.3);
  expect(liftNumber(STALL)).toBeLessThan(1.6);
  expect(liftNumber(STALL + 4)).toBeLessThan(liftNumber(STALL));
  expect(liftNumber(-3.2)).toBeLessThan(0);
  // slowest level flight without flaps near 90 to 100 km/h
  expect(lift(STALL, 85)).toBeLessThan(WEIGHT);
  expect(lift(STALL, 105)).toBeGreaterThan(WEIGHT);
  expect([situationOf(18, 200), situationOf(4, 80), situationOf(8, 200), situationOf(-5, 200)]).toEqual(['stall', 'sink', 'climb', 'down']);
});
