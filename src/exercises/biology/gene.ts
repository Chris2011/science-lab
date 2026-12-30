import { type Base, BASES, partnerOf, translate } from '@/dna/dna';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export type GeneTask =
  /** Write the letters that belong opposite of the given strand. */
  | { mode: 'partner'; given: Base[]; solution: Base[] }
  /** Write a gene that gives the chain. */
  | { mode: 'chain'; chain: string; solution: Base[] }
  /** Change exactly one letter of the given gene so that it gives the chain. */
  | { mode: 'change'; given: Base[]; chain: string; solution: Base[] };

/** All 64 groups of three letters. */
const CODONS = BASES.flatMap((a) => BASES.flatMap((b) => BASES.map((c): Base[] => [a, b, c])));
export const chainOf = (sequence: Base[]) =>
  translate(sequence)
    .map(({ amino }) => amino)
    .join('');
/** Every way to write one amino acid (one-letter code), `*` for stop. */
export const waysToWrite = (amino: string) => CODONS.filter((codon) => chainOf(codon) === amino).map((codon) => codon.join(''));

const START: Base[] = ['A', 'T', 'G'];
const INNER = CODONS.filter((codon) => chainOf(codon) !== '*');
const STOPS = CODONS.filter((codon) => chainOf(codon) === '*');
const geneOf = (random: Random, inner: number) => [
  ...START,
  ...Array.from({ length: inner }, () => pick(random, INNER)).flat(),
  ...pick(random, STOPS),
];

/** The given gene with one letter changed behind the start; `shorter`: whether the chain may end early. */
function change(random: Random, given: Base[], shorter: boolean): Base[] {
  for (;;) {
    const place = whole(random, 3, given.length - 4);
    const changed = given.with(place, pick(random, BASES));
    const [before, after] = [chainOf(given), chainOf(changed)];
    if (after !== before && (shorter || after.length === before.length)) {
      return changed;
    }
  }
}

export function makeGene(level: Level, random: Random): GeneTask {
  if (level === 1) {
    const given = Array.from({ length: whole(random, 5, 9) }, () => pick(random, BASES));
    return { mode: 'partner', given, solution: given.map(partnerOf) };
  }
  if (level <= 3) {
    const solution = geneOf(random, level === 2 ? whole(random, 1, 2) : whole(random, 3, 5));
    return { mode: 'chain', chain: chainOf(solution), solution };
  }
  const given = geneOf(random, level === 4 ? whole(random, 2, 3) : whole(random, 5, 7));
  const solution = change(random, given, level === 5);
  return { mode: 'change', given, chain: chainOf(solution), solution };
}

export function checkGene(task: GeneTask, sequence: Base[]): Verdict {
  if (task.mode === 'partner') {
    return sequence.join('') === task.solution.join('') ? 'right' : 'partner';
  }
  if (task.mode === 'change' && sequence.filter((base, i) => base !== task.given[i]).length !== 1) {
    return 'letters';
  }
  return chainOf(sequence) === task.chain ? 'right' : 'chain';
}
