import data from './elements.json';

export const CATEGORIES = [
  'nonmetal',
  'noble',
  'halogen',
  'alkali',
  'alkaline',
  'metalloid',
  'postTransition',
  'transition',
  'lanthanide',
  'actinide',
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Data: PubChem periodic table. Temperatures in kelvin, radius in pm, ionization in eV, density in g/cm³; `null` = not known. */
export interface Element {
  number: number;
  symbol: string;
  mass: number;
  color: string;
  config: string;
  electronegativity: number | null;
  radius: number | null;
  ionization: number | null;
  melts: number | null;
  boils: number | null;
  density: number | null;
  category: Category;
  /** Year; `null` = known since ancient times. */
  discovered: number | null;
}

export const ELEMENTS = data as Element[];
const BY_SYMBOL = new Map(ELEMENTS.map((e) => [e.symbol, e]));

export function findElement(symbol: string): Element | undefined {
  return BY_SYMBOL.get(symbol);
}

/** For symbols from our own data files, where a miss is a bug. */
export function elementOf(symbol: string): Element {
  const element = BY_SYMBOL.get(symbol);
  if (!element) {
    throw new Error(`unknown element ${symbol}`);
  }
  return element;
}

/** Electrons per shell, from the inside out, e.g. sodium [2, 8, 1]. */
export function shellsOf(element: Element): number[] {
  const core = /^\[(\w+)\]/.exec(element.config)?.[1];
  const shells = core ? shellsOf(elementOf(core)) : [];
  for (const [, shell, count] of element.config.matchAll(/(\d)[spdf](\d+)/g)) {
    const index = Number(shell) - 1;
    shells[index] = (shells[index] ?? 0) + Number(count);
  }
  return shells;
}

/** The shells after the atom gave away (`charge` > 0) or took (`charge` < 0) electrons on its outer shell. */
export function ionShellsOf(element: Element, charge: number): number[] {
  const shells = shellsOf(element);
  shells[shells.length - 1]! -= charge;
  return shells.filter((count) => count > 0);
}

/** Rounded from the average mass: right for the usual isotope of most elements. */
export function neutronsOf(element: Element): number {
  return Math.round(element.mass) - element.number;
}

/** Column 1–18 and row of the table; lanthanides and actinides get their own rows 9 and 10 below it. */
export function placeOf({ number: z }: Element): { column: number; row: number } {
  if (z >= 57 && z <= 71) {
    return { column: z - 54, row: 9 };
  }
  if (z >= 89 && z <= 103) {
    return { column: z - 86, row: 10 };
  }
  const NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];
  const row = NOBLE.findIndex((last) => z <= last);
  const fromLeft = z - NOBLE[row - 1]!;
  const fromRight = 18 - (NOBLE[row]! - z);
  const sBlock = row === 1 ? 1 : 2;
  // rows 6 and 7 skip the 14 places of the lanthanides/actinides, rows 1–3 the empty middle: both follow from counting from the right
  return { column: fromLeft <= sBlock ? fromLeft : fromRight, row };
}

export type Matter = 'solid' | 'liquid' | 'gas';

/** State at a temperature and normal pressure. Temperatures in the same unit; `undefined` when the data is missing. */
export function matterAt(temperature: number, melts: number | null, boils: number | null): Matter | undefined {
  if (boils !== null && temperature >= boils) {
    return 'gas';
  }
  if (melts === null) {
    return undefined;
  }
  return temperature >= melts ? 'liquid' : 'solid';
}
