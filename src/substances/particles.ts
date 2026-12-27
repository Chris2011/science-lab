import { Euler, Group, InstancedMesh, Object3D, Quaternion, SphereGeometry, Vector3 } from 'three';
import { elementOf, type Matter, matterAt } from '@/elements/elements';
import type { PlacedAtom } from '@/molecules/molecules';
import { plastic } from '@/shared/scene/parts';
import { seededRandom } from '@/shared/random';
import { CRYSTAL_TURN } from './crystals';
import { crystalOf, moleculeOf, type Substance } from './substances';

/** One thing that moves as a whole: a molecule, or a single atom of a crystal. */
interface Particle {
  home: Vector3;
  position: Vector3;
  velocity: Vector3;
  turn: Quaternion;
  spin: Vector3;
  phase: number;
  /** Stays in the middle, facing the viewer: the next stage zooms into it. */
  fixed: boolean;
}

export interface ParticleModel {
  group: Group;
  /** `celsius` decides whether the particles tremble in place, slide past each other or fly. */
  update(motion: number, celsius: number): void;
}

const GAS_BOX = 4.2;

/** Without a melting point (it decomposes first) the substance stays solid. */
export function matterOf({ melts, boils }: Substance, celsius: number): Matter {
  return matterAt(celsius, melts, boils) ?? 'solid';
}

/**
 * Many particles of the substance. `scale` is scene units per Å and matches the next stage, so zooming in feels continuous.
 * shortcut: molecular solids and liquids start from a plain cubic grid, real ones pack in their own patterns (ice: hexagons).
 */
export function createParticles(substance: Substance, scale: number): ParticleModel {
  const random = seededRandom(3);
  const molecule = moleculeOf(substance);
  const crystal = crystalOf(substance);
  const between = (size: number) => new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(size);

  const reach = molecule ? Math.max(...molecule.atoms.map(([, x, y, z]) => Math.hypot(x, y, z))) : 0;
  const spacing = molecule ? (reach * 1.3 + 1.9) * scale : 2.6 * scale;
  const homes: Vector3[] = [];
  if (crystal) {
    homes.push(...crystal.block.map(([, x, y, z]) => new Vector3(x, y, z).multiplyScalar(scale)));
  } else {
    // odd, so that one molecule sits in the middle; big molecules fill the picture with fewer
    const edge = molecule!.atoms.length > 9 ? 5 : 7;
    const middle = (edge - 1) / 2;
    // seen straight from the front, a grid would hide behind its first layer
    const turned = new Euler(0.3, 0.5, 0.1);
    for (let i = 0; i < edge ** 3; i++) {
      const cell = new Vector3(i % edge, Math.floor(i / edge) % edge, Math.floor(i / edge ** 2)).subScalar(middle);
      homes.push(cell.multiplyScalar(spacing).applyEuler(turned));
    }
  }
  const particles: Particle[] = homes.map((home) => ({
    home,
    position: home.clone(),
    velocity: between(2).normalize(),
    turn: new Quaternion(),
    spin: between(2),
    phase: random() * 100,
    fixed: molecule !== undefined && home.length() < 1e-6,
  }));

  // one instanced mesh per kind of atom; `parts` says which atom of which particle each instance is
  const group = new Group();
  if (crystal) {
    group.rotation.set(...CRYSTAL_TURN);
  }
  const parts = new Map<string, { particle: Particle; atom: PlacedAtom }[]>();
  particles.forEach((particle, i) => {
    const atoms: PlacedAtom[] = molecule ? molecule.atoms : [[crystal!.block[i]![0], 0, 0, 0]];
    for (const atom of atoms) {
      parts.set(atom[0], [...(parts.get(atom[0]) ?? []), { particle, atom }]);
    }
  });
  const meshes = [...parts].map(([symbol, list]) => {
    const element = elementOf(symbol);
    const radius = crystal ? crystal.radii[symbol]! * 0.72 : ((element.radius ?? 170) / 100) * 0.62;
    const mesh = new InstancedMesh(new SphereGeometry(radius * scale, 14, 10), plastic(element.color), list.length);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, list };
  });

  const place = new Object3D();
  const offset = new Vector3();
  function draw() {
    for (const { mesh, list } of meshes) {
      list.forEach(({ particle, atom }, i) => {
        offset.set(atom[1], atom[2], atom[3]).multiplyScalar(scale).applyQuaternion(particle.turn);
        place.position.copy(particle.position).add(offset);
        place.updateMatrix();
        mesh.setMatrixAt(i, place.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** In a liquid, neighbours keep changing places. */
  function swapNeighbours() {
    for (let tries = 0; tries < 12; tries++) {
      const a = particles[Math.floor(random() * particles.length)]!;
      const b = particles[Math.floor(random() * particles.length)]!;
      if (a !== b && !a.fixed && !b.fixed && a.home.distanceTo(b.home) < spacing * 1.5) {
        [a.home, b.home] = [b.home, a.home];
      }
    }
  }

  const target = new Vector3();
  const upright = new Quaternion();
  const step = new Quaternion();
  let time = 0;
  draw();

  return {
    group,
    update(motion, celsius) {
      if (motion === 0) {
        return;
      }
      time += motion;
      const matter = matterOf(substance, celsius);
      // the average speed of particles grows with the square root of the absolute temperature
      const heat = Math.sqrt(Math.max(0, celsius + 273) / 293);
      if (matter === 'liquid') {
        swapNeighbours();
      }
      for (const particle of particles) {
        const { position, velocity, home, phase, spin, turn } = particle;
        if (matter === 'gas' && !particle.fixed) {
          position.addScaledVector(velocity, motion * 1.6 * Math.min(heat, 2));
          for (const axis of ['x', 'y', 'z'] as const) {
            if (Math.abs(position[axis]) > GAS_BOX) {
              position[axis] = Math.sign(position[axis]) * GAS_BOX;
              velocity[axis] *= -1;
            }
          }
        } else {
          const tremble = particle.fixed ? 0 : spacing * (matter === 'liquid' ? 0.16 : 0.045) * Math.min(heat, 2.2);
          target.set(Math.sin(time * 11 + phase), Math.sin(time * 9 + phase * 1.7), Math.sin(time * 10 + phase * 2.3));
          target.multiplyScalar(tremble).add(home);
          position.lerp(target, 1 - Math.exp(-motion * (matter === 'liquid' ? 3 : 7)));
        }
        if (matter === 'solid' || particle.fixed) {
          turn.slerp(upright, 1 - Math.exp(-motion * 4));
        } else {
          step.set(spin.x * motion, spin.y * motion, spin.z * motion, 1).normalize();
          turn.premultiply(step).normalize();
        }
      }
      draw();
    },
  };
}
