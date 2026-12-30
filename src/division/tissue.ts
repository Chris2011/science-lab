/** Radius of the round piece of tissue in cells. */
const RADIUS = 9;
export const LAYERS = 4;
const WIDTH = 2 * RADIUS + 1;
const LAYER = WIDTH * WIDTH;
const NEIGHBOURS = [1, -1, WIDTH, -WIDTH, 1 - WIDTH, WIDTH - 1];

export const EMPTY = 0;
export const HEALTHY = 1;
export const MUTANT = 2;

/** Places of the hexagon-shaped piece in the lowest layer, as index of the grid. */
const FLOOR = Array.from({ length: LAYER }, (_, i) => i).filter((i) => {
  const [q, r] = axial(i);
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) <= RADIUS;
});
export const SITES = Array.from({ length: LAYERS }, (_, layer) => FLOOR.map((i) => i + layer * LAYER)).flat();
export const FLOOR_SIZE = FLOOR.length;
const VALID = new Set(SITES);

function axial(i: number): [number, number] {
  return [((i % LAYER) % WIDTH) - RADIUS, Math.floor((i % LAYER) / WIDTH) - RADIUS];
}
/** Middle of a place in units of the distance between two cells. */
export function placeOf(site: number): [x: number, layer: number, z: number] {
  const [q, r] = axial(site);
  return [q + r / 2, Math.floor(site / LAYER), (r * Math.sqrt(3)) / 2];
}

export interface Tissue {
  cells: Uint8Array;
  random: () => number;
  /** Sites filled in the last step: cells that have just divided. */
  fresh: Set<number>;
}

export function newTissue(random: () => number): Tissue {
  const cells = new Uint8Array(LAYER * LAYERS);
  const middle = RADIUS * WIDTH + RADIUS;
  for (const site of [middle, ...NEIGHBOURS.map((side) => middle + side)]) {
    cells[site] = HEALTHY;
  }
  return { cells, random, fresh: new Set() };
}

export const countOf = ({ cells }: Tissue, kind: number) => cells.reduce((sum, cell) => sum + (cell === kind ? 1 : 0), 0);
const pick = <T>(list: T[], random: () => number) => list[Math.floor(random() * list.length)];

/**
 * One round: some cells divide. Healthy ones only when there is room next to them. Mutants also push upwards and take the
 * place of healthy neighbours.
 */
export function step(tissue: Tissue) {
  const { cells, random } = tissue;
  tissue.fresh = new Set();
  const order = SITES.filter((site) => cells[site] !== EMPTY);
  for (const site of order) {
    const kind = cells[site];
    if (kind === EMPTY || tissue.fresh.has(site) || random() > 0.3) {
      continue;
    }
    const next = NEIGHBOURS.map((side) => site + side).filter(
      (one) => VALID.has(one) && Math.floor(one / LAYER) === Math.floor(site / LAYER),
    );
    const supported = (one: number) => one < LAYER || cells[one - LAYER] !== EMPTY;
    let room = next.filter((one) => cells[one] === EMPTY && supported(one));
    if (kind === MUTANT && room.length === 0) {
      room = [site + LAYER].filter((one) => VALID.has(one) && cells[one] === EMPTY);
      if (room.length === 0 || random() < 0.4) {
        room = [...room, ...next.filter((one) => cells[one] === HEALTHY)];
      }
    }
    const target = pick(room, random);
    if (target !== undefined) {
      cells[target] = kind!;
      tissue.fresh.add(target);
    }
  }
}

/** Cuts a round hole into the tissue. */
export function wound({ cells }: Tissue) {
  for (const site of SITES) {
    const [x, , z] = placeOf(site);
    if (Math.hypot(x - 3, z) < 3.6) {
      cells[site] = EMPTY;
    }
  }
}

/** One healthy cell near the edge loses its brake. */
export function mutate({ cells, random }: Tissue) {
  const site = pick(
    SITES.filter((one) => cells[one] === HEALTHY),
    random,
  );
  if (site !== undefined) {
    cells[site] = MUTANT;
  }
}

/** A drug that kills cells while they divide: most mutants, and healthy ones that have just divided. */
export function treat({ cells, random, fresh }: Tissue) {
  for (const site of SITES) {
    if ((cells[site] === MUTANT && random() < 0.9) || (cells[site] === HEALTHY && fresh.has(site))) {
      cells[site] = EMPTY;
    }
  }
  // what hung in the air sinks down
  for (const site of FLOOR) {
    const pile = Array.from({ length: LAYERS }, (_, layer) => cells[site + layer * LAYER]!).filter((cell) => cell !== EMPTY);
    for (let layer = 0; layer < LAYERS; layer++) {
      cells[site + layer * LAYER] = pile[layer] ?? EMPTY;
    }
  }
}
