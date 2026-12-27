import { Group, Vector3 } from 'three';
import { createHaemoglobin } from '@/blood/haemoglobinModel';
import type { NameOf as BloodNameOf } from '@/blood/stages';
import { createCell } from '@/cell/cellModel';
import { travellers } from '@/shared/scene/copies';
import { textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './breath';
import { GAS_COLORS } from './lungsModel';

/** The haemoglobin of the blood topic; it takes up its oxygen and lets it go again. */
export function createCarrier(nameOf: BloodNameOf): StageModel {
  const { group, focus, update } = createHaemoglobin(nameOf);
  let time = 0;
  return {
    group,
    focus,
    update(motion) {
      time += motion;
      update?.(motion, Math.min(1, Math.max(0, 0.5 + 0.9 * Math.cos(time * 0.7))));
    },
  };
}

/** The animal cell of the cell topic: oxygen goes to the mitochondria, carbon dioxide leaves them. */
export function createBurningCell(nameOf: NameOf): StageModel {
  const group = new Group();
  const parts = createCell('animal');
  const cell = new Group();
  cell.add(...parts.map((part) => part.group));
  // those behind the nucleus cannot be seen
  const ends = parts
    .find(({ id }) => id === 'mitochondrion')!
    .group.children.map(({ position }) => position.clone())
    .filter(({ z }) => z > 0);
  const starts = ends.map((end) => new Vector3(end.x, end.y, 0).setLength(3.3).setZ(2));
  const way = (at: Vector3, share: number, i: number) => {
    const k = i % ends.length;
    at.lerpVectors(starts[k]!, ends[k]!, share);
    at.x += Math.sin(i * 2.4) * 0.16;
    at.y += Math.cos(i * 2.4) * 0.16;
  };
  const oxygen = travellers(GAS_COLORS.oxygen, 0.07, 32, way);
  const carbonDioxide = travellers(GAS_COLORS.carbonDioxide, 0.07, 32, (at, share, i) => {
    way(at, 1 - share, i);
    at.x += 0.3;
  });
  cell.add(oxygen.mesh, carbonDioxide.mesh);
  for (const [text, at, color] of [
    [nameOf('mitochondrion'), ends[0]!.clone().add(new Vector3(0, 0.5, 0.6)), '#ffffff'],
    [nameOf('oxygen'), new Vector3(-1.5, 2.75, 1.5), GAS_COLORS.oxygen],
    [nameOf('carbonDioxide'), new Vector3(1.5, 2.75, 1.5), GAS_COLORS.carbonDioxide],
  ] as const) {
    const label = textLabel(text, 0.32, color);
    label.position.copy(at);
    cell.add(label);
  }
  cell.scale.setScalar(0.8);
  group.add(cell);

  let time = 0;
  return {
    group,
    focus: ends[0]!.clone().multiplyScalar(0.8),
    update(motion, strength) {
      time += motion * 0.22;
      oxygen.update(time, strength);
      carbonDioxide.update(time, strength);
    },
  };
}
