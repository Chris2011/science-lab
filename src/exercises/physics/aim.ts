import { type Flight, flightOf, type Throw, type WorldId, WORLDS } from '@/motion/throwing';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export const [SLOWEST, FASTEST] = [5, 40];
export const [FLATTEST, STEEPEST] = [15, 80];

export interface Goal {
  /** Metres from the start to the middle of the target, and how far beside still counts. */
  distance: number;
  reach: number;
  wall?: { x: number; height: number };
}
export interface AimTask {
  goal: Goal;
  /** What can be set; the rest stays as in `start`. */
  free: ('speed' | 'angle')[];
  start: Throw;
  solution: Throw;
}

const FREE: Record<Level, AimTask['free']> = { 1: ['speed'], 2: ['speed'], 3: ['angle'], 4: ['speed', 'angle'], 5: ['speed', 'angle'] };

/** Height of the ball above a place on the ground, 0 where it does not get to. */
export function heightAt({ points }: Flight, x: number): number {
  const next = points.findIndex((point) => point.x >= x);
  if (next <= 0) {
    return 0;
  }
  const [a, b] = [points[next - 1]!, points[next]!];
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
}

export function checkAim({ distance, reach, wall }: Goal, flight: Flight): Verdict {
  if (wall && heightAt(flight, wall.x) < wall.height) {
    return 'wall';
  }
  if (Math.abs(flight.distance - distance) <= reach) {
    return 'right';
  }
  return flight.distance < distance ? 'short' : 'far';
}

/** A hidden throw comes first; the target lies where it lands. So every task can be solved. */
export function makeAim(level: Level, random: Random): AimTask {
  for (;;) {
    const world: WorldId =
      level === 1
        ? 'earth'
        : level === 5
          ? pick(random, ['earth', 'mars', 'jupiter'] as const)
          : pick(random, Object.keys(WORLDS) as WorldId[]);
    const solution: Throw = {
      speed: whole(random, 8, FASTEST),
      angle: level === 1 ? 45 : whole(random, 20, level > 3 ? 75 : 70),
      world,
      withAir: level === 5,
    };
    const flight = flightOf(solution);
    const goal: Goal = { distance: flight.distance, reach: Math.max(0.5, flight.distance * (level === 5 ? 0.02 : 0.03)) };
    if (level > 3) {
      // somewhere on the way, as high as most of the hidden throw
      const x = flight.distance * (0.3 + 0.45 * random());
      goal.wall = { x, height: heightAt(flight, x) * (0.6 + 0.25 * random()) };
    }
    const start = { ...solution, ...(FREE[level].includes('speed') && { speed: 10 }), ...(FREE[level].includes('angle') && { angle: 45 }) };
    if (checkAim(goal, flightOf(start)) !== 'right') {
      return { goal, free: FREE[level], start, solution };
    }
  }
}
