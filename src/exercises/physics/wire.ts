import { type Circuit, type Solution, solve } from '@/circuit/circuit';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

/** What can be measured: total current, or voltage and power of one lamp. */
export const MEASURES = {
  current: { unit: 'A', of: ({ current }) => current },
  voltage1: { unit: 'V', of: ({ lamps }) => lamps[0].voltage },
  power1: { unit: 'W', of: ({ lamps }) => lamps[0].power },
  power2: { unit: 'W', of: ({ lamps }) => lamps[1].power },
} as const satisfies Record<string, { unit: string; of: (solution: Solution) => number }>;
export type MeasureId = keyof typeof MEASURES;
export type Knob = 'voltage' | 'lamp1' | 'lamp2' | 'wiring';

export interface WireTask {
  goals: { id: MeasureId; value: number }[];
  free: Knob[];
  start: Circuit;
  solution: Circuit;
}

const KNOBS: Record<Level, { free: Knob[]; goals: MeasureId[][] }> = {
  1: { free: ['voltage'], goals: [['current']] },
  2: { free: ['lamp2'], goals: [['current'], ['voltage1']] },
  3: { free: ['lamp2', 'wiring'], goals: [['current'], ['power2']] },
  4: {
    free: ['lamp1', 'lamp2', 'wiring'],
    goals: [
      ['current', 'power1'],
      ['power1', 'power2'],
    ],
  },
  5: {
    free: ['voltage', 'lamp1', 'lamp2', 'wiring'],
    goals: [
      ['current', 'power1', 'voltage1'],
      ['power1', 'power2', 'voltage1'],
    ],
  },
};
/** How far beside a goal still counts, as nobody gets the last digit right. */
const MARGIN = 0.03;

const meets = (goals: WireTask['goals'], circuit: Circuit) =>
  goals.every(({ id, value }) => Math.abs(MEASURES[id].of(solve(circuit)) / value - 1) <= MARGIN);

/** A hidden circuit comes first and is measured. So every task can be solved. */
export function makeWire(level: Level, random: Random): WireTask {
  const { free, goals: choices } = KNOBS[level];
  for (;;) {
    const solution: Circuit = {
      voltage: whole(random, 2, 12),
      lamps: [whole(random, 5, 50), whole(random, 5, 50)],
      wiring: level === 2 ? 'series' : pick(random, ['series', 'parallel'] as const),
    };
    const goals = pick(random, choices).map((id) => ({ id, value: MEASURES[id].of(solve(solution)) }));
    const start: Circuit = {
      voltage: free.includes('voltage') ? 1 : solution.voltage,
      lamps: [free.includes('lamp1') ? 25 : solution.lamps[0], free.includes('lamp2') ? 25 : solution.lamps[1]],
      wiring: free.includes('wiring') ? 'series' : solution.wiring,
    };
    if (!meets(goals, start)) {
      return { goals, free, start, solution };
    }
  }
}

export const checkWire = ({ goals }: WireTask, circuit: Circuit): Verdict => (meets(goals, circuit) ? 'right' : 'values');
