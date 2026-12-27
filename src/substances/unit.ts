import { BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, SphereGeometry, Vector3 } from 'three';
import { ELECTRON_COLOR } from '@/elements/atomModel';
import { elementOf } from '@/elements/elements';
import type { PlacedAtom } from '@/molecules/molecules';
import { plastic, stick, textLabel } from '@/shared/scene/parts';
import { seededRandom } from '@/shared/random';
import { CRYSTAL_TURN } from './crystals';
import { crystalOf, moleculeOf, type Substance, unitOf } from './substances';

export interface UnitModel {
  group: Group;
  update(motion: number, touching: boolean): void;
  /** Position of an atom in the scene. */
  positionOf(index: number): Vector3;
}

const SIZE = 2.3;

/** Scene units per Å, so that every molecule and crystal cell fills the picture. */
export function unitScale(substance: Substance): number {
  const reach = Math.max(...unitOf(substance).map(([, x, y, z]) => Math.hypot(x, y, z)));
  return Math.min(SIZE / (reach + 0.6), 1.35);
}

/** The sticks of a molecule: two or three thin ones side by side for double and triple bonds. */
function bondSticks(atoms: Vector3[], bonds: [number, number, number][], scale: number, normal: Vector3) {
  const material = plastic('#dfe5f2');
  return bonds.flatMap(([from, to, order]) => {
    const start = atoms[from]!;
    const end = atoms[to]!;
    const side = end
      .clone()
      .sub(start)
      .cross(normal)
      .normalize()
      .multiplyScalar(0.17 * scale);
    return Array.from({ length: order }, (_, i) => {
      const shift = side.clone().multiplyScalar(i - (order - 1) / 2);
      return stick(start.clone().add(shift), end.clone().add(shift), (order === 1 ? 0.1 : 0.06) * scale, material);
    });
  });
}

function nearPairs(atoms: Vector3[], reach: number): [number, number, number][] {
  return atoms.flatMap((a, i) =>
    atoms.flatMap((b, j): [number, number, number][] => (i < j && a.distanceTo(b) < reach ? [[i, j, 1]] : [])),
  );
}

/** The loose electrons that hold a metal together, wandering between the atoms. */
function electronSea(edge: number) {
  const random = seededRandom(11);
  const group = new Group();
  const ball = new SphereGeometry(0.055, 10, 8);
  const material = plastic(ELECTRON_COLOR);
  const electrons = Array.from({ length: 36 }, () => {
    const mesh = new Mesh(ball, material);
    const phase = new Vector3(random(), random(), random()).multiplyScalar(20);
    const pace = new Vector3(random(), random(), random()).addScalar(0.35);
    group.add(mesh);
    return { mesh, phase, pace };
  });
  let time = 0;
  return {
    group,
    update(motion: number) {
      time += motion;
      for (const { mesh, phase, pace } of electrons) {
        mesh.position.set(Math.sin(phase.x + time * pace.x), Math.sin(phase.y + time * pace.y), Math.sin(phase.z + time * pace.z));
        mesh.position.multiplyScalar(edge * 0.62);
      }
    },
  };
}

/** One molecule or one cell of the crystal, atoms labelled. `userData.atom` on each ball is its index in `unitOf`. */
export function createUnit(substance: Substance): UnitModel {
  const scale = unitScale(substance);
  const crystal = crystalOf(substance);
  const atoms: PlacedAtom[] = unitOf(substance);
  const positions = atoms.map(([, x, y, z]) => new Vector3(x, y, z).multiplyScalar(scale));
  const group = new Group();

  const labelled = atoms.length <= 30;
  const balls = atoms.map(([symbol], index) => {
    const element = elementOf(symbol);
    const full = (crystal ? crystal.radii[symbol]! : (element.radius ?? 170) / 100) * scale;
    const loose = crystal ? full * 0.42 : full * 0.26;
    const ball = new Mesh(new SphereGeometry(1, 32, 24), plastic(element.color));
    ball.position.copy(positions[index]!);
    ball.scale.setScalar(loose);
    ball.userData.atom = index;
    group.add(ball);
    if (labelled) {
      const label = textLabel(symbol, 0.3);
      label.position.copy(ball.position);
      group.add(label);
    }
    return { ball, full, loose };
  });

  const bonds = moleculeOf(substance)?.bonds ?? nearPairs(positions, crystal!.reach * scale);
  for (const one of bondSticks(positions, bonds, scale, new Vector3(0, 0, 1))) {
    group.add(one);
  }

  if (crystal?.edge) {
    const cube = new BoxGeometry(crystal.edge * scale, crystal.edge * scale, crystal.edge * scale);
    group.add(new LineSegments(new EdgesGeometry(cube), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 })));
  }
  const sea = substance.bond === 'metal' ? electronSea(crystal!.edge! * scale) : undefined;
  if (sea) {
    group.add(sea.group);
  }
  if (crystal) {
    group.rotation.set(...CRYSTAL_TURN);
    group.updateMatrixWorld();
  }

  return {
    group,
    positionOf: (index) => positions[index]!.clone().applyEuler(group.rotation),
    update(motion, touching) {
      sea?.update(motion);
      for (const { ball, full, loose } of balls) {
        ball.scale.setScalar(ball.scale.x + ((touching ? full : loose) - ball.scale.x) * 0.12);
      }
    },
  };
}
