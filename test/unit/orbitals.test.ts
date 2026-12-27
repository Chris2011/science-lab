// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ELEMENTS, elementOf } from '@/elements/elements';
import { boxesOf, fillOf, LAST_ON_LADDER, looks, newestOf, radial, radiusOf, SHAPES, TYPES, typesOf } from '@/orbitals/orbitals';
import { seededRandom } from '@/shared/random';

/** Integral over r with the volume factor r². */
function overRadius(f: (r: number) => number): number {
  let sum = 0;
  for (let r = 0.005; r < 120; r += 0.01) {
    sum += f(r) * r * r * 0.01;
  }
  return sum;
}

/** Integral over the unit sphere. */
function overSphere(f: (x: number, y: number, z: number) => number): number {
  const [rows, columns] = [200, 48];
  let sum = 0;
  for (let i = 0; i < rows; i++) {
    const z = (2 * (i + 0.5)) / rows - 1;
    const flat = Math.sqrt(1 - z * z);
    for (let k = 0; k < columns; k++) {
      const angle = (2 * Math.PI * k) / columns;
      sum += f(flat * Math.cos(angle), flat * Math.sin(angle), z) * ((4 * Math.PI) / rows / columns);
    }
  }
  return sum;
}

describe('orbitals of hydrogen', () => {
  const radials = [1, 2, 3, 4].flatMap((shell) => typesOf(shell).map((type) => ({ shell, type })));

  it.each(radials)('$shell$type contains exactly one electron', ({ shell, type }) => {
    expect(overRadius((r) => radial(shell, type, r) ** 2)).toBeCloseTo(1, 4);
  });

  it('shells of the same type do not overlap', () => {
    expect(overRadius((r) => radial(1, 's', r) * radial(2, 's', r))).toBeCloseTo(0, 4);
    expect(overRadius((r) => radial(2, 'p', r) * radial(4, 'p', r))).toBeCloseTo(0, 4);
  });

  it('all 16 directions are normalised and independent', () => {
    const all = TYPES.flatMap((type) => SHAPES[type]);
    expect(all).toHaveLength(16);
    all.forEach((a, i) => {
      all.forEach((b, k) => {
        expect(
          overSphere((...at) => a.at(...at) * b.at(...at)),
          `${i} ${k}`,
        ).toBeCloseTo(i === k ? 1 : 0, 2);
      });
    });
  });

  it('90 % of 1s lie within 2.66 Bohr radii, and shells grow', () => {
    expect(radiusOf({ shell: 1, type: 's', shape: 0 })).toBeCloseTo(2.66, 1);
    const sizes = [1, 2, 3, 4].map((shell) => radiusOf({ shell, type: 's', shape: 0 }));
    expect(sizes).toEqual(sizes.toSorted((a, b) => a - b));
  });

  it('a p cloud has two halves of opposite sign', () => {
    const cloud = looks({ shell: 2, type: 'p', shape: 0 }, 2000, seededRandom(1));
    expect(cloud.every(({ z, sign }) => Math.sign(z) === sign)).toBe(true);
    const up = cloud.filter(({ sign }) => sign > 0).length;
    expect(Math.abs(up - 1000)).toBeLessThan(120);
  });
});

describe('filling atoms', () => {
  const upTo = ELEMENTS.slice(0, LAST_ON_LADDER);

  it('every atom has as many electrons as protons', () => {
    for (const element of upTo) {
      expect(
        fillOf(element).reduce((sum, { count }) => sum + count, 0),
        element.symbol,
      ).toBe(element.number);
    }
  });

  it('gives each box one electron before any gets two', () => {
    expect(boxesOf({ type: 'p', count: 3 })).toEqual([1, 1, 1]);
    expect(boxesOf({ type: 'p', count: 4 })).toEqual([2, 1, 1]);
    expect(boxesOf({ type: 'd', count: 10 })).toEqual([2, 2, 2, 2, 2]);
  });

  it('knows that only chromium and copper move an electron', () => {
    const moved = upTo.slice(1).filter((element, i) => newestOf(element, upTo[i]).moved);
    expect(moved.map(({ symbol }) => symbol)).toEqual(['Cr', 'Cu']);
    expect(newestOf(elementOf('O'), elementOf('N'))).toEqual({ type: 'p', moved: false });
  });
});
