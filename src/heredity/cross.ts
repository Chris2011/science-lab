/** Two copies of a gene, one from each parent. */
export type Pair = readonly [string, string];
export type Genotype = readonly Pair[];

/** What an egg or sperm cell can carry: one copy of each gene. Genes on different chromosomes are shared out independently. */
export function gametesOf(genotype: Genotype): string[][] {
  return genotype.reduce<string[][]>((kinds, pair) => kinds.flatMap((kind) => [...new Set(pair)].map((copy) => [...kind, copy])), [[]]);
}

/** Punnett square: one row for each kind of gamete of the first parent, one column for each of the second; all are equally likely. */
export function squareOf(first: Genotype, second: Genotype): Genotype[][] {
  return gametesOf(first).map((row) => gametesOf(second).map((column) => row.map((copy, gene) => [copy, column[gene]!] as const)));
}

/** Share (0–1) of each look among the children, in the order in which `looks` lists them. */
export function sharesOf<Look extends string>(square: Genotype[][], looks: readonly Look[], lookOf: (child: Genotype) => Look) {
  const children = square.flat().map(lookOf);
  return looks.map((look) => ({ look, share: children.filter((one) => one === look).length / children.length }));
}

const has = (pair: Pair, copy: string) => pair.includes(copy);

export const PEAS = ['yellowRound', 'yellowWrinkled', 'greenRound', 'greenWrinkled'] as const;
export type PeaId = (typeof PEAS)[number];
/** Y yellow, y green; R round, r wrinkled. One capital letter is enough to be seen. */
export const COLOUR_PAIRS = { YY: ['Y', 'Y'], Yy: ['Y', 'y'], yy: ['y', 'y'] } as const satisfies Record<string, Pair>;
export const SHAPE_PAIRS = { RR: ['R', 'R'], Rr: ['R', 'r'], rr: ['r', 'r'] } as const satisfies Record<string, Pair>;
export const peaOf = ([colour, shape]: Genotype): PeaId =>
  `${has(colour!, 'Y') ? 'yellow' : 'green'}${has(shape!, 'R') ? 'Round' : 'Wrinkled'}`;

export const BLOOD_GROUPS = ['A', 'B', 'AB', 'O'] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export const BLOOD_PAIRS = {
  AA: ['A', 'A'],
  AO: ['A', 'O'],
  BB: ['B', 'B'],
  BO: ['B', 'O'],
  AB: ['A', 'B'],
  OO: ['O', 'O'],
} as const satisfies Record<string, Pair>;
export function bloodOf(pair: Pair): BloodGroup {
  if (has(pair, 'A')) {
    return has(pair, 'B') ? 'AB' : 'A';
  }
  return has(pair, 'B') ? 'B' : 'O';
}

export const CHILDREN = ['daughter', 'daughterCarrier', 'daughterAffected', 'son', 'sonAffected'] as const;
export type ChildId = (typeof CHILDREN)[number];
/** X with the working gene, x with the changed one. */
export const MOTHERS = { XX: ['X', 'X'], Xx: ['X', 'x'], xx: ['x', 'x'] } as const satisfies Record<string, Pair>;
export const FATHERS = { XY: ['X', 'Y'], xY: ['x', 'Y'] } as const satisfies Record<string, Pair>;
export function visionOf(pair: Pair): ChildId {
  if (has(pair, 'Y')) {
    return has(pair, 'X') ? 'son' : 'sonAffected';
  }
  if (!has(pair, 'x')) {
    return 'daughter';
  }
  return has(pair, 'X') ? 'daughterCarrier' : 'daughterAffected';
}

/** In the usual order: by letter, and of the same letter the capital first. */
export const written = (pair: Pair) =>
  [...pair].toSorted((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()) || (a < b ? -1 : 1)).join('');
