import { CatmullRomCurve3, Group, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { PROTON_COLOR } from '@/elements/atomModel';
import { plastic, textLabel } from '@/shared/scene/parts';

/** A coil from a to b, the usual sign for the strong force (gluons). */
function coil(from: Vector3, to: Vector3) {
  const along = to.clone().sub(from);
  const side = along
    .clone()
    .cross(new Vector3(0, 0, 1))
    .normalize();
  const points = Array.from({ length: 90 }, (_, i) => {
    const angle = (i / 89) * Math.PI * 16;
    return from
      .clone()
      .addScaledVector(along, i / 89)
      .addScaledVector(side, Math.sin(angle) * 0.11)
      .add(new Vector3(0, 0, Math.cos(angle) * 0.11));
  });
  return new Mesh(new TubeGeometry(new CatmullRomCurve3(points), 220, 0.022, 6), plastic('#ffffff'));
}

/** Inside a proton: two up quarks and one down quark. */
export function createProton(radius: number) {
  const group = new Group();
  const shell = new Mesh(new SphereGeometry(radius, 48, 32), plastic(PROTON_COLOR, 0.28));
  group.add(shell);
  const corners = [90, 210, 330].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return new Vector3(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(radius * 0.52);
  });
  corners.forEach((corner, i) => {
    const up = i < 2;
    const quark = new Mesh(new SphereGeometry(radius * 0.19, 32, 24), plastic(up ? '#ffc93d' : '#4fd6c0'));
    const label = textLabel(up ? 'u' : 'd', 0.55);
    quark.position.copy(corner);
    label.position.copy(corner);
    group.add(quark, label, coil(corner, corners[(i + 1) % 3]!));
  });
  let time = 0;
  return {
    group,
    update(motion: number) {
      time += motion;
      group.rotation.z = Math.sin(time * 0.5) * 0.5;
      shell.scale.setScalar(1 + Math.sin(time * 2.4) * 0.015);
    },
  };
}
