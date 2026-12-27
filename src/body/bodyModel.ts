import {
  CapsuleGeometry,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  type MeshStandardMaterial,
  SphereGeometry,
  SplineCurve,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { meshAt } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import { ORGAN_COLORS, type OrganId, ORGANS } from './organs';

type Point = [x: number, y: number, z: number];

/** A sphere whose points `shape` moves, for everything round but not quite. */
function blob(material: MeshStandardMaterial, at: Point, shape: (point: Vector3) => void) {
  const geometry = new SphereGeometry(1, 64, 48);
  const places = geometry.getAttribute('position');
  const point = new Vector3();
  for (let i = 0; i < places.count; i++) {
    shape(point.fromBufferAttribute(places, i));
    places.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return meshAt(geometry, material, at);
}

function tube(material: MeshStandardMaterial, radius: number, points: Point[]) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return new Mesh(new TubeGeometry(curve, points.length * 12, radius, 14), material);
}

/** A capsule between two points; arms, legs and the muscles in them. */
function limb(material: MeshStandardMaterial, radius: number, from: Point, to: Point) {
  const [start, end] = [new Vector3(...from), new Vector3(...to)];
  const direction = end.clone().sub(start);
  const mesh = new Mesh(new CapsuleGeometry(radius, direction.length(), 12, 24), material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

/** As seen from the front: the person's left side is on the right (+x). */
const SIDES = [-1, 1] as const;

const BUILDERS: Record<OrganId, (material: MeshStandardMaterial) => Mesh[]> = {
  brain: (material) =>
    SIDES.map((side) =>
      blob(material, [side * 0.17, 2.78, 0], (point) => {
        const folds = 1 + 0.05 * Math.sin(point.x * 9 + 3 * Math.sin(point.y * 5)) * Math.sin(point.z * 10 + 2 * Math.sin(point.x * 6));
        point.multiplyScalar(folds).multiply(new Vector3(0.2, 0.28, 0.38));
      }),
    ),
  lungs: (material) => [
    ...SIDES.map((side) =>
      blob(material, [side * 0.5, 0.95, -0.05], (point) => {
        // narrow at the top, and the left lung leaves room for the heart
        const width = 0.4 - 0.13 * point.y - (side > 0 && point.y < 0.2 ? 0.05 : 0);
        point.multiply(new Vector3(width, 0.72, 0.36));
      }),
    ),
    tube(material, 0.07, [
      [0, 2, 0],
      [0, 1.5, -0.05],
      [0.25, 1.2, -0.05],
    ]),
    tube(material, 0.07, [
      [0, 1.55, -0.05],
      [-0.25, 1.2, -0.05],
    ]),
  ],
  heart: (material) => [
    blob(material, [0.14, 0.72, 0.28], (point) => {
      // a cone with its tip down on the left
      const width = 0.24 + 0.08 * point.y;
      point.set(point.x * width - point.y * 0.1, point.y * 0.3, point.z * width);
    }),
    tube(material, 0.065, [
      [0.1, 0.95, 0.25],
      [0.05, 1.25, 0.2],
      [0.18, 1.35, 0.1],
      [0.22, 1.1, 0],
    ]),
  ],
  liver: (material) => [
    blob(material, [-0.3, 0.05, 0.12], (point) => {
      // thick on the person's right, thin towards the left
      const height = 0.24 - 0.13 * point.x;
      point.set(point.x * 0.58, point.y * height + point.x * 0.06, point.z * 0.32);
    }),
  ],
  stomach: (material) => [
    blob(material, [0.42, 0, 0.1], (point) => {
      const width = 0.2 + 0.07 * point.y;
      point.set(point.x * width - 0.22 * (1 - point.y) ** 2 * 0.45, point.y * 0.34, point.z * width);
    }),
  ],
  intestine: (material) => [
    tube(material, 0.1, [
      [-0.52, -1.25, 0.1],
      [-0.56, -0.8, 0.1],
      [-0.5, -0.45, 0.15],
      [0, -0.52, 0.2],
      [0.5, -0.4, 0.15],
      [0.56, -0.8, 0.1],
      [0.5, -1.25, 0.1],
      [0.1, -1.45, 0],
    ]),
    // the small intestine winds to and fro in between
    tube(
      material,
      0.07,
      Array.from({ length: 22 }, (_, i): Point => {
        const row = Math.floor(i / 2);
        const side = (row + i) % 2 === 0 ? 1 : -1;
        return [side * (0.32 - 0.008 * row), -0.68 - Math.floor(row / 2) * 0.13, row % 2 === 0 ? 0.24 : 0.06];
      }),
    ),
  ],
  kidneys: (material) =>
    SIDES.map((side) =>
      tube(material, 0.1, [
        [side * 0.36, -0.12, -0.32],
        [side * 0.47, -0.24, -0.32],
        [side * 0.47, -0.38, -0.32],
        [side * 0.37, -0.5, -0.32],
      ]),
    ),
  muscle: (material) =>
    SIDES.flatMap((side) => [
      limb(material, 0.15, [side * 1.22, 1.05, 0], [side * 1.36, 0.4, 0]),
      limb(material, 0.12, [side * 1.43, -0.15, 0.03], [side * 1.52, -0.75, 0.08]),
      limb(material, 0.23, [side * 0.5, -2, 0], [side * 0.52, -2.9, 0]),
    ]),
  skin: (material) => {
    material.transparent = true;
    material.opacity = 0.2;
    material.side = DoubleSide;
    material.depthWrite = false;
    const outline = [
      [0, -1.75],
      [0.75, -1.7],
      [0.95, -1.35],
      [0.8, -0.5],
      [0.88, 0.3],
      [1.02, 1.1],
      [0.95, 1.55],
      [0.5, 1.8],
      [0.27, 1.95],
      [0.26, 2.25],
    ].map(([x, y]) => new Vector2(x, y));
    const torso = new Mesh(new LatheGeometry(new SplineCurve(outline).getPoints(60), 64), material);
    torso.scale.z = 0.62;
    const head = blob(material, [0, 2.65, 0.03], (point) => point.multiply(new Vector3(0.48, 0.6, 0.56)));
    const limbs = SIDES.flatMap((side) => [
      limb(material, 0.25, [side * 1.15, 1.4, 0], [side * 1.4, 0.15, 0]),
      limb(material, 0.2, [side * 1.4, 0, 0], [side * 1.56, -1.1, 0.1]),
      limb(material, 0.36, [side * 0.5, -1.7, 0], [side * 0.52, -3.1, 0]),
    ]);
    return [torso, head, ...limbs];
  },
};

export interface OrganPart {
  id: OrganId;
  group: Group;
  material: MeshStandardMaterial;
}

export function createBody(): OrganPart[] {
  return ORGANS.map((id) => {
    const material = plastic(ORGAN_COLORS[id]);
    const group = new Group();
    group.add(...BUILDERS[id](material));
    return { id, group, material };
  });
}

/** Where the blood from the heart arrives, for each row of the flow table. */
export const TARGETS: Record<string, Point[]> = {
  brain: [
    [-0.17, 2.7, 0.1],
    [0.17, 2.7, 0.1],
  ],
  heart: [
    [0.02, 0.6, 0.5],
    [0.28, 0.6, 0.5],
  ],
  digestion: [
    [0.35, -0.05, 0.3],
    [0, -0.9, 0.3],
    [-0.5, -0.8, 0.2],
    [0.5, -0.8, 0.2],
  ],
  kidneys: [
    [-0.42, -0.3, -0.2],
    [0.42, -0.3, -0.2],
  ],
  other: [[-0.4, 0.05, 0.4]],
  muscle: SIDES.flatMap((side): Point[] => [
    [side * 0.5, -2.8, 0.32],
    [side * 1.36, 0.45, 0.24],
    [side * 0.52, -2.1, 0.32],
    [side * 1.5, -0.7, 0.26],
  ]),
  skin: SIDES.flatMap((side): Point[] => [
    [side * 0.95, 0.9, 0.35],
    [side * 0.75, -0.4, 0.4],
    [side * 0.3, 2.35, 0.5],
    [side * 0.8, -1.9, 0.2],
  ]),
};
