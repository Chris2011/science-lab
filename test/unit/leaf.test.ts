// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { chlorophyllAtoms } from '@/leaf/chlorophyll';

describe('chlorophyll', () => {
  const { atoms, bonds } = chlorophyllAtoms();
  const length = ([a, b]: [number, number]) => {
    const [[, ...from], [, ...to]] = [atoms[a]!, atoms[b]!];
    return Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
  };

  it('holds magnesium with four nitrogen atoms', () => {
    const around = bonds.filter(([a]) => a === 0);
    expect(around.map(([, b]) => atoms[b]![0])).toEqual(['N', 'N', 'N', 'N']);
    expect(around.map(length).every((one) => Math.abs(one - 2.05) < 0.01)).toBe(true);
  });

  it('has bonds of a real length and no carbon with more than four', () => {
    const others = bonds.filter(([a]) => a !== 0).map(length);
    expect(Math.min(...others)).toBeGreaterThan(1.3);
    expect(Math.max(...others)).toBeLessThan(1.6);
    for (const [i, [symbol]] of atoms.entries()) {
      expect(bonds.filter((bond) => bond.includes(i)).length, `${symbol}${i}`).toBeLessThanOrEqual(symbol === 'Mg' ? 4 : 3);
    }
  });
});
