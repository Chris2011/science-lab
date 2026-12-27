/** A beetle is only its colour here: 0 = black, 1 = white. */
export type Shade = number;

export interface World {
  /** Shade of the ground, 0–1. */
  ground: number;
  /** How strongly birds pick the visible ones: 0 = by chance, 1 = always the best visible. */
  hunting: number;
  /** Largest colour difference between parent and child. */
  mutation: number;
}

export const POPULATION = 48;
const SURVIVORS = POPULATION / 2;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function firstGeneration(random: () => number): Shade[] {
  return Array.from({ length: POPULATION }, () => random());
}

/** Birds eat half of the beetles, visible ones first; the others have two children each that look nearly like them. */
export function nextGeneration(beetles: Shade[], { ground, hunting, mutation }: World, random: () => number): Shade[] {
  const survivors = beetles
    .map((shade) => ({ shade, danger: Math.abs(shade - ground) * hunting + random() * (1 - hunting) }))
    .toSorted((a, b) => a.danger - b.danger)
    .slice(0, SURVIVORS);
  return survivors.flatMap(({ shade }) => [0, 1].map(() => clamp(shade + (random() * 2 - 1) * mutation)));
}

export function meanOf(beetles: Shade[]): number {
  return beetles.reduce((sum, shade) => sum + shade, 0) / beetles.length;
}
