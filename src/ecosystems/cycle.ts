export const PLACES = ['soil', 'plants', 'animals', 'dead', 'gone'] as const;
export type Place = (typeof PLACES)[number];

/** Particles of a nutrient such as nitrogen or phosphorus. */
export const PARTICLES = 120;
const IN_SOIL = 90;

/** Chance per round to move on. Chosen, not measured. */
const WAYS: Record<Place, readonly (readonly [to: Place, chance: number])[]> = {
  soil: [['plants', 0.1]],
  plants: [
    ['animals', 0.04],
    ['dead', 0.08],
  ],
  animals: [['dead', 0.15]],
  dead: [['soil', 0.12]],
  gone: [],
};

export const newCycle = (): Place[] => Array.from({ length: PARTICLES }, (_, i) => (i < IN_SOIL ? 'soil' : 'plants'));

export const countOf = (cycle: Place[], place: Place) => cycle.filter((each) => each === place).length;

/** One round; without decomposers nothing leaves what is dead. */
export function step(cycle: Place[], decomposers: boolean, random: () => number): Place[] {
  return cycle.map((place) => {
    if (place === 'dead' && !decomposers) {
      return place;
    }
    let left = random();
    for (const [to, chance] of WAYS[place]) {
      left -= chance;
      if (left < 0) {
        return to;
      }
    }
    return place;
  });
}

/** Everything the plants hold leaves the field. */
export const harvest = (cycle: Place[]): Place[] => cycle.map((place) => (place === 'plants' ? 'gone' : place));
/** Brings back what was taken away. */
export const fertilise = (cycle: Place[]): Place[] => cycle.map((place) => (place === 'gone' ? 'soil' : place));

export type Situation = 'stuck' | 'poor' | 'turning';
export function situationOf(cycle: Place[], decomposers: boolean): Situation {
  if (!decomposers) {
    return 'stuck';
  }
  return countOf(cycle, 'gone') > PARTICLES / 4 ? 'poor' : 'turning';
}
