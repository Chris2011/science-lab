/** Lorentz factor for a speed as a share of the speed of light. */
export const gammaOf = (beta: number) => 1 / Math.sqrt(1 - beta * beta);

/** km/s */
export const LIGHT = 299_792.458;
/** Shares of the speed of light to choose from: the Parker Solar Probe (191 km/s) up to protons in the LHC. */
export const SPEEDS = [191 / LIGHT, 0.1, 0.3, 0.5, 0.7, 0.8, 0.9, 0.95, 0.99, 0.999, 0.9999, 0.999_999, 0.999_999_99] as const;

/** Distances in light-years. */
export const TARGETS = {
  proxima: 4.25,
  trappist: 40.66,
  centre: 26_000,
  andromeda: 2_500_000,
} as const;
export type TargetId = keyof typeof TARGETS;

/** A flight one way at steady speed: years on Earth and on board, and the way as measured on board. */
export function flightOf(lightYears: number, beta: number) {
  const earth = lightYears / beta;
  return {
    earth,
    board: earth / gammaOf(beta),
    way: lightYears / gammaOf(beta),
  };
}

export interface Body {
  /** km */
  radius: number;
  /** Schwarzschild radius in km. */
  horizon: number;
}
export const BODIES = {
  earth: { radius: 6371, horizon: 8.87e-6 },
  sun: { radius: 695_700, horizon: 2.95 },
  whiteDwarf: { radius: 5634, horizon: 2.95 * 1.018 },
  neutronStar: { radius: 10, horizon: 2.95 * 1.4 },
  blackHole: { radius: 1.23e7, horizon: 1.23e7 },
} as const satisfies Record<string, Body>;
export type BodyId = keyof typeof BODIES;

/** How fast a clock at the surface runs compared with one far away, 0–1. */
export const clockAt = ({ radius, horizon }: Body) => Math.sqrt(1 - horizon / radius);

/** Seconds a clock at the surface falls behind in a year; the series keeps the tiny values exact. */
export function lagOf(body: Body): number {
  const YEAR = 31_557_600;
  const share = body.horizon / body.radius;
  return YEAR * (share < 1e-6 ? share / 2 + (share * share) / 8 : 1 - clockAt(body));
}

/**
 * Depth of the funnel below its rim at distance `r`, everything in radii of the body: the true curvature of a plane
 * through the middle (Flamm's paraboloid outside, a piece of a sphere inside).
 */
export function depthAt(r: number, share: number, rim: number): number {
  const outside = (at: number) => 2 * Math.sqrt(share * Math.max(0, at - share));
  if (r >= 1) {
    return outside(rim) - outside(r);
  }
  const bend = Math.sqrt(1 / share);
  return outside(rim) - outside(1) + bend * (Math.sqrt(1 - share * r * r) - Math.sqrt(1 - share));
}

export interface Ray {
  /** Points in the plane, in radii of the body; the light comes from the left. */
  points: [number, number][];
  /** `degrees` it was turned by, or undefined when it hits the body. */
  degrees: number | undefined;
}

/** Light passing `beside` (aimed past the middle by that much), `share`: Schwarzschild radius, both in radii of the body. */
export function rayOf(beside: number, share: number, rim: number): Ray {
  // u = 1/r against the angle: u'' = −u + 3/2 · share · u²
  const pull = (u: number) => -u + 1.5 * share * u * u;
  const FAR = 1e5;
  const STEP = 0.002;
  let u = 1 / FAR;
  let slope = Math.sqrt(Math.max(0, 1 / (beside * beside) - u * u + share * u ** 3));
  let angle = 0;
  const start = Math.asin(beside / FAR);
  const points: [number, number][] = [];
  while (u >= 1 / FAR && angle < 40) {
    const [s1, a1] = [slope, pull(u)];
    const [s2, a2] = [slope + (STEP / 2) * a1, pull(u + (STEP / 2) * s1)];
    const [s3, a3] = [slope + (STEP / 2) * a2, pull(u + (STEP / 2) * s2)];
    const [s4, a4] = [slope + STEP * a3, pull(u + STEP * s3)];
    const next = u + (STEP / 6) * (s1 + 2 * s2 + 2 * s3 + s4);
    if (next <= 1 / FAR) {
      // only a part of the last step
      angle += (STEP * (u - 1 / FAR)) / (u - next);
      break;
    }
    u = next;
    slope += (STEP / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    angle += STEP;
    if (1 / u <= rim * 1.5) {
      const direction = Math.PI - start - angle;
      points.push([Math.cos(direction) / u, Math.sin(direction) / u]);
    }
    // the tolerance lets light graze the edge of bodies that hardly bend it
    if (u > 1.001) {
      return { points, degrees: undefined };
    }
  }
  // far away the light still comes in at `start` and leaves at the same slant
  const turned = angle + 2 * start - Math.PI;
  // for weak bending the formula is more exact than the steps
  const weak = (2 * share) / beside;
  return { points, degrees: ((weak < 1e-3 ? weak : turned) * 180) / Math.PI };
}
