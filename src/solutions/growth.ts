import { seededRandom } from '@/shared/random';

/** Places along each edge of the space a crystal can grow in. */
export const SIZE = 33;
const AREA = SIZE * SIZE;
const SIDES = [1, -1, SIZE, -SIZE, AREA, -AREA];
export const MOST_BLOCKS = 4000;

export interface Growth {
  filled: Uint8Array;
  /** Filled places in the order in which they were taken. */
  blocks: number[];
  /** Empty places next to the crystal. */
  edge: Set<number>;
  random: () => number;
}

export const placeOf = (cell: number): [number, number, number] => [
  (cell % SIZE) - (SIZE - 1) / 2,
  (Math.floor(cell / SIZE) % SIZE) - (SIZE - 1) / 2,
  Math.floor(cell / AREA) - (SIZE - 1) / 2,
];
const inside = (cell: number) => placeOf(cell).every((x) => Math.abs(x) < (SIZE - 1) / 2);

function take(growth: Growth, cell: number) {
  growth.filled[cell] = 1;
  growth.blocks.push(cell);
  growth.edge.delete(cell);
  for (const side of SIDES) {
    if (!growth.filled[cell + side] && inside(cell + side)) {
      growth.edge.add(cell + side);
    }
  }
}

export function seedCrystal(seed = 5): Growth {
  const growth: Growth = { filled: new Uint8Array(SIZE ** 3), blocks: [], edge: new Set(), random: seededRandom(seed) };
  take(growth, (SIZE ** 3 - 1) / 2);
  return growth;
}

/**
 * Lets particles land on the crystal until `count` have stayed. `haste` 0–1: how far the solution is oversaturated.
 * With little haste a particle only stays where several neighbours hold it, so layers fill up and faces become flat.
 */
export function grow(growth: Growth, haste: number, count: number) {
  // chance to stay with 1, 2, 3 … neighbours; a corner with three is always good enough
  const stay = [0, haste ** 4, haste ** 1.5, 1, 1, 1, 1];
  // a new layer has to start somewhere, however slowly
  stay[1] = Math.max(stay[1]!, 0.0002);
  stay[2] = Math.max(stay[2]!, 0.03);
  let left = count;
  while (left > 0 && growth.blocks.length < MOST_BLOCKS && growth.edge.size > 0) {
    // each place gets its chance: with rare events draw the next one directly
    const places = [...growth.edge];
    const chances = places.map((cell) => stay[SIDES.reduce((sum, side) => sum + growth.filled[cell + side]!, 0)]!);
    const total = chances.reduce((sum, chance) => sum + chance, 0);
    let draw = growth.random() * total;
    const chosen = chances.findIndex((chance) => (draw -= chance) <= 0);
    take(growth, places[Math.max(0, chosen)]!);
    left--;
  }
}

/** Share of the outer sides that lie flat: 1 for a perfect cube, lower the rougher it is. */
export function smoothness({ filled, blocks }: Growth): number {
  let outside = 0;
  for (const cell of blocks) {
    for (const side of SIDES) {
      outside += filled[cell + side] ? 0 : 1;
    }
  }
  return (6 * blocks.length ** (2 / 3)) / outside;
}
