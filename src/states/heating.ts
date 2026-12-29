/** What 1 kg of water takes at sea level, kJ (per K where it warms up). */
const STEPS = [
  { id: 'ice', from: -20, to: 0, energy: 2.03 * 20 },
  { id: 'melting', from: 0, to: 0, energy: 333.55 },
  { id: 'water', from: 0, to: 100, energy: 4.184 * 100 },
  { id: 'boiling', from: 100, to: 100, energy: 2257 },
  { id: 'steam', from: 100, to: 120, energy: 2.08 * 20 },
] as const;
export type StepId = (typeof STEPS)[number]['id'];

/** Where each step starts, kJ; the last entry is the end. */
export const CORNERS = STEPS.reduce(
  (corners, { to, energy }) => [...corners, { energy: corners.at(-1)!.energy + energy, temperature: to }],
  [{ energy: 0, temperature: -20 as number }],
);
export const MOST = CORNERS.at(-1)!.energy;

/** Step and °C after putting in `energy` kJ; `share` (0–1) is how much of the step is done. */
export function heated(energy: number): { step: StepId; temperature: number; share: number } {
  const index = Math.max(
    0,
    CORNERS.findLastIndex((corner, i) => i < STEPS.length && corner.energy <= energy),
  );
  const { id, from, to, energy: whole } = STEPS[index]!;
  const share = Math.min(1, (energy - CORNERS[index]!.energy) / whole);
  return { step: id, temperature: from + (to - from) * share, share };
}
