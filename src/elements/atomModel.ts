import { Color, Group, InstancedMesh, Mesh, Object3D, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { plastic } from '@/shared/scene/parts';

export const PROTON_COLOR = '#ff5a4d';
export const NEUTRON_COLOR = '#c9d2e3';
export const ELECTRON_COLOR = '#ffd84a';

export interface Nucleus {
  group: Group;
  /** Centre of a proton at the front, the place to zoom into. */
  proton: Vector3;
  ballRadius: number;
}

/** Protons and neutrons packed into a ball of about `radius`. */
export function createNucleus(protons: number, neutrons: number, radius: number): Nucleus {
  const count = protons + neutrons;
  const ballRadius = count === 1 ? radius * 0.5 : (radius / Math.cbrt(count)) * 0.88;
  const balls = new InstancedMesh(new SphereGeometry(1, 20, 14), plastic('#ffffff'), count);
  const place = new Object3D();
  place.scale.setScalar(ballRadius);
  let front = new Vector3(0, 0, -Infinity);
  for (let i = 0; i < count; i++) {
    const distance = count === 1 ? 0 : (radius - ballRadius * 0.6) * Math.cbrt((i + 0.5) / count);
    // an evenly spreading (R2) sequence of directions
    const height = 1 - 2 * ((0.5 + i * 0.7548776662) % 1);
    const turn = ((i * 0.5698402909) % 1) * Math.PI * 2;
    const ring = Math.sqrt(1 - height * height);
    place.position.set(Math.cos(turn) * ring, height, Math.sin(turn) * ring).multiplyScalar(distance);
    place.updateMatrix();
    balls.setMatrixAt(i, place.matrix);
    // spreads the protons evenly among the neutrons
    const isProton = Math.floor(((i + 1) * protons) / count) > Math.floor((i * protons) / count);
    balls.setColorAt(i, new Color(isProton ? PROTON_COLOR : NEUTRON_COLOR));
    if (isProton && place.position.z > front.z) {
      front = place.position.clone();
    }
  }
  balls.computeBoundingSphere();
  const group = new Group();
  group.add(balls);
  return { group, proton: front, ballRadius };
}

export interface AtomModel {
  group: Group;
  update(motion: number): void;
}

/** Shell model: the nucleus (drawn far too big) and the electrons on their shells, outermost at `radius`. */
export function createAtom(shells: number[], protons: number, neutrons: number, radius: number): AtomModel {
  const group = new Group();
  const nucleus = createNucleus(protons, neutrons, radius * 0.17);
  group.add(nucleus.group);
  const electron = new SphereGeometry(radius * (shells.length > 4 ? 0.028 : 0.042), 14, 10);
  const electronMaterial = plastic(ELECTRON_COLOR);
  electronMaterial.emissive.set(ELECTRON_COLOR).multiplyScalar(0.35);
  const ringMaterial = plastic('#ffffff', 0.35);

  const rings = shells.map((count, i) => {
    const shellRadius = shells.length === 1 ? radius * 0.75 : radius * (0.36 + (0.64 * i) / (shells.length - 1));
    const ring = new Group();
    ring.add(new Mesh(new TorusGeometry(shellRadius, radius * 0.0045, 8, 96), ringMaterial));
    const electrons = new Group();
    for (let e = 0; e < count; e++) {
      const angle = (e / count) * Math.PI * 2;
      const ball = new Mesh(electron, electronMaterial);
      ball.position.set(Math.cos(angle) * shellRadius, Math.sin(angle) * shellRadius, 0);
      electrons.add(ball);
    }
    ring.add(electrons);
    // every shell is tilted a little differently, so the atom reads as round
    ring.rotation.set(-1.15 + i * 0.16, i * 0.33 - 0.3, 0);
    group.add(ring);
    return { electrons, speed: 0.9 / (i + 1) };
  });

  return {
    group,
    update(motion) {
      nucleus.group.rotation.y += motion * 0.3;
      for (const { electrons, speed } of rings) {
        electrons.rotation.z += motion * speed;
      }
    },
  };
}
