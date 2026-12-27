export const WORLDS = {
  // gravity in m/s², density of the air in kg/m³ (at the ground; Jupiter: at 1 bar)
  earth: { gravity: 9.81, air: 1.2 },
  moon: { gravity: 1.62, air: 0 },
  mars: { gravity: 3.71, air: 0.02 },
  jupiter: { gravity: 24.8, air: 0.16 },
} as const;
export type WorldId = keyof typeof WORLDS;

export interface Throw {
  /** m/s */
  speed: number;
  /** Degrees above the ground. */
  angle: number;
  world: WorldId;
  withAir: boolean;
}

export interface Point {
  x: number;
  y: number;
}

export interface Flight {
  /** One point every STEP seconds, the last one on the ground. */
  points: Point[];
  duration: number;
  distance: number;
  height: number;
}

export const STEP = 0.002;

/** Tennis ball: drag coefficient 0.55, cross-section 34 cm², 58 g → ½·c·A/m. */
const DRAG = (0.5 * 0.55 * 0.0034) / 0.058;

/** The path of a ball thrown from the ground, in small steps (midpoint rule), so air drag needs no formula of its own. */
export function flightOf({ speed, angle, world, withAir }: Throw): Flight {
  const { gravity, air } = WORLDS[world];
  const drag = withAir ? DRAG * air : 0;
  const radians = (angle * Math.PI) / 180;
  let x = 0;
  let y = 0;
  let vx = speed * Math.cos(radians);
  let vy = speed * Math.sin(radians);
  let height = 0;
  const points: Point[] = [{ x, y }];
  const pull = (ux: number, uy: number) => {
    const slowing = drag * Math.hypot(ux, uy);
    return { ax: -slowing * ux, ay: -gravity - slowing * uy };
  };
  for (;;) {
    const first = pull(vx, vy);
    const middleX = vx + (first.ax * STEP) / 2;
    const middleY = vy + (first.ay * STEP) / 2;
    const second = pull(middleX, middleY);
    const nextY = y + middleY * STEP;
    if (nextY <= 0) {
      // the part of the last step above the ground
      const share = middleY < 0 ? Math.min(1, y / (-middleY * STEP)) : 0;
      x += middleX * STEP * share;
      points.push({ x, y: 0 });
      return { points, duration: (points.length - 2 + share) * STEP, distance: x, height };
    }
    x += middleX * STEP;
    y = nextY;
    vx += second.ax * STEP;
    vy += second.ay * STEP;
    height = Math.max(height, y);
    points.push({ x, y });
  }
}
