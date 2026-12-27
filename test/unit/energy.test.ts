// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { SOURCES, uses } from '@/energy/everyday';
import { energiesOf, GRAVITY, heightAt, HILL, LENGTH, type Ride, roll, startAt } from '@/energy/track';

const from = (height: number): Ride => ({ x: startAt(height), speed: 0, heat: 0 });
/** The ride in small pieces, like the frames of the page. */
function ride(start: Ride, seconds: number, friction: number) {
  const all = [start];
  for (let time = 0; time < seconds; time += 0.02) {
    all.push(roll(all.at(-1)!, 0.02, friction));
  }
  return all;
}
const sum = (one: Ride) => Object.values(energiesOf(one, 2)).reduce((a, b) => a + b, 0);

describe('energy on the track', () => {
  it('starts at the chosen height', () => {
    for (const height of [0.5, 2.5, 5.5]) {
      expect(heightAt(startAt(height))).toBeCloseTo(height, 6);
    }
  });

  it.each([0, 0.03, 0.12])('never loses energy, with friction %s', (friction) => {
    for (const one of ride(from(5), 20, friction)) {
      expect(sum(one) / (2 * GRAVITY * 5)).toBeCloseTo(1, 4);
    }
  });

  it('crosses the hill only from above its height', () => {
    const farthest = (height: number) => Math.max(...ride(from(height), 15, 0).map(({ x }) => x));
    expect(farthest(HILL - 0.1)).toBeLessThan(7);
    expect(farthest(HILL + 0.1)).toBeGreaterThan(10);
    expect(farthest(5.5)).toBeLessThan(LENGTH);
  });

  it('ends at rest with friction', () => {
    const end = ride(from(5), 120, 0.12).at(-1)!;
    expect(end.speed).toBe(0);
    expect(end.heat).toBeGreaterThan(0.8 * GRAVITY * 5);
  });

  it('is fastest at the lowest place, whatever the mass', () => {
    const fastest = Math.max(...ride(from(5), 10, 0).map(({ speed }) => Math.abs(speed)));
    expect(fastest).toBeCloseTo(Math.sqrt(2 * GRAVITY * 5), 1);
  });
});

describe('energy in everyday life', () => {
  it('compares a kilowatt hour with things', () => {
    const { lift, lamp, water, car } = uses(3600);
    expect(lamp).toBeCloseTo(125, 6);
    expect(lift).toBeCloseTo(5244, 0);
    expect(water).toBeCloseTo(10.76, 2);
    expect(car).toBeCloseTo(278.9, 1);
    expect(SOURCES.map(({ id }) => id)).toContain('chocolate');
  });
});
