import { CylinderGeometry, Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { elementOf } from '@/elements/elements';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { ATOMS, type NameOf, pictureAt, PICTURES } from './breath';

const SCALE = 1.05;
const UP = new Vector3(0, 1, 0);

/** Carbon dioxide and water join to carbonic acid, which gives off a proton; and all the way back, as in the lungs. */
export function createCarbonicAcid(nameOf: NameOf): StageModel {
  const group = new Group();
  const atoms = ATOMS.map((symbol, i) => {
    const atom = new Group();
    const label = textLabel(symbol, 0.34);
    atom.add(new Mesh(new SphereGeometry(symbol === 'H' ? 0.27 : 0.42, 32, 24), plastic(elementOf(symbol).color)), label);
    group.add(atom);
    return { atom, places: PICTURES.map(({ at }) => new Vector3(...at[i]!, 0).multiplyScalar(SCALE)) };
  });
  const bonds = [...new Set(PICTURES.flatMap((picture) => picture.bonds.map((pair) => pair.join())))].map((key) => {
    const [from, to] = key.split(',').map(Number) as [number, number];
    const mesh = new Mesh(new CylinderGeometry(0.1, 0.1, 1, 12), plastic('#dfe5f2'));
    group.add(mesh);
    return { from, to, mesh, inPicture: PICTURES.map((picture) => picture.bonds.some((pair) => pair.join() === key)) };
  });

  const labels = (
    [
      ['carbonDioxide', 0, -1.3, -2.1],
      ['water', 0, 1.7, -2.1],
      ['carbonicAcid', 1, 0.4, 2.1],
      ['bicarbonate', 2, -0.7, 2.1],
      ['proton', 2, 2, -2.1],
    ] as const
  ).map(([part, picture, x, y]) => {
    const label = textLabel(nameOf(part), 0.3);
    label.position.set(x, y, 0.6);
    group.add(label);
    return { label, picture };
  });

  let time = 0;
  const between = new Vector3();
  return {
    group,
    focus: new Vector3(),
    update(motion) {
      time += motion;
      const now = pictureAt(time);
      const first = Math.min(1, Math.floor(now));
      group.rotation.y = Math.sin(time * 0.4) * 0.3;
      for (const { atom, places } of atoms) {
        atom.position.lerpVectors(places[first]!, places[first + 1]!, now - first);
      }
      for (const { from, to, mesh, inPicture } of bonds) {
        const [start, end] = [atoms[from]!.atom.position, atoms[to]!.atom.position];
        between.subVectors(end, start);
        mesh.visible = inPicture[Math.round(now)]!;
        mesh.position.addVectors(start, end).multiplyScalar(0.5);
        mesh.scale.y = between.length();
        mesh.quaternion.setFromUnitVectors(UP, between.normalize());
      }
      for (const { label, picture } of labels) {
        label.material.opacity = Math.max(0, 1 - Math.abs(now - picture) * 3);
      }
    },
  };
}
