import { CatmullRomCurve3, CylinderGeometry, DoubleSide, Group, type Material, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf, PartId } from './stages';

type Point = [number, number, number];
export const SIGNAL = '#ffd84a';
const NERVE = '#f2c879';
const MYELIN = '#f7efdc';

export function labels(nameOf: NameOf, height: number, places: [part: PartId, ...Point][]) {
  return places.map(([part, x, y, z]) => {
    const label = textLabel(nameOf(part), height);
    label.position.set(x, y, z);
    return label;
  });
}

const curveOf = (points: Point[]) => new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
export const tube = (points: Point[], radius: number, material: Material) =>
  new Mesh(new TubeGeometry(curveOf(points), points.length * 12, radius, 12), material);

/** A folded half of the brain. */
function hemisphere(side: number) {
  const geometry = new SphereGeometry(1, 128, 96);
  const position = geometry.getAttribute('position');
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    // winding grooves: where the wave crosses zero
    const wave = Math.sin(point.y * 9 + 2.2 * Math.sin(point.z * 5 + side) + 1.6 * Math.sin(point.x * 6));
    point.multiplyScalar(1 - 0.09 * (1 - Math.min(1, Math.abs(wave) * 2.2)));
    // flat towards the other half and below
    point.x = side * Math.max(-0.12, point.x * side) * 0.72;
    point.y = point.y < 0 ? point.y * 0.6 : point.y * 0.82;
    position.setXYZ(i, point.x, point.y, point.z * 1.12);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Brain, spinal cord and the nerves that leave it. */
export function createBrain(nameOf: NameOf): StageModel {
  const group = new Group();
  const grey = plastic('#e9a9a0');
  for (const side of [-1, 1]) {
    group.add(meshAt(hemisphere(side), grey, [side * 0.12, 1.45, 0]));
  }
  const small = meshAt(new SphereGeometry(0.45, 48, 32), plastic('#cf7f78'), [0, 0.85, -0.7]);
  small.scale.set(1.35, 0.7, 0.8);
  const cord: Point[] = [
    [0, 1.1, -0.2],
    [0, 0.5, -0.35],
    [0, -0.8, -0.3],
    [0, -2.4, -0.4],
  ];
  const nerve = plastic(NERVE);
  group.add(small, tube(cord, 0.13, nerve));
  const branches = Array.from({ length: 18 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const y = 0.2 - row * 0.3;
    const long = row < 3 ? 2.4 : 1.7;
    return curveOf([
      [0, y, -0.32],
      [side * 0.5, y - 0.12, -0.25],
      [side * long * 0.7, y - 0.45, 0],
      [side * long, y - 0.9 - row * 0.02, 0.15],
    ]);
  });
  group.add(...branches.map((curve) => new Mesh(new TubeGeometry(curve, 40, 0.035, 8), nerve)));
  const spine = curveOf(cord);
  // from the skin through a nerve and the cord into the brain
  const signals = travellers(SIGNAL, 0.07, 14, (position, share, i) => {
    const curve = branches[(i * 5) % branches.length]!;
    if (share < 0.6) {
      curve.getPoint(1 - share / 0.6, position);
      return;
    }
    const entry = (1.1 - curve.points[0]!.y) / 3.5;
    spine.getPoint(entry * (1 - (share - 0.6) / 0.4), position);
    position.z += 0.16;
  });
  group.add(
    signals.mesh,
    ...labels(nameOf, 0.26, [
      ['cerebrum', 1.5, 2.1, 0.3],
      ['cerebellum', 1.35, 0.75, -0.6],
      ['cord', 0.75, -2.2, 0],
      ['nerves', -1.7, 0.2, 0.2],
    ]),
  );
  group.rotation.y = -0.5;
  group.scale.setScalar(0.85);
  group.position.y = 0.45;
  let time = 0;
  return {
    group,
    focus: new Vector3(-0.8, -0.3, 0),
    update(motion, strength) {
      time += motion * 0.22;
      signals.update(time, strength);
    },
  };
}

/** A nerve, cut across: many fibres in a sheath, thick ones wrapped in myelin and thin bare ones. */
export function createNerve(nameOf: NameOf): StageModel {
  const random = seededRandom(12);
  const group = new Group();
  const sheath = plastic('#d8a58c');
  sheath.side = DoubleSide;
  const LONG = 3.4;
  /** How far the axons stick out of their myelin, so the signals on them can be seen. */
  const BARE = 1.1;
  const lying = (radius: number, length: number, material: Material, [x, y, z]: Point) => {
    const mesh = meshAt(new CylinderGeometry(radius, radius, length, 32), material, [x, y, z]);
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  const cover = meshAt(new CylinderGeometry(1.5, 1.5, LONG, 64, 1, true), sheath, [-1, 0, 0]);
  cover.rotation.z = Math.PI / 2;
  group.add(cover);
  const [myelin, core, thin] = [plastic(MYELIN), plastic('#e08a3c'), plastic('#c98aa5')];
  const fibres: { y: number; z: number; radius: number; end: number }[] = [];
  for (let tries = 0; tries < 4000 && fibres.length < 60; tries++) {
    const radius = fibres.length < 22 ? 0.17 + random() * 0.08 : 0.06 + random() * 0.03;
    const [far, angle] = [Math.sqrt(random()) * (1.42 - radius), random() * Math.PI * 2];
    const [y, z] = [Math.cos(angle) * far, Math.sin(angle) * far];
    if (fibres.every((other) => Math.hypot(other.y - y, other.z - z) > other.radius + radius + 0.015)) {
      fibres.push({ y, z, radius, end: 1 + random() * 0.7 });
    }
  }
  for (const { y, z, radius, end } of fibres) {
    const length = end + 2.7;
    const middle = end - length / 2;
    if (radius > 0.1) {
      group.add(lying(radius, length, myelin, [middle, y, z]), lying(radius * 0.6, length + BARE, core, [middle + BARE / 2, y, z]));
    } else {
      group.add(lying(radius, length + 0.3, thin, [middle + 0.15, y, z]));
    }
  }
  const signals = travellers(SIGNAL, 0.16, 22, (position, share, i) => {
    const { y, z, end } = fibres[i]!;
    position.set(end + 0.05 + share * (BARE - 0.1), y, z);
  });
  group.add(
    signals.mesh,
    ...labels(nameOf, 0.26, [
      ['sheath', -1.4, 1.75, 0],
      ['myelin', 1.5, 1.6, 0.6],
      ['fibre', 1.6, -1.6, 0.6],
    ]),
  );
  group.rotation.set(0.15, -0.75, 0);
  group.scale.setScalar(0.9);
  group.position.x = -0.4;
  let time = 0;
  return {
    group,
    focus: new Vector3(0.9, 0.1, 0.8),
    update(motion, strength) {
      time += motion * 0.7;
      signals.update(time, strength);
    },
  };
}

/** One nerve cell. The axon is drawn far too short. */
export function createNeuron(nameOf: NameOf): StageModel {
  const random = seededRandom(21);
  const group = new Group();
  const body = plastic(NERVE, 0.75);
  const branch = plastic(NERVE);
  const middle: Point = [-1.9, 0.5, 0];
  group.add(meshAt(new SphereGeometry(0.55, 48, 32), body, middle), meshAt(new SphereGeometry(0.23, 32, 24), plastic('#7b4fc4'), middle));
  const arms = Array.from({ length: 9 }, (_, i): Point[] => {
    const angle = 0.75 + (i / 8) * (Math.PI * 2 - 1.9);
    const at = (far: number, turn: number, deep: number): Point => [
      middle[0] + Math.cos(angle + turn) * far,
      middle[1] + Math.sin(angle + turn) * far,
      deep,
    ];
    const deep = (random() - 0.5) * 1.2;
    return [at(0.45, 0, deep * 0.2), at(0.9, 0.1, deep * 0.6), at(1.5, -0.05 + random() * 0.2, deep)];
  });
  for (const arm of arms) {
    group.add(tube(arm, 0.075, branch));
    const [, fork, tip] = arm as [Point, Point, Point];
    for (const side of [-1, 1]) {
      const [dx, dy] = [tip[0] - fork[0], tip[1] - fork[1]];
      const twig: Point = [fork[0] + dx * 0.9 - side * dy * 0.6, fork[1] + dy * 0.9 + side * dx * 0.6, tip[2] + side * 0.25];
      group.add(tube([fork, twig], 0.04, branch));
    }
  }
  const way: Point[] = [
    [-1.5, 0.35, 0],
    [-0.6, 0, 0],
    [0.6, -0.35, 0.1],
    [1.8, -0.4, 0],
    [2.3, -0.5, 0],
  ];
  const axon = curveOf(way);
  group.add(tube(way, 0.07, plastic('#e08a3c')));
  const wraps = 5;
  const wrap = plastic(MYELIN);
  for (let i = 0; i < wraps; i++) {
    const [from, to] = [0.12 + (i / wraps) * 0.8, 0.12 + ((i + 0.65) / wraps) * 0.8];
    const part = new CatmullRomCurve3(Array.from({ length: 6 }, (_, k) => axon.getPointAt(from + ((to - from) * k) / 5)));
    group.add(new Mesh(new TubeGeometry(part, 20, 0.17, 20), wrap));
    for (const end of [from, to]) {
      const cap = new Mesh(new SphereGeometry(0.17, 20, 14), wrap);
      cap.position.copy(axon.getPointAt(end));
      cap.scale.set(0.35, 0.98, 0.98);
      group.add(cap);
    }
  }
  const ends = [-0.75, -0.25, 0.25, 0.7].map((y, i): Point => [2.95 + (i % 2) * 0.15, -0.5 + y, (i - 1.5) * 0.2]);
  for (const end of ends) {
    group.add(tube([way.at(-1)!, [2.6, (end[1] - 0.5) / 2, end[2] / 2], end], 0.04, branch));
    group.add(meshAt(new SphereGeometry(0.12, 24, 16), branch, end));
  }
  const nodes = Array.from({ length: wraps + 1 }, (_, i) => 0.12 + ((i - 0.175) / wraps) * 0.8);
  const signals = travellers(SIGNAL, 0.13, 2, (position, share) => {
    // the impulse is renewed only in the gaps, so it seems to jump
    axon.getPointAt(Math.min(1, nodes[Math.floor(share * nodes.length)]!), position);
    position.z += 0.1;
  });
  group.add(
    signals.mesh,
    ...labels(nameOf, 0.25, [
      ['dendrite', -2.2, 2.25, 0],
      ['nucleus', -1.9, 0.5, 0.6],
      ['myelin', 0.55, 0.15, 0.2],
      ['node', 0.35, -0.85, 0.2],
      ['axon', -0.95, -0.3, 0.2],
      ['ending', 2.6, 0.6, 0.2],
    ]),
  );
  group.scale.setScalar(0.9);
  let time = 0;
  return {
    group,
    focus: new Vector3(2.65, -0.65, 0),
    update(motion, strength) {
      time += motion * 0.45;
      signals.update(time, strength);
    },
  };
}
