import { KELVIN } from '@/states/phases';

/** Conductivity in W/(m·K). */
const SOLIDS = { concrete: 2, glass: 1.05, brick: 0.77, wood: 0.13, wool: 0.044 } as const;
export const FILLINGS = [...(Object.keys(SOLIDS) as (keyof typeof SOLIDS)[]), 'air', 'vacuum', 'mirror'] as const;
export type FillingId = (typeof FILLINGS)[number];
export const WAYS = ['conduction', 'convection', 'radiation'] as const;
export type WayId = (typeof WAYS)[number];

const STILL_AIR = 0.025;
/** W/(m²·K) that circling air carries in a gap, however wide it is. */
const CIRCLING = 1.25;
/** W/(m²·K⁴) */
const STEFAN = 5.670374e-8;
/** m²·K/W: thin layers of air on the inner and outer face of a wall. */
const FACES = { inner: 0.12, outer: 0.044 } as const;
/** How well the walls of a gap radiate: usual surfaces and silver. */
const GLOWS = { plain: 0.9, silver: 0.02 } as const;

/** Heat between two facing walls for a small difference around `kelvin`, W/(m²·K). */
const radiating = (glow: number, kelvin: number) => (4 * STEFAN * kelvin ** 3) / (2 / glow - 1);

/** What each way carries through the layer, W/(m²·K). */
export function waysThrough(filling: FillingId, metres: number, kelvin: number): Record<WayId, number> {
  const none = { conduction: 0, convection: 0, radiation: 0 };
  if (filling === 'vacuum' || filling === 'mirror') {
    return { ...none, radiation: radiating(filling === 'mirror' ? GLOWS.silver : GLOWS.plain, kelvin) };
  }
  if (filling === 'air') {
    const conduction = STILL_AIR / metres;
    return { conduction, convection: Math.max(0, CIRCLING - conduction), radiation: radiating(GLOWS.plain, kelvin) };
  }
  return { ...none, conduction: SOLIDS[filling] / metres };
}

export interface Wall {
  /** W/(m²·K) */
  u: number;
  /** W/m², negative when it is warmer outside. */
  flow: number;
  /** °C on the faces of the wall. */
  inner: number;
  outer: number;
  ways: Record<WayId, number>;
}
export function wallOf(filling: FillingId, centimetres: number, inside: number, outside: number): Wall {
  const ways = waysThrough(filling, centimetres / 100, (inside + outside) / 2 + KELVIN);
  const through = ways.conduction + ways.convection + ways.radiation;
  const u = 1 / (FACES.inner + 1 / through + FACES.outer);
  const flow = u * (inside - outside);
  return { u, flow, inner: inside - flow * FACES.inner, outer: outside + flow * FACES.outer, ways };
}

export type Situation = 'even' | 'solid' | 'wool' | 'air' | 'vacuum' | 'mirror';
export function situationOf(filling: FillingId, flow: number): Situation {
  if (Math.abs(flow) < 0.01) {
    return 'even';
  }
  return filling === 'air' || filling === 'vacuum' || filling === 'mirror' || filling === 'wool' ? filling : 'solid';
}
