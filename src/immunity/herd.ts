import { seededRandom } from '@/shared/random';

/** How many people one ill person infects if nobody is immune (middle of the range at Wikipedia, Herd immunity). */
export const ILLNESSES = { measles: 15, mumps: 11, polio: 6, smallpox: 4.75, influenza: 1.3 } as const;
export type IllnessId = keyof typeof ILLNESSES;

export const COLUMNS = 30;
export const PEOPLE = COLUMNS * 20;
const FIRST_ILL = 4;

/** Share (0–1) that has to be immune for the illness to die out. */
export const threshold = (reproduction: number) => 1 - 1 / reproduction;

export interface Outbreak {
  readonly immune: boolean[];
  /** In which round each person falls ill, Infinity for never. */
  readonly round: number[];
  readonly rounds: number;
}

/** Everybody may meet everybody. An ill person meets `reproduction` others, then is immune. */
export function spread(reproduction: number, share: number, seed: number): Outbreak {
  const random = seededRandom(seed);
  const someone = () => Math.floor(random() * PEOPLE);
  // the same order for every share, so moving the slider only adds people
  const order = Array.from({ length: PEOPLE }, (_, i) => ({ i, rank: random() })).toSorted((a, b) => a.rank - b.rank);
  const immune = Array.from({ length: PEOPLE }, () => false);
  for (const { i } of order.slice(0, Math.round(share * PEOPLE))) {
    immune[i] = true;
  }
  const round = Array.from({ length: PEOPLE }, () => Infinity);
  let ill = order.slice(-FIRST_ILL).map(({ i }) => i);
  for (const i of ill) {
    immune[i] = false;
    round[i] = 0;
  }
  let rounds = 0;
  while (ill.length > 0) {
    const next: number[] = [];
    for (let meetings = ill.length * reproduction; meetings > 0; meetings--) {
      const other = someone();
      if ((meetings >= 1 || random() < meetings) && !immune[other] && round[other] === Infinity) {
        round[other] = rounds + 1;
        next.push(other);
      }
    }
    ill = next;
    if (ill.length > 0) {
      rounds++;
    }
  }
  return { immune, round, rounds };
}
