import { KELVIN } from '@/states/phases';

/** J/(mol·K) */
const GAS = 8.314462618;
/** Breaking a pair N₂O₄ into 2 NO₂: J/mol and J/(mol·K). */
const HEAT = 57230;
const DISORDER = 175.83;
const ROOM = 298.15;

/** Equilibrium constant p(NO₂)² / p(N₂O₄) in bar. */
export const constantOf = (celsius: number) => Math.exp(DISORDER / GAS - HEAT / (GAS * (celsius + KELVIN)));

/** Colours of the particles in pictures. */
export const GAS_COLORS = { single: '#d9772b', pair: '#eef2ff' } as const;

/** Halves in the flask, single (NO₂) or in pairs (N₂O₄). At 25 °C and volume 1 this many single ones would press with 1 bar. */
export const PER_BAR = 100;

export interface Conditions {
  readonly celsius: number;
  /** Compared to the start. */
  readonly volume: number;
}

/** In balance singles² / pairs has this value. */
export const ratioOf = ({ celsius, volume }: Conditions) => (constantOf(celsius) * PER_BAR * volume * ROOM) / (celsius + KELVIN);

/** Pairs in balance among so many halves. */
export function pairsInBalance(halves: number, conditions: Conditions): number {
  const ratio = ratioOf(conditions);
  const singles = (-ratio + Math.sqrt(ratio * ratio + 8 * ratio * halves)) / 4;
  return (halves - singles) / 2;
}

/** Events per second in the picture. Real ones are a million times faster; only their relation is right. */
export function ratesOf(singles: number, pairs: number, conditions: Conditions): { breaking: number; joining: number } {
  const pace = 0.12 * 1.02 ** (conditions.celsius - 25);
  return { breaking: pace * pairs, joining: (pace * singles * singles) / ratioOf(conditions) };
}

export type Situation = 'balance' | 'joining' | 'breaking';
export function situationOf(singles: number, pairs: number, conditions: Conditions): Situation {
  const missing = pairsInBalance(singles + pairs * 2, conditions) - pairs;
  return Math.abs(missing) < 5 ? 'balance' : missing > 0 ? 'joining' : 'breaking';
}
