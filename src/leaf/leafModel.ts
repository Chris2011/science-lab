import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { seededRandom } from '@/shared/random';
import { copies, meshAt, travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { LIGHT_COLOR, type NameOf } from './model';

const LENGTH = 5.4;

/** A point on the leaf: `u` from stem to tip (0–1), `v` from edge to edge (-1–1). */
function onLeaf(u: number, v: number, lift = 0): Vector3 {
  const width = 1.45 * Math.sin(Math.PI * u ** 0.8) ** 0.85;
  const fold = 0.22 * Math.abs(v) * width;
  const arch = 0.5 * Math.sin(Math.PI * u);
  return new Vector3((u - 0.5) * LENGTH, v * width, fold + arch + lift);
}

function tube(points: Vector3[], radius: number) {
  return new TubeGeometry(new CatmullRomCurve3(points), 40, radius, 8);
}

/** The leaf as you hold it. */
export function createLeaf(): StageModel {
  const blade = new PlaneGeometry(1, 2, 60, 24);
  const position = blade.attributes.position!;
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = onLeaf(Math.min(1, Math.max(0, position.getX(i) + 0.5)), position.getY(i));
    position.setXYZ(i, x, y, z);
  }
  blade.computeVertexNormals();
  const green = plastic('#4aa63c');
  green.side = DoubleSide;
  const pale = plastic('#b5dc85');

  const steps = Array.from({ length: 12 }, (_, i) => i / 11);
  const stem = [new Vector3(-LENGTH / 2 - 1, 0, -0.5), new Vector3(-LENGTH / 2 - 0.5, 0, -0.2)];
  const middle = tube([...stem, ...steps.map((s) => onLeaf(s * 0.97, 0, 0.02))], 0.055);
  const sides = [0.12, 0.24, 0.36, 0.48, 0.6, 0.72].flatMap((u) =>
    [-1, 1].map((side) =>
      tube(
        steps.map((s) => onLeaf(u + s * 0.17, side * s * 0.88, 0.02)),
        0.022,
      ),
    ),
  );
  const group = new Group();
  group.add(new Mesh(blade, green), ...[middle, ...sides].map((geometry) => new Mesh(geometry, pale)));
  group.rotation.set(-0.45, 0.15, 0.35);
  group.updateMatrixWorld();
  return { group, focus: onLeaf(0.5, 0.35).applyEuler(group.rotation) };
}

/** The leaf cut across: cell layers, a vein and a pore that opens in the light. */
export function createTissue(nameOf: NameOf): StageModel {
  const random = seededRandom(5);
  const group = new Group();
  const clear = plastic('#d8efb8', 0.6);
  const palisade = plastic('#8fd16a', 0.55);
  const spongy = plastic('#a9dc84', 0.6);
  const dots = plastic('#2f8f35');
  const guard = plastic('#5fbf4a');
  const dot = new SphereGeometry(0.075, 10, 8);

  const flat = new RoundedBoxGeometry(0.72, 0.28, 0.68, 3, 0.1);
  const PORE = -1.05;
  const roof = copies(flat, clear, 24, (one, i) => one.position.set((i % 8) * 0.74 - 2.59, 1.62, Math.floor(i / 8) * 0.7 - 0.7));
  const floor = [-2.6, -1.86, -0.24, 0.5, 1.24, 1.98, 2.6].flatMap((x) => [-0.7, 0, 0.7].map((z) => ({ x, z })));
  const ground = copies(flat, clear, floor.length, (one, i) => one.position.set(floor[i]!.x, -1.62, floor[i]!.z));

  const COLUMNS = 9;
  const column = (i: number) => new Vector3((i % COLUMNS) * 0.64 - 2.56, 0.82, Math.floor(i / COLUMNS) * 0.64 - 0.64);
  const columns = copies(new CapsuleGeometry(0.28, 0.72, 8, 20), palisade, COLUMNS * 3, (one, i) => one.position.copy(column(i)));
  // chloroplasts sit along the walls of the cells
  const inColumns = copies(dot, dots, COLUMNS * 3 * 14, (one, i) => {
    const angle = random() * Math.PI * 2;
    one.position.copy(column(Math.floor(i / 14))).add(new Vector3(Math.cos(angle) * 0.21, (random() - 0.5) * 0.95, Math.sin(angle) * 0.21));
  });

  const VEIN = new Vector3(1.3, -0.42, 0);
  const balls = Array.from({ length: 140 }, () => ({
    at: new Vector3((random() - 0.5) * 5.4, -0.15 - random() * 1.1, (random() - 0.5) * 1.6),
    radius: 0.22 + random() * 0.12,
  })).filter(({ at }) => Math.hypot(at.x - VEIN.x, at.y - VEIN.y) > 0.72 && Math.hypot(at.x - PORE, at.y + 1.4) > 0.55);
  // air between the cells: drop those that overlap much
  const loose = balls.filter(({ at, radius }, i) =>
    balls.slice(0, i).every((other) => other.at.distanceTo(at) > (other.radius + radius) * 0.85),
  );
  const looseCells = copies(new SphereGeometry(1, 20, 14), spongy, loose.length, (one, i) => {
    one.position.copy(loose[i]!.at);
    one.scale.setScalar(loose[i]!.radius);
  });
  const inLoose = copies(dot, dots, loose.length * 5, (one, i) => {
    const { at, radius } = loose[Math.floor(i / 5)]!;
    const way = new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).setLength(radius * 0.75);
    one.position.copy(at).add(way);
    one.scale.setScalar(0.8);
  });

  const vein = new Group();
  vein.position.copy(VEIN);
  const pipe = new CylinderGeometry(0.11, 0.11, 2.2, 16);
  const pipes: [number, number, string][] = [
    [-0.13, 0.2, '#6fb7ff'],
    [0.13, 0.2, '#6fb7ff'],
    [0, 0.42, '#6fb7ff'],
    [-0.13, -0.1, '#ffb255'],
    [0.13, -0.1, '#ffb255'],
    [0, -0.3, '#ffb255'],
  ];
  for (const [x, y, color] of pipes) {
    const one = meshAt(pipe, plastic(color), [x, y, 0]);
    one.rotation.x = Math.PI / 2;
    vein.add(one);
  }

  const lips = [-1, 1].map((side) => {
    const lip = meshAt(new CapsuleGeometry(0.13, 0.5, 8, 16), guard, [PORE, -1.62, 0]);
    lip.rotation.x = Math.PI / 2;
    group.add(lip);
    return { lip, side };
  });

  const sunlight = travellers(LIGHT_COLOR, 0.05, 40, (at, share, i) =>
    at.set(((i * 0.618) % 1) * 5.4 - 2.7, 2.9 - share * 2.1, ((i * 0.414) % 1) * 1.8 - 0.9),
  );
  const carbonDioxide = travellers('#ff8a7a', 0.055, 8, (at, share, i) =>
    at.set(PORE - 0.05 + Math.sin(share * 5 + i) * 0.3 * share, -2.5 + share * 2.2, Math.sin(i) * 0.12),
  );
  const oxygen = travellers('#d9f2ff', 0.055, 8, (at, share, i) =>
    at.set(PORE + 0.05 + Math.sin(share * 4 + i) * 0.4 * (1 - share), -0.4 - share * 2.1, Math.cos(i) * 0.12),
  );
  const moving = [sunlight, carbonDioxide, oxygen];

  const labels = (
    [
      ['epidermis', -1.9, 1.62],
      ['palisade', 0.1, 0.82],
      ['spongy', -0.2, -0.7],
      ['vein', 1.3, -0.4],
      ['stoma', -1.05, -2.0],
    ] as const
  ).map(([part, x, y]) => {
    const label = textLabel(nameOf(part), 0.3);
    label.position.set(x, y, 1.2);
    return label;
  });
  group.add(roof, ground, columns, inColumns, looseCells, inLoose, vein, ...moving.map(({ mesh }) => mesh), ...labels);
  group.rotation.set(0.12, -0.25, 0);
  group.scale.setScalar(0.9);
  group.updateMatrixWorld();

  let time = 0;
  return {
    group,
    focus: column(COLUMNS * 2 + 5).applyMatrix4(group.matrixWorld),
    update(motion, light) {
      time += motion * 0.22;
      for (const { lip, side } of lips) {
        lip.position.x = PORE + side * (0.12 + 0.11 * light);
      }
      for (const one of moving) {
        one.update(time, light);
      }
    },
  };
}
