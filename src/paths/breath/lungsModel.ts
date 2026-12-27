import { CatmullRomCurve3, DoubleSide, Group, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { createBody } from '@/body/bodyModel';
import { travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { BREATH, breathesOut, fullness, INHALE, type NameOf } from './breath';

export const GAS_COLORS = { oxygen: '#8fe3ff', carbonDioxide: '#ffd23f' } as const;
const MOUTH = new Vector3(0, 2.42, 0.62);
const LUNGS = new Vector3(0, 1, -0.05);
const SIZE = 1.35;

/** The chest of a person who breathes: the diaphragm pulls down, the lungs widen, air comes in; and back. */
export function createBreathing(nameOf: NameOf, voice = false): StageModel {
  const group = new Group();
  const body = new Group();
  const parts = createBody().filter(({ id }) => id === 'skin' || id === 'lungs');
  const lungs = parts.find(({ id }) => id === 'lungs')!;
  lungs.material.transparent = true;
  lungs.material.opacity = 0.75;
  lungs.material.depthWrite = false;

  const muscle = plastic('#d9534a');
  muscle.side = DoubleSide;
  const diaphragm = new Mesh(new SphereGeometry(0.86, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), muscle);

  const ways = [-1, 1].map(
    (side) =>
      new CatmullRomCurve3([
        new Vector3(0, 2.42, 1.5),
        MOUTH,
        new Vector3(0, 2.25, 0.1),
        new Vector3(0, 1.6, -0.05),
        new Vector3(side * 0.25, 1.2, 0.05),
        new Vector3(side * 0.5, 0.6, 0.15),
      ]),
  );
  const air = travellers(voice ? GAS_COLORS.carbonDioxide : GAS_COLORS.oxygen, 0.05, 36, (at, share, i) => {
    ways[i % 2]!.getPoint(share, at);
    at.x += Math.sin(i * 2.4) * 0.05;
    at.y += Math.cos(i * 2.4) * 0.05;
  });
  body.add(...parts.map((part) => part.group), diaphragm, air.mesh);

  // sound leaves the mouth in waves; they are drawn as rings that grow
  const rings = Array.from({ length: voice ? 5 : 0 }, () => {
    const ring = new Mesh(new TorusGeometry(0.5, 0.014, 8, 48), new MeshBasicMaterial({ color: '#ffffff', transparent: true }));
    body.add(ring);
    return ring;
  });

  const labels: ReturnType<typeof textLabel>[] = [];
  const names = voice
    ? ([['sound', 0, 3.05, 1.6]] as const)
    : ([
        ['lungs', 0.5, 1.45, 0.6],
        ['diaphragm', 0, 0.02, 0.9],
      ] as const);
  for (const [part, x, y, z] of names) {
    const label = textLabel(nameOf(part), 0.26);
    label.position.set(x, y, z);
    body.add(label);
    labels.push(label);
  }
  body.scale.setScalar(SIZE);
  body.position.set(voice ? -0.6 : 0, voice ? -2.6 : -1.9, 0);
  body.rotation.y = voice ? 1 : 0.45;
  group.add(body);
  group.updateMatrixWorld();

  // the voice starts as the breath goes out
  let time = voice ? BREATH * INHALE : 0;
  let loud = 0;
  return {
    group,
    focus: new Vector3(0.5, 0.7, 0.2).applyMatrix4(body.matrixWorld),
    update(motion, strength) {
      time += motion;
      const full = fullness(time);
      const wide = 1 + 0.13 * full;
      const deep = 1 + 0.1 * full;
      lungs.group.scale.set(wide, deep, wide);
      // the lungs hang from the top, so they grow downwards
      lungs.group.position.set(0, (1 - deep) * 1.7, (1 - wide) * LUNGS.z);
      diaphragm.position.y = 0.05 - 0.12 * full;
      diaphragm.scale.set(1, 0.5 - 0.28 * full, 0.6);
      loud += ((breathesOut(time) ? 1 : 0) - loud) * Math.min(1, motion * 5);
      air.update(1 + full * 0.55, voice ? loud : strength);
      if (voice) {
        labels[0]!.material.opacity = loud;
      }
      rings.forEach((ring, i) => {
        const share = (time * 0.7 + i / rings.length) % 1;
        ring.position.set(MOUTH.x, MOUTH.y, MOUTH.z + share * 1.7);
        ring.scale.setScalar(0.2 + share * 1.3);
        ring.material.opacity = loud * (1 - share) * Math.min(1, share * 8);
      });
    },
  };
}
