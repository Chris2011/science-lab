import type { PlacedAtom } from '@/molecules/molecules';

const DEGREE = Math.PI / 180;
/** Å */
const CARBON = 1.54;
const HYDROGEN = 1.09;
/** Half of the tetrahedral angle between two bonds. */
const HALF = (109.47 / 2) * DEGREE;
const [ALONG, ACROSS] = [Math.sin(HALF), Math.cos(HALF)];

type Point = readonly [number, number, number];
const move = ([x, y, z]: Point, [dx, dy, dz]: Point, length: number): Point => [x + dx * length, y + dy * length, z + dz * length];
const atom = (symbol: string, [x, y, z]: Point): PlacedAtom => [symbol, x, y, z];

/** What sits on a carbon of the chain in place of a hydrogen atom, in the direction `way`. */
type Side = (from: Point, way: Point) => PlacedAtom[];
const single =
  (symbol: string, length: number): Side =>
  (from, way) => [atom(symbol, move(from, way, length))];
export const HYDROGENS: Side = single('H', HYDROGEN);

/**
 * A zigzag chain of `count` carbon atoms in a plane, the most stable shape. `sideOf` says what sits on carbon `i` at the
 * front (`side` 1) or back (−1).
 */
export function chain(count: number, sideOf: (i: number, side: 1 | -1) => Side, end: Side = HYDROGENS): PlacedAtom[] {
  const atoms: PlacedAtom[] = [];
  for (let i = 0; i < count; i++) {
    const up = i % 2 === 0 ? 1 : -1;
    const here: Point = [(i - (count - 1) / 2) * CARBON * ALONG, (up * CARBON * ACROSS) / 2, 0];
    atoms.push(atom('C', here));
    for (const side of [1, -1] as const) {
      atoms.push(...sideOf(i, side)(here, [0, up * ACROSS, side * ALONG]));
    }
    if (i === 0) {
      atoms.push(...end(here, [-ALONG, -up * ACROSS, 0]));
    }
    if (i === count - 1) {
      atoms.push(...end(here, [ALONG, -up * ACROSS, 0]));
    }
  }
  return atoms;
}

/** Straight-chain alkane CₙH₂ₙ₊₂. */
export const alkane = (count: number) => chain(count, () => HYDROGENS);

/** Boiling and melting points in °C of the straight-chain alkanes from methane to eicosane (Wikipedia, Alkane). */
export const BOILING = [-162, -89, -42, 0, 36, 69, 98, 126, 151, 174, 196, 216, 235, 253, 270, 287, 303, 317, 330, 343] as const;
export const MELTING = [-182, -183, -188, -138, -130, -95, -91, -57, -54, -30, -26, -10, -5.4, 5.9, 10, 18, 22, 28, 32, 37] as const;
export const LONGEST = BOILING.length;

export function stateAt(count: number, celsius: number) {
  if (celsius >= BOILING[count - 1]!) {
    return 'gas';
  }
  return celsius >= MELTING[count - 1]! ? 'liquid' : 'solid';
}

/** What chains of this length are used for. */
export function useOf(count: number) {
  if (count <= 2) {
    return 'natural';
  }
  if (count <= 4) {
    return 'bottled';
  }
  if (count <= 10) {
    return 'petrol';
  }
  return count < LONGEST ? 'diesel' : 'wax';
}

/** –CH₃: a carbon whose three hydrogens point away from the chain. */
const methyl: Side = (from, way) => {
  const centre = move(from, way, CARBON);
  const sides = perpendicular(way);
  return [
    atom('C', centre),
    ...[0, 120, 240].map((angle) => {
      const [c, s] = [Math.cos(angle * DEGREE) * 0.943, Math.sin(angle * DEGREE) * 0.943];
      const direction = way.map((part, k) => part / 3 + sides[0][k]! * c + sides[1][k]! * s) as unknown as Point;
      return atom('H', move(centre, direction, HYDROGEN));
    }),
  ];
};

/** –C₆H₅: a flat ring, turned across the chain so that neighbours do not touch. */
const phenyl: Side = (from, way) => {
  const RING = 1.39;
  const centre = move(from, way, 1.51 + RING);
  const [, side] = perpendicular(way);
  return Array.from({ length: 6 }, (_, k) => {
    const [c, s] = [Math.cos(k * 60 * DEGREE), Math.sin(k * 60 * DEGREE)];
    const out = way.map((part, axis) => -part * c + side[axis]! * s) as unknown as Point;
    const corner = atom('C', move(centre, out, RING));
    // the first corner is the one that holds on to the chain
    return k === 0 ? [corner] : [corner, atom('H', move(centre, out, RING + HYDROGEN))];
  }).flat();
};

/** Two directions at right angles to `way`, which lies in the plane across the chain; the first runs along the chain. */
const perpendicular = ([, y, z]: Point): [Point, Point] => [
  [1, 0, 0],
  [0, z, -y],
];

const fluorine = single('F', 1.35);
/** `group` sits on every second carbon; `all` on the others too. */
const PLASTIC_SIDES = {
  polyethylene: { group: HYDROGENS, all: HYDROGENS },
  polypropylene: { group: methyl, all: HYDROGENS },
  pvc: { group: single('Cl', 1.77), all: HYDROGENS },
  polystyrene: { group: phenyl, all: HYDROGENS },
  ptfe: { group: fluorine, all: fluorine },
} as const satisfies Record<string, { group: Side; all: Side }>;
export type PlasticId = keyof typeof PLASTIC_SIDES;
export const PLASTICS = Object.keys(PLASTIC_SIDES) as PlasticId[];

/** A piece of the endless chain made of `units` monomers. The groups change sides, so they have room. */
export function plasticChain(id: PlasticId, units: number): PlacedAtom[] {
  const { group, all } = PLASTIC_SIDES[id];
  return chain(units * 2, (i, side) => (i % 2 === 0 && side === (i % 4 === 0 ? 1 : -1) ? group : all), all);
}
