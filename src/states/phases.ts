export const SUBSTANCES = ['water', 'carbonDioxide'] as const;
export type SubstanceId = (typeof SUBSTANCES)[number];
export type Phase = 'solid' | 'liquid' | 'gas' | 'supercritical';

/** Temperatures in K, pressures in Pa; the lines give the pressure at which two phases exist side by side. */
interface Diagram {
  triple: { temperature: number; pressure: number };
  critical: { temperature: number; pressure: number };
  boiling(temperature: number): number;
  sublimation(temperature: number): number;
  melting(temperature: number): number;
  /** °C, what the diagram and the slider show. */
  range: [from: number, to: number];
}

export const KELVIN = 273.15;
type Term = [factor: number, power: number];
const sum = (terms: Term[], x: number) => terms.reduce((total, [factor, power]) => total + factor * x ** power, 0);

export const DIAGRAMS: Record<SubstanceId, Diagram> = {
  // equations of the IAPWS: Wagner and Pruss (1993) for boiling, release R14-08 (2011) for ice
  water: {
    triple: { temperature: 273.16, pressure: 611.657 },
    critical: { temperature: 647.096, pressure: 22.064e6 },
    range: [-60, 420],
    boiling(t) {
      const terms: Term[] = [
        [-7.85951783, 1],
        [1.84408259, 1.5],
        [-11.7866497, 3],
        [22.6807411, 3.5],
        [-15.9618719, 4],
        [1.80122502, 7.5],
      ];
      return 22.064e6 * Math.exp((647.096 / t) * sum(terms, 1 - t / 647.096));
    },
    sublimation(t) {
      const share = t / 273.16;
      const terms: Term[] = [
        [-21.2144006, 0.00333333333],
        [27.3203819, 1.20666667],
        [-6.1059813, 1.70333333],
      ];
      return 611.657 * Math.exp(sum(terms, share) / share);
    },
    melting(t) {
      const share = t / 273.16;
      return 611.657 * (1 + 1195393.37 * (1 - share ** 3) + 80818.3159 * (1 - share ** 25.75) + 3338.2686 * (1 - share ** 103.75));
    },
  },
  // Span and Wagner (1996)
  carbonDioxide: {
    triple: { temperature: 216.592, pressure: 517950 },
    critical: { temperature: 304.1282, pressure: 7.3773e6 },
    range: [-120, 80],
    boiling(t) {
      const terms: Term[] = [
        [-7.0602087, 1],
        [1.9391218, 1.5],
        [-1.6463597, 2],
        [-3.2995634, 4],
      ];
      return 7.3773e6 * Math.exp((304.1282 / t) * sum(terms, 1 - t / 304.1282));
    },
    sublimation(t) {
      const terms: Term[] = [
        [-14.740846, 1],
        [2.4327015, 1.9],
        [-5.3061778, 2.9],
      ];
      return 517950 * Math.exp((216.592 / t) * sum(terms, 1 - t / 216.592));
    },
    melting(t) {
      const above = t / 216.592 - 1;
      return 517950 * (1 + 1955.539 * above + 2055.4593 * above ** 2);
    },
  },
};

/** K; below this, ice under pressure turns into other kinds of ice instead of melting. */
const LAST_MELTING = 251.165;

export function phaseOf(substance: SubstanceId, temperature: number, pressure: number): Phase {
  const { triple, critical, boiling, sublimation, melting } = DIAGRAMS[substance];
  if (temperature < triple.temperature) {
    if (pressure < sublimation(temperature)) {
      return 'gas';
    }
    // ice is special: pressure melts it
    return substance === 'water' && temperature > LAST_MELTING && pressure > melting(temperature) ? 'liquid' : 'solid';
  }
  if (temperature < critical.temperature && pressure < boiling(temperature)) {
    return 'gas';
  }
  if (substance === 'carbonDioxide' && pressure > melting(temperature)) {
    return 'solid';
  }
  if (temperature < critical.temperature) {
    return 'liquid';
  }
  return pressure < critical.pressure ? 'gas' : 'supercritical';
}

/** K at which it turns into gas at this pressure: by boiling, below the triple point by subliming; `null` above the critical point. */
export function gasPoint(substance: SubstanceId, pressure: number): { temperature: number; boils: boolean } | null {
  const { triple, critical, boiling, sublimation } = DIAGRAMS[substance];
  if (pressure >= critical.pressure) {
    return null;
  }
  const boils = pressure >= triple.pressure;
  const line = boils ? boiling : sublimation;
  let [low, high] = boils ? [triple.temperature, critical.temperature] : [60, triple.temperature];
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    [low, high] = line(middle) < pressure ? [middle, high] : [low, middle];
  }
  return { temperature: (low + high) / 2, boils };
}

/** Pa */
export const PLACES = { sea: 101325, everest: 33700, cooker: 201325, mars: 636 } as const;
export type PlaceId = keyof typeof PLACES;
