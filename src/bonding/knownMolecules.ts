import { type Draft, fillUp, type Part, signatureOf } from './draft';

/** Heavy atoms as [symbol, atom it hangs on, bond order]; hydrogen fills the rest. */
type Skeleton = [symbol: Part, parent?: number, order?: number][];

export interface KnownMolecule {
  /** The name and a fact are in the texts below `bonding.known.<id>`. */
  id: string;
  /** Written the usual way, without brackets. */
  formula: string;
  draft: Draft;
}

function known(id: string, formula: string, skeleton: Skeleton): KnownMolecule {
  return { id, formula, draft: fillUp(skeleton.map(([symbol, parent = -1, order = 1]) => ({ symbol, parent, order }))) };
}

/** From easy to hard. */
export const KNOWN_MOLECULES: KnownMolecule[] = [
  known('hydrogen', 'H2', [['H']]),
  known('water', 'H2O', [['O']]),
  known('hydrogenChloride', 'HCl', [['Cl']]),
  known('ammonia', 'NH3', [['N']]),
  known('hydrogenSulfide', 'H2S', [['S']]),
  known('methane', 'CH4', [['C']]),
  known('oxygen', 'O2', [['O'], ['O', 0, 2]]),
  known('nitrogen', 'N2', [['N'], ['N', 0, 3]]),
  known('hydrogenPeroxide', 'H2O2', [['O'], ['O', 0]]),
  known('carbonDioxide', 'CO2', [['C'], ['O', 0, 2], ['O', 0, 2]]),
  known('methanol', 'CH4O', [['C'], ['O', 0]]),
  known('formaldehyde', 'CH2O', [['C'], ['O', 0, 2]]),
  known('hydrogenCyanide', 'HCN', [['C'], ['N', 0, 3]]),
  known('ethene', 'C2H4', [['C'], ['C', 0, 2]]),
  known('ethyne', 'C2H2', [['C'], ['C', 0, 3]]),
  known('formicAcid', 'CH2O2', [['C'], ['O', 0, 2], ['O', 0]]),
  known('ethanol', 'C2H6O', [['C'], ['C', 0], ['O', 1]]),
  known('dimethylEther', 'C2H6O', [['C'], ['O', 0], ['C', 1]]),
  known('aceticAcid', 'C2H4O2', [['C'], ['C', 0], ['O', 1, 2], ['O', 1]]),
  known('acetone', 'C3H6O', [['C'], ['C', 0], ['O', 1, 2], ['C', 1]]),
  known('urea', 'CH4N2O', [['C'], ['O', 0, 2], ['N', 0], ['N', 0]]),
  known('propane', 'C3H8', [['C'], ['C', 0], ['C', 1]]),
  known('chloroform', 'CHCl3', [['C'], ['Cl', 0], ['Cl', 0], ['Cl', 0]]),
];

const BY_SIGNATURE = new Map(KNOWN_MOLECULES.map((molecule) => [signatureOf(molecule.draft), molecule]));

export function recognise(draft: Draft): KnownMolecule | undefined {
  return BY_SIGNATURE.get(signatureOf(draft));
}
