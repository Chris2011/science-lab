import type { PlacedAtom } from '@/molecules/molecules';

export type CrystalId =
  | 'salt'
  | 'iron'
  | 'gold'
  | 'copper'
  | 'mercury'
  | 'gallium'
  | 'caesium'
  | 'aluminium'
  | 'lead'
  | 'tungsten'
  | 'diamond'
  | 'graphite';

/** How crystals are turned (radians): a cube seen exactly from the front looks flat. */
export const CRYSTAL_TURN = [0.35, 0.55, 0] as const;

export interface Crystal {
  /** The smallest piece that shows how the crystal is built, centred. */
  unit: PlacedAtom[];
  /** A larger block of the same crystal around the same centre. */
  block: PlacedAtom[];
  /** Edge of the cube of the unit in Å; `null` when the unit is no cube. */
  edge: number | null;
  /** Atoms closer than this (Å) are drawn connected; 0 = no sticks. */
  reach: number;
  /** Drawn radius per element in Å when the atoms touch. */
  radii: Record<string, number>;
}

type Site = [symbol: string, x: number, y: number, z: number];
const FACES: [number, number, number][] = [
  [0, 0, 0],
  [0.5, 0.5, 0],
  [0.5, 0, 0.5],
  [0, 0.5, 0.5],
];

/** Repeats the sites of a cubic cell; `cells` along each edge (odd, so that one cell stays in the middle), with the closing outer faces. */
function cubic(sites: Site[], edge: number, cells: number): PlacedAtom[] {
  const half = cells / 2;
  const atoms: PlacedAtom[] = [];
  for (const [symbol, sx, sy, sz] of sites) {
    for (let i = 0; i + sx <= cells; i++) {
      for (let j = 0; j + sy <= cells; j++) {
        for (let k = 0; k + sz <= cells; k++) {
          atoms.push([symbol, (i + sx - half) * edge, (j + sy - half) * edge, (k + sz - half) * edge]);
        }
      }
    }
  }
  return atoms;
}

/** Flat honeycomb sheets, every second one shifted. */
function sheets(radius: number, layers: number): PlacedAtom[] {
  const BOND = 1.42;
  const GAP = 3.35;
  const width = BOND * Math.sqrt(3);
  const count = Math.ceil(radius / BOND);
  const atoms: PlacedAtom[] = [];
  for (let layer = 0; layer < layers; layer++) {
    const y = (layer - (layers - 1) / 2) * GAP;
    const shift = layer % 2 === 0 ? 0 : BOND;
    for (let i = -count; i <= count; i++) {
      for (let j = -count; j <= count; j++) {
        for (const corner of [BOND, -BOND]) {
          // centre of a ring at (i, j); each ring brings two of its corners
          const x = (i + j / 2) * width;
          const z = j * BOND * 1.5 + corner;
          if (Math.hypot(x, z) <= radius) {
            atoms.push(['C', x, y, z + shift]);
          }
        }
      }
    }
  }
  return atoms;
}

function metal(symbol: string, sites: [number, number, number][], edge: number, neighbour: number): Crystal {
  const cell = sites.map((site): Site => [symbol, ...site]);
  return { unit: cubic(cell, edge, 1), block: cubic(cell, edge, 7), edge, reach: 0, radii: { [symbol]: neighbour / 2 } };
}

function salt(): Crystal {
  const edge = 5.64;
  const sites: Site[] = [
    ...FACES.map((site): Site => ['Cl', ...site]),
    ['Na', 0.5, 0, 0],
    ['Na', 0, 0.5, 0],
    ['Na', 0, 0, 0.5],
    ['Na', 0.5, 0.5, 0.5],
  ];
  return { unit: cubic(sites, edge, 1), block: cubic(sites, edge, 5), edge, reach: 2.9, radii: { Na: 1.02, Cl: 1.81 } };
}

function diamond(): Crystal {
  const edge = 3.567;
  const inner = FACES.map(([x, y, z]): Site => ['C', (x + 0.25) % 1, (y + 0.25) % 1, (z + 0.25) % 1]);
  const sites = [...FACES.map((site): Site => ['C', ...site]), ...inner];
  return { unit: cubic(sites, edge, 1), block: cubic(sites, edge, 5), edge, reach: 1.6, radii: { C: 0.8 } };
}

/** Lattice constants: room temperature. */
export const CRYSTALS: Record<CrystalId, Crystal> = {
  salt: salt(),
  iron: metal(
    'Fe',
    [
      [0, 0, 0],
      [0.5, 0.5, 0.5],
    ],
    2.866,
    2.482,
  ),
  gold: metal('Au', FACES, 4.078, 2.884),
  copper: metal('Cu', FACES, 3.615, 2.556),
  // lattice constants and nearest-neighbour distances from the usual crystal data
  mercury: metal('Hg', FACES, 3.005, 3.005),
  gallium: metal('Ga', FACES, 4.523, 2.484),
  caesium: metal(
    'Cs',
    [
      [0, 0, 0],
      [0.5, 0.5, 0.5],
    ],
    6.141,
    5.318,
  ),
  lead: metal('Pb', FACES, 4.95, 3.5),
  aluminium: metal('Al', FACES, 4.05, 2.86),
  tungsten: metal(
    'W',
    [
      [0, 0, 0],
      [0.5, 0.5, 0.5],
    ],
    3.165,
    2.741,
  ),
  diamond: diamond(),
  graphite: { unit: sheets(3.8, 3), block: sheets(9, 5), edge: null, reach: 1.5, radii: { C: 0.8 } },
};
