import { BoxGeometry, Group, type Object3D, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seededRandom } from '@/shared/random';
import { copies, meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';

export const ATOM_COLORS = { nitrogen: '#5b8cff', hydrogen: '#f4f6ff' } as const;
/** Nitrogen molecules at the start; three times as many of hydrogen. */
const START = 24;
const HIDDEN = 0.0001;

const ball = (radius: number, x: number, y = 0, z = 0) => new SphereGeometry(radius, 14, 10).translate(x, y, z);

/** The gas over a bed of iron, with as many molecules of each kind as `state` says. */
export function ammoniaScene(state: () => { share: number; bar: number; iron: boolean; celsius: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.4, 7);
    const model = new Group();
    scene.add(model, meshAt(new BoxGeometry(6, 0.25, 2.6), plastic('#4a5168'), [0, -1.95, 0]));
    const random = seededRandom(6);
    const iron = copies(new SphereGeometry(0.17, 10, 8), plastic('#a9786a'), 170, (dummy) =>
      dummy.position.set((random() - 0.5) * 5.8, -1.72 + random() * 0.15, (random() - 0.5) * 2.4),
    );
    scene.add(iron);
    const nitrogen = plastic(ATOM_COLORS.nitrogen);
    const hydrogen = plastic(ATOM_COLORS.hydrogen);
    const kinds = [
      { most: START, parts: [[mergeGeometries([ball(0.13, -0.08), ball(0.13, 0.08)]), nitrogen]] },
      { most: START * 3, parts: [[mergeGeometries([ball(0.08, -0.05), ball(0.08, 0.05)]), hydrogen]] },
      {
        most: START * 2,
        parts: [
          [ball(0.13, 0), nitrogen],
          [mergeGeometries([0, 1, 2].map((i) => ball(0.08, Math.cos(i * 2.094) * 0.14, -0.06, Math.sin(i * 2.094) * 0.14))), hydrogen],
        ],
      },
    ] as const;
    let time = 0;
    let room = 1;
    const molecules = kinds.map(({ most, parts }) => {
      const loops = Array.from({ length: most }, () => Array.from({ length: 7 }, random));
      const sizes = loops.map(() => HIDDEN);
      const meshes = parts.map(([geometry, material]) => movingCopies(geometry, material, most));
      for (const { mesh } of meshes) {
        mesh.frustumCulled = false;
        model.add(mesh);
      }
      const place = (dummy: Object3D, i: number) => {
        const [a, b, c, d, e, f, g] = loops[i]! as [number, number, number, number, number, number, number];
        const swing = (speed: number, start: number) => Math.sin(time * (0.3 + speed * 0.5) + start * 6.3);
        dummy.position.set(swing(a, b) * 2.7 * room, -0.05 + swing(c, d) * 1.4 * room - (1 - room) * 0.9, swing(e, f) * 1.1 * room);
        dummy.rotation.set(time * (g - 0.5) * 3 + a * 6, time * (a - 0.5) * 3 + b * 6, 0);
        dummy.scale.setScalar(sizes[i]!);
      };
      return (count: number, ease: number) => {
        sizes.forEach((size, i) => (sizes[i] = size + ((i < count ? 1 : HIDDEN) - size) * ease));
        meshes.forEach(({ update }) => update(place));
      };
    });
    onFrame(({ delta, motion }) => {
      const now = state();
      const ease = 1 - Math.exp(-delta * 4);
      time += motion * Math.sqrt((now.celsius + 273) / 720) * 1.6;
      room += (1.05 - 0.4 * Math.sqrt(now.bar / 400) - room) * ease;
      iron.visible = now.iron;
      const done = (START * 2 * now.share) / (1 + now.share);
      const counts = [START - done, 3 * (START - done), 2 * done];
      molecules.forEach((update, i) => update(Math.round(counts[i]!), ease));
    });
  };
}
