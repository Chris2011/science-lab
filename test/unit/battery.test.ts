// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { cellOf, halfReaction, METAL_IDS, METALS } from '@/battery/battery';

const half = (metal: (typeof METAL_IDS)[number], concentration = 1) => ({ metal, concentration });

describe('battery', () => {
  it('has the known 1.10 V between zinc and copper, whichever side they stand on', () => {
    expect(cellOf(half('Zn'), half('Cu'))).toEqual({ voltage: expect.closeTo(1.1, 2), minus: 'left' });
    expect(cellOf(half('Cu'), half('Zn'))).toEqual({ voltage: expect.closeTo(1.1, 2), minus: 'right' });
  });

  it('lists the metals from least to most noble', () => {
    const potentials = METAL_IDS.map((id) => METALS[id].potential);
    expect(potentials).toEqual(potentials.toSorted((a, b) => a - b));
  });

  it('gives no voltage between equal halves, but a small one between different concentrations', () => {
    expect(cellOf(half('Cu'), half('Cu')).minus).toBeNull();
    // the metal dissolves where fewer ions are
    expect(cellOf(half('Ag', 0.001), half('Ag'))).toEqual({ voltage: expect.closeTo(0.177, 3), minus: 'left' });
  });

  it('writes the half reactions', () => {
    expect(halfReaction('Al', 'minus')).toBe('Al → Al³⁺ + 3 e⁻');
    expect(halfReaction('Ag', 'plus')).toBe('Ag⁺ + e⁻ → Ag');
  });
});
