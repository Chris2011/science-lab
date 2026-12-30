import {
  BLOOD_GROUPS,
  BLOOD_PAIRS,
  bloodOf,
  COLOUR_PAIRS,
  type Genotype,
  type Pair,
  type PeaId,
  peaOf,
  PEAS,
  SHAPE_PAIRS,
  sharesOf,
  squareOf,
} from '@/heredity/cross';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export const GENES = { colour: COLOUR_PAIRS, shape: SHAPE_PAIRS, blood: BLOOD_PAIRS } as const satisfies Record<
  string,
  Record<string, Pair>
>;
export type GeneId = keyof typeof GENES;
/** What has been chosen for one parent, e.g. { colour: 'Yy' }. */
export type Choice = Partial<Record<GeneId, string>>;

export interface BreedTask {
  species: 'pea' | 'people';
  /** The genes that can be chosen. */
  genes: GeneId[];
  /** Children in all, and how many of them have which look. */
  total: number;
  wanted: Record<string, number>;
  /** How the parents have to look. */
  parents?: [PeaId, PeaId];
  solution: [Choice, Choice];
}

const GENES_AT: Record<Level, GeneId[][]> = {
  1: [['colour'], ['shape']],
  2: [['blood']],
  3: [['colour', 'shape']],
  4: [['blood']],
  5: [['colour', 'shape']],
};

const pairOf = (choice: Choice, gene: GeneId): Pair => (GENES[gene] as Record<string, Pair>)[choice[gene]!]!;
/** Genes nobody can choose are pure: yellow and round. */
const peaGenes = (choice: Choice): Genotype => [
  choice.colour ? pairOf(choice, 'colour') : COLOUR_PAIRS.YY,
  choice.shape ? pairOf(choice, 'shape') : SHAPE_PAIRS.RR,
];
export const looksOf = (choice: Choice) => peaOf(peaGenes(choice));

/** Share of every look among the children, 0–1. */
export function childrenOf({ species }: Pick<BreedTask, 'species'>, [first, second]: [Choice, Choice]) {
  return species === 'pea'
    ? sharesOf(squareOf(peaGenes(first), peaGenes(second)), PEAS, peaOf)
    : sharesOf(squareOf([pairOf(first, 'blood')], [pairOf(second, 'blood')]), BLOOD_GROUPS, ([pair]) => bloodOf(pair!));
}

export const startOf = ({ genes }: Pick<BreedTask, 'genes'>): Choice =>
  Object.fromEntries(genes.map((gene) => [gene, Object.keys(GENES[gene])[0]!]));

export function makeBreed(level: Level, random: Random): BreedTask {
  const genes = pick(random, GENES_AT[level]);
  const species = genes.includes('blood') ? 'people' : 'pea';
  const parent = (): Choice => Object.fromEntries(genes.map((gene) => [gene, pick(random, Object.keys(GENES[gene]))]));
  const total = 16 * whole(random, 5, 60);
  for (;;) {
    const solution: [Choice, Choice] = [parent(), parent()];
    const shares = childrenOf({ species }, solution);
    const looks = shares.filter(({ share }) => share > 0).length;
    // the more looks, the more there is to work out
    if (looks >= (level === 4 ? 3 : 2)) {
      const wanted = Object.fromEntries(shares.map(({ look, share }) => [look, share * total]));
      return { species, genes, total, wanted, solution, ...(level === 5 && { parents: [looksOf(solution[0]), looksOf(solution[1])] }) };
    }
  }
}

export function checkBreed(task: BreedTask, choices: [Choice, Choice]): Verdict {
  if (childrenOf(task, choices).some(({ look, share }) => share * task.total !== task.wanted[look])) {
    return 'children';
  }
  return task.parents?.some((look, i) => looksOf(choices[i]!) !== look) ? 'parents' : 'right';
}
