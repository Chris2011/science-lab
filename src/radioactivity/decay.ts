import { seededRandom } from '@/shared/random';

export type UnitId = 'hours' | 'days' | 'years' | 'billionYears';

/** Half-lives from Wikipedia; `unit` is the one people use for it. */
export const NUCLIDES = {
  technetium: { half: 6.0066, unit: 'hours', equation: '⁹⁹ᵐTc → ⁹⁹Tc + γ' },
  radon: { half: 3.8215, unit: 'days', equation: '²²²Rn → ²¹⁸Po + ⁴He' },
  iodine: { half: 8.0249, unit: 'days', equation: '¹³¹I → ¹³¹Xe + e⁻ + ν̄' },
  carbon: { half: 5700, unit: 'years', equation: '¹⁴C → ¹⁴N + e⁻ + ν̄' },
  uranium: { half: 4.463, unit: 'billionYears', equation: '²³⁸U → ²³⁴Th + ⁴He' },
} as const satisfies Record<string, { half: number; unit: UnitId; equation: string }>;
export type NuclideId = keyof typeof NUCLIDES;

export const COUNT = 1000;
/** How many half-lives the experiment runs. */
export const SPAN = 8;

/** When each nucleus decays, in half-lives. Nobody can know this beforehand; the computer draws it like dice. */
export function drawDecays(seed: number): number[] {
  const random = seededRandom(seed);
  return Array.from({ length: COUNT }, () => -Math.log2(1 - random()));
}

export const leftAt = (decays: number[], time: number) => decays.filter((decay) => decay > time).length;
/** What the law of decay expects. */
export const expectedAt = (time: number) => COUNT * 2 ** -time;
