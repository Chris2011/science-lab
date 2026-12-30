import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { COLORS, hareShape } from './animals';
import { PARTICLES, type Place } from './cycle';

export const NUTRIENT_COLOR = '#ffe14d';
/** Boxes the particles gather in: middle and half size. */
const ROOMS: Record<Place, { at: [number, number, number]; half: [number, number, number] }> = {
  soil: { at: [0, -1.35, 0], half: [2.6, 0.5, 1] },
  plants: { at: [-1.5, 0.75, 0], half: [0.75, 0.75, 0.5] },
  animals: { at: [1.5, -0.2, 0.3], half: [0.3, 0.25, 0.3] },
  dead: { at: [0.4, -0.62, 0.5], half: [1, 0.08, 0.4] },
  gone: { at: [-6.5, 1.5, -2], half: [0.5, 0.5, 0.5] },
};

/** A cut through the ground with a plant, a hare, dead leaves and mushrooms; balls are the nutrient. */
export function cycleScene(state: () => { cycle: Place[]; decomposers: boolean }, tick: (seconds: number) => void): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.4, 7.4);
    const model = new Group();
    scene.add(model, meshAt(new BoxGeometry(6, 1.3, 2.6), plastic('#7a5233', 0.65), [0, -1.35, 0]));
    const plant = new Group();
    plant.position.set(-1.5, -0.7, 0);
    for (let i = 0; i < 7; i++) {
      const stem = new Mesh(new ConeGeometry(0.13, 2.3, 6).translate(0, 1.15, 0), plastic(COLORS.grass, 0.55));
      stem.rotation.set(Math.cos(i * 2.4) * 0.22, 0, Math.sin(i * 2.4) * 0.38);
      plant.add(stem);
    }
    const hare = new Mesh(hareShape(), plastic(COLORS.hares, 0.6));
    hare.position.set(1.5, -0.7, 0.3);
    hare.rotation.y = -0.9;
    const leaves = movingCopies(new CylinderGeometry(0.17, 0.17, 0.02, 7), plastic('#a8703a'), 40);
    const random = seededRandom(9);
    const litter = Array.from({ length: 40 }, () => [
      0.4 + (random() - 0.5) * 2.2,
      random() * 0.12,
      0.5 + (random() - 0.5) * 0.9,
      random(),
    ]);
    leaves.mesh.frustumCulled = false;
    const mushrooms = new Group();
    for (const [x, z, size] of [
      [-0.35, 0.95, 1],
      [0.3, 1.05, 0.7],
      [1.15, 0.95, 0.85],
    ] as const) {
      const one = new Group();
      one.add(
        meshAt(new CylinderGeometry(0.06, 0.08, 0.3, 12), plastic('#f4ead8'), [0, 0.15, 0]),
        meshAt(new SphereGeometry(0.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), plastic('#c78bff'), [0, 0.27, 0]),
      );
      one.position.set(x, 0, z);
      one.scale.setScalar(size);
      mushrooms.add(one);
    }
    mushrooms.position.y = -0.7;
    const balls = movingCopies(new SphereGeometry(0.055, 12, 8), plastic(NUTRIENT_COLOR), PARTICLES);
    balls.mesh.frustumCulled = false;
    model.add(plant, hare, leaves.mesh, mushrooms, balls.mesh);

    const spots = Array.from({ length: PARTICLES }, () => [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1]);
    const goalOf = (place: Place, i: number) => {
      const { at, half } = ROOMS[place];
      return new Vector3(...at.map((middle, axis) => middle + spots[i]![axis]! * half[axis]!));
    };
    const positions = state().cycle.map(goalOf);
    const share = { plants: 0.3, animals: 0.3, dead: 0.3, fungi: 1 };
    let time = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      tick(motion);
      const { cycle, decomposers } = state();
      const ease = 1 - Math.exp(-delta * 3);
      const part = (place: Place) => cycle.filter((each) => each === place).length / PARTICLES;
      share.plants += (part('plants') / 0.29 - share.plants) * ease;
      share.animals += (part('animals') / 0.08 - share.animals) * ease;
      share.dead += (part('dead') / 0.29 - share.dead) * ease;
      share.fungi += (Number(decomposers) - share.fungi) * ease;
      plant.scale.setScalar(Math.max(0.05, Math.min(1.25, Math.sqrt(share.plants))));
      hare.scale.setScalar(4 * Math.max(0.05, Math.min(1.2, Math.sqrt(share.animals))));
      mushrooms.scale.setScalar(Math.max(0.0001, share.fungi));
      leaves.update((dummy, i) => {
        const [x, y, z, turn] = litter[i]!;
        dummy.position.set(x!, -0.68 + y!, z!);
        dummy.rotation.set(turn! * 0.5, turn! * 6, 0);
        dummy.scale.setScalar(i < share.dead * 14 ? 1 : 0.0001);
      });
      balls.update((dummy, i) => {
        const position = positions[i]!.lerp(goalOf(cycle[i]!, i), ease);
        dummy.position.copy(position);
        dummy.position.y += Math.sin(time * 1.5 + i) * 0.02;
        dummy.scale.setScalar(cycle[i] === 'gone' ? Math.max(0.0001, Math.min(1, (position.x + 6) / 3)) : 1);
      });
    });
  };
}
