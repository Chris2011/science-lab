import { pressureAt, SEA_LEVEL } from '@/pressure/depth';
import { float, FLUIDS, type FluidId, type MaterialId, MATERIALS } from '@/pressure/floating';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** Each task has one number to find. */
export type Job =
  /** Share of air (percent) in a block, so that `below` percent of it are under water. */
  | { mode: 'hollow'; material: MaterialId; fluid: FluidId; below: number }
  /** Litres of wood that carry `load` kg while `below` percent are under water. */
  | { mode: 'raft'; material: MaterialId; fluid: FluidId; below: number; load: number }
  /** Percent of the mass that is gold, the rest is silver. Grams on the scales in air and under water. */
  | { mode: 'crown'; dry: number; wet: number }
  /** Litres of air, measured at the surface, that keep `load` kg hovering in the sea. */
  | { mode: 'lift'; material: MaterialId; load: number; depth: number };
export interface FloatTask {
  job: Job;
  start: number;
  solution: number;
}
export const RANGE = {
  hollow: { min: 0, max: 98, step: 0.1 },
  raft: { min: 20, max: 1500, step: 5 },
  crown: { min: 0, max: 100, step: 1 },
  lift: { min: 20, max: 3000, step: 5 },
} as const;
/** kg/m³ */
export const SILVER = 10490;
/** Margins: percent of the block, percent of gold, and share of the forces. */
const [LINE, GOLD, FORCE] = [2, 3, 0.03];

/** Grams of water pushed aside by a crown of `dry` grams. */
const displaced = (dry: number, gold: number) => dry * (gold / MATERIALS.gold + (1 - gold) / SILVER) * FLUIDS.water;

/**
 * What happens with the chosen number. For blocks and rafts percent under water (above 100 it sinks), for the crown how much
 * more gold the lump has than it (percent), for lifting the pull upwards compared to what is needed (1 = hovers).
 */
export function outcomeOf({ job, solution }: FloatTask, value: number): number {
  switch (job.mode) {
    case 'hollow':
      return (float(job.material, job.fluid, value / 100).density / FLUIDS[job.fluid]) * 100;
    case 'raft':
      return ((MATERIALS[job.material] + (job.load / value) * 1000) / FLUIDS[job.fluid]) * 100;
    case 'crown':
      return value - solution;
    case 'lift':
      return value / airFor(job);
  }
}
function airFor({ material, load, depth }: { material: MaterialId; load: number; depth: number }) {
  const litres = load * (1 / FLUIDS.sea - 1 / MATERIALS[material]) * 1000;
  // deep down the same air takes up less room
  return (litres * pressureAt(-depth)) / SEA_LEVEL;
}

export function checkFloat(task: FloatTask, value: number): Verdict {
  const { job } = task;
  const outcome = outcomeOf(task, value);
  if (job.mode === 'crown') {
    return Math.abs(outcome) <= GOLD ? 'right' : `crown.${outcome > 0 ? 'heavy' : 'light'}`;
  }
  if (job.mode === 'lift') {
    return near(outcome, 1, FORCE) ? 'right' : `lift.${outcome < 1 ? 'heavy' : 'light'}`;
  }
  return Math.abs(outcome - job.below) <= LINE ? 'right' : `${job.mode}.${outcome > job.below ? 'heavy' : 'light'}`;
}

const MATERIAL_IDS = Object.keys(MATERIALS) as MaterialId[];
const WOODS = ['cork', 'pine', 'oak'] as const;
const METALS = ['aluminium', 'iron', 'gold'] as const;

export function makeFloat(level: Level, random: Random): FloatTask {
  for (;;) {
    const task = level < 3 ? hollow(level, random) : level === 3 ? raft(random) : level === 4 ? crown(random) : lift(random);
    const { min, max } = RANGE[task.job.mode];
    if (
      task.solution >= min &&
      task.solution <= max &&
      checkFloat(task, task.solution) === 'right' &&
      checkFloat(task, task.start) !== 'right'
    ) {
      return task;
    }
  }
}

function hollow(level: Level, random: Random): FloatTask {
  // mercury is a surprise for later
  const fluid = pick(random, level === 1 ? (['water', 'sea'] as const) : (['water', 'sea', 'mercury'] as const));
  const material = pick(random, MATERIAL_IDS);
  const below = whole(random, 2, 18) * 5;
  // the little bit of air is part of the calculation, so go by its own numbers
  const [solid, empty] = [0, 1].map((share) => float(material, fluid, share).density) as [number, number];
  const share = (solid - (below / 100) * FLUIDS[fluid]) / (solid - empty);
  return { job: { mode: 'hollow', material, fluid, below }, start: 0, solution: Math.round(share * 1000) / 10 };
}
function raft(random: Random): FloatTask {
  const [material, fluid] = [pick(random, WOODS), pick(random, ['water', 'sea'] as const)];
  const [below, load] = [whole(random, 10, 19) * 5, whole(random, 4, 60) * 5];
  const litres = (load / ((FLUIDS[fluid] * below) / 100 - MATERIALS[material])) * 1000;
  return { job: { mode: 'raft', material, fluid, below, load }, start: RANGE.raft.min, solution: Math.round(litres / 5) * 5 };
}
function crown(random: Random): FloatTask {
  const [dry, gold] = [whole(random, 50, 150) * 10, whole(random, 10, 95)];
  const wet = Math.round((dry - displaced(dry, gold / 100)) * 10) / 10;
  return { job: { mode: 'crown', dry, wet }, start: 100, solution: gold };
}
function lift(random: Random): FloatTask {
  const job = { mode: 'lift', material: pick(random, METALS), load: whole(random, 4, 60) * 10, depth: whole(random, 4, 60) } as const;
  return { job, start: RANGE.lift.min, solution: Math.round(airFor(job) / 5) * 5 };
}
