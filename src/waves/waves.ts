/** The medium sets the speed of a wave; here 2 m/s, a plausible value for water waves. */
export const WAVE_SPEED = 2;

export interface WaveSettings {
  /** Hz */
  frequency: number;
  /** m between the two sources */
  distance: number;
  both: boolean;
  /** The second source moves up while the first moves down. */
  opposite: boolean;
}

export function wavelengthOf(frequency: number): number {
  return WAVE_SPEED / frequency;
}

/** Height of the water at (x, z) and time: the circles of both sources simply add up. They get flatter on their way out. */
export function heightAt(x: number, z: number, time: number, { frequency, distance, both, opposite }: WaveSettings): number {
  const from = (sourceX: number, shift: number) => {
    const way = Math.hypot(x - sourceX, z);
    return Math.sin(2 * Math.PI * frequency * (time - way / WAVE_SPEED) + shift) / Math.sqrt(1 + way);
  };
  if (!both) {
    return from(0, 0);
  }
  return from(-distance / 2, 0) + from(distance / 2, opposite ? Math.PI : 0);
}
