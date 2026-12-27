// @vitest-environment node
import { describe, expect, it } from 'vitest';
import en from '@/planets/en.json';
import { distanceOf, launched, limitsOf, move, outcomeOf } from '@/planets/launch';
import { daysOf, type Place, placeAt, planetOf, PLANETS, yearOf } from '@/planets/orbits';

const degrees = ([x, y]: Place) => ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
const distance = ([x, y, z]: Place) => Math.hypot(x, y, z);

describe('planets', () => {
  it.each(PLANETS)('$id returns after one year and has texts', (planet) => {
    const [start, later] = [0, yearOf(planet) * 365.256].map((days) => placeAt(planet, days));
    expect(Math.hypot(...start!.map((value, i) => value - later![i]!)) / planet.orbit.axis).toBeLessThan(0.02);
    expect(en.planet).toHaveProperty(planet.id);
  });

  it('Earth is nearest to the Sun in early January and stands at 180° in March', () => {
    const earth = planetOf('earth');
    expect(distance(placeAt(earth, daysOf(new Date('2027-01-03'))))).toBeCloseTo(0.983, 3);
    expect(distance(placeAt(earth, daysOf(new Date('2027-07-05'))))).toBeCloseTo(1.017, 3);
    expect(degrees(placeAt(earth, daysOf(new Date('2000-03-20T07:35Z'))))).toBeCloseTo(180, 0);
  });

  it('Jupiter and Saturn meet in the sky on 21 December 2020', () => {
    const days = daysOf(new Date('2020-12-21T18:00Z'));
    const [earth, jupiter, saturn] = (['earth', 'jupiter', 'saturn'] as const).map((id) => placeAt(planetOf(id), days));
    const seen = (to: Place) => degrees(to.map((value, i) => value - earth![i]!) as Place);
    expect(Math.abs(seen(jupiter!) - seen(saturn!))).toBeLessThan(0.5);
  });
});

describe('launching a planet', () => {
  it("knows Earth's speed and the escape speed", () => {
    expect(limitsOf(1).circle).toBeCloseTo(29.8, 1);
    expect(limitsOf(1).escape).toBeCloseTo(42.1, 1);
  });

  it.each([
    [0, 'crash'],
    [2, 'crash'],
    [20, 'ellipse'],
    [29.8, 'circle'],
    [38, 'ellipse'],
    [43, 'escape'],
  ])('at %f km/s the outcome is %s', (speed, kind) => {
    expect(outcomeOf({ speed, star: 1 }).kind).toBe(kind);
  });

  it.each([
    [15, 1],
    [38, 1],
    [45, 2],
  ])('the simulation at %i km/s around %i suns closes after the computed year', (speed, star) => {
    const outcome = outcomeOf({ speed, star });
    const body = launched({ speed, star });
    expect(move(body, star, (outcome as { year: number }).year / 2)).toBe(true);
    const { nearest, farthest } = outcome as { nearest: number; farthest: number };
    expect(distanceOf(body)).toBeCloseTo(nearest === 1 ? farthest : nearest, 2);
    move(body, star, (outcome as { year: number }).year / 2);
    expect(Math.hypot(body.x - 1, body.y)).toBeLessThan(0.02);
  });

  it('a planet without speed falls into the star', () => {
    expect(move(launched({ speed: 0, star: 1 }), 1, 1)).toBe(false);
  });
});
