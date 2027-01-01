import core from './core.json';
import names from './names.json';

/** An atom at a position in ångström (1 Å = 0.1 nm). */
export type PlacedAtom = [symbol: string, x: number, y: number, z: number];
export interface Molecule {
  atoms: PlacedAtom[];
  /** Indexes of the two atoms and the bond order (1 single, 2 double, 3 triple). */
  bonds: [from: number, to: number, order: number][];
}

export type MoleculeId = (typeof names)[number];

/** One file per shape, so a page fetches only the molecules it shows. */
const FILES = import.meta.glob<{ default: Molecule }>('./shapes/*.json');
const loaded = new Map<string, Molecule>(Object.entries(core) as [string, Molecule][]);

/** Every shape there is, by name; the list is built at build time, so it needs no fetch. */
export const MOLECULE_IDS = names as readonly MoleculeId[];

/** The few shapes that modules need while they are still being set up; the rest come from `loadMolecules`. */
export const CORE_MOLECULES = core as unknown as Record<string, Molecule>;

/** A shape that is there from the start. Only for the handful in core.json. */
export function coreMolecule(id: string): Molecule {
  const molecule = CORE_MOLECULES[id];
  if (!molecule) {
    throw new Error(`molecule ${id} is not one of the core shapes`);
  }
  return molecule;
}

/** A shape already in memory, or undefined while it is still being fetched. */
export function moleculeAt(id: MoleculeId): Molecule | undefined {
  return loaded.get(id);
}

/** Fetches the shapes and keeps them, so `moleculeAt` answers for them afterwards. */
export async function loadMolecules(ids: readonly MoleculeId[]): Promise<void> {
  await Promise.all(
    ids.map(async (id) => {
      if (loaded.has(id)) {
        return;
      }
      const file = FILES[`./shapes/${id}.json`];
      if (!file) {
        return;
      }
      loaded.set(id, (await file()).default);
    }),
  );
}
