import { cellOf, type Half, METAL_IDS, type MetalId, type Side } from '@/battery/battery';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

export interface Pack {
  left: Half;
  right: Half;
  /** Equal cells one behind the other; their voltages add up. */
  cells: number;
}
export type Knob = 'left' | 'right' | 'ions' | 'cells';

export interface BatteryTask {
  /** Volts, rounded to what the meter shows. */
  goal: number;
  /** The side that has to be the minus pole, if that matters. */
  minus?: Side;
  /** `ions`: the concentration on the right. */
  free: Knob[];
  start: Pack;
  solution: Pack;
}

export const MOST_CELLS = 6;
/** Powers of ten for the concentration. */
export const WEAKEST = -3;
/** V beside the goal that still count. */
export const MARGIN = 0.01;

const FREE: Record<Level, Knob[]> = {
  1: ['left', 'right'],
  2: ['left', 'right'],
  3: ['right', 'ions'],
  4: ['left', 'right', 'cells'],
  5: ['right', 'ions', 'cells'],
};

export function measure({ left, right, cells }: Pack) {
  const { voltage, minus } = cellOf(left, right);
  return { voltage: voltage * cells, minus };
}

export function checkBattery({ goal, minus }: BatteryTask, pack: Pack): Verdict {
  const found = measure(pack);
  if (Math.abs(found.voltage - goal) > MARGIN) {
    return 'voltage';
  }
  return minus && found.minus !== minus ? 'poles' : 'right';
}

export function makeBattery(level: Level, random: Random): BatteryTask {
  const free = FREE[level];
  const metal = (): MetalId => pick(random, METAL_IDS);
  for (;;) {
    const solution: Pack = {
      left: { metal: metal(), concentration: 1 },
      right: { metal: metal(), concentration: free.includes('ions') ? 10 ** (whole(random, 2 * WEAKEST, -1) / 2) : 1 },
      cells: free.includes('cells') ? whole(random, 2, MOST_CELLS) : 1,
    };
    const { voltage, minus } = measure(solution);
    const start: Pack = {
      left: { metal: free.includes('left') ? 'Fe' : solution.left.metal, concentration: 1 },
      right: { metal: 'Fe', concentration: 1 },
      cells: 1,
    };
    const task: BatteryTask = {
      goal: Math.round(voltage * 100) / 100,
      ...((level === 2 || level === 5) && minus && { minus }),
      free,
      start,
      solution,
    };
    if (voltage > 0.15 && checkBattery(task, start) !== 'right') {
      return task;
    }
  }
}
