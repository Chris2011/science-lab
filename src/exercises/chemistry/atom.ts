import { elementOf, ELEMENTS } from '@/elements/elements';
import { fillOf, LADDER, SHAPES } from '@/orbitals/orbitals';
import { type Level, pick, type Random, type Verdict } from '../exercises';

export interface Parts {
  protons: number;
  neutrons: number;
  electrons: number;
}
interface Wanted {
  symbol: string;
  /** Positive when electrons are missing. */
  charge: number;
}
export type AtomTask = Wanted & ({ mode: 'parts'; mass: number; solution: Parts } | { mode: 'orbitals'; solution: number[] });

/** Mass numbers that occur in nature, and a few well-known radioactive ones. */
const ISOTOPES: Record<string, number[]> = {
  H: [1, 2, 3],
  He: [3, 4],
  Li: [6, 7],
  Be: [9],
  B: [10, 11],
  C: [12, 13, 14],
  N: [14, 15],
  O: [16, 17, 18],
  F: [18, 19],
  Ne: [20, 21, 22],
  Na: [23],
  Mg: [24, 25, 26],
  Al: [27],
  Si: [28, 29, 30],
  P: [31],
  S: [32, 33, 34, 36],
  Cl: [35, 37],
  Ar: [36, 38, 40],
  K: [39, 40, 41],
  Ca: [40, 42, 43, 44, 46, 48],
  Fe: [54, 56, 57, 58],
  Co: [59, 60],
  Ni: [58, 60, 61, 62, 64],
  Cu: [63, 65],
  Zn: [64, 66, 67, 68, 70],
  Br: [79, 81],
};
/** Usual charges of ions. */
const IONS: Record<string, number[]> = {
  Li: [1],
  Be: [2],
  N: [-3],
  O: [-2],
  F: [-1],
  Na: [1],
  Mg: [2],
  Al: [3],
  P: [-3],
  S: [-2],
  Cl: [-1],
  K: [1],
  Ca: [2],
  Fe: [2, 3],
  Co: [2],
  Ni: [2],
  Cu: [1, 2],
  Zn: [2],
  Br: [-1],
};
/** Ions of the metals in the middle of the table, for the orbitals only. */
const MIDDLE: Record<string, number[]> = { ...IONS, Ti: [2, 4], V: [2, 3], Cr: [2, 3], Mn: [2, 4], Ga: [3], Se: [-2] };

export const ROOM = LADDER.map(({ type }) => SHAPES[type].length * 2);
export const MOST: Parts = { protons: 36, neutrons: 48, electrons: 36 };

/** Electrons in each subshell of the ladder. Ions lose them from the outermost shell first, so 4s goes before 3d. */
export function electronsIn({ symbol, charge }: Wanted): number[] {
  const { number } = elementOf(symbol);
  // a negative ion is filled like the noble gas behind it
  const counts = fillOf(ELEMENTS[charge < 0 ? number - charge - 1 : number - 1]!).map(({ count }) => count);
  const types = 'spd';
  const outside = LADDER.map((one, i) => ({ ...one, i })).toSorted(
    (a, b) => b.shell - a.shell || types.indexOf(b.type) - types.indexOf(a.type),
  );
  for (let missing = charge; missing > 0; missing--) {
    counts[outside.find(({ i }) => counts[i]! > 0)!.i]! -= 1;
  }
  return counts;
}

export function makeAtom(level: Level, random: Random): AtomTask {
  if (level <= 3) {
    const last = level === 1 ? 10 : 30;
    const symbol = pick(
      random,
      Object.keys(ISOTOPES).filter((one) => elementOf(one).number <= last && (level < 3 || IONS[one])),
    );
    const masses = ISOTOPES[symbol]!;
    const mass = level === 1 ? masses[symbol === 'H' ? 0 : masses.length - 1]! : pick(random, masses);
    const charge = level === 3 ? pick(random, IONS[symbol]!) : 0;
    const protons = elementOf(symbol).number;
    return { mode: 'parts', symbol, mass, charge, solution: { protons, neutrons: mass - protons, electrons: protons - charge } };
  }
  const symbol = pick(random, level === 4 ? ELEMENTS.slice(2, 36).map((one) => one.symbol) : Object.keys(MIDDLE));
  const wanted = { symbol, charge: level === 5 ? pick(random, MIDDLE[symbol]!) : 0 };
  return { mode: 'orbitals', ...wanted, solution: electronsIn(wanted) };
}

export function checkParts(solution: Parts, parts: Parts): Verdict {
  return (['protons', 'neutrons', 'electrons'] as const).find((part) => parts[part] !== solution[part]) ?? 'right';
}
export function checkOrbitals(solution: number[], counts: number[]): Verdict {
  const sum = (list: number[]) => list.reduce((all, one) => all + one, 0);
  if (sum(counts) !== sum(solution)) {
    return 'sum';
  }
  return counts.every((count, i) => count === solution[i]) ? 'right' : 'order';
}

const RAISED: Record<string, string> = { '1': '', '2': '²', '3': '³', '4': '⁴' };
/** e.g. ²⁺ */
export const chargeText = (charge: number) => (charge === 0 ? '' : `${RAISED[Math.abs(charge)]}${charge > 0 ? '⁺' : '⁻'}`);
