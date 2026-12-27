// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { type Corner, pointAlong, solve } from '@/circuit/circuit';
import { flightOf, type WorldId, WORLDS } from '@/motion/throwing';
import { heightAt, WAVE_SPEED, wavelengthOf } from '@/waves/waves';

describe('throwing', () => {
  it.each(Object.keys(WORLDS) as WorldId[])('without air on %s it matches the formulas', (world) => {
    const flight = flightOf({ speed: 20, angle: 30, world, withAir: false });
    const { gravity } = WORLDS[world];
    expect(flight.distance).toBeCloseTo((400 * Math.sin(Math.PI / 3)) / gravity, 1);
    expect(flight.duration).toBeCloseTo((2 * 20 * 0.5) / gravity, 2);
    expect(flight.height).toBeCloseTo(100 / (2 * gravity), 1);
  });

  it('air shortens the throw on Earth, but not on the Moon', () => {
    const range = (world: WorldId, withAir: boolean) => flightOf({ speed: 30, angle: 45, world, withAir }).distance;
    expect(range('earth', true)).toBeLessThan(range('earth', false) * 0.8);
    expect(range('moon', true)).toBe(range('moon', false));
  });

  it.each([5, 90])('ends on the ground at %i degrees even for a weak throw', (angle) => {
    const { points, duration } = flightOf({ speed: 1, angle, world: 'jupiter', withAir: true });
    expect(points.at(-1)!.y).toBe(0);
    expect(duration).toBeGreaterThan(0);
  });
});

describe('waves', () => {
  const both = { frequency: 1, distance: 3, both: true };

  it('in the middle two sources double the wave or cancel it', () => {
    const single = heightAt(1.5, 0, 0.4, { ...both, both: false, opposite: false });
    expect(heightAt(0, 0, 0.4, { ...both, opposite: false })).toBeCloseTo(2 * single);
    expect(heightAt(0, 2, 0.4, { ...both, opposite: true })).toBeCloseTo(0);
  });

  it('speed is wavelength times frequency', () => {
    expect(wavelengthOf(2.5) * 2.5).toBeCloseTo(WAVE_SPEED);
  });
});

describe('circuit', () => {
  it('in series the lamps share the voltage', () => {
    const { current, resistance, lamps } = solve({ voltage: 9, lamps: [10, 20], wiring: 'series' });
    expect([current, resistance]).toEqual([0.3, 30]);
    expect(lamps.map((lamp) => lamp.voltage)).toEqual([3, 6]);
  });

  it('in parallel each gets the full voltage and the currents add up', () => {
    const { current, resistance, lamps } = solve({ voltage: 12, lamps: [10, 40], wiring: 'parallel' });
    expect(resistance).toBe(8);
    expect(current).toBeCloseTo(12 / 8);
    expect(lamps.map((lamp) => lamp.voltage)).toEqual([12, 12]);
  });

  it('finds points along a line with corners', () => {
    const line: Corner[] = [
      [0, 0],
      [10, 0],
      [10, 10],
    ];
    expect([0, 0.25, 0.75, 1].map((share) => pointAlong(line, share))).toEqual([
      [0, 0],
      [5, 0],
      [10, 5],
      [10, 10],
    ]);
  });
});
