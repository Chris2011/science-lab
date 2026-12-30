/** Load in MPa (N/mm²) from which on a metal stays bent (`yields`) and at which it tears. Soft, annealed metals unless named otherwise. */
export const METALS = {
  aluminium: { yields: 18, tears: 45 },
  copper: { yields: 70, tears: 220 },
  iron: { yields: 90, tears: 350 },
  brass: { yields: 97, tears: 317 },
  steel: { yields: 250, tears: 400 },
  hardSteel: { yields: 247, tears: 841 },
  aircraft: { yields: 414, tears: 483 },
} as const;
export type MetalId = keyof typeof METALS;
/** Share of foreign atoms: zinc in brass, copper in the aircraft alloy, carbon between the atoms of steel. */
export const FOREIGN: Record<MetalId, { share: number; between: boolean }> = {
  aluminium: { share: 0, between: false },
  copper: { share: 0, between: false },
  iron: { share: 0, between: false },
  brass: { share: 0.3, between: false },
  steel: { share: 0.02, between: true },
  hardSteel: { share: 0.06, between: true },
  aircraft: { share: 0.05, between: false },
};
export const MOST_LOAD = 900;

/** A bar and what it has been through. */
export interface Bar {
  metal: MetalId;
  /** Highest load so far, MPa. */
  peak: number;
}
/** Bending makes a metal harder: it only gives way again above the highest load so far. */
export const yieldsNow = ({ metal, peak }: Bar) => Math.max(METALS[metal].yields, peak);
export const isTorn = ({ metal, peak }: Bar) => peak >= METALS[metal].tears;
/** How far the layers have slipped for good, 0–1. Only the start (yield) and the end (tearing) are measured, the way between is drawn. */
export function slipOf({ metal, peak }: Bar): number {
  const { yields, tears } = METALS[metal];
  return Math.min(1, Math.max(0, (peak - yields) / (tears - yields))) ** 1.5;
}
/** What a wire of 1 cm² would carry at this load, kg. */
export const kilosOn = (load: number) => (load * 100) / 9.81;

export type Situation = 'rest' | 'springs' | 'slips' | 'hard' | 'torn';
export function situationOf(bar: Bar, load: number): Situation {
  if (isTorn(bar)) {
    return 'torn';
  }
  const bent = bar.peak > METALS[bar.metal].yields;
  if (bent) {
    return load >= bar.peak ? 'slips' : 'hard';
  }
  return load === 0 ? 'rest' : 'springs';
}
