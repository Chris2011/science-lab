// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { bondsOf } from '@/carbon/atomsScene';
import { alkane, BOILING, LONGEST, MELTING, plasticChain, PLASTICS, stateAt, useOf } from '@/carbon/chains';
import { FORMS } from '@/carbon/forms';
import type { PlacedAtom } from '@/molecules/molecules';

const ARMS: Record<string, number> = { H: 1, F: 1, Cl: 1, C: 4 };
function neighbours(atoms: PlacedAtom[]) {
  const bonds = bondsOf(atoms);
  return atoms.map(([symbol], i) => ({
    symbol,
    count: bonds.filter((bond) => bond.includes(i)).length,
  }));
}

describe('chains', () => {
  it('gives every alkane its formula and every atom its bonds', () => {
    for (const count of [1, 2, 7, LONGEST]) {
      const atoms = alkane(count);
      expect(atoms.filter(([symbol]) => symbol === 'H')).toHaveLength(2 * count + 2);
      expect(neighbours(atoms).every((atom) => atom.count === ARMS[atom.symbol])).toBe(true);
    }
  });

  it.each(PLASTICS)('builds %s without loose or overfull atoms', (id) => {
    for (const { symbol, count } of neighbours(plasticChain(id, 3))) {
      // atoms of the flat ring in polystyrene have three neighbours
      expect(symbol === 'C' && id === 'polystyrene' ? [3, 4] : [ARMS[symbol]]).toContain(count);
    }
  });

  it('knows what is a gas, a liquid or solid at room temperature', () => {
    expect([1, 4, 5, 16, 17].map((count) => stateAt(count, 20))).toEqual(['gas', 'gas', 'liquid', 'liquid', 'solid']);
    expect(BOILING.every((boiling, i) => boiling > MELTING[i]!)).toBe(true);
    expect([1, 3, 8, 16, 20].map(useOf)).toEqual(['natural', 'bottled', 'petrol', 'diesel', 'wax']);
  });
});

describe('forms of carbon', () => {
  it('has a ball of 60 atoms with three neighbours each', () => {
    const ball = FORMS.buckyball();
    expect(ball).toHaveLength(60);
    expect(neighbours(ball).every(({ count }) => count === 3)).toBe(true);
  });

  it('joins four atoms in diamond and three in the nets', () => {
    const most = (atoms: PlacedAtom[]) => Math.max(...neighbours(atoms).map(({ count }) => count));
    expect(most(FORMS.diamond())).toBe(4);
    for (const net of [FORMS.graphite, FORMS.graphene, FORMS.nanotube]) {
      expect(most(net())).toBe(3);
    }
    expect(neighbours(FORMS.diamond()).every(({ count }) => count > 1)).toBe(true);
  });
});
