/** Planck's constant times the speed of light, in eV·nm. */
const HC = 1239.84;

/** Energy in eV needed to free an electron (Wikipedia, Work function; middle of the range where one is given). */
export const METALS = {
  caesium: { work: 1.95, color: '#e8c968' },
  potassium: { work: 2.29, color: '#c9ccd6' },
  zinc: { work: 4.3, color: '#9fb0c0' },
  copper: { work: 4.8, color: '#e08a55' },
} as const;
export type MetalId = keyof typeof METALS;
export const METAL_IDS = Object.keys(METALS) as MetalId[];
export const [SHORTEST, LONGEST] = [200, 750];

export const photonEnergy = (nanometres: number) => HC / nanometres;
/** The most energy a freed electron can keep, in eV; negative when the light cannot free any. */
export const leftover = (metal: MetalId, nanometres: number) => photonEnergy(nanometres) - METALS[metal].work;
/** The longest wavelength that still frees electrons. */
export const limitOf = (metal: MetalId) => HC / METALS[metal].work;
/** Speed of an electron in km/s. */
export const speedOf = (electronvolts: number) => 593.1 * Math.sqrt(Math.max(0, electronvolts));

const HUES = [
  [380, 275],
  [440, 240],
  [490, 180],
  [520, 120],
  [580, 55],
  [645, 0],
] as const;
/** Hue 0–360 for light of a wavelength; ultraviolet, which we cannot see, is drawn violet. */
export function hueOf(nanometres: number): number {
  const next = HUES.findIndex(([at]) => at >= nanometres);
  if (next <= 0) {
    return next === 0 ? HUES[0][1] : 0;
  }
  const [[l0, h0], [l1, h1]] = [HUES[next - 1]!, HUES[next]!];
  return h0 + ((h1 - h0) * (nanometres - l0)) / (l1 - l0);
}
