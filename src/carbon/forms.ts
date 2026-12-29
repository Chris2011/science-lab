import { IcosahedronGeometry, Vector3 } from 'three';
import type { PlacedAtom } from '@/molecules/molecules';
import { CRYSTALS } from '@/substances/crystals';

const BOND = 1.42;
/** Å; from nucleus to nucleus across the ball. */
const BALL = 7.1;

/** 60 corners of a football: each edge of an icosahedron is cut at its thirds. */
function buckyball(): PlacedAtom[] {
  const geometry = new IcosahedronGeometry(1);
  const position = geometry.getAttribute('position');
  const corners: Vector3[] = [];
  for (let i = 0; i < position.count; i++) {
    const corner = new Vector3().fromBufferAttribute(position, i);
    if (!corners.some((other) => other.distanceTo(corner) < 0.01)) {
      corners.push(corner);
    }
  }
  geometry.dispose();
  const edge = Math.min(...corners.slice(1).map((corner) => corner.distanceTo(corners[0]!)));
  return corners.flatMap((from) =>
    corners
      .filter((to) => to !== from && from.distanceTo(to) < edge * 1.01)
      .map((to): PlacedAtom => {
        const { x, y, z } = from
          .clone()
          .lerp(to, 1 / 3)
          .setLength(BALL / 2);
        return ['C', x, y, z];
      }),
  );
}

/** A honeycomb sheet `rings` hexagons wide, as [across, along]. */
function honeycomb(rings: number, rows: number): [number, number][] {
  const step = (BOND * Math.sqrt(3)) / 2;
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: rings }, (__, ring) =>
      [0, 1].map((k): [number, number] => [(ring * 3 + k + (row % 2) * 1.5) * BOND, (row - (rows - 1) / 2) * step]),
    ).flat(),
  ).flat();
}

const RINGS = 6;
/** The sheet rolled up; its edges meet because the width is a whole number of hexagons. */
function nanotube(): PlacedAtom[] {
  const around = RINGS * 3 * BOND;
  const radius = around / (2 * Math.PI);
  return honeycomb(RINGS, 19).map(([across, along]) => {
    const angle = (across / around) * 2 * Math.PI;
    return ['C', along, Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
}

function graphene(): PlacedAtom[] {
  const atoms = honeycomb(5, 17);
  const middle = (Math.min(...atoms.map(([x]) => x)) + Math.max(...atoms.map(([x]) => x))) / 2;
  return atoms.map(([across, along]) => ['C', along, 0, across - middle]);
}

/** Leaves out atoms at the cut that hang on by one bond or none. */
function tidy(atoms: PlacedAtom[], reach: number): PlacedAtom[] {
  return atoms.filter(([, x, y, z]) => atoms.filter(([, x2, y2, z2]) => Math.hypot(x - x2, y - y2, z - z2) < reach).length > 2);
}

const NEAR = 6.4;
export const FORMS = {
  diamond: () =>
    tidy(
      CRYSTALS.diamond.block.filter(([, x, y, z]) => Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 5.4),
      1.6,
    ),
  graphite: () =>
    tidy(
      CRYSTALS.graphite.block.filter(([, x, y, z]) => Math.hypot(x, z) < NEAR && Math.abs(y) < 5),
      1.5,
    ),
  graphene,
  nanotube,
  buckyball,
} as const satisfies Record<string, () => PlacedAtom[]>;
export type FormId = keyof typeof FORMS;
