/** Gases that can burn, with the share in air (percent) between which they catch fire, and the heat at which they light by themselves. */
export const FUELS = {
  methane: { low: 5, high: 15, best: 9.5, ignites: 600 },
  propane: { low: 2.1, high: 9.5, best: 4, ignites: 470 },
  hydrogen: { low: 4, high: 75, best: 29.5, ignites: 560 },
  petrol: { low: 1.4, high: 7.6, best: 1.9, ignites: 280 },
} as const;
export type FuelId = keyof typeof FUELS;
export const SPARK = { min: 20, max: 800 } as const;

/** The three things a fire needs. */
export const SIDES = ['fuel', 'air', 'heat'] as const;
export type SideId = (typeof SIDES)[number];

export interface Mix {
  fuel: FuelId;
  /** Share of the gas in the air, percent. */
  share: number;
  /** Temperature of what is meant to light it, °C. */
  spark: number;
  /** Share of the oxygen that is left; below it nothing burns. */
  oxygen: number;
}
/** Below this share of oxygen a flame goes out, as a blanket of carbon dioxide makes it. */
export const NEEDS_OXYGEN = 0.6;

/** Which of the three is missing, or none. */
export function missingIn({ fuel, share, spark, oxygen }: Mix): SideId | null {
  const { low, high, ignites } = FUELS[fuel];
  if (share < low || share > high) {
    return 'fuel';
  }
  if (oxygen < NEEDS_OXYGEN) {
    return 'air';
  }
  return spark < ignites ? 'heat' : null;
}
export const burns = (mix: Mix) => missingIn(mix) === null;
/** How fiercely it burns, 0–1: fastest at the best mixture. */
export function fierceness(mix: Mix): number {
  if (!burns(mix)) {
    return 0;
  }
  const { low, high, best } = FUELS[mix.fuel];
  const away = mix.share > best ? (mix.share - best) / (high - best) : (best - mix.share) / (best - low);
  return Math.max(0.1, 1 - away ** 1.4) * mix.oxygen;
}

export type Situation = 'burns' | 'lean' | 'rich' | 'smothered' | 'cold';
export function situationOf(mix: Mix): Situation {
  const missing = missingIn(mix);
  if (!missing) {
    return 'burns';
  }
  if (missing === 'air') {
    return 'smothered';
  }
  if (missing === 'heat') {
    return 'cold';
  }
  return mix.share < FUELS[mix.fuel].low ? 'lean' : 'rich';
}
