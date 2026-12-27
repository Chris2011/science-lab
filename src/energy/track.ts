/** Standard gravity, m/s². */
export const GRAVITY = 9.80665;

/** The track: height in m at some places, joined by smooth waves. The ends are too high to roll over. */
const POINTS: [x: number, height: number][] = [
  [0, 6],
  [4, 0],
  [7, 2.5],
  [10, 0.5],
  [14, 6],
];
export const LENGTH = 14;
/** Below this start height the ball never gets over the hill in the middle. */
export const HILL = 2.5;

function at(x: number): { height: number; slope: number } {
  const place = Math.min(LENGTH, Math.max(0, x));
  const next = Math.max(
    1,
    POINTS.findIndex(([end]) => place <= end),
  );
  const [x0, h0] = POINTS[next - 1]!;
  const [x1, h1] = POINTS[next]!;
  const angle = (Math.PI * (place - x0)) / (x1 - x0);
  return { height: h0 + ((h1 - h0) * (1 - Math.cos(angle))) / 2, slope: ((h1 - h0) * Math.sin(angle) * Math.PI) / (2 * (x1 - x0)) };
}
export const heightAt = (x: number) => at(x).height;

/** Where on the left slope the track has this height. */
export function startAt(height: number): number {
  const [[x0, h0], [x1, h1]] = [POINTS[0]!, POINTS[1]!];
  return x0 + ((x1 - x0) / Math.PI) * Math.acos(1 - (2 * (height - h0)) / (h1 - h0));
}

export interface Ride {
  /** Place along the ground in m. */
  x: number;
  /** Speed along the track in m/s, positive to the right. */
  speed: number;
  /** Heat so far, in J per kg. */
  heat: number;
}

const STEP = 0.001;

/** Moves the ball on by `seconds`. `friction` is the coefficient: the braking force as a share of the pressing force. */
export function roll(ride: Ride, seconds: number, friction: number): Ride {
  let { x, speed, heat } = ride;
  for (let left = seconds; left > 0; left -= STEP) {
    const time = Math.min(STEP, left);
    // the slope in the middle of the step and the mean speed keep the sum of the energies constant
    const { slope } = at(x + (speed * time) / 2 / Math.hypot(1, at(x).slope));
    const along = Math.hypot(1, slope);
    const pull = (-GRAVITY * slope) / along;
    const brake = (friction * GRAVITY) / along;
    if (Math.abs(speed) <= brake * time && Math.abs(pull) <= brake) {
      // friction holds it: the last bit of motion becomes heat
      return { x, speed: 0, heat: heat + speed ** 2 / 2 };
    }
    const direction = Math.sign(speed);
    const faster = speed + (pull - direction * brake) * time;
    const way = ((speed + faster) / 2) * time;
    speed = faster;
    x += way / along;
    heat += brake * way * direction;
  }
  return { x, speed, heat };
}

export const ENERGIES = ['height', 'motion', 'heat'] as const;
export type EnergyId = (typeof ENERGIES)[number];
export const ENERGY_COLORS: Record<EnergyId, string> = { height: '#3987e5', motion: '#199e70', heat: '#d95926' };

/** All energies in joules. */
export const energiesOf = ({ x, speed, heat }: Ride, mass: number): Record<EnergyId, number> => ({
  height: mass * GRAVITY * heightAt(x),
  motion: (mass * speed ** 2) / 2,
  heat: mass * heat,
});
