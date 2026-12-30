export const GRAVITY = 9.81;

/** kg/m³ */
export const MATERIALS = { cork: 240, pine: 373, oak: 710, ice: 917, aluminium: 2700, iron: 7870, gold: 19320 } as const;
export type MaterialId = keyof typeof MATERIALS;
export const FLUIDS = { water: 1000, sea: 1025, mercury: 13546 } as const;
export type FluidId = keyof typeof FLUIDS;
const AIR = 1.2;

/** m³: a block of one litre. */
const VOLUME = 0.001;

export interface Floating {
  /** Of the whole block, kg/m³. */
  density: number;
  /** Share of the block below the surface once it is at rest. */
  below: number;
  sinks: boolean;
  /** N */
  weight: number;
  buoyancy: number;
}

/** `hollow`: share (0–1) of the block that is filled with air instead. */
export function float(material: MaterialId, fluid: FluidId, hollow: number): Floating {
  const density = MATERIALS[material] * (1 - hollow) + AIR * hollow;
  const share = density / FLUIDS[fluid];
  const below = Math.min(1, share);
  return {
    density,
    below,
    sinks: share > 1,
    weight: density * VOLUME * GRAVITY,
    buoyancy: FLUIDS[fluid] * below * VOLUME * GRAVITY,
  };
}
export type Situation = 'sinks' | 'ship' | 'deep' | 'high';
export function situationOf({ sinks, below }: Floating, material: MaterialId, fluid: FluidId): Situation {
  if (sinks) {
    return 'sinks';
  }
  if (MATERIALS[material] > FLUIDS[fluid]) {
    return 'ship';
  }
  return below > 0.6 ? 'deep' : 'high';
}
