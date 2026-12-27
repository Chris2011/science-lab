import { type Molecule, type MoleculeId, MOLECULES, type PlacedAtom } from '@/molecules/molecules';
import { type Crystal, type CrystalId, CRYSTALS } from './crystals';

/** How the thing looks at the first stage, before zooming in. */
export type Look = 'glass' | 'grains' | 'balloon' | 'bar' | 'gem' | 'pencil' | 'tablet';
/** What holds it together – decides the texts and the drawing of the closer stages. */
export type Bond = 'molecule' | 'ionic' | 'metal' | 'network';

interface Common {
  id: string;
  /** Chemical formula with plain digits, e.g. "H2O". */
  formula: string;
  look: Look;
  /** Colour of the everyday thing. */
  tint: string;
  /** °C at normal pressure. Equal `melts` and `boils`: it goes straight from solid to gas. */
  melts: number | null;
  boils: number | null;
  /** °C at which it turns into something else; the thermometer ends there. */
  decomposes?: number;
}
export type Substance = Common & ({ bond: 'molecule'; molecule: MoleculeId } | { bond: 'ionic' | 'metal' | 'network'; crystal: CrystalId });

export const SUBSTANCES: Substance[] = [
  { id: 'water', formula: 'H2O', look: 'glass', tint: '#3ea6ff', melts: 0, boils: 100, bond: 'molecule', molecule: 'water' },
  { id: 'salt', formula: 'NaCl', look: 'grains', tint: '#ffffff', melts: 801, boils: 1465, bond: 'ionic', crystal: 'salt' },
  {
    id: 'sugar',
    formula: 'C12H22O11',
    look: 'grains',
    tint: '#fff6e6',
    melts: null,
    boils: null,
    decomposes: 186,
    bond: 'molecule',
    molecule: 'sucrose',
  },
  {
    id: 'glucose',
    formula: 'C6H12O6',
    look: 'grains',
    tint: '#ffffff',
    melts: 146,
    boils: null,
    decomposes: 190,
    bond: 'molecule',
    molecule: 'glucose',
  },
  { id: 'vinegar', formula: 'C2H4O2', look: 'glass', tint: '#f4e3a1', melts: 17, boils: 118, bond: 'molecule', molecule: 'aceticAcid' },
  { id: 'alcohol', formula: 'C2H6O', look: 'glass', tint: '#dff1ff', melts: -114, boils: 78, bond: 'molecule', molecule: 'ethanol' },
  { id: 'caffeine', formula: 'C8H10N4O2', look: 'grains', tint: '#f4f4ff', melts: 235, boils: 178, bond: 'molecule', molecule: 'caffeine' },
  {
    id: 'aspirin',
    formula: 'C9H8O4',
    look: 'tablet',
    tint: '#ffffff',
    melts: 136,
    boils: null,
    decomposes: 140,
    bond: 'molecule',
    molecule: 'aspirin',
  },
  { id: 'oxygen', formula: 'O2', look: 'balloon', tint: '#ff7a70', melts: -219, boils: -183, bond: 'molecule', molecule: 'oxygen' },
  { id: 'nitrogen', formula: 'N2', look: 'balloon', tint: '#7aa5ff', melts: -210, boils: -196, bond: 'molecule', molecule: 'nitrogen' },
  {
    id: 'carbonDioxide',
    formula: 'CO2',
    look: 'balloon',
    tint: '#c9ced8',
    melts: -78,
    boils: -78,
    bond: 'molecule',
    molecule: 'carbonDioxide',
  },
  { id: 'ozone', formula: 'O3', look: 'balloon', tint: '#9fb4ff', melts: -192, boils: -112, bond: 'molecule', molecule: 'ozone' },
  { id: 'methane', formula: 'CH4', look: 'balloon', tint: '#ffd27a', melts: -182, boils: -161, bond: 'molecule', molecule: 'methane' },
  { id: 'propane', formula: 'C3H8', look: 'balloon', tint: '#ffb36b', melts: -188, boils: -42, bond: 'molecule', molecule: 'propane' },
  { id: 'ammonia', formula: 'NH3', look: 'balloon', tint: '#b9f0c8', melts: -78, boils: -33, bond: 'molecule', molecule: 'ammonia' },
  { id: 'iron', formula: 'Fe', look: 'bar', tint: '#9aa0a8', melts: 1538, boils: 2861, bond: 'metal', crystal: 'iron' },
  { id: 'copper', formula: 'Cu', look: 'bar', tint: '#d07a45', melts: 1085, boils: 2562, bond: 'metal', crystal: 'copper' },
  { id: 'gold', formula: 'Au', look: 'bar', tint: '#ffcb3d', melts: 1064, boils: 2856, bond: 'metal', crystal: 'gold' },
  {
    id: 'diamond',
    formula: 'C',
    look: 'gem',
    tint: '#dff4ff',
    melts: null,
    boils: null,
    decomposes: 1700,
    bond: 'network',
    crystal: 'diamond',
  },
  { id: 'graphite', formula: 'C', look: 'pencil', tint: '#f2b632', melts: 3642, boils: 3642, bond: 'network', crystal: 'graphite' },
];

export function findSubstance(id: string): Substance | undefined {
  return SUBSTANCES.find((s) => s.id === id);
}

export function moleculeOf(substance: Substance): Molecule | undefined {
  return substance.bond === 'molecule' ? MOLECULES[substance.molecule] : undefined;
}

export function crystalOf(substance: Substance): Crystal | undefined {
  return substance.bond === 'molecule' ? undefined : CRYSTALS[substance.crystal];
}

/** The smallest piece that still is this substance: one molecule, or one cell of the crystal. */
export function unitOf(substance: Substance): PlacedAtom[] {
  return moleculeOf(substance)?.atoms ?? crystalOf(substance)!.unit;
}

/** The kinds of atoms in it, in the order of the formula. */
export function elementsOf(substance: Substance): string[] {
  return [...new Set([...substance.formula.matchAll(/[A-Z][a-z]?/g)].map(([symbol]) => symbol))];
}

/** Electric charge of an atom inside the substance: only salts are built from ions. */
export function chargeOf(substance: Substance, symbol: string): number {
  if (substance.bond !== 'ionic') {
    return 0;
  }
  return symbol === 'Na' ? 1 : -1;
}

/** Ends of the thermometer in °C: from absolute zero to a bit above the last change. */
export function temperatureRange({ melts, boils, decomposes }: Substance): { min: number; max: number } {
  const last = Math.max(melts ?? -273, boils ?? -273);
  return { min: -273, max: decomposes ?? Math.max(120, Math.round(last * 1.2)) };
}
