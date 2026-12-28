import { BoxGeometry, CatmullRomCurve3, Group, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { createHaem } from '@/blood/haemoglobinModel';
import type { NameOf as BloodNameOf } from '@/blood/stages';
import { travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { IRON, type NameOf } from './stardust';

const GROUND = -0.3;
const FOOT = new Vector3(0, GROUND, 0);
const TOP = new Vector3(0, 2, 0);

/** A young plant with its roots in the soil. Iron goes from the roots up into the leaves. */
export function createPlant(nameOf: NameOf): StageModel {
  const group = new Group();
  const soil = new Mesh(new BoxGeometry(4.4, 2, 2), plastic('#8a5a3c', 0.42));
  soil.position.y = GROUND - 1;
  const green = plastic('#4aa63c');
  const pale = plastic('#f0dfc0');
  group.add(soil, new Mesh(new TubeGeometry(new CatmullRomCurve3([FOOT, TOP]), 8, 0.07, 10), green));

  const leaves = Array.from({ length: 6 }, (_, i) => {
    const side = i % 2 === 0 ? 1 : -1;
    const start = new Vector3(0, 0.45 + i * 0.27, 0);
    const end = start.clone().add(new Vector3(side * (1.45 - i * 0.12), 0.4, i % 3 === 0 ? 0.4 : -0.2));
    const leaf = new Mesh(new SphereGeometry(1, 28, 18), green);
    leaf.position.lerpVectors(start, end, 0.55);
    leaf.scale.set(start.distanceTo(end) / 2, 0.05, 0.27);
    leaf.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), end.clone().sub(start).normalize());
    group.add(leaf);
    return { start, end };
  });
  const roots = Array.from({ length: 6 }, (_, i) => {
    const x = (i - 2.5) * 0.68;
    return [new Vector3(x, GROUND - 1.75 + Math.abs(x) * 0.35, i % 2 === 0 ? 0.55 : -0.4), new Vector3(x * 0.55, GROUND - 0.75, 0.1), FOOT];
  });
  for (const root of roots) {
    group.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(root), 24, 0.045, 8), pale));
  }

  const ways = roots.map((root, i) => {
    const { start, end } = leaves[i]!;
    // from the soil beside the tip of the root
    const soilward = root[0]!.clone().add(new Vector3(i < 3 ? -0.3 : 0.3, 0.1, 0.2));
    return new CatmullRomCurve3([soilward, ...root, start, start.clone().lerp(end, 0.9)]);
  });
  const iron = travellers(IRON, 0.07, 54, (at, share, i) => {
    ways[i % ways.length]!.getPointAt(share, at);
    // in front of stem and leaf, or it would be hidden inside them
    at.z += 0.1;
    at.y += 0.05;
  });
  group.add(iron.mesh);
  for (const [text, x, y, color] of [
    [nameOf('leaf'), 1.4, 1.75, '#ffffff'],
    [nameOf('root'), 1.45, GROUND - 0.4, '#ffffff'],
    [nameOf('iron'), -1.45, GROUND - 0.4, IRON],
  ] as const) {
    const label = textLabel(text, 0.32, color);
    label.position.set(x, y, 1.2);
    group.add(label);
  }
  let time = 0;
  return {
    group,
    focus: leaves[2]!.end,
    update(motion, strength) {
      time += motion;
      group.rotation.y = Math.sin(time * 0.3) * 0.3;
      iron.update(time * 0.1, strength);
    },
  };
}

/** The haem of the blood topic, turning to and fro while its oxygen comes and goes. */
export function createIronInBlood(nameOf: BloodNameOf): StageModel {
  const { group: haem, focus, update } = createHaem(nameOf);
  const group = new Group();
  group.add(haem);
  let time = 0;
  return {
    group,
    focus,
    update(motion) {
      time += motion;
      group.rotation.y = Math.sin(time * 0.4) * 0.4;
      update?.(motion, Math.min(1, Math.max(0, 0.7 + 0.9 * Math.cos(time * 0.5))));
    },
  };
}
