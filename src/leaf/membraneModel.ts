import { CapsuleGeometry, CylinderGeometry, Group, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { ELECTRON_COLOR, PROTON_COLOR } from '@/elements/atomModel';
import { copies, meshAt, travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { LIGHT_COLOR, type NameOf } from './model';

const HALF = 0.42;
/** Places of the four machines along the membrane. */
const X = { photosystem2: -2.3, cytochrome: -0.75, photosystem1: 0.75, synthase: 2.4 };

function blob(color: string, parts: [x: number, y: number, z: number, radius: number][]) {
  const material = plastic(color);
  const group = new Group();
  for (const [x, y, z, radius] of parts) {
    group.add(meshAt(new SphereGeometry(radius, 28, 20), material, [x, y, z]));
  }
  return { group, material };
}

/** Two layers of fat-like molecules with gaps where the machines sit. */
function lipids() {
  const random = seededRandom(3);
  const spots = Array.from({ length: 34 * 9 }, (_, i) => ({
    x: ((i % 34) - 16.5) * 0.2 + (random() - 0.5) * 0.05,
    z: (Math.floor(i / 34) - 4) * 0.2 + (random() - 0.5) * 0.05,
  })).filter(({ x, z }) => Object.values(X).every((place) => Math.hypot(x - place, z) > 0.52));
  const both = spots.flatMap((spot) => [
    { ...spot, side: 1 },
    { ...spot, side: -1 },
  ]);
  const heads = copies(new SphereGeometry(0.095, 12, 8), plastic('#cfe8a8'), both.length, (one, i) => {
    const { x, z, side } = both[i]!;
    one.position.set(x, side * HALF, z);
  });
  const tails = copies(new CylinderGeometry(0.022, 0.022, HALF * 0.85, 6), plastic('#f0d9a0'), both.length, (one, i) => {
    const { x, z, side } = both[i]!;
    one.position.set(x, side * HALF * 0.5, z);
  });
  return [heads, tails];
}

/** The skin of one disc: light drives electrons along it, protons pile up below and flow back through a turbine. */
export function createMembrane(nameOf: NameOf): StageModel {
  const group = new Group();
  group.add(...lipids());
  const second = blob('#2f9a3a', [
    [-0.22, 0.1, 0, 0.42],
    [0.22, 0.1, 0, 0.42],
    [0, -0.35, 0, 0.34],
  ]);
  second.group.position.x = X.photosystem2;
  const cytochrome = blob('#5c8dff', [
    [0, 0.25, 0, 0.36],
    [0, -0.25, 0, 0.38],
  ]);
  cytochrome.group.position.x = X.cytochrome;
  const first = blob('#58c455', [
    [-0.2, 0.05, 0, 0.42],
    [0.22, 0.05, 0, 0.4],
    [0, 0.42, 0, 0.26],
  ]);
  first.group.position.x = X.photosystem1;

  const synthase = new Group();
  synthase.position.x = X.synthase;
  const rotor = new Group();
  const pink = plastic('#ff8fc0');
  rotor.add(
    copies(new CapsuleGeometry(0.09, 0.62, 6, 12), pink, 10, (one, i) => {
      const angle = (i / 10) * Math.PI * 2;
      one.position.set(Math.cos(angle) * 0.29, 0, Math.sin(angle) * 0.29);
    }),
    meshAt(new CylinderGeometry(0.08, 0.08, 1.1, 12), pink, [0, 0.8, 0]),
  );
  // the head stands still while the rotor turns below it
  const head = [plastic('#ffd0e4'), plastic('#e86aa4')];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    synthase.add(meshAt(new SphereGeometry(0.27, 20, 14), head[i % 2]!, [Math.cos(angle) * 0.29, 1.4, Math.sin(angle) * 0.29]));
  }
  synthase.add(rotor);
  group.add(second.group, cytochrome.group, first.group, synthase);

  const sunlight = travellers(LIGHT_COLOR, 0.07, 10, (at, share, i) => {
    const target = i % 2 === 0 ? X.photosystem2 : X.photosystem1;
    at.set(target - (1 - share) * 1.2 + Math.sin(i * 7) * 0.2, 0.4 + (1 - share) * 2.4, 0.3 + Math.cos(i * 5) * 0.2);
  });
  const stops = [X.photosystem2, X.cytochrome, X.photosystem1].map((x) => new Vector3(x, 0.1, 0.52));
  const electrons = travellers(ELECTRON_COLOR, 0.06, 7, (at, share) => {
    const way = share * (stops.length - 1);
    const leg = Math.min(Math.floor(way), stops.length - 2);
    at.lerpVectors(stops[leg]!, stops[leg + 1]!, way - leg);
    at.y += Math.sin((way - leg) * Math.PI) * 0.16;
  });
  const pumped = travellers(PROTON_COLOR, 0.075, 6, (at, share, i) =>
    at.set(X.cytochrome + Math.sin(i * 3) * 0.12, 1.3 - share * 2.7, 0.45),
  );
  const flowing = travellers(PROTON_COLOR, 0.075, 9, (at, share, i) => {
    const angle = share * 5 + i;
    const outside = Math.max(0, Math.abs(share - 0.5) - 0.25) * 2.4;
    at.set(X.synthase + Math.cos(angle) * (0.42 + outside), -1.5 + share * 2.5, Math.sin(angle) * (0.42 + outside));
  });
  const waiting = copies(new SphereGeometry(0.075, 12, 8), plastic(PROTON_COLOR), 22, (one, i) =>
    one.position.set(((i * 0.618) % 1) * 6 - 3, -0.85 - ((i * 0.414) % 1) * 0.7, ((i * 0.733) % 1) * 1.6 - 0.8),
  );
  const moving = [sunlight, electrons, pumped, flowing];
  group.add(waiting, ...moving.map(({ mesh }) => mesh));

  const labels = (
    [
      ['photosystem2', -1.02],
      ['cytochrome', 1.02],
      ['photosystem1', -1.02],
      ['synthase', 2.02],
    ] as const
  ).map(([part, y]) => {
    const label = textLabel(nameOf(part), 0.33);
    label.position.set(X[part], y, 0.6);
    return label;
  });
  group.add(...labels);
  group.rotation.set(0.28, -0.12, 0);
  group.position.y = -0.2;
  group.scale.setScalar(0.8);
  group.updateMatrixWorld();

  let time = 0;
  return {
    group,
    focus: new Vector3(X.photosystem2, 0.1, 0.3).applyMatrix4(group.matrixWorld),
    update(motion, light) {
      time += motion * 0.25 * light;
      rotor.rotation.y += motion * 2.4 * light;
      for (const one of moving) {
        one.update(time, light);
      }
      for (const { material } of [second, first]) {
        material.emissive.set(LIGHT_COLOR).multiplyScalar(light * (0.12 + 0.1 * Math.sin(time * 30)));
      }
    },
  };
}
