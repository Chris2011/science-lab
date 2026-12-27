export const PARTS = ['H', 'C', 'N', 'O', 'S', 'Cl'] as const;
export type Part = (typeof PARTS)[number];

/** How many bonds an uncharged atom of the element makes in simple molecules. */
export const ARMS: Record<Part, number> = { H: 1, C: 4, N: 3, O: 2, S: 2, Cl: 1 };

/** `parent` is the atom it was attached to (-1 for the first), `order` the bond between the two (1 single, 2 double, 3 triple). */
export interface DraftAtom {
  symbol: Part;
  parent: number;
  order: number;
}
/** A molecule under construction. Atoms only hang on earlier ones, so it never contains a ring. */
export type Draft = readonly DraftAtom[];

/** More would not fit on a phone. */
export const MAX_ATOMS = 24;

/** Bound atoms in the order they were attached, the parent first. */
export function neighboursOf(draft: Draft, index: number): { index: number; order: number }[] {
  const { parent, order } = draft[index]!;
  const children = draft.flatMap((atom, i) => (atom.parent === index ? [{ index: i, order: atom.order }] : []));
  return parent < 0 ? children : [{ index: parent, order }, ...children];
}

export function freeArms(draft: Draft, index: number): number {
  return ARMS[draft[index]!.symbol] - neighboursOf(draft, index).reduce((sum, { order }) => sum + order, 0);
}

export function allFreeArms(draft: Draft): number {
  return draft.reduce((sum, _, i) => sum + freeArms(draft, i), 0);
}

/** The wanted atom if it can still bond, else a neighbour, else the first one that can, else -1. */
export function openAtom(draft: Draft, wanted: number): number {
  const near = draft[wanted] ? [wanted, ...neighboursOf(draft, wanted).map(({ index }) => index)] : [];
  return near.find((i) => freeArms(draft, i) > 0) ?? draft.findIndex((_, i) => freeArms(draft, i) > 0);
}

/** Adds an atom to `to`; the draft stays as it is when nothing can bond any more. */
export function attach(draft: Draft, to: number, symbol: Part): Draft {
  const parent = openAtom(draft, to);
  const possible = draft.length === 0 || (parent >= 0 && draft.length < MAX_ATOMS);
  return possible ? [...draft, { symbol, parent, order: 1 }] : draft;
}

/** One more bond between the atom and its latest neighbour that has a free arm too; `undefined` when there is none. */
export function strengthen(draft: Draft, index: number): Draft | undefined {
  if (!draft[index] || freeArms(draft, index) === 0) {
    return undefined;
  }
  const other = neighboursOf(draft, index).findLast((neighbour) => freeArms(draft, neighbour.index) > 0);
  // the bond is stored at the later of the two atoms
  return other && draft.map((atom, i) => (i === Math.max(index, other.index) ? { ...atom, order: atom.order + 1 } : atom));
}

/** Puts hydrogen on every free arm, as far as there is room. */
export function fillUp(draft: Draft): Draft {
  let filled = draft;
  while (filled.length < MAX_ATOMS && openAtom(filled, -1) >= 0) {
    filled = attach(filled, -1, 'H');
  }
  return filled;
}

/** Hill order: carbon, hydrogen, then the alphabet; without carbon only the alphabet. */
export function formulaOf(draft: Draft): string {
  const counts = new Map<string, number>();
  for (const { symbol } of draft) {
    counts.set(symbol, (counts.get(symbol) ?? 0) + 1);
  }
  const first = counts.has('C') ? ['C', 'H'] : [];
  const rank = (symbol: string) => (first.includes(symbol) ? String(first.indexOf(symbol)) : symbol);
  return [...counts.keys()]
    .toSorted((a, b) => (rank(a) < rank(b) ? -1 : 1))
    .map((symbol) => symbol + (counts.get(symbol)! > 1 ? counts.get(symbol) : ''))
    .join('');
}

/** The same text for every way to build the same molecule: the smallest description over all starting atoms. */
export function signatureOf(draft: Draft): string {
  const from = (index: number, before: number): string => {
    const branches = neighboursOf(draft, index)
      .filter((neighbour) => neighbour.index !== before)
      .map((neighbour) => `${neighbour.order}${from(neighbour.index, index)}`);
    return `${draft[index]!.symbol}(${branches.toSorted().join()})`;
  };
  return draft.map((_, i) => from(i, -1)).toSorted()[0] ?? '';
}
