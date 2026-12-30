export const LEVELS = ['producers', 'grazers', 'hunters', 'top'] as const;
export type LevelId = (typeof LEVELS)[number];

/** Where the energy of a level goes in the springs of Silver Springs, kcal per m² and year. */
export const FLOWS: Record<LevelId, { heat: number; dead: number; eaten: number }> = {
  producers: { heat: 13187, dead: 4250, eaten: 3373 },
  grazers: { heat: 2270, dead: 720, eaten: 383 },
  hunters: { heat: 272, dead: 90, eaten: 21 },
  top: { heat: 16, dead: 5, eaten: 0 },
};
export const energyOf = (level: LevelId) => {
  const { heat, dead, eaten } = FLOWS[level];
  return heat + dead + eaten;
};

export const PYRAMIDS = ['energy', 'biomass', 'sea', 'rule'] as const;
export type PyramidId = (typeof PYRAMIDS)[number];

/** Energy put into the rule of thumb. */
export const RULE_START = 1000;

/** From the plants up; `share` in % is what the next level keeps, for the rule only. Biomass in g dry mass per m². */
export function valuesOf(id: PyramidId, share: number): number[] {
  switch (id) {
    case 'energy':
      return LEVELS.map(energyOf);
    case 'biomass':
      return [809, 37, 11, 1.5];
    case 'sea':
      return [4, 21];
    case 'rule':
      return LEVELS.map((_, i) => RULE_START * (share / 100) ** i);
  }
}

/** Side of each square slab, the largest is 1: the area stands for the value. */
export function sidesOf(values: number[]): number[] {
  const most = Math.max(...values);
  return values.map((value) => Math.sqrt(value / most));
}
