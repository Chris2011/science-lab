export const CONES = ['long', 'middle', 'short'] as const;
export type ConeId = (typeof CONES)[number];
/** Wavelengths they catch best, nm; rods see in the dark. */
export const PEAKS: Record<ConeId | 'rod', number> = { long: 560, middle: 530, short: 420, rod: 498 };
/** Colours of the cells in pictures. */
export const CELL_COLORS: Record<ConeId | 'rod', string> = { long: '#ff6a5c', middle: '#5fe08a', short: '#6ea2ff', rod: '#cfd4e6' };
export const LIGHT = { min: 400, max: 700 } as const;

/** How well a pigment catches light, 1 at its peak (template by Govardovskii and others, without the second band). */
export function catches(cell: ConeId | 'rod', length: number): number {
  const peak = PEAKS[cell];
  const x = peak / length;
  const a = 0.8795 + 0.0459 * Math.exp(-((peak - 300) ** 2) / 11940);
  return 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (0.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + 0.674);
}

export type Rgb = readonly [red: number, green: number, blue: number];
/** Main wavelength of each lamp of a screen, nm. */
export const LAMPS = [620, 540, 460] as const;
/** How strongly each lamp shines, chosen so that red and green together excite the cones like yellow light of 575 nm. */
const POWER = [1.2, 0.4, 1] as const;

export type Light = { kind: 'single'; length: number } | { kind: 'screen'; lamps: Rgb };

export function answerOf(cell: ConeId | 'rod', light: Light): number {
  if (light.kind === 'single') {
    return catches(cell, light.length);
  }
  return Math.min(
    1,
    light.lamps.reduce((sum, strength, i) => sum + strength * POWER[i]! * catches(cell, LAMPS[i]!), 0),
  );
}

/** What a screen can show of a pure colour: bends between a few fixed points, fading at both ends. */
const RAINBOW: readonly (readonly [length: number, color: Rgb])[] = [
  [400, [0.3, 0, 0.5]],
  [440, [0.25, 0, 1]],
  [475, [0, 0.4, 1]],
  [495, [0, 0.9, 0.8]],
  [530, [0, 1, 0]],
  [575, [1, 0.95, 0]],
  [600, [1, 0.45, 0]],
  [640, [1, 0, 0]],
  [700, [0.45, 0, 0]],
];
export function colorOf(light: Light): Rgb {
  if (light.kind === 'screen') {
    return light.lamps;
  }
  const after = Math.max(
    1,
    RAINBOW.findIndex(([length]) => length >= light.length),
  );
  const [[from, first], [to, second]] = [RAINBOW[after - 1]!, RAINBOW[after]!];
  const share = (light.length - from) / (to - from);
  return first.map((value, i) => value + (second[i]! - value) * share) as unknown as Rgb;
}

/** What is left of a colour (linear light) when one kind of cone is missing (Viénot, Brettel and Mollon 1999). */
const WITHOUT: Record<'long' | 'middle', readonly Rgb[]> = {
  long: [
    [0.11238, 0.88762, 0],
    [0.11238, 0.88762, 0],
    [0.00401, -0.00401, 1],
  ],
  middle: [
    [0.29275, 0.70725, 0],
    [0.29275, 0.70725, 0],
    [-0.02234, 0.02234, 1],
  ],
};
export const EYES = ['all', 'noLong', 'noMiddle'] as const;
export type EyeId = (typeof EYES)[number];

export function seenBy(eye: EyeId, color: Rgb): Rgb {
  if (eye === 'all') {
    return color;
  }
  const rows = WITHOUT[eye === 'noLong' ? 'long' : 'middle'];
  const linear = color.map((value) => value ** 2.2);
  return rows.map(
    (row) =>
      Math.max(
        0,
        row.reduce((sum, part, i) => sum + part * linear[i]!, 0),
      ) **
      (1 / 2.2),
  ) as unknown as Rgb;
}

export const css = (color: Rgb) => `rgb(${color.map((value) => Math.round(Math.min(1, value) * 255)).join(' ')})`;
