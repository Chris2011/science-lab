import { Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './parts';

const SUN = new Vector3(-1.05, 0.5, 0);
const EARTH = new Vector3(1.85, -0.9, 0.4);
const RADIUS = 0.95;
const RAYS = 90;

/** Sun and Earth, neither sizes nor distance to scale. Light leaves in all directions; a little of it meets the Earth. */
export function createSun(nameOf: NameOf): StageModel {
  const group = new Group();
  const ball = new Mesh(new SphereGeometry(RADIUS, 48, 32), new MeshBasicMaterial({ color: '#ffc62e' }));
  ball.position.copy(SUN);
  const halos = [1.12, 1.28, 1.5].map((size, i) => {
    const halo = new Mesh(
      new SphereGeometry(RADIUS * size, 48, 32),
      new MeshBasicMaterial({ color: '#ffb01f', transparent: true, opacity: 0.2 - i * 0.055, depthWrite: false }),
    );
    halo.position.copy(SUN);
    return halo;
  });
  const earth = new Mesh(new SphereGeometry(0.26, 32, 24), plastic('#3f8fe0'));
  earth.position.copy(EARTH);

  // evenly spread directions (golden angle), every fifth ray goes to the Earth
  const ends = Array.from({ length: RAYS }, (_, i) => {
    if (i % 5 === 0) {
      return EARTH;
    }
    const y = 1 - (2 * i + 1) / RAYS;
    const angle = i * 2.39996;
    const ring = Math.sqrt(1 - y * y);
    return new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring).multiplyScalar(4.2).add(SUN);
  });
  const light = travellers('#fff3b0', 0.045, RAYS, (at, share, i) => {
    const start = RADIUS / SUN.distanceTo(ends[i]!);
    at.lerpVectors(SUN, ends[i]!, start + (1 - start) * ((share + i * 0.618) % 1));
  });

  const labels = (
    [
      ['sun', SUN.x, SUN.y],
      ['earth', EARTH.x, EARTH.y - 0.55],
    ] as const
  ).map(([part, x, y]) => {
    const label = textLabel(nameOf(part), 0.34);
    label.position.set(x, y, 1.4);
    return label;
  });
  group.add(ball, ...halos, earth, light.mesh, ...labels);

  let time = 0;
  return {
    group,
    focus: EARTH,
    update(motion, strength) {
      time += motion * 0.12;
      light.update(time, strength);
    },
  };
}
