// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { halfThickness } from '@/blood/bloodModel';
import { CHAINS, HAEM } from '@/blood/haemoglobinModel';

describe('blood', () => {
  it('has red cells that are thicker near the rim than in the middle', () => {
    const micrometres = (share: number) => halfThickness(share) * 2 * 3.91;
    expect(micrometres(0)).toBeCloseTo(0.81, 1);
    expect(Math.max(...[0.5, 0.6, 0.7, 0.8].map(micrometres))).toBeCloseTo(2.6, 0);
    expect(micrometres(1)).toBe(0);
  });

  it('builds haemoglobin from two chains of each kind', () => {
    expect(CHAINS.map(({ kind }) => kind).toSorted()).toEqual(['alpha', 'alpha', 'beta', 'beta']);
    for (const { trace, oxygen } of CHAINS) {
      expect(oxygen).toHaveLength(2);
      // neighbours in a protein chain are 3.8 Å apart
      const point = (i: number) => trace.slice(i * 3, i * 3 + 3);
      const steps = Array.from({ length: trace.length / 3 - 1 }, (_, i) => Math.hypot(...point(i).map((x, k) => x - point(i + 1)[k]!)));
      expect(Math.min(...steps)).toBeGreaterThan(3.5);
      expect(Math.max(...steps)).toBeLessThan(4.1);
    }
  });

  it('holds the iron with five nitrogen atoms and one oxygen', () => {
    const iron = HAEM.atoms.findIndex(({ symbol }) => symbol === 'Fe');
    const around = HAEM.bonds.filter((bond) => bond.includes(iron)).map(([a, b]) => HAEM.atoms[a === iron ? b : a]!.symbol);
    expect(around.toSorted()).toEqual(['N', 'N', 'N', 'N', 'N', 'O']);
    // every atom hangs on something
    expect(HAEM.atoms.every((_, i) => HAEM.bonds.some((bond) => bond.includes(i)))).toBe(true);
  });
});
