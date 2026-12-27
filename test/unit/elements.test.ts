// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { elementOf, ELEMENTS, ionShellsOf, matterAt, placeOf, shellsOf } from '@/elements/elements';
import { colorOf, MATTER_COLORS, shareOf } from '@/elements/tableView';

describe('elements', () => {
  it('has 118 elements in order whose shells hold all their electrons', () => {
    expect(ELEMENTS.map((e) => e.number)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
    for (const element of ELEMENTS) {
      const shells = shellsOf(element);
      expect(
        shells.reduce((sum, count) => sum + count, 0),
        element.symbol,
      ).toBe(element.number);
      expect(
        shells.every((count, i) => count > 0 && count <= 2 * (i + 1) ** 2),
        element.symbol,
      ).toBe(true);
    }
  });

  it.each([
    ['Na', [2, 8, 1]],
    ['Fe', [2, 8, 14, 2]],
    ['Au', [2, 8, 18, 32, 18, 1]],
  ])('%s has the shells %j', (symbol, shells) => {
    expect(shellsOf(elementOf(symbol))).toEqual(shells);
  });

  it('ions of salt have full shells', () => {
    expect(ionShellsOf(elementOf('Na'), 1)).toEqual([2, 8]);
    expect(ionShellsOf(elementOf('Cl'), -1)).toEqual([2, 8, 8]);
  });

  it.each([
    ['H', 1, 1],
    ['He', 18, 1],
    ['B', 13, 2],
    ['Sc', 3, 4],
    ['Zn', 12, 4],
    ['Ba', 2, 6],
    ['La', 3, 9],
    ['Hf', 4, 6],
    ['Lr', 17, 10],
    ['Og', 18, 7],
  ])('%s stands in column %i, row %i', (symbol, column, row) => {
    expect(placeOf(elementOf(symbol))).toEqual({ column, row });
  });

  it('no two elements share a place', () => {
    expect(new Set(ELEMENTS.map((e) => JSON.stringify(placeOf(e)))).size).toBe(118);
  });

  it('exactly mercury and bromine are liquid at 20 °C', () => {
    const liquid = ELEMENTS.filter((e) => matterAt(293.15, e.melts, e.boils) === 'liquid').map((e) => e.symbol);
    expect(liquid.toSorted()).toEqual(['Br', 'Hg']);
    expect(colorOf(elementOf('Hg'), 'matter', 293.15)).toBe(MATTER_COLORS.liquid);
  });

  it('shares run up to 1 and unknown values have none', () => {
    expect(shareOf(elementOf('F'), 'electronegativity')).toBe(1);
    expect(shareOf(elementOf('Og'), 'density')).toBeUndefined();
  });
});
