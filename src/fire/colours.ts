import type { Rgb } from '@/senses/colour';

/** Metals in a flame test: the main lines they send out, nm, and what the eye makes of it. */
export const SALTS = {
  sodium: { lines: [589, 589.6], seen: [1, 0.78, 0] },
  potassium: { lines: [404.4, 766.5], seen: [0.78, 0.4, 1] },
  lithium: { lines: [670.8], seen: [1, 0.1, 0.2] },
  calcium: { lines: [622, 553], seen: [1, 0.45, 0.1] },
  strontium: { lines: [650, 707], seen: [1, 0.08, 0.1] },
  copper: { lines: [510.6, 515.3, 521.8], seen: [0.25, 1, 0.35] },
  barium: { lines: [524.2, 513.7], seen: [0.6, 1, 0.3] },
  none: { lines: [], seen: [1, 0.72, 0.25] },
} as const satisfies Record<string, { lines: readonly number[]; seen: Rgb }>;
export type SaltId = keyof typeof SALTS;

/** Energy of a photon of that wavelength, eV. */
export const energyOf = (nanometres: number) => 1239.84 / nanometres;
/** Through blue cobalt glass the yellow of sodium is held back, so the rest shows. */
export const THROUGH_GLASS = (length: number) => (length > 540 && length < 640 ? 0.04 : 1);

export function colorOfSalt(salt: SaltId, glass: boolean): Rgb {
  const { seen, lines } = SALTS[salt];
  if (!glass) {
    return seen;
  }
  const left = lines.length === 0 ? 0.25 : Math.max(...lines.map(THROUGH_GLASS));
  return seen.map((part) => part * Math.max(0.12, left)) as unknown as Rgb;
}

export type Situation = 'plain' | 'bright' | 'hidden';
export function situationOf(salt: SaltId, glass: boolean): Situation {
  if (salt === 'none') {
    return 'plain';
  }
  return glass && salt === 'sodium' ? 'hidden' : 'bright';
}
