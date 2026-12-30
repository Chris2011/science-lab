import { type MetalId, METALS, MOST_LOAD } from '@/metals/bending';
import { COATS, type PlaceId, PLACES, wearOf, ZINC, zincLasts } from '@/metals/rusting';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** Each task asks for one number about a piece of metal. */
export type Job =
  /** The bar must carry `kilos` on one cm² without giving way, and no metal may be stronger than needed. */
  | { mode: 'carry'; kilos: number; metals: MetalId[] }
  /** Pull the bar to this load and no further: it must stay bent but whole. */
  | { mode: 'bend'; metal: MetalId }
  /** How many µm of steel are gone after `years` at this place, without any coat. */
  | { mode: 'eaten'; place: PlaceId; years: number }
  /** How thick a coat of zinc has to be so that it lasts `years` at this place, in µm. */
  | { mode: 'coat'; place: PlaceId; years: number }
  /** Which coat is enough for `years` at this place, and never more than needed. */
  | { mode: 'choose'; place: PlaceId; years: number };

export interface AlloyTask {
  job: Job;
  /** For `carry` and `choose` the answer is an index into the list the job gives. */
  start: number;
  solution: number;
}
export const RANGE = {
  bend: { min: 0, max: MOST_LOAD, step: 5 },
  eaten: { min: 0, max: 4000, step: 5 },
  coat: { min: 0, max: 400, step: 5 },
} as const;
/** A chosen load has to lie this far inside the window between giving way and tearing. */
const SAFE = 0.1;
/** Margins: share for the eaten steel and for the coat. */
const [EATEN, COAT] = [0.08, 0.08];

export const choicesOf = (job: Job): readonly string[] => (job.mode === 'carry' ? job.metals : job.mode === 'choose' ? COATS : []);
/** What a load of so many kilos on one cm² is, in MPa. */
export const loadOf = (kilos: number) => (kilos * 9.81) / 100;
/** The thinnest coat that lasts, µm. */
export const coatFor = (place: PlaceId, years: number) => years * PLACES[place].zinc;

export function checkAlloy({ job, solution }: AlloyTask, value: number): Verdict {
  switch (job.mode) {
    case 'carry': {
      const metal = METALS[job.metals[value]!];
      if (loadOf(job.kilos) > metal.yields) {
        return 'carry.weak';
      }
      return value === solution ? 'right' : 'carry.strong';
    }
    case 'bend': {
      const { yields, tears } = METALS[job.metal];
      if (value < yields) {
        return 'bend.low';
      }
      return value >= tears ? 'bend.torn' : 'right';
    }
    case 'eaten': {
      const right = wearOf(job.place, 'none', job.years).steel;
      return near(value, right, EATEN) ? 'right' : `eaten.${value < right ? 'low' : 'high'}`;
    }
    case 'coat': {
      const right = coatFor(job.place, job.years);
      if (value < right * (1 - COAT)) {
        return 'coat.low';
      }
      return value > right * (1 + COAT) ? 'coat.high' : 'right';
    }
    case 'choose': {
      const picked = COATS[value]!;
      const holds = picked === 'zinc' ? zincLasts(job.place) >= job.years : picked === 'paint' ? job.place === 'indoors' : false;
      if (!holds && value !== solution) {
        return 'choose.weak';
      }
      return value === solution ? 'right' : 'choose.strong';
    }
  }
}

const PLACE_IDS = Object.keys(PLACES) as PlaceId[];
/** Places where rust is worth looking at. */
const OUTSIDE = PLACE_IDS.filter((place) => place !== 'indoors');

export function makeAlloy(level: Level, random: Random): AlloyTask {
  for (;;) {
    const task = [carry, bend, eaten, coat, choose][level - 1]!(random);
    const span = RANGE[task.job.mode as keyof typeof RANGE];
    // where the answer is a number it has to be one the slider can reach
    const fits = !span || (task.solution >= span.min && task.solution <= span.max);
    if (fits && checkAlloy(task, task.solution) === 'right' && checkAlloy(task, task.start) !== 'right') {
      return task;
    }
  }
}

const BY_STRENGTH = (Object.keys(METALS) as MetalId[]).toSorted((one, other) => METALS[one].yields - METALS[other].yields);
function carry(random: Random): AlloyTask {
  for (;;) {
    const kilos = whole(random, 4, 40) * 50;
    const first = BY_STRENGTH.findIndex((metal) => METALS[metal].yields >= loadOf(kilos));
    // at least one metal must be too weak and one stronger than needed
    if (first > 0 && first < BY_STRENGTH.length - 1) {
      return { job: { mode: 'carry', kilos, metals: BY_STRENGTH }, start: BY_STRENGTH.length - 1, solution: first };
    }
  }
}
function bend(random: Random): AlloyTask {
  const metal = pick(random, Object.keys(METALS) as MetalId[]);
  const { yields, tears } = METALS[metal];
  return { job: { mode: 'bend', metal }, start: 0, solution: Math.round((yields + (tears - yields) * SAFE) / 5) * 5 };
}
function eaten(random: Random): AlloyTask {
  const job = { mode: 'eaten', place: pick(random, OUTSIDE), years: whole(random, 1, 12) * 5 } as const;
  return { job, start: 0, solution: Math.round(wearOf(job.place, 'none', job.years).steel / 5) * 5 };
}
function coat(random: Random): AlloyTask {
  const job = { mode: 'coat', place: pick(random, OUTSIDE), years: whole(random, 2, 12) * 5 } as const;
  return { job, start: 0, solution: Math.round(coatFor(job.place, job.years) / 5) * 5 };
}
function choose(random: Random): AlloyTask {
  for (;;) {
    const place = pick(random, PLACE_IDS);
    const years = whole(random, 1, 10) * 5;
    // indoors paint is enough, outside only zinc, and only while it lasts
    const holds = place === 'indoors' ? COATS.indexOf('paint') : zincLasts(place) >= years ? COATS.indexOf('zinc') : -1;
    if (holds > 0) {
      return { job: { mode: 'choose', place, years }, start: holds === 1 ? 2 : 0, solution: holds };
    }
  }
}
/** How thick the usual coat of zinc is, µm. */
export const ZINC_COAT = ZINC;
