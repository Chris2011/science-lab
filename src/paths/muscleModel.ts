import { CylinderGeometry, Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { copies, movingCopies } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './parts';

/** Scene units per µm; the lengths are those of frog muscle, the distances between the threads are widened. */
const SCALE = 2.1;
const THICK = 1.6 * SCALE;
const THIN = SCALE;
/** Half the length of a sarcomere, relaxed and shortened. */
export const HALF = { long: 1.25 * SCALE, short: 1.05 * SCALE } as const;
const GAP = 0.82;
const HEADS = 32;

type Place = [y: number, z: number];

/** One thick thread in the middle and six around it, as in a real muscle. */
const THICK_PLACES: Place[] = [[0, 0], ...Array.from({ length: 6 }, (_, i): Place => around(i * 60, GAP))];

function around(degrees: number, radius: number): Place {
  const angle = (degrees * Math.PI) / 180;
  return [Math.sin(angle) * radius, Math.cos(angle) * radius];
}

/** Thin threads stand where three thick ones meet. */
export function thinPlaces(): Place[] {
  const all = THICK_PLACES.flatMap(([y, z]) =>
    Array.from({ length: 6 }, (_, i): Place => {
      const [dy, dz] = around(30 + i * 60, GAP / Math.sqrt(3));
      return [y + dy, z + dz];
    }),
  );
  return all.filter(([y, z], i) => all.findIndex((other) => Math.hypot(other[0] - y, other[1] - z) < 0.01) === i);
}

/** The smallest working piece of a muscle: thick threads pull thin ones towards the middle, and the discs come closer. */
export function createSarcomere(nameOf: NameOf): StageModel {
  const group = new Group();
  const lying = (one: { rotation: { z: number } }) => (one.rotation.z = Math.PI / 2);
  const thick = copies(new CylinderGeometry(0.1, 0.1, THICK, 16), plastic('#d94a5a'), THICK_PLACES.length, (one, i) => {
    one.position.set(0, ...THICK_PLACES[i]!);
    lying(one);
  });
  const places = thinPlaces();
  const thin = movingCopies(new CylinderGeometry(0.045, 0.045, THIN, 12), plastic('#ffd166'), places.length * 2);
  const heads = movingCopies(new SphereGeometry(0.06, 12, 8), plastic('#ff9aa5'), THICK_PLACES.length * HEADS);
  for (const { mesh } of [thin, heads]) {
    mesh.frustumCulled = false;
  }
  const discs = [-1, 1].map((side) => {
    const disc = new Mesh(new CylinderGeometry(1.45, 1.45, 0.07, 48), plastic('#8fb8ff', 0.6));
    disc.rotation.z = Math.PI / 2;
    group.add(disc);
    return { disc, side };
  });
  const labels = (
    [
      ['myosin', 0, 1.15],
      ['actin', 1.5, -1.15],
      ['disc', -2.4, 1.75],
    ] as const
  ).map(([part, x, y]) => {
    const label = textLabel(nameOf(part), 0.3);
    label.position.set(x, y, 1);
    return label;
  });
  group.add(thick, thin.mesh, heads.mesh, ...labels);
  group.rotation.set(0.25, -0.45, 0);

  let time = 0;
  return {
    group,
    focus: new Vector3(),
    update(motion, strength) {
      time += motion;
      const pull = ((1 - Math.cos(time * 1.4)) / 2) * strength;
      const half = HALF.long + (HALF.short - HALF.long) * pull;
      for (const { disc, side } of discs) {
        disc.position.x = side * half;
      }
      thin.update((one, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        one.position.set(side * (half - THIN / 2), ...places[Math.floor(i / 2)]!);
        lying(one);
      });
      heads.update((one, i) => {
        const [y, z] = THICK_PLACES[Math.floor(i / HEADS)]!;
        const step = i % HEADS;
        const side = step % 2 === 0 ? -1 : 1;
        // no heads in the very middle; each one grabs, swings to the middle and lets go, not all at once
        const x = 0.2 + (Math.floor(step / 2) / (HEADS / 2)) * (THICK / 2 - 0.25);
        const swing = Math.sin(time * 6 + i * 1.7) * 0.05 * strength;
        const [dy, dz] = around(step * 100, 0.19);
        one.position.set(side * (x + swing), y + dy, z + dz);
      });
    },
  };
}
