export const BASES = ['A', 'T', 'G', 'C'] as const;
export type Base = (typeof BASES)[number];

const PARTNER: Record<Base, Base> = { A: 'T', T: 'A', G: 'C', C: 'G' };

/** The genetic code in the usual order of the bases T, C, A, G; `*` = stop. */
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const ORDER = 'TCAG';

export const MAX_BASES = 30;

/** Keeps only valid letters, as people type or paste anything. */
export function cleanSequence(text: string): Base[] {
  return [...text.toUpperCase()].filter((letter): letter is Base => BASES.some((base) => base === letter)).slice(0, MAX_BASES);
}

export function partnerOf(base: Base): Base {
  return PARTNER[base];
}

/** The messenger RNA written from the coding strand: the same letters, with U in place of T. */
export function transcribe(sequence: Base[]): string {
  return sequence.join('').replaceAll('T', 'U');
}

export interface Codon {
  letters: string;
  /** One-letter code of the amino acid, `*` for stop. */
  amino: string;
}

/**
 * Reads three letters at a time from the first letter up to and including the first stop.
 * shortcut: no search for the start codon ATG, so every short sequence gives a result; add it with longer genes.
 */
export function translate(sequence: Base[]): Codon[] {
  const codons: Codon[] = [];
  for (let i = 0; i + 3 <= sequence.length; i += 3) {
    const triplet = sequence.slice(i, i + 3);
    const [a, b, c] = triplet.map((base) => ORDER.indexOf(base)) as [number, number, number];
    const amino = CODE[a * 16 + b * 4 + c]!;
    codons.push({ letters: transcribe(triplet), amino });
    if (amino === '*') {
      break;
    }
  }
  return codons;
}
