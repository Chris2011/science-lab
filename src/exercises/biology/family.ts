import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

/** How a trait can be passed on. A capital letter wins, so with the dominant ones the capital letter carries the trait. */
export const KINDS = ['recessive', 'dominant', 'xRecessive', 'xDominant'] as const;
export type Kind = (typeof KINDS)[number];
export type Sex = 'female' | 'male';

/** Parents come before their children in every list. */
export interface Person {
  sex: Sex;
  /** Places of mother and father in the list. */
  parents?: [number, number];
  affected: boolean;
}
export type FamilyTask = { people: Person[] } & (
  | { mode: 'genes'; kind: Kind; asked: number[]; solution: string[] }
  | { mode: 'kinds'; solution: Kind[] }
);

const onX = (kind: Kind) => kind.startsWith('x');
/** What someone can have, `UNSURE` = one of the first two and nobody can tell. */
const GENES = { body: ['AA', 'Aa', 'aa'], female: ['XX', 'Xx', 'xx'], male: ['XY', 'xY'] } as const;
const genesOf = (kind: Kind, sex: Sex): readonly string[] => GENES[onX(kind) ? sex : 'body'];
export const optionsOf = (kind: Kind, sex: Sex) => {
  const [first, second, ...rest] = genesOf(kind, sex);
  return rest.length > 0 ? [first!, second!, ...rest, `${first}/${second}`] : [first!, second!];
};

const showsWith = (kind: Kind, genes: string) => (kind.toLowerCase().endsWith('dominant') ? /[AX]/.test(genes) : !/[AX]/.test(genes));

/** The four equally likely outcomes, or two when only the X chromosome of the mother matters. */
function childrenOf(kind: Kind, mother: string, father: string, sex: Sex): string[] {
  const fromFather = onX(kind) ? [sex === 'male' ? 'Y' : father[0]!] : [...father];
  // capital letters come first
  return [...mother].flatMap((one) => fromFather.map((other) => (other === 'Y' || one <= other ? one + other : other + one)));
}

/** Everything each person can have if the trait is passed on like this; `null` if it cannot be. */
export function possibleGenes(kind: Kind, people: Person[]): Set<string>[] | null {
  const found = people.map(() => new Set<string>());
  const chosen: string[] = [];
  const go = (i: number) => {
    const person = people[i];
    if (!person) {
      chosen.forEach((genes, k) => found[k]!.add(genes));
      return;
    }
    const { sex, parents, affected } = person;
    const all = parents ? new Set(childrenOf(kind, chosen[parents[0]]!, chosen[parents[1]]!, sex)) : genesOf(kind, sex);
    for (const genes of all) {
      if (showsWith(kind, genes) === affected) {
        chosen[i] = genes;
        go(i + 1);
      }
    }
    chosen.length = i;
  };
  go(0);
  return found[0]!.size > 0 ? found : null;
}

/** Grandparents, their children and, from level 2 on, the children of one or two of them. */
function shapeOf(level: Level, random: Random): Omit<Person, 'affected'>[] {
  const sex = () => pick(random, ['female', 'male'] as const);
  const people: Omit<Person, 'affected'>[] = [{ sex: 'female' }, { sex: 'male' }];
  const children = whole(random, 3, level === 1 ? 5 : 3);
  for (let i = 0; i < children; i++) {
    people.push({ sex: sex(), parents: [0, 1] });
  }
  for (let i = 0; i < (level === 1 ? 0 : level < 4 ? whole(random, 1, 2) : 2); i++) {
    const child = 2 + i * 2;
    const partner = people.push({ sex: people[child]!.sex === 'female' ? 'male' : 'female' }) - 1;
    const parents: [number, number] = people[child]!.sex === 'female' ? [child, partner] : [partner, child];
    for (let k = whole(random, 2, 3); k > 0; k--) {
      people.push({ sex: sex(), parents });
    }
  }
  return people;
}

const KIND_AT: Record<Level, readonly Kind[]> = { 1: ['recessive'], 2: ['recessive'], 3: ['dominant'], 4: ['xRecessive'], 5: KINDS };
const ASKED: Record<Level, number> = { 1: 3, 2: 4, 3: 4, 4: 5, 5: 0 };

/** Genes are dealt first and then hidden, so every family is possible. */
export function makeFamily(level: Level, random: Random): FamilyTask {
  for (;;) {
    const kind = pick(random, KIND_AT[level]);
    const genes: string[] = [];
    const people = shapeOf(level, random).map((person): Person => {
      const { sex, parents } = person;
      const own = parents ? pick(random, childrenOf(kind, genes[parents[0]]!, genes[parents[1]]!, sex)) : pick(random, genesOf(kind, sex));
      genes.push(own);
      return { ...person, affected: showsWith(kind, own) };
    });
    const affected = people.filter((person) => person.affected).length;
    if (affected < 1 || affected > people.length * 0.7) {
      continue;
    }
    if (level === 5) {
      const solution = KINDS.filter((one) => possibleGenes(one, people));
      if (solution.length < KINDS.length) {
        return { mode: 'kinds', people, solution };
      }
      continue;
    }
    const answers = possibleGenes(kind, people)!.map((set) => [...set].toSorted().join('/'));
    // those whose look alone does not tell what they have
    const hidden = people.flatMap((person, i) =>
      optionsOf(kind, person.sex).length > 2 && person.affected === (kind === 'dominant') ? [i] : [],
    );
    const others = people.map((_, i) => i).filter((i) => !hidden.includes(i));
    const shuffled = [...hidden, ...others]
      .map((i) => ({ i, key: random() + (hidden.includes(i) ? 0 : 0.6) }))
      .toSorted((a, b) => a.key - b.key);
    const asked = shuffled
      .slice(0, ASKED[level])
      .map(({ i }) => i)
      .toSorted((a, b) => a - b);
    // at least one carrier has to be worked out
    if (asked.some((i) => hidden.includes(i) && /^(Aa|Xx)$/.test(answers[i]!)) && new Set(asked.map((i) => answers[i])).size > 1) {
      return { mode: 'genes', people, kind, asked, solution: asked.map((i) => answers[i]!) };
    }
  }
}

export function checkGenes(solution: string[], answers: string[]): Verdict {
  const wrong = solution.findIndex((genes, i) => genes !== answers[i]);
  if (wrong < 0) {
    return 'right';
  }
  const [wanted, given] = [solution[wrong]!, answers[wrong]!];
  return given.split('/').includes(wanted) || wanted.split('/').includes(given) ? 'sure' : 'genes';
}
export const checkKinds = (solution: Kind[], answers: Kind[]): Verdict =>
  KINDS.every((kind) => solution.includes(kind) === answers.includes(kind)) ? 'right' : 'kinds';

/** Where to draw everyone: `x` in steps from the left, `row` = generation. */
export function placesOf(people: Person[]): { x: number; row: number }[] {
  const places: { x: number; row: number }[] = [];
  let left = 0;
  people.forEach(({ parents }, child) => {
    if (parents?.[0] !== 0) {
      return;
    }
    const partner = people.findIndex(
      (one, i) => i > child && !one.parents && people.some((kid) => kid.parents?.includes(i) && kid.parents.includes(child)),
    );
    if (partner < 0) {
      places[child] = { x: left, row: 1 };
      left += 1;
      return;
    }
    const kids = people.flatMap((one, i) => (one.parents?.includes(partner) ? [i] : []));
    const width = Math.max(2, kids.length);
    places[child] = { x: left + width / 2 - 1, row: 1 };
    places[partner] = { x: left + width / 2, row: 1 };
    kids.forEach((kid, i) => (places[kid] = { x: left + (width - kids.length) / 2 + i, row: 2 }));
    left += width;
  });
  const middle = (left - 1) / 2;
  places[0] = { x: middle - 0.5, row: 0 };
  places[1] = { x: middle + 0.5, row: 0 };
  return places;
}
