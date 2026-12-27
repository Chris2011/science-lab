import data from './molecules.json';

/** An atom at a position in ångström (1 Å = 0.1 nm). */
export type PlacedAtom = [symbol: string, x: number, y: number, z: number];
export interface Molecule {
  atoms: PlacedAtom[];
  /** Indexes of the two atoms and the bond order (1 single, 2 double, 3 triple). */
  bonds: [from: number, to: number, order: number][];
}

export type MoleculeId = keyof typeof data;

/** Shapes: computed 3D structures from PubChem, centred and turned to face the viewer. */
export const MOLECULES = data as unknown as Record<MoleculeId, Molecule>;
