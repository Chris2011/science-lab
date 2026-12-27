// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { caseOf, COLORS, cross, indexOf, limitAngle, pictureOf, type Point, trace, turnOf } from '@/light/optics';

describe('light at a surface', () => {
  it('bends towards the normal in water and back out again', () => {
    const { angle } = cross(45, 1, indexOf('water'));
    expect(angle).toBeCloseTo(32, 0);
    expect(cross(angle!, indexOf('water'), 1).angle).toBeCloseTo(45, 6);
  });

  it('throws 4 % back from glass and 17 % from diamond', () => {
    expect(cross(0, 1, indexOf('glass')).reflected).toBeCloseTo(0.042, 3);
    expect(cross(0, 1, indexOf('diamond')).reflected).toBeCloseTo(0.172, 3);
  });

  it('is reflected completely beyond the limit angle', () => {
    expect(limitAngle(indexOf('water'), 1)).toBeCloseTo(48.6, 1);
    expect(limitAngle(1, indexOf('water'))).toBeNull();
    expect(cross(50, indexOf('water'), 1)).toEqual({ angle: null, reflected: 1 });
  });
});

describe('thin lens', () => {
  it('makes the picture where the lens formula says', () => {
    expect(pictureOf(30, 15)).toEqual({ distance: 30, size: -1 });
    expect(pictureOf(10, 15)).toEqual({ distance: -30, size: 3 });
    expect(pictureOf(15, 15)).toBeNull();
    const spread = pictureOf(20, -20)!;
    expect(spread).toEqual({ distance: -10, size: 0.5 });
  });

  it('names the case that belongs to the picture', () => {
    for (const focal of [-20, 10, 15, 20]) {
      for (let object = 5; object <= 70; object++) {
        const size = pictureOf(object, focal)?.size;
        const expected =
          size === undefined
            ? 'none'
            : size > 1
              ? 'magnifier'
              : size > 0
                ? 'spread'
                : size === -1
                  ? 'same'
                  : size > -1
                    ? 'smaller'
                    : 'bigger';
        expect(caseOf(object, focal), `${object} ${focal}`).toBe(expected);
      }
    }
  });
});

describe('prism', () => {
  const height = Math.sqrt(3) * 50;
  const corners: Point[] = [
    [0, 0],
    [100, 0],
    [50, height],
  ];
  const turned = (points: Point[]) => Math.abs(turnOf(points));
  const enter = (index: number, direction: Point) =>
    trace([25 - direction[0] * 50, height / 2 - direction[1] * 50], direction, corners, index, 100);

  it('turns light by the known smallest angle when it runs parallel to the base', () => {
    const index = indexOf('glass');
    const angle = Math.asin(index / 2) - Math.PI / 6;
    const points = enter(index, [Math.cos(angle), Math.sin(angle)]);
    expect(points).toHaveLength(4);
    expect(turned(points)).toBeCloseTo((2 * Math.asin(index / 2) * 180) / Math.PI - 60, 4);
  });

  it('bends violet more than red', () => {
    const angles = COLORS.map(({ length }) => turned(enter(indexOf('glass', length), [1, 0.35])));
    expect(angles).toEqual(angles.toSorted((a, b) => b - a));
  });
});
