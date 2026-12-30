import { KELVIN } from '@/states/phases';

export const MODES = ['engine', 'pump'] as const;
export type Mode = (typeof MODES)[number];
export const HOT = { min: 20, max: 1500 } as const;
export const COLD = { min: -30, max: 100 } as const;

export interface Flows {
  /** Joules at the hot side, at the cold side and as work; the hot side is the sum of the other two. */
  hot: number;
  cold: number;
  work: number;
}
/** The best that nature allows (Carnot), for 100 J of heat on the hot side. Null when there is no difference to use. */
export function bestFlows(hot: number, cold: number): Flows | null {
  if (hot <= cold) {
    return null;
  }
  const work = 100 * (1 - (cold + KELVIN) / (hot + KELVIN));
  return { hot: 100, cold: 100 - work, work };
}
/** Heat gained for each unit of work. */
export const gainOf = ({ hot, work }: Flows) => hot / work;
/** Real heat pumps reach about half of the best gain. */
export const REAL_PUMP = 0.5;

export type Situation = 'even' | 'weak' | 'strong' | 'easy' | 'steep';
export function situationOf(mode: Mode, flows: Flows | null): Situation {
  if (!flows) {
    return 'even';
  }
  if (mode === 'engine') {
    return flows.work < 40 ? 'weak' : 'strong';
  }
  return gainOf(flows) > 6 ? 'easy' : 'steep';
}
