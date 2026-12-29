// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { bounce } from '@/relativity/clockScene';
import { BODIES, clockAt, depthAt, flightOf, gammaOf, lagOf, rayOf } from '@/relativity/relativity';

const shareOf = (id: keyof typeof BODIES) => BODIES[id].horizon / BODIES[id].radius;

describe('fast flight', () => {
  it('has the known Lorentz factors', () => {
    expect(gammaOf(0)).toBe(1);
    expect(gammaOf(0.6)).toBeCloseTo(1.25);
    expect(gammaOf(0.98)).toBeCloseTo(5.03, 2);
    expect(gammaOf(0.995)).toBeCloseTo(10, 1);
  });

  it('gives the same travel time from both points of view', () => {
    const { earth, board, way } = flightOf(4.25, 0.8);
    expect(earth).toBeCloseTo(5.3125);
    expect(board).toBeCloseTo(earth * 0.6);
    expect(way / 0.8).toBeCloseTo(board);
  });

  it('bounces the light between the mirrors', () => {
    expect([0, 0.5, 1, 1.5, 2, -0.5].map(bounce)).toEqual([0, 0.5, 1, 0.5, 0, 0.5]);
  });
});

describe('curved space', () => {
  it('turns light at the edge of the Sun by 1.75 seconds of arc', () => {
    expect(rayOf(1, shareOf('sun'), 8).degrees! * 3600).toBeCloseTo(1.75, 2);
  });

  it('turns light more than the weak formula when it passes closely', () => {
    const share = shareOf('neutronStar');
    const weak = ((2 * share) / 2 / Math.PI) * 180;
    expect(rayOf(2, share, 8).degrees).toBeGreaterThan(weak);
    // far away both agree
    expect(rayOf(100, 0.5, 8).degrees).toBeCloseTo((0.01 / Math.PI) * 180, 1);
  });

  it('lets a black hole swallow light below the critical distance of 2.598 radii', () => {
    expect(rayOf(2.59, 1, 8).degrees).toBeUndefined();
    expect(rayOf(2.6, 1, 8).degrees).toBeGreaterThan(360);
  });

  it('slows clocks and dents space without a jump at the surface', () => {
    expect(clockAt(BODIES.blackHole)).toBe(0);
    expect(clockAt(BODIES.neutronStar)).toBeCloseTo(0.766, 2);
    expect(lagOf(BODIES.earth)).toBeCloseTo(0.022, 3);
    const share = shareOf('neutronStar');
    expect(depthAt(0.9999, share, 8)).toBeCloseTo(depthAt(1, share, 8), 3);
    expect(depthAt(8, share, 8)).toBe(0);
  });
});
