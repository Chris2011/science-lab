import { type Base, translate } from '@/dna/dna';

/** The first 20 codons of the gene for beta-globin, one half of haemoglobin (HBB). The whole one has 147 amino acids. */
const GLOBIN = 'ATG GTG CAT CTG ACT CCT GAG GAG AAG TCT GCC GTT ACT GCC CTG TGG GGC AAG GTG AAC';
const basesOf = (text: string) => [...text.replaceAll(' ', '')] as Base[];
/** Index of the letter where the changes begin: the seventh codon, GAG. */
const PLACE = 18;
const swapped = (at: number, base: Base) => basesOf(GLOBIN).with(at, base);

export const VARIANTS = {
  normal: { sequence: basesOf(GLOBIN), changed: undefined },
  silent: { sequence: swapped(PLACE + 2, 'A'), changed: PLACE + 2 },
  sickle: { sequence: swapped(PLACE + 1, 'T'), changed: PLACE + 1 },
  stop: { sequence: swapped(PLACE, 'T'), changed: PLACE },
  shift: {
    sequence: basesOf(GLOBIN).toSpliced(PLACE + 1, 1),
    changed: PLACE + 1,
  },
} as const satisfies Record<string, { sequence: Base[]; changed: number | undefined }>;
export type VariantId = keyof typeof VARIANTS;

export const KINDS = ['oily', 'polar', 'positive', 'negative'] as const;
export type Kind = (typeof KINDS)[number];
export const KIND_COLORS: Record<Kind, string> = {
  oily: '#ffb547',
  polar: '#7fe0c3',
  positive: '#6ea8ff',
  negative: '#ff6b6b',
};
/** How the side chain of an amino acid (one-letter code) gets on with water. */
export function kindOf(amino: string): Kind {
  if ('KRH'.includes(amino)) {
    return 'positive';
  }
  if ('DE'.includes(amino)) {
    return 'negative';
  }
  return 'STNQYC'.includes(amino) ? 'polar' : 'oily';
}

/** Three-letter names, the same in every language. */
const NAMES = 'Ala Arg Asn Asp Cys Gln Glu Gly His Ile Leu Lys Met Phe Pro Ser Thr Trp Tyr Val'.split(' ');
export const SHORT: Record<string, string> = Object.fromEntries(NAMES.map((name, i) => ['ARNDCQEGHILKMFPSTWYV'[i], name]));

const NORMAL = VARIANTS.normal.sequence;
const chainOf = (sequence: Base[]) =>
  translate(sequence)
    .map(({ amino }) => amino)
    .join('');

/** What a changed gene means for the protein. */
export function effectOf(sequence: Base[]) {
  const chain = chainOf(sequence);
  const difference = sequence.length - NORMAL.length;
  if (!chain.startsWith('M')) {
    return 'start';
  }
  if (difference % 3 !== 0) {
    return 'shift';
  }
  if (chain === chainOf(NORMAL)) {
    return sequence.join('') === NORMAL.join('') ? 'normal' : 'silent';
  }
  if (chain.endsWith('*')) {
    return 'stop';
  }
  if (difference !== 0) {
    return 'length';
  }
  return chain === chainOf(VARIANTS.sickle.sequence) ? 'sickle' : 'swap';
}
