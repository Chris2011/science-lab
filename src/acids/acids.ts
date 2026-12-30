import samples from './samples.json';

/** Everyday liquids and their rounded pH. */
export const SAMPLES: { id: string; ph: number }[] = samples;

/** Product of the concentrations of H₃O⁺ and OH⁻ in water at 25 °C. */
const WATER = 1e-14;

export type AcidId = 'hydrochloric' | 'acetic';
/** pKa of the acids; `null`: strong, it gives away every proton. */
export const ACIDS: Record<AcidId, number | null> = { hydrochloric: null, acetic: 4.756 };

/** The setup of the experiment: 20 ml of acid, and sodium hydroxide solution of the same strength is added. */
export const ACID_ML = 20;
export const STRENGTH = 0.1;

/** pH of an acid with sodium hydroxide, both in mol/l of the whole liquid. Exact: the charges of all ions must add up to zero. */
export function phOf(acid: AcidId, acidPart: number, sodium: number): number {
  const pKa = ACIDS[acid];
  /** Positive when there are too many positive ions, so the solution must hold fewer protons. */
  const excess = (ph: number) => {
    const protons = 10 ** -ph;
    const given = pKa === null ? acidPart : (acidPart * 10 ** -pKa) / (10 ** -pKa + protons);
    return sodium + protons - WATER / protons - given;
  };
  let [low, high] = [0, 14];
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (excess(middle) > 0) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return (low + high) / 2;
}

/** pH after adding `base` ml. */
export function phAfter(acid: AcidId, base: number): number {
  const volume = ACID_ML + base;
  return phOf(acid, (STRENGTH * ACID_ML) / volume, (STRENGTH * base) / volume);
}

export type IndicatorId = 'litmus' | 'methylOrange' | 'phenolphthalein';
export interface Indicator {
  /** The colour changes between these two pH values. */
  from: number;
  to: number;
  acid: string;
  base: string;
}
export const CLEAR = '#cfe4f5';
export const INDICATORS: Record<IndicatorId, Indicator> = {
  litmus: { from: 4.6, to: 8, acid: '#e8434f', base: '#4563e8' },
  methylOrange: { from: 3, to: 4.2, acid: '#ee4438', base: '#ffc93a' },
  phenolphthalein: { from: 8.3, to: 10, acid: CLEAR, base: '#f04cb0' },
};

/** 0: the colour in acid, 1: the colour in base. */
export function shareOf({ from, to }: Indicator, ph: number): number {
  return Math.min(1, Math.max(0, (ph - from) / (to - from)));
}

/** How many times more (or fewer) protons than in pure water. */
export const timesNeutral = (ph: number) => 10 ** Math.abs(7 - ph);

export type Kind = 'acid' | 'neutral' | 'base';
export const kindOf = (ph: number): Kind => (ph < 6.5 ? 'acid' : ph > 7.5 ? 'base' : 'neutral');
