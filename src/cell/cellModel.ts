import {
  BoxGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { seededRandom } from '@/shared/random';
import { plastic } from '@/shared/scene/parts';
import { type CellKind, type OrganelleId, ORGANELLE_COLORS, ORGANELLES } from './organelles';

type Point = [x: number, y: number, z: number];
type Builder = (kind: CellKind, material: MeshStandardMaterial) => Group;

function at<T extends Mesh | Group>(object: T, [x, y, z]: Point, turn: Point = [0, 0, 0]): T {
  object.position.set(x, y, z);
  object.rotation.set(...turn);
  return object;
}

function groupOf(...parts: (Mesh | Group)[]) {
  const group = new Group();
  group.add(...parts);
  return group;
}

function shell(material: MeshStandardMaterial, opacity: number) {
  material.transparent = true;
  material.opacity = opacity;
  material.side = DoubleSide;
  material.depthWrite = false;
  return material;
}

/** A sphere with a wedge cut out towards the viewer. */
function openSphere(radius: number, wedge: number) {
  return new SphereGeometry(radius, 64, 40, Math.PI / 2 + wedge / 2, Math.PI * 2 - wedge);
}

/** A box without its front. */
function openBox(width: number, height: number, depth: number, material: MeshStandardMaterial) {
  const none = new MeshBasicMaterial({ visible: false });
  const FRONT = 4;
  return new Mesh(
    new BoxGeometry(width, height, depth),
    Array.from({ length: 6 }, (_, side) => (side === FRONT ? none : material)),
  );
}

const SPOTS: Record<'animal' | 'plant', Partial<Record<OrganelleId, Point[]>>> = {
  animal: {
    nucleus: [[-0.35, 0.15, 0]],
    mitochondrion: [
      [1.5, 0.9, 0.5],
      [0.6, -1.65, 0.8],
      [-1.75, -0.95, 0.5],
      [-1.3, 1.6, 0.3],
      [1.2, -0.6, -1.4],
    ],
    reticulum: [[-0.35, 0.15, 0]],
    golgi: [[1.45, -0.6, 0.6]],
    lysosome: [
      [0.7, 1.6, 0.7],
      [-0.7, -1.5, 1.1],
      [1.95, 0.05, 0.3],
      [-2.1, 0.4, 0.3],
    ],
  },
  plant: {
    nucleus: [[-1.35, 0.75, 0.2]],
    vacuole: [[0.65, -0.1, -0.2]],
    chloroplast: [
      [-1.9, -1.35, 0.8],
      [-0.6, -1.75, 0.9],
      [1.2, 1.75, 0.7],
      [2.3, 1.3, 0.5],
      [2.35, -1.55, 0.6],
      [-2.4, 1.75, 0.4],
    ],
    mitochondrion: [
      [0.8, -1.8, 0.9],
      [-2.45, -0.4, 0.8],
      [0.1, 1.75, 0.8],
    ],
    reticulum: [[-1.35, 0.75, 0.2]],
    golgi: [[-1.45, -0.7, 1]],
  },
};
const spotsOf = (kind: CellKind, id: OrganelleId): Point[] => (kind === 'bacterium' ? [] : (SPOTS[kind][id] ?? []));

/** Repeats a part at all places of the organelle, each turned a bit differently. */
function scattered(kind: CellKind, id: OrganelleId, part: () => Group | Mesh) {
  return groupOf(...spotsOf(kind, id).map((spot, i) => at(part(), spot, [0.4 * i, 0.3 * i, 0.9 * i])));
}

function bean(radius: number, length: number, material: MeshStandardMaterial, inner: Mesh[]) {
  const skin = material.clone();
  skin.transparent = true;
  skin.opacity = 0.55;
  skin.depthWrite = false;
  const hull = new Mesh(new CapsuleGeometry(radius, length, 10, 24), skin);
  hull.rotation.z = Math.PI / 2;
  return groupOf(hull, ...inner);
}

const BUILD: Record<OrganelleId, Builder> = {
  membrane(kind, material) {
    shell(material, 0.42);
    if (kind === 'animal') {
      return groupOf(new Mesh(openSphere(2.6, 2), material));
    }
    if (kind === 'plant') {
      return groupOf(openBox(6, 4.6, 3.4, material));
    }
    return groupOf(at(new Mesh(new CapsuleGeometry(1.15, 2.6, 16, 40), material), [0, 0, 0], [0, 0, Math.PI / 2]));
  },
  wall(kind, material) {
    shell(material, 0.32);
    return kind === 'plant'
      ? groupOf(openBox(6.4, 5, 3.8, material))
      : groupOf(at(new Mesh(new CapsuleGeometry(1.32, 2.6, 16, 40), material), [0, 0, 0], [0, 0, Math.PI / 2]));
  },
  nucleus(kind, material) {
    const core = plastic('#5b48b8');
    return scattered(kind, 'nucleus', () =>
      groupOf(new Mesh(openSphere(0.85, 1.5), shell(material, 0.92)), new Mesh(new SphereGeometry(0.34, 32, 24), core)),
    );
  },
  mitochondrion(kind, material) {
    return scattered(kind, 'mitochondrion', () => {
      // the folds of the inner membrane
      const folds = [-0.2, -0.07, 0.07, 0.2].map((x) =>
        at(new Mesh(new TorusGeometry(0.11, 0.025, 8, 24), material), [x, 0, 0], [0, Math.PI / 2, 0]),
      );
      return bean(0.2, 0.38, material, folds);
    });
  },
  chloroplast(kind, material) {
    return scattered(kind, 'chloroplast', () => {
      const stacks = [-0.24, 0, 0.24].flatMap((x) =>
        [-0.1, 0, 0.1].map((y) => at(new Mesh(new SphereGeometry(0.1, 16, 8), material), [x, y, 0])),
      );
      for (const disc of stacks) {
        disc.scale.y = 0.35;
      }
      return bean(0.3, 0.45, material, stacks);
    });
  },
  reticulum(kind, material) {
    const [[x, y, z]] = spotsOf(kind, 'reticulum') as [Point];
    // folded sheets around the back of the nucleus
    const sheets = [1.05, 1.22, 1.39].map((radius, i) => {
      const curve = new CatmullRomCurve3(
        Array.from({ length: 26 }, (_, k) => {
          const angle = Math.PI * (0.62 + (k / 25) * 0.95);
          const wave = radius + Math.sin(k * 1.1 + i) * 0.045;
          return new Vector3(Math.cos(angle) * wave, Math.sin(angle) * wave, 0);
        }),
      );
      const tube = new Mesh(new TubeGeometry(curve, 90, 0.05, 8), material);
      tube.scale.z = 9;
      return tube;
    });
    return at(groupOf(...sheets), [x, y, z]);
  },
  golgi(kind, material) {
    const spot = spotsOf(kind, 'golgi')[0]!;
    const layers = [0, 1, 2, 3].map((i) => {
      const layer = at(
        new Mesh(new TorusGeometry(0.62 - i * 0.07, 0.05, 10, 40, Math.PI * 0.8), material),
        [0, i * -0.13, 0],
        [0, 0, Math.PI * 0.1],
      );
      layer.scale.z = 4;
      return layer;
    });
    const bubbles = [
      [0.72, 0.1, 0.1],
      [-0.7, 0.05, 0.15],
      [0.1, 0.85, 0.1],
    ].map((p) => at(new Mesh(new SphereGeometry(0.08, 16, 12), material), p as Point));
    return at(groupOf(...layers, ...bubbles), spot, [0.3, -0.3, -0.5]);
  },
  ribosome(kind, material) {
    const random = seededRandom(9);
    const ball = new SphereGeometry(0.05, 10, 8);
    const half: Point = kind === 'plant' ? [2.7, 2, 1.4] : [1.5, 1.5, 1.5];
    const dots = Array.from({ length: 70 }, () => {
      const x = random() * 2 - 1;
      const y = random() * 2 - 1;
      const z = random() * 2 - 1;
      return kind === 'bacterium'
        ? at(new Mesh(ball, material), [x * 2.1, y * 0.7, z * 0.7])
        : at(new Mesh(ball, material), [x * half[0], y * half[1], z * half[2]]);
    });
    return groupOf(...dots);
  },
  vacuole(kind, material) {
    return scattered(kind, 'vacuole', () => {
      const bubble = new Mesh(new SphereGeometry(1.25, 40, 28), shell(material, 0.6));
      bubble.scale.set(1.25, 1, 0.8);
      return bubble;
    });
  },
  lysosome: (kind, material) => scattered(kind, 'lysosome', () => new Mesh(new SphereGeometry(0.2, 24, 16), material)),
  nucleoid(_, material) {
    const random = seededRandom(4);
    const points = Array.from({ length: 34 }, () => new Vector3((random() - 0.5) * 2.6, (random() - 0.5) * 1.1, (random() - 0.5) * 1.1));
    return groupOf(new Mesh(new TubeGeometry(new CatmullRomCurve3(points, true), 420, 0.045, 8, true), material));
  },
  flagellum(_, material) {
    const points = Array.from({ length: 40 }, (__, i) => new Vector3(-2.6 - i * 0.075, Math.sin(i * 0.5) * 0.28, Math.cos(i * 0.5) * 0.28));
    return groupOf(new Mesh(new TubeGeometry(new CatmullRomCurve3(points), 200, 0.05, 8), material));
  },
};

export interface OrganellePart {
  id: OrganelleId;
  group: Group;
  materials: MeshStandardMaterial[];
}

/** The parts of a cell, each named with its id. Sizes are not to scale: ribosomes would be invisible. */
export function createCell(kind: CellKind): OrganellePart[] {
  return ORGANELLES[kind].map((id) => {
    const group = BUILD[id](kind, plastic(ORGANELLE_COLORS[id]));
    group.name = id;
    const materials = new Set<MeshStandardMaterial>();
    group.traverse((object) => {
      const { material } = object as Mesh;
      for (const one of Array.isArray(material) ? material : [material]) {
        if (one && 'emissive' in one) {
          materials.add(one as MeshStandardMaterial);
        }
      }
    });
    return { id, group, materials: [...materials] };
  });
}
