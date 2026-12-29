// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { INTERVALS, partialsOf, shiftAhead, shiftBehind, shiftPassing, swing } from '@/sound/sound';

describe('partials', () => {
  it('add up to the well-known waves', () => {
    // a square stays near π/4, a triangle peaks at π²/8, both within what ten partials can do
    expect(swing(partialsOf('square'), 0.25)).toBeCloseTo(Math.PI / 4, 0);
    expect(swing(partialsOf('triangle'), 0.25)).toBeCloseTo(Math.PI ** 2 / 8, 1);
    expect(swing(partialsOf('sine'), 0.25)).toBeCloseTo(1);
    expect(partialsOf('sawtooth')[3]).toBe(1 / 4);
  });

  it('has pure intervals', () => {
    expect(INTERVALS.fifth).toBe(1.5);
    expect(INTERVALS.tritone).toBeCloseTo(Math.SQRT2);
  });
});

describe('Doppler effect', () => {
  it('raises the tone ahead and lowers it behind', () => {
    expect(shiftAhead(0.5)).toBe(2);
    expect(shiftBehind(1)).toBe(0.5);
  });

  it('goes over from one to the other while the source passes', () => {
    const speed = 100 / 3.6;
    const mach = speed / 343.2;
    expect(shiftPassing(speed, 10, -60)).toBeCloseTo(shiftAhead(mach), 3);
    expect(shiftPassing(speed, 10, 60)).toBeCloseTo(shiftBehind(mach), 3);
    // the tone sent beside the listener arrives a little later and is unchanged
    expect(shiftPassing(speed, 10, 10 / 343.2)).toBeCloseTo(1, 6);
  });
});
