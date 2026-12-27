export type Wiring = 'series' | 'parallel';

export interface Circuit {
  /** V */
  voltage: number;
  /** Ω of the two lamps */
  lamps: [number, number];
  wiring: Wiring;
}

export interface LampState {
  /** V across the lamp */
  voltage: number;
  /** A through the lamp */
  current: number;
  /** W turned into light and heat */
  power: number;
}

export interface Solution {
  /** Ω of both lamps together */
  resistance: number;
  /** A out of the battery */
  current: number;
  lamps: [LampState, LampState];
}

const lamp = (voltage: number, current: number): LampState => ({ voltage, current, power: voltage * current });

/** Ohm's law for an ideal battery and two lamps with constant resistance (> 0). */
export function solve({ voltage, lamps: [first, second], wiring }: Circuit): Solution {
  if (wiring === 'series') {
    const current = voltage / (first + second);
    return { resistance: first + second, current, lamps: [lamp(current * first, current), lamp(current * second, current)] };
  }
  const [a, b] = [voltage / first, voltage / second];
  return { resistance: (first * second) / (first + second), current: a + b, lamps: [lamp(voltage, a), lamp(voltage, b)] };
}

export type Corner = [x: number, y: number];

/** The point after `share` (0–1) of the way along a line of corners. */
export function pointAlong(corners: Corner[], share: number): Corner {
  const lengths = corners.slice(1).map(([x, y], i) => Math.hypot(x - corners[i]![0], y - corners[i]![1]));
  let left = share * lengths.reduce((sum, length) => sum + length, 0);
  for (const [i, length] of lengths.entries()) {
    if (left <= length) {
      const [ax, ay] = corners[i]!;
      const [bx, by] = corners[i + 1]!;
      return [ax + ((bx - ax) * left) / length, ay + ((by - ay) * left) / length];
    }
    left -= length;
  }
  return corners.at(-1)!;
}
