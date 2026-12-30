/** ħ²/2m for an electron, in eV·nm². */
const HBAR2_2M = 0.0380998;

export interface Barrier {
  /** Energy of the electron in eV. */
  energy: number;
  /** Height of the barrier in eV and its width in nm. */
  height: number;
  width: number;
}

/** Radians per nm outside of the barrier. */
export const waveNumber = (energy: number) => Math.sqrt(energy / HBAR2_2M);

type Pair = [value: number, slope: number];
/** Follows a real solution of the Schrödinger equation inside the barrier over the distance `d` (may be negative). */
function across([value, slope]: Pair, d: number, { energy, height }: Barrier): Pair {
  const bend = (height - energy) / HBAR2_2M;
  const k = Math.sqrt(Math.abs(bend));
  if (k < 1e-9) {
    return [value + slope * d, slope];
  }
  const [c, s] = bend > 0 ? [Math.cosh(k * d), Math.sinh(k * d)] : [Math.cos(k * d), Math.sin(k * d)];
  return [value * c + (slope * s) / k, slope * c + value * s * k * Math.sign(bend)];
}

/** The wave as [real, imaginary] at `x` nm; it comes from the left with height 1, the barrier begins at 0. */
export function solve(barrier: Barrier) {
  const { energy, width } = barrier;
  const k = waveNumber(energy);
  // behind the barrier only a wave to the right is left: start there with height 1 and calculate back
  const inside = (x: number): [Pair, Pair] => [across([1, 0], x - width, barrier), across([0, k], x - width, barrier)];
  const [[re, reSlope], [im, imSlope]] = inside(0);
  // splits the wave at 0 into the one that comes and the one that goes back
  const come = [(re + imSlope / k) / 2, (im - reSlope / k) / 2] as const;
  const back = [(re - imSlope / k) / 2, (im + reSlope / k) / 2] as const;
  const size = come[0] ** 2 + come[1] ** 2;
  const scaled = (a: number, b: number): [number, number] => [(a * come[0] + b * come[1]) / size, (b * come[0] - a * come[1]) / size];
  return {
    through: 1 / size,
    at(x: number): [number, number] {
      if (x >= width) {
        const angle = k * (x - width);
        return scaled(Math.cos(angle), Math.sin(angle));
      }
      if (x >= 0) {
        const [[a], [b]] = inside(x);
        return scaled(a, b);
      }
      const [c, s] = [Math.cos(k * x), Math.sin(k * x)];
      return scaled((come[0] + back[0]) * c - (come[1] - back[1]) * s, (come[1] + back[1]) * c + (come[0] - back[0]) * s);
    },
  };
}
