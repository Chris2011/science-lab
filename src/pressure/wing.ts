import { GRAVITY } from './floating';

/** A small propeller plane for four people: m², m, kg. */
const PLANE = { area: 16.2, span: 11, mass: 1111 } as const;
export const WEIGHT = PLANE.mass * GRAVITY;
/** kg/m³ */
const AIR = 1.225;
/** From this angle on the air no longer follows the wing. */
export const STALL = 15;
export const ANGLES = { min: -5, max: 22 } as const;

const rad = (degrees: number) => (degrees * Math.PI) / 180;

type Complex = readonly [number, number];
const times = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c];
const over = ([a, b]: Complex, [c, d]: Complex): Complex => {
  const size = c * c + d * d;
  return [(a * c + b * d) / size, (b * c - a * d) / size];
};

/** The wing is a circle bent by z + 1/z (Joukowski); there the flow is known exactly. */
const MIDDLE: Complex = [-0.09, 0.05];
const RADIUS = Math.hypot(1 - MIDDLE[0], MIDDLE[1]);
/** A curved wing still lifts at 0°: degrees at which it stops doing so, without the sign. */
export const CURVE = (Math.asin(MIDDLE[1] / RADIUS) * 180) / Math.PI;

export function bend(point: Complex): Complex {
  const [x, y] = over([1, 0], point);
  return [point[0] + x, point[1] + y];
}
/** Back again, for points outside the wing (not right at its lower rear surface, where two points of the circle picture fit). */
export function unbend([x, y]: Complex): Complex {
  const [a, b] = times([x, y], [x, y]);
  const size = Math.hypot(a - 4, b);
  let [p, q] = [Math.sqrt(Math.max(0, (size + a - 4) / 2)), Math.sign(b || 1) * Math.sqrt(Math.max(0, (size - a + 4) / 2))];
  // the root that leads away from the wing
  if (p * x + q * y < 0) {
    [p, q] = [-p, -q];
  }
  return [(x + p) / 2, (y + q) / 2];
}
export const outline = (count: number): Complex[] =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return bend([MIDDLE[0] + RADIUS * Math.cos(angle), MIDDLE[1] + RADIUS * Math.sin(angle)]);
  });

/** Outside the circle? */
export const isFree = (point: Complex) => Math.hypot(point[0] - MIDDLE[0], point[1] - MIDDLE[1]) > RADIUS * 1.001;

/**
 * Speed of the air at a point of the circle picture, as seen in the wing picture; 1 = far away.
 * `pace` is how the point itself moves in the circle picture.
 */
export function flowAt(point: Complex, degrees: number): { air: Complex; pace: Complex } {
  const angle = rad(degrees);
  const from: Complex = [point[0] - MIDDLE[0], point[1] - MIDDLE[1]];
  const turn = 2 * RADIUS * Math.sin(angle + rad(CURVE));
  const [ax, ay] = over([RADIUS ** 2 * Math.cos(angle), RADIUS ** 2 * Math.sin(angle)], times(from, from));
  const [bx, by] = over([0, turn], from);
  const inCircle: Complex = [Math.cos(angle) - ax + bx, -Math.sin(angle) - ay + by];
  const [sx, sy] = over([1, 0], times(point, point));
  const stretch: Complex = [1 - sx, -sy];
  const [u, v] = over(inCircle, stretch);
  const air: Complex = [u, -v];
  return { air, pace: over(air, stretch) };
}

/** How well the wing lifts: lifting line for a wing of this length, falling off after the stall. */
export function liftNumber(degrees: number): number {
  const slope = (2 * Math.PI) / (1 + 2 / (PLANE.span ** 2 / PLANE.area));
  const number = slope * rad(Math.min(degrees, STALL) + CURVE);
  return degrees <= STALL ? number : Math.max(0.8, number - (degrees - STALL) * 0.13);
}

/** N */
export const lift = (degrees: number, kmh: number) => 0.5 * AIR * (kmh / 3.6) ** 2 * PLANE.area * liftNumber(degrees);

export type Situation = 'stall' | 'level' | 'climb' | 'sink' | 'down';
export function situationOf(degrees: number, kmh: number): Situation {
  if (degrees > STALL) {
    return 'stall';
  }
  const share = lift(degrees, kmh) / WEIGHT;
  if (share < 0) {
    return 'down';
  }
  return share > 1.05 ? 'climb' : share < 0.95 ? 'sink' : 'level';
}
