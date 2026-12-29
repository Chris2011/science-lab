import { CapsuleGeometry, CylinderGeometry, Group, LatheGeometry, SphereGeometry, SplineCurve, Vector2, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { copies, meshAt, movingCopies, travellers } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { labels } from './nerveModel';
import type { NameOf } from './stages';

const MESSENGER = '#ff7ad1';
export const ION = { sodium: '#ffd84a', potassium: '#b58cff' } as const;

/** The end of one nerve cell and the skin of the next, with the gap drawn wider than it is. */
export function createSynapse(nameOf: NameOf): StageModel {
  const random = seededRandom(6);
  const group = new Group();
  const outline = [
    [1.2, -0.25],
    [1.6, 0.05],
    [1.6, 0.7],
    [1.05, 1.35],
    [0.45, 1.8],
    [0.4, 2.8],
  ].map(([x, y]) => new Vector2(x, y));
  const vesicles = Array.from({ length: 22 }, () => {
    const [far, angle] = [Math.sqrt(random()) * 1.15, random() * Math.PI * 2];
    return new Vector3(Math.cos(angle) * far, 0.2 + random() * (1.25 - far * 0.5), Math.sin(angle) * far);
  });
  const receptors = Array.from({ length: 9 }, (_, i) => new Vector3(((i % 3) - 1) * 0.85, -1.25, (Math.floor(i / 3) - 1) * 0.7));
  const sacs = movingCopies(new SphereGeometry(0.17, 24, 16), plastic('#c93f9c', 0.85), vesicles.length);
  sacs.mesh.frustumCulled = false;
  const base = meshAt(new CylinderGeometry(1.9, 1.9, 0.7, 64), plastic('#d99a5b'), [0, -1.7, 0]);
  const messengers = travellers(MESSENGER, 0.055, 60, (position, share, i) => {
    const goal = receptors[i % receptors.length]!;
    const from = ((i * 37) % 11) / 11 - 0.5;
    position.set(goal.x + from * 0.7 * (1 - share), -0.27 - share * 0.8, goal.z + (((i * 53) % 7) / 7 - 0.5) * 0.6 * (1 - share));
  });
  group.add(
    meshAt(new LatheGeometry([new Vector2(0, -0.25), ...new SplineCurve(outline).getPoints(40)], 64), plastic('#f2c879', 0.32), [0, 0, 0]),
    sacs.mesh,
    base,
    messengers.mesh,
    copies(new CapsuleGeometry(0.13, 0.22, 6, 16), plastic('#3fb8a5'), receptors.length, (one, i) => one.position.copy(receptors[i]!)),
    ...labels(nameOf, 0.26, [
      ['ending', 1.35, 2.1, 0.3],
      ['vesicle', -2, 0.9, 0.5],
      ['cleft', 2.3, -0.65, 0.3],
      ['receptor', -2.2, -1.1, 0.5],
    ]),
  );
  group.rotation.x = 0.12;
  let time = 0;
  return {
    group,
    focus: new Vector3(0, -1.2, 0.7),
    update(motion, strength) {
      time += motion;
      messengers.update(time * 0.45, strength);
      sacs.update((one, i) => {
        one.position.copy(vesicles[i]!);
        // while a signal arrives, the lowest ones press against the skin and empty themselves
        if (one.position.y < 0.5) {
          const beat = (time * 0.45 + i * 0.29) % 1;
          one.position.y += (-0.12 - one.position.y) * strength * Math.min(1, beat * 1.5);
          one.scale.setScalar(1 - 0.8 * strength * Math.max(0, beat - 0.66) * 3);
        }
        one.position.x += Math.sin(time * 0.8 + i * 2) * 0.03;
      });
    },
  };
}

const WIDE = 5;
const DEEP = 2.6;
const GATE_X = { sodium: -1.5, potassium: 0.1, pump: 1.6 } as const;

/** The membrane with a sodium gate, a potassium gate and the pump. */
export function createChannel(nameOf: NameOf): StageModel {
  const random = seededRandom(9);
  const group = new Group();
  const [columns, rows] = [24, 12];
  const places = Array.from({ length: columns * rows }, (_, i) => {
    const x = ((i % columns) / (columns - 1) - 0.5) * WIDE;
    const z = (Math.floor(i / columns) / (rows - 1) - 0.5) * DEEP;
    return { x, z };
  }).filter(({ x, z }) => Object.values(GATE_X).every((gate) => Math.hypot(x - gate, z) > 0.48));
  const head = new SphereGeometry(0.115, 16, 12);
  const tail = new CylinderGeometry(0.028, 0.028, 0.42, 6);
  const [heads, tails] = [plastic('#f0a35e'), plastic('#f7e3b0')];
  for (const side of [-1, 1]) {
    group.add(
      copies(head, heads, places.length, (one, i) => one.position.set(places[i]!.x, side * 0.5, places[i]!.z)),
      copies(tail, tails, places.length, (one, i) => one.position.set(places[i]!.x, side * 0.23, places[i]!.z)),
    );
  }
  const gateOf = (x: number, color: string) => {
    const material = plastic(color);
    const halves = [-1, 1].map((side) => meshAt(new CapsuleGeometry(0.19, 0.85, 8, 20), material, [x + side * 0.2, 0, 0]));
    group.add(...halves);
    return (opening: number) => halves.forEach((half, i) => (half.position.x = x + (i === 0 ? -1 : 1) * (0.17 + 0.14 * opening)));
  };
  const openSodium = gateOf(GATE_X.sodium, '#3fb8a5');
  const openPotassium = gateOf(GATE_X.potassium, '#5a8df0');
  const pump = meshAt(new SphereGeometry(0.42, 32, 24), plastic('#e0556a'), [GATE_X.pump, 0, 0]);
  pump.scale.y = 1.6;
  group.add(pump);

  // more sodium outside, more potassium inside
  const crowd = (color: string, up: number, count: number) => {
    const spots = Array.from(
      { length: count },
      () => new Vector3((random() - 0.5) * WIDE, up * (0.95 + random() * 0.9), (random() - 0.5) * DEEP),
    );
    const balls = movingCopies(new SphereGeometry(0.085, 16, 12), plastic(color), count);
    balls.mesh.frustumCulled = false;
    group.add(balls.mesh);
    return (time: number) =>
      balls.update((one, i) => {
        one.position.copy(spots[i]!);
        one.position.x += Math.sin(time * 0.9 + i) * 0.08;
        one.position.y += Math.cos(time * 1.1 + i * 2) * 0.05;
      });
  };
  const crowds = [crowd(ION.sodium, 1, 40), crowd(ION.sodium, -1, 5), crowd(ION.potassium, -1, 40), crowd(ION.potassium, 1, 3)];
  const through = (color: string, x: number, down: boolean) =>
    travellers(color, 0.085, 7, (position, share) => position.set(x, (down ? 1 : -1) * (1.5 - 3 * share), 0.05));
  const inflow = through(ION.sodium, GATE_X.sodium, true);
  const outflow = through(ION.potassium, GATE_X.potassium, false);
  // three sodium out for two potassium in
  const pumped = travellers(ION.sodium, 0.085, 3, (position, share, i) =>
    position.set(GATE_X.pump - 0.12 + i * 0.12, -1.4 + 2.8 * share, 0.46),
  );
  const returned = travellers(ION.potassium, 0.085, 2, (position, share, i) =>
    position.set(GATE_X.pump - 0.06 + i * 0.12, 1.4 - 2.8 * share, 0.5),
  );
  group.add(
    ...[inflow, outflow, pumped, returned].map(({ mesh }) => mesh),
    ...labels(nameOf, 0.24, [
      ['sodium', GATE_X.sodium, 0.95, 0.7],
      ['potassium', GATE_X.potassium, -1, 0.7],
      ['pump', GATE_X.pump, 0.95, 0.7],
      ['outside', -2.2, 2.15, 0],
      ['inside', -2.2, -2.15, 0],
    ]),
  );
  group.rotation.x = 0.22;
  let time = 0;
  return {
    group,
    focus: new Vector3(),
    update(motion, strength) {
      time += motion;
      // sodium first, potassium a moment later, then both rest
      const phase = (time * 0.3) % 1;
      const bump = (from: number, to: number) =>
        strength * Math.max(0, Math.sin((Math.PI * (phase - from)) / (to - from))) * Number(phase > from && phase < to);
      const [sodium, potassium] = [bump(0.05, 0.45), bump(0.35, 0.85)];
      openSodium(sodium);
      openPotassium(potassium);
      inflow.update(time * 0.8, Math.min(1, sodium * 2));
      outflow.update(time * 0.8, Math.min(1, potassium * 2));
      pumped.update(time * 0.25, 1);
      returned.update(time * 0.25 + 0.5, 1);
      for (const move of crowds) {
        move(time);
      }
    },
  };
}
