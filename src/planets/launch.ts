/** A planet of your own: launched sideways at Earth's distance from a star. Lengths in astronomical units, times in years. */
export interface Launch {
  /** km/s */
  speed: number;
  /** Mass of the star, 1 = our Sun. */
  star: number;
}

/** One astronomical unit per year in km/s. */
const KM_PER_SECOND = 4.7405;
/** Gravity of our Sun in AU³/year²: this value makes Earth's year one year long. */
const SUN = 4 * Math.PI ** 2;
const SUN_RADIUS = 0.00465;

export type Outcome =
  | { kind: 'crash' | 'escape' }
  /** `nearest` and `farthest` distance from the star, `year` the time for one round. */
  | { kind: 'circle' | 'ellipse'; nearest: number; farthest: number; year: number };

/** Speed for a circle and the speed from which the planet never comes back, in km/s. */
export function limitsOf(star: number): { circle: number; escape: number } {
  const circle = Math.sqrt(SUN * star) * KM_PER_SECOND;
  return { circle, escape: circle * Math.SQRT2 };
}

/** What becomes of the planet, from its energy alone. */
export function outcomeOf({ speed, star }: Launch): Outcome {
  // kinetic energy as a share of what is needed to escape
  const share = (speed / limitsOf(star).escape) ** 2;
  if (share >= 1) {
    return { kind: 'escape' };
  }
  const axis = 0.5 / (1 - share);
  const other = 2 * axis - 1;
  if (other < SUN_RADIUS) {
    return { kind: 'crash' };
  }
  const nearest = Math.min(1, other);
  const farthest = Math.max(1, other);
  return { kind: farthest / nearest < 1.03 ? 'circle' : 'ellipse', nearest, farthest, year: Math.sqrt(axis ** 3 / star) };
}

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function launched({ speed }: Launch): Body {
  return { x: 1, y: 0, vx: 0, vy: speed / KM_PER_SECOND };
}

export const distanceOf = ({ x, y }: Body) => Math.hypot(x, y);
export const speedOf = ({ vx, vy }: Body) => Math.hypot(vx, vy) * KM_PER_SECOND;

/** Moves the planet on by `years` (leapfrog); the steps get shorter near the star, where it is fast. Returns false once it has hit the star. */
export function move(body: Body, star: number, years: number): boolean {
  const pull = () => {
    const factor = (-SUN * star) / distanceOf(body) ** 3;
    return [body.x * factor, body.y * factor] as const;
  };
  let left = years;
  while (left > 0) {
    const step = Math.min(left, (0.002 * distanceOf(body) ** 1.5) / Math.sqrt(star));
    left -= step;
    let [ax, ay] = pull();
    body.vx += (ax * step) / 2;
    body.vy += (ay * step) / 2;
    body.x += body.vx * step;
    body.y += body.vy * step;
    if (distanceOf(body) < SUN_RADIUS) {
      return false;
    }
    [ax, ay] = pull();
    body.vx += (ax * step) / 2;
    body.vy += (ay * step) / 2;
  }
  return true;
}
