import { GRAVITY } from './floating';

/** bar at sea level */
export const SEA_LEVEL = 1.01325;
export const RANGE = { deepest: -10935, highest: 11000 } as const;

/** Pressure in bar at a height in m, below 0 in the sea. Air by the standard atmosphere, water taken as equally dense everywhere. */
export const pressureAt = (height: number) =>
  height >= 0 ? SEA_LEVEL * (1 - (0.0065 * height) / 288.15) ** 5.2559 : SEA_LEVEL + (1025 * GRAVITY * -height) / 1e5;

/** Slider from −100 to 100 to height in m: fine steps near the surface. */
export function heightOf(slider: number): number {
  const share = (Math.abs(slider) / 100) ** 3;
  const height = share * (slider < 0 ? RANGE.deepest : RANGE.highest);
  const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(height) || 1)) - 1);
  return Math.max(RANGE.deepest, Math.round(height / step) * step);
}

/** A closed balloon: volume compared to sea level, at the same temperature. */
export const volumeAt = (height: number) => SEA_LEVEL / pressureAt(height);

export const ZONES = ['trench', 'deepSea', 'freedive', 'scuba', 'pool', 'beach', 'hill', 'mountain', 'summit', 'plane'] as const;
export type ZoneId = (typeof ZONES)[number];
const UP_TO: Record<ZoneId, number> = {
  trench: -6000,
  deepSea: -214,
  freedive: -40,
  scuba: -5,
  pool: -0.5,
  beach: 100,
  hill: 1500,
  mountain: 5000,
  summit: 9000,
  plane: Infinity,
};
export const zoneOf = (height: number): ZoneId => ZONES.find((zone) => height < UP_TO[zone])!;
