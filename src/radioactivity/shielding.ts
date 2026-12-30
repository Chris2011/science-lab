export const RAYS = ['alpha', 'beta', 'gamma'] as const;
export type RayId = (typeof RAYS)[number];
export const MATERIALS = ['paper', 'aluminium', 'lead'] as const;
export type MaterialId = (typeof MATERIALS)[number];

/** MeV: alpha from americium-241, the fastest beta from yttrium-90, gamma from caesium-137. */
export const ENERGY: Record<RayId, number> = { alpha: 5.486, beta: 2.28, gamma: 0.6617 };

/**
 * `density` in g/cm³; `gamma`: mass attenuation in cm²/g at 0.662 MeV, interpolated between the NIST values
 * for 0.6 and 0.8 MeV (paper as water); `mass`: effective mass number for the range of alpha particles.
 */
const STUFF: Record<MaterialId, { density: number; gamma: number; mass: number }> = {
  paper: { density: 0.8, gamma: 0.0857, mass: 12 },
  aluminium: { density: 2.7, gamma: 0.0746, mass: 27 },
  lead: { density: 11.35, gamma: 0.1111, mass: 207 },
};

/** mm an alpha particle gets: range in air 0.31 E^1.5 cm, carried over with the Bragg–Kleeman rule. */
export function alphaRange(material: MaterialId): number {
  const { density, mass } = STUFF[material];
  const inAir = 0.31 * ENERGY.alpha ** 1.5;
  return ((3.2e-4 * Math.sqrt(mass)) / density) * inAir * 10;
}

/** mm the fastest beta particle gets (Katz and Penfold 1952). */
export function betaRange(material: MaterialId): number {
  const energy = ENERGY.beta;
  const milligrams = 412 * energy ** (1.265 - 0.0954 * Math.log(energy));
  return (milligrams / 1000 / STUFF[material].density) * 10;
}

/** Share (0–1) that gets through `thickness` mm. */
export function shareThrough(ray: RayId, material: MaterialId, thickness: number): number {
  const { density, gamma } = STUFF[material];
  const centimetres = thickness / 10;
  if (ray === 'alpha') {
    // all have the same energy, so they get equally far
    return thickness < alphaRange(material) ? 1 : 0;
  }
  if (ray === 'beta') {
    // slow and fast ones together fade about exponentially, up to the range of the fastest
    return thickness < betaRange(material) ? Math.exp((-17 / ENERGY.beta ** 1.14) * density * centimetres) : 0;
  }
  return Math.exp(-gamma * density * centimetres);
}

/** mm that halve the gamma rays. */
export const halfThickness = (material: MaterialId) => (Math.LN2 / (STUFF[material].gamma * STUFF[material].density)) * 10;

/** Doses in mSv (Wikipedia: Banana equivalent dose, Background radiation, Sievert; dentist: IAEA, 1 to 8 µSv). */
export const DOSES = [
  { id: 'banana', dose: 0.0001 },
  { id: 'dental', dose: 0.008 },
  { id: 'year', dose: 2.4 },
  { id: 'scan', dose: 7 },
  { id: 'lethal', dose: 3500 },
] as const;
