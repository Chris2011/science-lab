/** What keeps microbes away, and what it does to them. */
export const WAYS = ['none', 'soap', 'heat', 'antibiotic', 'vaccine'] as const;
export type WayId = (typeof WAYS)[number];
export const BUGS = ['bacterium', 'virus'] as const;
export type BugId = (typeof BUGS)[number];

/** Share that is left of a thousand, after the usual time of use. Chosen round numbers from what each way can do. */
const LEAVES: Record<WayId, Record<BugId, number>> = {
  none: { bacterium: 1, virus: 1 },
  soap: { bacterium: 0.001, virus: 0.0005 },
  heat: { bacterium: 1e-6, virus: 1e-6 },
  antibiotic: { bacterium: 1e-4, virus: 1 },
  vaccine: { bacterium: 0.02, virus: 0.02 },
};
/** Whether the way works at all on that kind. */
export const worksOn = (way: WayId, bug: BugId) => LEAVES[way][bug] < 1;
export const leftAfter = (way: WayId, bug: BugId) => LEAVES[way][bug];

export type Situation = 'none' | 'gone' | 'useless' | 'ready';
export function situationOf(way: WayId, bug: BugId): Situation {
  if (way === 'none') {
    return 'none';
  }
  if (way === 'vaccine') {
    return 'ready';
  }
  return worksOn(way, bug) ? 'gone' : 'useless';
}
