/** What is sent through the slits; wavelengths in picometres, for light in the hundred thousands. */
export const PARTICLES = ['light', 'electron', 'molecule'] as const;
export type ParticleId = (typeof PARTICLES)[number];

export interface Slits {
  /** Distance of the slits, 1–5 in units of the model. */
  gap: number;
  /** Wavelength, 1–5 in units of the model. */
  length: number;
  open: 'both' | 'one';
  /** A detector notices which slit each particle takes. */
  watched: boolean;
}

/** Half the width of the screen in units of the model. */
export const HALF = 1;
/** Slit width, chosen so that the bright middle just fills the screen. */
const WIDTH = 0.55;

const sinc2 = (x: number) => (Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2);

/** How likely a particle lands at `x` (−1 to 1); the highest possible value is 1. */
export function chanceAt(x: number, { gap, length, open, watched }: Slits): number {
  const one = sinc2((Math.PI * WIDTH * x * 2) / length);
  if (open === 'one' || watched) {
    return one;
  }
  // both ways add up as waves before squaring: (1 + 1)² / 4 at the most
  return one * Math.cos((Math.PI * gap * x * 2) / length) ** 2;
}

/** Distance between two bright stripes on the screen. */
export const stripeGap = ({ gap, length }: Slits) => length / (2 * gap);

/** One particle: throws darts at the curve until one lies below it. */
export function landing(slits: Slits, random: () => number): number {
  for (;;) {
    const x = (random() * 2 - 1) * HALF;
    if (random() < chanceAt(x, slits)) {
      return x;
    }
  }
}

export const BINS = 60;
export const binOf = (x: number) => Math.min(BINS - 1, Math.floor(((x + HALF) / (2 * HALF)) * BINS));
