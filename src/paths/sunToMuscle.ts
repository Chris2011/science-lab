import { EXAMPLES } from '@/energy/everyday';
import { GRAVITY } from '@/energy/track';
import type { Subject } from '@/topics/topics';
import efficiency from './efficiency.json';

export const STATIONS = ['sun', 'leaf', 'sugar', 'blood', 'muscle', 'climbing'] as const;
export type StationId = (typeof STATIONS)[number];

const { sunToPlant, sugarToClimbing, glucoseKilojoulesPerMole } = efficiency;
/** The sunlight that the bar at each station starts with, in J. */
export const START = 1000;

export interface Station {
  subject: Subject;
  /** The topic that goes deeper here. */
  topic: string;
  /** What is still usable of the sunlight, in J. */
  left: number;
}
export const STATION: Record<StationId, Station> = {
  sun: { subject: 'physics', topic: 'light', left: START },
  leaf: { subject: 'biology', topic: 'leaf', left: START },
  sugar: { subject: 'chemistry', topic: 'reactions', left: START * sunToPlant },
  blood: { subject: 'biology', topic: 'blood', left: START * sunToPlant },
  muscle: { subject: 'biology', topic: 'body', left: START * sunToPlant },
  climbing: { subject: 'physics', topic: 'energy', left: START * sunToPlant * sugarToClimbing },
};

/** g/mol */
const GLUCOSE = 180.156;
const CARBON_DIOXIDE = 44.009;
/** Full sun on the ground, W/m². */
export const SUNSHINE = 1000;

/** What it takes to climb `meters`, all the way back to the sun. */
export function climb(meters: number) {
  /** kJ */
  const work = (EXAMPLES.person * GRAVITY * meters) / 1000;
  const food = work / sugarToClimbing;
  const moles = food / glucoseKilojoulesPerMole;
  return {
    work,
    /** g of glucose */
    sugar: moles * GLUCOSE,
    /** g breathed out: six molecules for each glucose */
    carbonDioxide: moles * 6 * CARBON_DIOXIDE,
    /** Minutes that one square metre of leaf needs in full sun. */
    sunshine: ((food / sunToPlant) * 1000) / SUNSHINE / 60,
  };
}

/** The staircase: depth and height of one step, in scene units. */
export const STEP = { depth: 0.7, rise: 0.42 } as const;
const PLANTED = 0.55;

/**
 * Where a foot is after the body has climbed `steps`, measured in steps from the body; `lift` is how far it is in the air (0–1).
 * It stands still on a step while the body moves on, then swings over the next one.
 */
export function footAt(steps: number, side: 0 | 1): { ahead: number; lift: number } {
  const cycle = (steps + side) / 2;
  const share = cycle - Math.floor(cycle);
  const swing = Math.max(0, (share - PLANTED) / (1 - PLANTED));
  const eased = swing * swing * (3 - 2 * swing);
  return { ahead: 0.5 - 2 * share + 2 * eased, lift: Math.sin(Math.PI * swing) };
}
