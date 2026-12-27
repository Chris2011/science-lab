import { CapsuleGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createCell } from '@/cell/cellModel';
import { copies, meshAt } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './model';

const CELL_SCALE = 0.72;

/** The plant cell of the cell topic; the zoom goes into one of its chloroplasts. */
export function createLeafCell(): StageModel {
  const group = new Group();
  const parts = createCell('plant');
  group.add(...parts.map((part) => part.group));
  group.scale.setScalar(CELL_SCALE);
  group.rotation.set(0.15, -0.25, 0);
  group.updateMatrixWorld();
  const chloroplast = parts.find((part) => part.id === 'chloroplast')!.group.children[1]!;
  return { group, focus: chloroplast.getWorldPosition(new Vector3()) };
}

/** Piles of discs: where they stand and how many discs they have. */
const PILES: [x: number, z: number, discs: number][] = [
  [-1.9, 0.1, 5],
  [-1.05, 0.55, 8],
  [-0.95, -0.55, 7],
  [0, 0.05, 9],
  [0.95, 0.6, 8],
  [1, -0.5, 7],
  [1.9, 0.05, 6],
];
const DISC = 0.13;

/** A chloroplast with see-through hulls: piles of discs hold the green pigment, thin bridges connect them. */
export function createChloroplast(nameOf: NameOf): StageModel {
  const group = new Group();
  for (const [radius, opacity] of [
    [1.5, 0.16],
    [1.42, 0.18],
  ] as const) {
    const hull = meshAt(new CapsuleGeometry(radius, 2.6, 16, 48), plastic('#8fe07a', opacity), [0, 0, 0]);
    hull.rotation.z = Math.PI / 2;
    group.add(hull);
  }
  const discs = PILES.flatMap(([x, z, count]) => Array.from({ length: count }, (_, i) => new Vector3(x, (i - (count - 1) / 2) * DISC, z)));
  group.add(
    copies(new CylinderGeometry(0.38, 0.38, DISC * 0.72, 32), plastic('#2f9a3a'), discs.length, (one, i) => one.position.copy(discs[i]!)),
  );
  // single layers that run from pile to pile
  const bridges = PILES.slice(1).map(([x, z], i) => ({
    from: PILES[Math.max(0, i - 1)]!,
    to: [x, z] as const,
    y: ((i % 3) - 1) * DISC * 2,
  }));
  group.add(
    copies(new RoundedBoxGeometry(1, 0.045, 0.3, 2, 0.02), plastic('#58b84d'), bridges.length, (one, i) => {
      const { from, to, y } = bridges[i]!;
      const way = new Vector3(to[0] - from[0], 0, to[1] - from[1]);
      one.position.set((from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2);
      one.rotation.y = -Math.atan2(way.z, way.x);
      one.scale.x = way.length();
    }),
  );
  const starch = meshAt(new SphereGeometry(0.3, 24, 16), plastic('#fff6dc'), [0.45, -0.85, 0.35]);
  starch.scale.set(1.5, 0.75, 1);
  const ring = meshAt(new TorusGeometry(0.2, 0.025, 8, 40), plastic('#b9a4ff'), [-0.5, 0.95, 0.4]);
  ring.scale.y = 0.6;
  group.add(starch, ring);
  for (const [part, x, y, z] of [
    ['stack', 0.95, 0.85, 0.6],
    ['stroma', -1.6, -0.85, 0.6],
  ] as const) {
    const label = textLabel(nameOf(part), 0.3);
    label.position.set(x, y, z);
    group.add(label);
  }
  group.rotation.set(0.35, -0.3, 0);
  group.updateMatrixWorld();
  return { group, focus: new Vector3(0.95, 0, 0.98).applyEuler(group.rotation) };
}
