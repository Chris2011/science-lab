/** Metal lost in the first year, µm: middle of the ranges in ISO 9223 (classes C1, C2, C3, C5, CX). */
export const PLACES = {
  indoors: { steel: 0.7, zinc: 0.05 },
  country: { steel: 13, zinc: 0.4 },
  city: { steel: 37, zinc: 1.4 },
  coast: { steel: 140, zinc: 6.3 },
  surf: { steel: 450, zinc: 16.7 },
} as const;
export type PlaceId = keyof typeof PLACES;
/** All of them have a scratch down to the steel. */
export const COATS = ['none', 'paint', 'zinc'] as const;
export type CoatId = (typeof COATS)[number];
/** µm, usual for galvanised beams */
export const ZINC = 85;
export const MOST_YEARS = 100;

/**
 * Rust slows the attack down: loss = first year · years^0.523 (ISO 9224). The standard stops at 20 years, so after that it goes
 * on at the rate it has reached. The skin on zinc also slows it, but galvanisers reckon with the first year's rate, as it is
 * eaten away in places; that is what is used here.
 */
const SLOWS = 0.523;
const CAP = 20;
function steelLoss(place: PlaceId, years: number) {
  const first = PLACES[place].steel;
  if (years <= CAP) {
    return first * years ** SLOWS;
  }
  const atCap = first * CAP ** SLOWS;
  return atCap + (years - CAP) * SLOWS * (atCap / CAP);
}
/** Years until the zinc is used up. */
export const zincLasts = (place: PlaceId) => ZINC / PLACES[place].zinc;

export interface Wear {
  /** Steel lost where it lies bare, µm. */
  steel: number;
  /** Zinc that is left, µm. */
  zinc: number;
  /** Share of the surface that rusts, 0–1. */
  area: number;
}
export function wearOf(place: PlaceId, coat: CoatId, years: number): Wear {
  if (coat === 'zinc') {
    const bare = Math.max(0, years - zincLasts(place));
    return { steel: steelLoss(place, bare), zinc: Math.max(0, ZINC - years * PLACES[place].zinc), area: bare > 0 ? 1 : 0 };
  }
  const steel = steelLoss(place, years);
  // under paint rust creeps on from the scratch; how fast is only drawn
  return { steel, zinc: 0, area: coat === 'none' ? 1 : Math.min(0.8, 0.06 + steel / 2500) };
}

export type Situation = 'fresh' | 'bare' | 'scratch' | 'guarded' | 'usedUp' | 'dry';
export function situationOf(place: PlaceId, coat: CoatId, years: number): Situation {
  if (years === 0) {
    return 'fresh';
  }
  if (place === 'indoors') {
    return 'dry';
  }
  if (coat === 'zinc') {
    return years < zincLasts(place) ? 'guarded' : 'usedUp';
  }
  return coat === 'paint' ? 'scratch' : 'bare';
}
