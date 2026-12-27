// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { atomsIn, balanceOf, REACTIONS, resultOf } from '@/reactions/reactions';

describe('reactions', () => {
  it('reads formulas', () => {
    expect(atomsIn('Fe2O3')).toEqual({ Fe: 2, O: 3 });
    expect(atomsIn('NaCl')).toEqual({ Na: 1, Cl: 1 });
  });

  it.each(REACTIONS)('the solution of $id balances it', (reaction) => {
    expect(balanceOf(reaction, reaction.solution).every((row) => row.left === row.right)).toBe(true);
    expect(resultOf(reaction, reaction.solution)).toBe('smallest');
    expect(
      resultOf(
        reaction,
        reaction.solution.map((n) => n * 2),
      ),
    ).toBe('multiple');
    expect(
      resultOf(
        reaction,
        reaction.solution.map(() => 1),
      ),
    ).toBe('open');
  });

  it.each(REACTIONS)('the drawings of $id have the atoms of their formulas', ({ left, right }) => {
    for (const { formula, atoms } of [...left, ...right]) {
      const wanted = Object.values(atomsIn(formula)).reduce((sum, n) => sum + n, 0);
      expect(atoms.length, formula).toBe(wanted);
    }
  });
});
