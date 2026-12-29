/** Standard potentials in V at 25 °C and 1 mol/l (OpenStax Chemistry 2e, appendix L), from least to most noble. */
export const METALS = {
  Mg: { potential: -2.372, charge: 2, color: '#d9dde3', solution: '#e8f1f5' },
  Al: { potential: -1.662, charge: 3, color: '#c3c9d1', solution: '#e8f1f5' },
  Zn: { potential: -0.7618, charge: 2, color: '#8f9bab', solution: '#e8f1f5' },
  Fe: { potential: -0.447, charge: 2, color: '#6d6a68', solution: '#bfe0b4' },
  Ni: { potential: -0.257, charge: 2, color: '#b8b09a', solution: '#4fbf78' },
  Pb: { potential: -0.1262, charge: 2, color: '#5b6270', solution: '#e8f1f5' },
  Cu: { potential: 0.337, charge: 2, color: '#d97a45', solution: '#2f8fe0' },
  Ag: { potential: 0.7996, charge: 1, color: '#f1f3f6', solution: '#e8f1f5' },
} as const;
export type MetalId = keyof typeof METALS;
export const METAL_IDS = Object.keys(METALS) as MetalId[];

export type Side = 'left' | 'right';
export interface Half {
  metal: MetalId;
  /** mol/l of its ions in the beaker */
  concentration: number;
}

/** RT ln 10 / F at 25 °C, in V. */
const NERNST = 0.05916;

/** Nernst equation, with the concentration in place of the activity. */
export function potentialOf({ metal, concentration }: Half): number {
  const { potential, charge } = METALS[metal];
  return potential + (NERNST / charge) * Math.log10(concentration);
}

/** Voltage without a load, and the side that gives electrons away; `null` when both pull equally hard. */
export function cellOf(left: Half, right: Half): { voltage: number; minus: Side | null } {
  const difference = potentialOf(right) - potentialOf(left);
  if (Math.abs(difference) < 1e-9) {
    return { voltage: 0, minus: null };
  }
  return { voltage: Math.abs(difference), minus: difference > 0 ? 'left' : 'right' };
}

const SUPERSCRIPT = { 1: '⁺', 2: '²⁺', 3: '³⁺' } as const;
export const ionOf = (metal: MetalId) => metal + SUPERSCRIPT[METALS[metal].charge];

/** What happens at the electrode: at minus the metal dissolves, at plus its ions become metal. */
export function halfReaction(metal: MetalId, pole: 'minus' | 'plus'): string {
  const { charge } = METALS[metal];
  const electrons = charge === 1 ? 'e⁻' : `${charge} e⁻`;
  return pole === 'minus' ? `${metal} → ${ionOf(metal)} + ${electrons}` : `${ionOf(metal)} + ${electrons} → ${metal}`;
}

/** Batteries of everyday life, V per cell (OpenStax Chemistry 2e, 17.5; lemon: Wikipedia). */
export const EVERYDAY = [
  { id: 'lemon', minus: 'Zn', plus: 'H⁺', voltage: 0.9 },
  { id: 'alkaline', minus: 'Zn', plus: 'MnO₂', voltage: 1.43 },
  { id: 'lead', minus: 'Pb', plus: 'PbO₂', voltage: 2 },
  { id: 'lithium', minus: 'LiC₆', plus: 'CoO₂', voltage: 3.7 },
] as const;
