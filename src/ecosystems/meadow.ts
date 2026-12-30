/** Grass as a share of what the meadow can carry; hares and foxes as shares of their number in balance. */
export interface Meadow {
  grass: number;
  hares: number;
  foxes: number;
  /** Years of drought still to come. */
  drought: number;
}

/** Animals that a share of 1 stands for. */
export const HERD = { hares: 40, foxes: 6 } as const;
export const BALANCE: Meadow = { grass: 0.6, hares: 1, foxes: 1, drought: 0 };
export const DROUGHT_YEARS = 2;

/** Rates per year. Chosen so that the balance is at BALANCE; no measured values. */
const GROWTH = 3;
const DRY_GROWTH = 0.6;
const GRAZING = (GROWTH * (1 - BALANCE.grass)) / BALANCE.hares;
const BIRTHS = 3;
const HUNGER = 0.45;
const HUNTING = BIRTHS * BALANCE.grass - HUNGER;
const FOX_PACE = 0.7;

const STEP = 0.01;

/** Lets years pass: grass grows until the meadow is full, hares live on grass and foxes on hares. */
export function pass(from: Meadow, years: number): Meadow {
  let { grass, hares, foxes, drought } = from;
  for (let left = years; left > 1e-9; left -= STEP) {
    const step = Math.min(STEP, left);
    const growth = drought > 0 ? DRY_GROWTH : GROWTH;
    const moreGrass = growth * grass * (1 - grass) - GRAZING * grass * hares;
    const moreHares = hares * (BIRTHS * grass - HUNGER - HUNTING * foxes);
    const moreFoxes = FOX_PACE * foxes * (hares - 1);
    // a few blades always come back from roots and seeds
    grass = Math.max(0.01, grass + moreGrass * step);
    hares += moreHares * step;
    foxes += moreFoxes * step;
    drought = Math.max(0, drought - step);
  }
  // less than half an animal: the kind has died out here
  return { grass, hares: hares * HERD.hares < 0.5 ? 0 : hares, foxes: foxes * HERD.foxes < 0.5 ? 0 : foxes, drought };
}

export type Situation = 'balance' | 'swing' | 'drought' | 'boom' | 'bare' | 'empty';

export function situationOf({ grass, hares, foxes, drought }: Meadow): Situation {
  if (drought > 0) {
    return 'drought';
  }
  if (hares === 0) {
    return 'empty';
  }
  if (foxes === 0) {
    return grass < 0.35 ? 'bare' : 'boom';
  }
  const calm = Math.abs(hares - 1) < 0.15 && Math.abs(foxes - 1) < 0.2 && Math.abs(grass - BALANCE.grass) < 0.08;
  return calm ? 'balance' : 'swing';
}
