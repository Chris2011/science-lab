import { allFreeArms, attach, type Draft, fillUp, formulaOf, freeArms, neighboursOf, type Part, strengthen } from '@/bonding/draft';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export interface BuildTask {
  formula: string;
  /** How many oxygen atoms must sit between a carbon and a hydrogen; without it any molecule with the formula is right. */
  hydroxyls?: number;
  solution: Draft;
}

const SINGLE: Part[] = ['O', 'N', 'C', 'S', 'Cl'];
/** Heavy atoms from–to and the most double and triple bonds. */
const SIZES: Record<Level, [from: number, to: number, stronger: number]> = {
  1: [1, 2, 0],
  2: [2, 3, 1],
  3: [3, 4, 2],
  4: [4, 5, 2],
  5: [6, 7, 3],
};

export function hydroxylsOf(draft: Draft): number {
  return draft.filter(({ symbol }, i) => {
    const ends = neighboursOf(draft, i).map(({ index }) => draft[index]!.symbol);
    return symbol === 'O' && ends.includes('H') && ends.includes('C');
  }).length;
}

/** Grows a random molecule around carbon. Other atoms hang on carbon only, as chains like O–O–N hardly exist. */
function grow(level: Level, random: Random): Draft {
  const [from, to, stronger] = SIZES[level];
  const count = whole(random, from, to);
  if (count === 1) {
    return fillUp(attach([], -1, pick(random, SINGLE)));
  }
  const others: Part[] = level < 3 ? ['C', 'O', 'N', 'Cl'] : ['C', 'C', 'C', 'O', 'O', 'N', 'S', 'Cl'];
  let draft: Draft = attach([], -1, 'C');
  while (draft.length < count) {
    const open = draft.flatMap(({ symbol }, i) => (symbol === 'C' && freeArms(draft, i) > 0 ? [i] : []));
    // a carbon at the end keeps the chain open
    const symbol = open.length === 1 && freeArms(draft, open[0]!) === 1 ? 'C' : pick(random, others);
    draft = attach(draft, pick(random, open), symbol);
  }
  for (let i = whole(random, 0, stronger); i > 0; i--) {
    draft = strengthen(draft, whole(random, 0, draft.length - 1)) ?? draft;
  }
  return fillUp(draft);
}

export function makeBuild(level: Level, random: Random): BuildTask {
  for (;;) {
    const solution = grow(level, random);
    const formula = formulaOf(solution);
    if (level < 4) {
      return { formula, solution };
    }
    // with an oxygen there is something to think about
    if (formula.includes('O')) {
      return { formula, hydroxyls: hydroxylsOf(solution), solution };
    }
  }
}

export function checkBuild({ formula, hydroxyls }: BuildTask, draft: Draft): Verdict {
  if (formulaOf(draft) !== formula) {
    return 'formula';
  }
  if (allFreeArms(draft) > 0) {
    return 'free';
  }
  return hydroxyls === undefined || hydroxylsOf(draft) === hydroxyls ? 'right' : 'groups';
}
