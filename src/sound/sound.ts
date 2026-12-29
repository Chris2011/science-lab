/** m/s at 20 °C */
export const MEDIA = { air: 343.2, water: 1481, iron: 5120 } as const;
export type MediumId = keyof typeof MEDIA;
export const LOWEST = 10;
export const HIGHEST = 100_000;

/** Hz; the usual figures for a healthy young listener. */
export const LISTENERS = [
  { id: 'human', from: 20, to: 20_000 },
  { id: 'dog', from: 67, to: 45_000 },
  { id: 'cat', from: 55, to: 79_000 },
  { id: 'elephant', from: 16, to: 12_000 },
  { id: 'porpoise', from: 275, to: 160_000 },
] as const;

/** Sound pressure level in dB. */
export const LOUDNESS = [
  { id: 'threshold', from: 0, to: 0 },
  { id: 'talk', from: 40, to: 60 },
  { id: 'car', from: 65, to: 70 },
  { id: 'harm', from: 85, to: 85 },
  { id: 'hammer', from: 100, to: 100 },
  { id: 'pain', from: 120, to: 134 },
  { id: 'jet', from: 150, to: 150 },
] as const;

export const PARTIALS = 10;
/** Strength of the 1st, 2nd, 3rd … partial of the well-known waves. */
export const WAVES = {
  sine: (k: number) => (k === 1 ? 1 : 0),
  triangle: (k: number) => (k % 2 === 1 ? (k % 4 === 1 ? 1 : -1) / k ** 2 : 0),
  square: (k: number) => (k % 2 === 1 ? 1 / k : 0),
  sawtooth: (k: number) => 1 / k,
} as const;
export type WaveId = keyof typeof WAVES;
export const partialsOf = (wave: WaveId) => Array.from({ length: PARTIALS }, (_, i) => WAVES[wave](i + 1));

/** Sum of the partials; `phase` 1 is one full swing of the lowest one. */
export const swing = (partials: readonly number[], phase: number) =>
  partials.reduce((sum, strength, i) => sum + strength * Math.sin(2 * Math.PI * (i + 1) * phase), 0);

/** The second tone as a multiple of the first. */
export const INTERVALS = { none: 0, octave: 2, fifth: 3 / 2, third: 5 / 4, tritone: 2 ** (6 / 12), beat: 1.01 } as const;
export type IntervalId = keyof typeof INTERVALS;

/** How many times higher a tone is heard from a source with `mach` times the speed of sound, straight ahead or behind. */
export const shiftAhead = (mach: number) => 1 / (1 - mach);
export const shiftBehind = (mach: number) => 1 / (1 + mach);

/**
 * What somebody hears who stands `distance` m beside the road, `time` s after the source has passed: as a multiple of its
 * tone. What arrives now was sent out earlier, when the source was somewhere else.
 */
export function shiftPassing(speed: number, distance: number, time: number): number {
  const sound = MEDIA.air;
  // sound sent at time s arrives at s + √(distance² + (speed·s)²) / sound; solved for s
  const [a, b, c] = [sound ** 2 - speed ** 2, -2 * sound ** 2 * time, sound ** 2 * time ** 2 - distance ** 2];
  const sent = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  const place = speed * sent;
  return sound / (sound + (speed * place) / Math.hypot(distance, place));
}
