import { Vector3 } from 'three';
import { type Draft, freeArms, neighboursOf, type Part } from './draft';

/** Pairs of outer electrons that take part in no bond but need room too. */
const LONE_PAIRS: Record<Part, number> = { H: 0, C: 0, N: 1, O: 2, S: 2, Cl: 3 };
/** Covalent radii in Å (Cordero 2008). */
const RADII: Record<Part, number> = { H: 0.31, C: 0.76, N: 0.71, O: 0.66, S: 1.05, Cl: 1.02 };
/** Double and triple bonds are shorter. */
const SHORTENING = [1, 1, 0.87, 0.78];
const TETRAHEDRON = Math.acos(-1 / 3);

export interface Shape {
  /** In Å, centred, one per atom. */
  positions: Vector3[];
  /** Unit vectors of the free arms of each atom. */
  arms: Vector3[][];
}

const flattened = (vector: Vector3, axis: Vector3) => vector.clone().addScaledVector(axis, -vector.dot(axis));

/** `count` directions as far apart as possible: `axis` reversed first, the others around it, starting on the side of `reference`. */
function spread(count: number, axis: Vector3, reference: Vector3): Vector3[] {
  const back = axis.clone().negate();
  if (count < 3) {
    return [back, axis.clone()].slice(0, count);
  }
  const angle = count === 3 ? (Math.PI * 2) / 3 : TETRAHEDRON;
  const rest = Array.from({ length: count - 1 }, (_, i) => {
    const around = reference.clone().applyAxisAngle(axis, (i * Math.PI * 2) / (count - 1));
    return back.clone().multiplyScalar(Math.cos(angle)).addScaledVector(around, Math.sin(angle));
  });
  return [back, ...rest];
}

/**
 * The shape after the electron pair repulsion model (VSEPR): bonds, free arms and lone pairs keep apart.
 * Neighbouring atoms are staggered. Angles are the ideal ones: water gets 109.5° instead of 104.5°.
 */
export function shapeOf(draft: Draft): Shape {
  const positions: Vector3[] = [];
  const arms: Vector3[][] = [];

  function place(index: number, position: Vector3, axis: Vector3, reference: Vector3) {
    const { symbol, parent } = draft[index]!;
    const neighbours = neighboursOf(draft, index);
    const free = freeArms(draft, index);
    const directions = spread(neighbours.length + free + LONE_PAIRS[symbol], axis, reference);
    positions[index] = position;
    arms[index] = directions.slice(neighbours.length, neighbours.length + free);
    neighbours.forEach((neighbour, i) => {
      if (neighbour.index === parent) {
        return;
      }
      const direction = directions[i]!;
      const length = (RADII[symbol] + RADII[draft[neighbour.index]!.symbol]) * SHORTENING[neighbour.order]!;
      // the next atom turns away from what is on this one
      const other = directions[i === 0 ? 1 : 0];
      const away = other ? flattened(other, direction).negate() : new Vector3();
      if (away.length() < 0.01) {
        // straight: the turn is handed on, across two double bonds by a quarter
        away.copy(flattened(reference, direction));
        if (neighbours.length === 2 && neighbours.every(({ order }) => order === 2)) {
          away.applyAxisAngle(direction, Math.PI / 2);
        }
      }
      place(neighbour.index, position.clone().addScaledVector(direction, length), direction, away.normalize());
    });
  }

  if (draft.length > 0) {
    place(0, new Vector3(), new Vector3(1, 0, 0), new Vector3(0, 1, 0));
  }
  const center = positions.reduce((sum, position) => sum.add(position), new Vector3()).divideScalar(positions.length || 1);
  return { positions: positions.map((position) => position.clone().sub(center)), arms };
}
