import { Group, Vector3 } from 'three';
import { createBloodCells } from '@/blood/bloodModel';
import type { NameOf as BloodNameOf } from '@/blood/stages';
import { travellers } from '@/shared/scene/copies';
import { textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { findSubstance } from '@/substances/substances';
import { createUnit } from '@/substances/unit';
import type { NameOf } from './parts';

/** One molecule of glucose, turning to and fro. */
export function createSugar(): StageModel {
  const { group: molecule } = createUnit(findSubstance('glucose')!);
  const group = new Group();
  group.add(molecule);
  let time = 0;
  return {
    group,
    focus: new Vector3(),
    update(motion) {
      time += motion;
      molecule.rotation.y = Math.sin(time * 0.4) * 0.6;
    },
  };
}

/** The blood cells of the blood topic with sugar dissolved between them. */
export function createSugaryBlood(nameOf: NameOf, bloodNameOf: BloodNameOf): StageModel {
  const cells = createBloodCells(bloodNameOf);
  const sugar = travellers('#ffffff', 0.06, 60, (at, share, i) =>
    at.set(share * 7 - 3.5, ((i * 0.618) % 1) * 4.6 - 2.3 + Math.sin(share * 6 + i) * 0.15, 0.6 + ((i * 0.414) % 1) * 1.4),
  );
  const label = textLabel(nameOf('sugar'), 0.3);
  label.position.set(1.6, -1.5, 1.8);
  const group = new Group();
  group.add(cells.group, sugar.mesh, label);
  let time = 0;
  return {
    group,
    focus: cells.focus,
    update(motion, strength) {
      time += motion * 0.09;
      cells.update?.(motion, strength);
      sugar.update(time, strength);
    },
  };
}
