import {
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  type MeshStandardMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { seededRandom } from '@/shared/random';
import { copies, meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf, PartId } from './stages';

const BRIGHT = new Color('#e8252b');
const DARK = new Color('#8a1030');
/** Blood is bright red with oxygen and dark red without; it is never blue. */
export function colorBlood(material: MeshStandardMaterial, oxygen: number) {
  material.color.lerpColors(DARK, BRIGHT, oxygen);
}

/** Half the thickness of a red cell at `share` of its radius (0 middle, 1 rim), both in units of the radius: 7.8 µm wide, 2.6 and 0.8 µm thick. */
export function halfThickness(share: number): number {
  const s = share * share;
  // Evans and Fung (1972)
  return (Math.sqrt(Math.max(0, 1 - s)) * (0.81 + 7.83 * s - 4.39 * s * s)) / 7.82;
}

/** The dented disc; `turn` below a full circle leaves it cut open. */
export function discGeometry(radius: number, turn = Math.PI * 2) {
  const steps = 28;
  const half = Array.from({ length: steps + 1 }, (_, i) => {
    // closer steps at the rim, where the outline bends most
    const share = Math.sin((i / steps) * (Math.PI / 2));
    return new Vector2(share * radius, halfThickness(share) * radius);
  });
  const outline = [...half.map(({ x, y }) => new Vector2(x, -y)), ...half.toReversed().slice(1)];
  return new LatheGeometry(outline, 48, 0, turn);
}

function labels(nameOf: NameOf, height: number, places: [part: PartId, x: number, y: number, z: number][]) {
  return places.map(([part, x, y, z]) => {
    const label = textLabel(nameOf(part), height);
    label.position.set(x, y, z);
    return label;
  });
}

const LONG = 5.6;

/** A small artery, cut open along its length. Blood moves in beats, fastest in the middle. */
export function createVessel(nameOf: NameOf): StageModel {
  const random = seededRandom(3);
  const group = new Group();
  const layers: [radius: number, color: string, from: number][] = [
    [1.75, '#e9b7a2', -0.2],
    [1.5, '#c9574f', 0.25],
    [1.12, '#f6cfc0', 0.7],
  ];
  for (const [radius, color, start] of layers) {
    const material = plastic(color);
    material.side = DoubleSide;
    // each layer reaches further than the one around it, so all of them can be seen; the front stays open
    const length = LONG + start;
    const wall = meshAt(new CylinderGeometry(radius, radius, length, 56, 1, true, Math.PI * 0.62, Math.PI * 1.2), material, [
      start / 2,
      0,
      0,
    ]);
    wall.rotation.z = Math.PI / 2;
    group.add(wall);
  }

  const red = plastic('#e8252b');
  const cells = Array.from({ length: 420 }, () => ({
    from: random(),
    radius: Math.sqrt(random()) * 0.98,
    angle: random() * Math.PI * 2,
    tilt: random() * Math.PI,
  }));
  const flow = movingCopies(discGeometry(0.115), red, cells.length);
  flow.mesh.frustumCulled = false;
  group.add(
    flow.mesh,
    ...labels(nameOf, 0.3, [
      ['wall', -2.1, 1.95, 0.4],
      ['muscle', 0, 1.6, 0.8],
      ['lining', 2.5, 1.25, 0.8],
    ]),
  );
  group.rotation.set(0.25, -0.35, 0.08);
  group.scale.setScalar(0.8);
  group.position.x = -0.2;
  group.updateMatrixWorld();

  let time = 0;
  let way = 0;
  return {
    group,
    focus: new Vector3(0.2, 0, 0.3).applyMatrix4(group.matrixWorld),
    update(motion, oxygen) {
      time += motion;
      // a push with every heart beat, 70 per minute
      way += motion * (0.05 + 0.3 * Math.max(0, Math.sin(time * 7.3)) ** 3);
      colorBlood(red, oxygen);
      flow.update((one, i) => {
        const { from, radius, angle, tilt } = cells[i]!;
        const share = (from + way * (1.15 - radius * radius)) % 1;
        one.position.set((share - 0.5) * LONG, Math.sin(angle) * radius, Math.cos(angle) * radius);
        one.rotation.set(tilt + time * 0.6, tilt * 3, 0);
        one.scale.setScalar(Math.max(0.0001, Math.min(1, share * 12, (1 - share) * 12)));
      });
    },
  };
}

const RED_RADIUS = 0.78;

/** Red cells, one white cell and platelets, in the right sizes to each other. */
export function createBloodCells(nameOf: NameOf): StageModel {
  const random = seededRandom(8);
  const group = new Group();
  const red = plastic('#e8252b');
  const disc = discGeometry(RED_RADIUS);
  const SCALE = 0.84;
  group.scale.setScalar(SCALE);
  const front = new Vector3(1.25, 0.15, 1.1);
  const places: { at: Vector3; tilt: number }[] = [{ at: front, tilt: 0.9 }];
  // free places, none of them inside another cell or the white one
  const WHITE = new Vector3(-1.5, 0.5, 0.4);
  for (let tries = 0; tries < 900 && places.length < 24; tries++) {
    const at = new Vector3((random() - 0.5) * 5.4, (random() - 0.5) * 5, (random() - 0.65) * 4);
    if (at.distanceTo(WHITE) > 1.9 && places.every((other) => other.at.distanceTo(at) > 1.15) && at.distanceTo(front) > 1.7) {
      places.push({ at, tilt: random() * Math.PI });
    }
  }
  const reds = movingCopies(disc, red, places.length);
  reds.mesh.frustumCulled = false;

  const white = new Group();
  white.position.copy(WHITE);
  white.add(meshAt(new SphereGeometry(1.2, 40, 28), plastic('#f3eefc', 0.42), [0, 0, 0]));
  // a neutrophil: the nucleus has several lobes
  const lobes: [number, number, number][] = [
    [-0.48, 0.3, 0.1],
    [0.02, 0.5, -0.05],
    [0.48, 0.12, 0.1],
    [0.2, -0.4, 0],
  ];
  const nucleus = plastic('#7a3fc4');
  white.add(...lobes.map((at) => meshAt(new SphereGeometry(0.36, 24, 18), nucleus, at)));
  const grains = Array.from({ length: 70 }, () =>
    new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).setLength(0.35 + 0.72 * Math.cbrt(random())),
  );
  white.add(copies(new SphereGeometry(0.035, 8, 6), plastic('#d9a3e8'), grains.length, (one, i) => one.position.copy(grains[i]!)));

  const drops = Array.from({ length: 12 }, () => new Vector3((random() - 0.5) * 5, (random() - 0.5) * 4.4, 0.9 + random() * 0.9));
  drops[0]!.set(0.1, -1.6, 1.8);
  const platelets = copies(new SphereGeometry(0.25, 18, 12), plastic('#ffd9a0'), drops.length, (one, i) => {
    one.position.copy(drops[i]!);
    one.rotation.set(i, i * 2, 0);
    one.scale.set(1, 0.45, 0.9);
  });
  group.add(
    reds.mesh,
    white,
    platelets,
    ...labels(nameOf, 0.3, [
      ['red', 1.25, 0.95, 1.3],
      ['white', -1.5, 1.95, 0.6],
      ['platelet', 0.1, -1.95, 1.9],
    ]),
  );

  let time = 0;
  return {
    group,
    focus: front.clone().multiplyScalar(SCALE),
    update(motion, oxygen) {
      time += motion;
      colorBlood(red, oxygen);
      white.rotation.y = Math.sin(time * 0.3) * 0.4;
      reds.update((one, i) => {
        const { at, tilt } = places[i]!;
        one.position.copy(at);
        one.position.y += Math.sin(time * 0.7 + i) * 0.06;
        one.rotation.set(tilt + Math.sin(time * 0.4 + i) * 0.15, 0, tilt * 1.7);
      });
    },
  };
}

/** One red cell with a piece cut out: no nucleus, only haemoglobin. */
export function createRedCell(): StageModel {
  const random = seededRandom(21);
  const RADIUS = 2.7;
  const GAP = Math.PI * 0.55;
  const group = new Group();
  const skin = plastic('#e8252b');
  skin.side = DoubleSide;
  const inside = plastic('#e8252b');
  const shell = meshAt(discGeometry(RADIUS, Math.PI * 2 - GAP), skin, [0, 0, 0]);
  shell.rotation.y = GAP / 2;
  const grains: Vector3[] = [];
  while (grains.length < 2600) {
    const share = Math.sqrt(random()) * 0.94;
    const angle = random() * Math.PI * 2;
    const height = (random() * 2 - 1) * (halfThickness(share) * RADIUS - 0.1);
    grains.push(new Vector3(Math.sin(angle) * share * RADIUS, height, Math.cos(angle) * share * RADIUS));
  }
  // only what the cut lays open; the rest is hidden by the skin
  const wedge = GAP / 2;
  const seen = grains.filter(({ x, z }) => {
    const angle = Math.abs(Math.atan2(x, z));
    return angle > wedge && angle < wedge + 0.9;
  });
  const balls = copies(new SphereGeometry(0.062, 10, 8), inside, seen.length, (one, i) => one.position.copy(seen[i]!));
  group.add(shell, balls);
  group.rotation.set(0.62, -0.35, 0);
  group.updateMatrixWorld();
  return {
    group,
    focus: new Vector3(Math.sin(wedge + 0.1) * 1.9, 0, Math.cos(wedge + 0.1) * 1.9).applyMatrix4(group.matrixWorld),
    update(_motion, oxygen) {
      colorBlood(skin, oxygen);
      colorBlood(inside, oxygen);
      inside.color.offsetHSL(0, 0, 0.16);
    },
  };
}
