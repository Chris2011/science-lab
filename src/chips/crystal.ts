/** Silicon with foreign atoms in it. */
export const KINDS = ['pure', 'n', 'p'] as const;
export type KindId = (typeof KINDS)[number];
/** Which atom is put in, and how many outer electrons it brings. */
export const DOPANTS: Record<KindId, { symbol: string; outer: number }> = {
  pure: { symbol: 'Si', outer: 4 },
  n: { symbol: 'P', outer: 5 },
  p: { symbol: 'B', outer: 3 },
};
/** eV; at this step electrons get from the full band into the empty one. */
export const GAP = 1.12;
/** Free carriers per cm³ in pure silicon at 27 °C. */
export const INTRINSIC = 1e10;
/** Silicon atoms per cm³. */
export const ATOMS = 5e22;
export const DOPING = { min: 0, max: 1e18 } as const;
export const HEAT = { min: -50, max: 300 } as const;
/** eV/K */
const BOLTZMANN = 8.617333e-5;
const KELVIN = 273.15;

/** Free carriers of pure silicon at a temperature, per cm³. */
export const intrinsicAt = (celsius: number) =>
  INTRINSIC * ((celsius + KELVIN) / 300) ** 1.5 * Math.exp((GAP / (2 * BOLTZMANN)) * (1 / 300 - 1 / (celsius + KELVIN)));

export interface Carriers {
  /** Per cm³. */
  electrons: number;
  holes: number;
  /** Compared to pure silicon at the same temperature. */
  conducts: number;
}
/** `doping`: foreign atoms per cm³. */
export function carriersIn(kind: KindId, doping: number, celsius: number): Carriers {
  const own = intrinsicAt(celsius);
  const added = kind === 'pure' ? 0 : doping;
  // the two numbers always multiply to the same value (mass action law)
  const most = (added + Math.sqrt(added * added + 4 * own * own)) / 2;
  const least = (own * own) / most;
  const [electrons, holes] = kind === 'p' ? [least, most] : [most, least];
  return { electrons, holes, conducts: (electrons + holes) / (2 * own) };
}
/** One foreign atom among so many silicon atoms. */
export const oneIn = (doping: number) => (doping > 0 ? Math.round(ATOMS / doping) : 0);

export type Situation = 'pure' | 'hot' | 'n' | 'p';
export function situationOf(kind: KindId, doping: number, celsius: number): Situation {
  if (kind !== 'pure' && doping > intrinsicAt(celsius) * 10) {
    return kind;
  }
  return celsius > 150 ? 'hot' : 'pure';
}
