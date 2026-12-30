/** A virus in a cell, after the one-step growth of a phage; time in minutes. */
export const STEPS = ['attach', 'inject', 'copy', 'build', 'burst'] as const;
export type StepId = (typeof STEPS)[number];
/** When each step is reached, minutes after the virus arrives. */
export const AT: Record<StepId, number> = { attach: 0, inject: 2, copy: 5, build: 14, burst: 25 };
/** New viruses that leave the cell when it bursts. */
export const BURST = 200;
export const WATCH = 40;

export const stepAt = (minutes: number): StepId => STEPS.toReversed().find((step) => minutes >= AT[step]) ?? 'attach';

export interface Inside {
  /** Copies of the plan in the cell. */
  plans: number;
  /** Finished viruses in the cell. */
  built: number;
  /** Viruses outside, after the cell burst. */
  free: number;
  /** Whether the cell is still whole. */
  whole: boolean;
}
export function insideAt(minutes: number): Inside {
  if (minutes >= AT.burst) {
    return { plans: 0, built: 0, free: BURST, whole: false };
  }
  const copying = Math.max(0, Math.min(1, (minutes - AT.copy) / (AT.build - AT.copy)));
  const building = Math.max(0, Math.min(1, (minutes - AT.build) / (AT.burst - AT.build)));
  return { plans: Math.round(copying * BURST * 1.2), built: Math.round(building * BURST), free: 0, whole: true };
}

/** How many cells are infected after so many rounds, and how many viruses are about. */
export function after(rounds: number, cells: number): { infected: number; viruses: number } {
  let [infected, viruses] = [1, 0];
  for (let i = 0; i < rounds; i++) {
    viruses = infected * BURST;
    infected = Math.min(cells, viruses);
  }
  return { infected, viruses };
}

export type Situation = StepId;
export const situationOf = (minutes: number): Situation => stepAt(minutes);
