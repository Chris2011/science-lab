// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { fieldAt, fieldLine, fluxAt, type Generator, middleField, MOTIONS, peakOf, placeAt, voltageAt } from '@/magnets/magnets';

describe('magnetic field', () => {
  it('matches the formula of a coil along its axis', () => {
    // coil of radius 1 and half length 10/3
    const exact = (z: number) => {
      const end = (distance: number) => distance / Math.hypot(1, distance);
      return (end(10 / 3 - z) + end(10 / 3 + z)) / (2 * end(10 / 3));
    };
    for (const z of [0, 2, 10 / 3, 5, 8]) {
      expect(fieldAt(z, 0)[0]).toBeCloseTo(exact(z), 2);
    }
  });

  it('points back beside the magnet, and its lines close', () => {
    expect(fieldAt(0, 2)[0]).toBeLessThan(0);
    const line = fieldLine(0.8);
    expect(line.at(-1)![0]).toBe(0);
    expect(line.at(-1)![1]).toBeGreaterThan(1);
  });

  it('turns round with the current and never exceeds what iron can hold', () => {
    expect(middleField('coil', -2)).toBe(-middleField('coil', 2));
    expect(middleField('iron', 1) / middleField('coil', 1)).toBeCloseTo(10.5, 1);
    expect(middleField('iron', -1000)).toBe(-2);
    expect(middleField('coil', 0)).toBe(0);
  });
});

describe('induction', () => {
  it.each(MOTIONS)('is the turns times the change of the flux: %s', (motion) => {
    const generator: Generator = { motion, frequency: 2, turns: 300 };
    const flux = (phase: number) => (motion === 'spin' ? fluxAt(0.02, Math.cos(phase)) : fluxAt(placeAt(phase)));
    const step = 1e-5;
    for (const phase of [0.2, 1, 2.5, 4]) {
      const seconds = (2 * step) / (2 * Math.PI * 2);
      expect(voltageAt(generator, phase)).toBeCloseTo((-300 * (flux(phase + step) - flux(phase - step))) / seconds, 4);
    }
  });

  it('gives nothing at rest and twice as much with twice the speed or turns', () => {
    const one: Generator = { motion: 'shake', frequency: 1, turns: 100 };
    expect(peakOf({ ...one, frequency: 0 })).toBe(0);
    expect(peakOf({ ...one, frequency: 2 })).toBeCloseTo(2 * peakOf(one), 6);
    expect(peakOf({ ...one, turns: 200 })).toBeCloseTo(2 * peakOf(one), 6);
  });
});
