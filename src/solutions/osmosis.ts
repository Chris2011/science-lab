/** Salt (NaCl) in per cent, grams in 100 ml, at which a blood cell neither swells nor shrinks. */
export const BALANCED = 0.9;
/** Part of the cell that water cannot leave: proteins and bound water. A usual rounded value. */
const FIXED = 0.4;
/** A red blood cell bursts when it has become a ball that cannot stretch any more. */
export const BURSTS = 1.65;

/** Volume of the cell compared with normal, once no more water moves. */
export function volumeAt(percent: number): number {
  return percent <= 0 ? Infinity : FIXED + (1 - FIXED) * (BALANCED / percent);
}

export function stateOf(percent: number) {
  const volume = volumeAt(percent);
  if (volume >= BURSTS) {
    return 'bursts';
  }
  return volume > 1.08 ? 'swells' : volume < 0.92 ? 'shrinks' : 'balanced';
}

/** Osmotic pressure of salt water in bar after van ’t Hoff, Π = i·c·R·T, for a dilute solution at 25 °C. */
export function pressureOf(percent: number): number {
  const MOLAR_MASS = 58.44;
  return (((2 * percent * 10) / MOLAR_MASS) * 8.314 * 298.15) / 100;
}
