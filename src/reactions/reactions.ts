import { coreMolecule, type MoleculeId, type PlacedAtom } from '@/molecules/molecules';

export interface Species {
  formula: string;
  atoms: PlacedAtom[];
}
export interface Reaction {
  id: string;
  left: Species[];
  right: Species[];
  /** The smallest whole numbers that balance it: left side first. */
  solution: number[];
}

const of = (formula: string, molecule: MoleculeId): Species => ({ formula, atoms: coreMolecule(molecule).atoms });
const HYDROGEN = of('H2', 'hydrogen');
const OXYGEN = of('O2', 'oxygen');
const WATER = of('H2O', 'water');
const CARBON_DIOXIDE = of('CO2', 'carbonDioxide');

export const REACTIONS: Reaction[] = [
  { id: 'water', left: [HYDROGEN, OXYGEN], right: [WATER], solution: [2, 1, 2] },
  { id: 'methane', left: [of('CH4', 'methane'), OXYGEN], right: [CARBON_DIOXIDE, WATER], solution: [1, 2, 1, 2] },
  {
    id: 'salt',
    left: [{ formula: 'Na', atoms: [['Na', 0, 0, 0]] }, of('Cl2', 'chlorine')],
    right: [
      {
        formula: 'NaCl',
        atoms: [
          ['Na', -1.4, 0, 0],
          ['Cl', 1.1, 0, 0],
        ],
      },
    ],
    solution: [2, 1, 2],
  },
  { id: 'ammonia', left: [of('N2', 'nitrogen'), HYDROGEN], right: [of('NH3', 'ammonia')], solution: [1, 3, 2] },
  {
    id: 'rust',
    left: [{ formula: 'Fe', atoms: [['Fe', 0, 0, 0]] }, OXYGEN],
    right: [
      {
        formula: 'Fe2O3',
        atoms: [
          ['Fe', -1.1, 0.3, 0],
          ['Fe', 1.1, 0.3, 0],
          ['O', 0, 0.9, 0.5],
          ['O', -2, -0.7, 0.5],
          ['O', 2, -0.7, 0.5],
        ],
      },
    ],
    solution: [4, 3, 2],
  },
  { id: 'photosynthesis', left: [CARBON_DIOXIDE, WATER], right: [of('C6H12O6', 'glucose'), OXYGEN], solution: [6, 6, 1, 6] },
];

/** Atoms per element in a formula, e.g. "Fe2O3" → { Fe: 2, O: 3 }. */
export function atomsIn(formula: string): Record<string, number> {
  const atoms: Record<string, number> = {};
  for (const [, symbol, count] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
    atoms[symbol!] = (atoms[symbol!] ?? 0) + Number(count || 1);
  }
  return atoms;
}

export interface Balance {
  symbol: string;
  left: number;
  right: number;
}

/** Atoms of each element on both sides; `amounts` runs over the left species, then the right ones. */
export function balanceOf({ left, right }: Reaction, amounts: number[]): Balance[] {
  const rows = new Map<string, Balance>();
  [...left, ...right].forEach(({ formula }, i) => {
    for (const [symbol, count] of Object.entries(atomsIn(formula))) {
      const row = rows.get(symbol) ?? { symbol, left: 0, right: 0 };
      row[i < left.length ? 'left' : 'right'] += count * amounts[i]!;
      rows.set(symbol, row);
    }
  });
  return [...rows.values()];
}

/** `smallest` = balanced with the smallest numbers; `multiple` = balanced, but all numbers can be divided. */
export function resultOf(reaction: Reaction, amounts: number[]): 'open' | 'multiple' | 'smallest' {
  if (balanceOf(reaction, amounts).some((row) => row.left !== row.right)) {
    return 'open';
  }
  return amounts.every((amount, i) => amount === reaction.solution[i]) ? 'smallest' : 'multiple';
}
