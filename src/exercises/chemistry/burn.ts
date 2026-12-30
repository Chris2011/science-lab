import { burningAt, HEAT, type ZoneId, ZONES } from '@/fire/candle';
import { energyOf, SALTS, type SaltId } from '@/fire/colours';
import { type FuelId, FUELS, type Mix } from '@/fire/mixture';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** Each task asks for one thing about a fire. */
export type Job =
  /** Which zone of the flame is meant; the task names its temperature. */
  | { mode: 'zone'; celsius: number }
  /** Set the air so that the flame burns as cleanly as it can without being blown out. */
  | { mode: 'air' }
  /** Put the share of the gas inside its window; `wanted` says where in it. */
  | { mode: 'share'; fuel: FuelId; wanted: 'any' | 'best' }
  /** Which salt makes this light; the task gives a line in nm. */
  | { mode: 'salt'; length: number; salts: SaltId[] }
  /** How much energy a photon of that line carries, in eV (to two places). */
  | { mode: 'energy'; length: number };

export interface BurnTask {
  job: Job;
  /** A list task answers with an index, the others with a number. */
  start: number;
  solution: number;
}
export const RANGE = {
  air: { min: 0, max: 200, step: 5 },
  share: { min: 0, max: 100, step: 0.5 },
  energy: { min: 1, max: 3.5, step: 0.01 },
} as const;
/** The air that still counts as the best setting, and how near the share and the energy have to be. */
const [AIR_WINDOW, SHARE_EDGE, ENERGY_MARGIN] = [25, 0.12, 0.03];
/** Below this much soot a flame is clean. */
const CLEAN = 0.02;

export const choicesOf = (job: Job): readonly string[] => (job.mode === 'zone' ? ZONES : job.mode === 'salt' ? job.salts : []);
/** The share of the gas that the slider stands for, percent. */
export const shareOf = (fuel: FuelId, slider: number) => (slider / 100) * FUELS[fuel].high * 2;

export function checkBurn(task: BurnTask, value: number): Verdict {
  const { job } = task;
  switch (job.mode) {
    case 'zone':
      return value === task.solution ? 'right' : `zone.${HEAT[ZONES[value]!] < job.celsius ? 'cool' : 'hot'}`;
    case 'air': {
      const burning = burningAt(value);
      if (burning.out) {
        return value < 50 ? 'air.none' : 'air.blown';
      }
      if (burning.soot > CLEAN) {
        return 'air.sooty';
      }
      return Math.abs(value - task.solution) <= AIR_WINDOW ? 'right' : 'air.much';
    }
    case 'share': {
      const part = shareOf(job.fuel, value);
      const { low, high, best } = FUELS[job.fuel];
      if (part < low) {
        return 'share.lean';
      }
      if (part > high) {
        return 'share.rich';
      }
      // "any" counts anywhere in the window, but not right at its edge
      if (job.wanted === 'best') {
        return near(part, best, 0.08) ? 'right' : `share.${part < best ? 'lean' : 'rich'}`;
      }
      const room = (high - low) * SHARE_EDGE;
      return part > low + room && part < high - room ? 'right' : 'share.edge';
    }
    case 'salt':
      return value === task.solution ? 'right' : 'salt.wrong';
    case 'energy':
      return near(value, energyOf(job.length), ENERGY_MARGIN) ? 'right' : `energy.${value < energyOf(job.length) ? 'low' : 'high'}`;
  }
}

const SALT_IDS = (Object.keys(SALTS) as SaltId[]).filter((salt) => SALTS[salt].lines.length > 0);
export const mixFor = (fuel: FuelId, share: number): Mix => ({ fuel, share, spark: 800, oxygen: 1 });

export function makeBurn(level: Level, random: Random): BurnTask {
  for (;;) {
    const task = [zone, air, shareTask, saltTask, energy][level - 1]!(random);
    const span = RANGE[task.job.mode as keyof typeof RANGE];
    const fits = !span || (task.solution >= span.min && task.solution <= span.max);
    if (fits && checkBurn(task, task.solution) === 'right' && checkBurn(task, task.start) !== 'right') {
      return task;
    }
  }
}

function zone(random: Random): BurnTask {
  const wanted: ZoneId = pick(random, ZONES);
  return { job: { mode: 'zone', celsius: HEAT[wanted] }, start: ZONES.indexOf('wick'), solution: ZONES.indexOf(wanted) };
}
function air(_random: Random): BurnTask {
  // the lowest setting at which no soot is left; anything much above only cools the flame
  const steps = Array.from({ length: 41 }, (_, i) => i * 5);
  const clean = steps.find((value) => !burningAt(value).out && burningAt(value).soot <= CLEAN) ?? 100;
  return { job: { mode: 'air' }, start: 0, solution: clean };
}
function shareTask(random: Random): BurnTask {
  const fuel = pick(random, Object.keys(FUELS) as FuelId[]);
  const wanted = random() < 0.5 ? 'best' : 'any';
  const goal = wanted === 'best' ? FUELS[fuel].best : (FUELS[fuel].low + FUELS[fuel].high) / 2;
  const slider = Math.round(((goal / (FUELS[fuel].high * 2)) * 100) / RANGE.share.step) * RANGE.share.step;
  return { job: { mode: 'share', fuel, wanted }, start: 0, solution: slider };
}
function saltTask(random: Random): BurnTask {
  const wanted = pick(random, SALT_IDS);
  const line = pick(random, SALTS[wanted].lines);
  // the other choices must not have a line of their own near that one
  const others = SALT_IDS.filter((one) => one !== wanted && SALTS[one].lines.every((other) => Math.abs(other - line) > 25));
  if (others.length < 3) {
    return { job: { mode: 'salt', length: line, salts: [] }, start: 0, solution: -1 };
  }
  const salts = [wanted, ...others.slice(0, 3)].toSorted((one, other) => SALT_IDS.indexOf(one) - SALT_IDS.indexOf(other));
  return { job: { mode: 'salt', length: line, salts }, start: salts.indexOf(wanted) === 0 ? 1 : 0, solution: salts.indexOf(wanted) };
}
function energy(random: Random): BurnTask {
  const length = whole(random, 8, 15) * 50;
  return { job: { mode: 'energy', length }, start: RANGE.energy.min, solution: Math.round(energyOf(length) * 100) / 100 };
}
