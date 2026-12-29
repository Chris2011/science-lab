// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { impulse, impulsesIn, REST } from '@/nerves/signal';

const peak = (strength: number) => Math.max(...impulse(strength).map(({ voltage }) => voltage));

describe('nerve impulse', () => {
  it('stays at rest without a stimulus', () => {
    expect(impulse(0).every(({ voltage }) => Math.abs(voltage - REST) < 0.1)).toBe(true);
  });

  it('is all or nothing', () => {
    expect(impulsesIn(impulse(5))).toBe(0);
    expect(peak(5)).toBeLessThan(-55);
    expect(impulsesIn(impulse(10))).toBe(1);
    expect(peak(30) - peak(10)).toBeLessThan(3);
    expect(peak(10)).toBeCloseTo(40, -1);
  });

  it('needs a break, a shorter one for a stronger stimulus', () => {
    expect(impulsesIn(impulse(12, 6))).toBe(1);
    expect(impulsesIn(impulse(12, 20))).toBe(2);
    expect(impulsesIn(impulse(12, 10))).toBe(1);
    expect(impulsesIn(impulse(30, 10))).toBe(2);
  });
});
