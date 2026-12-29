import { Group, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { COUNT } from './decay';

export const NUCLEUS_COLORS = { waiting: '#ffb547', decayed: '#7d8ba8', flash: '#fff6c8' } as const;
const SIDE = Math.round(Math.cbrt(COUNT));
const SPACE = 0.4;
/** Half-lives for which a decay can be seen. */
const GLOW = 0.12;

/** A cube of nuclei; each changes its colour when it decays and sends something out. `move` runs the time on and returns it. */
export function nucleiScene(move: (seconds: number) => number, decays: () => number[]): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(3.6, 2.8, 7);
    const model = new Group();
    scene.add(model);
    const random = seededRandom(7);
    const place = (n: number) => (n - (SIDE - 1) / 2) * SPACE;
    const nuclei = Array.from({ length: COUNT }, (_, i) => ({
      at: new Vector3(place(i % SIDE), place(Math.floor(i / SIDE) % SIDE), place(Math.floor(i / SIDE ** 2))),
      way: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
    }));
    const ball = (radius: number) => new SphereGeometry(radius, 14, 10);
    const waiting = movingCopies(ball(0.13), plastic(NUCLEUS_COLORS.waiting), COUNT);
    const decayed = movingCopies(ball(0.09), plastic(NUCLEUS_COLORS.decayed), COUNT);
    const flashes = movingCopies(ball(0.07), new MeshBasicMaterial({ color: NUCLEUS_COLORS.flash }), COUNT);
    for (const { mesh } of [waiting, decayed, flashes]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    onFrame(({ motion }) => {
      const time = move(motion);
      const ends = decays();
      waiting.update((one, i) => {
        one.position.copy(nuclei[i]!.at);
        one.scale.setScalar(ends[i]! > time ? 1 : 0.0001);
      });
      decayed.update((one, i) => {
        one.position.copy(nuclei[i]!.at);
        one.scale.setScalar(ends[i]! > time ? 0.0001 : 1);
      });
      flashes.update((one, i) => {
        const since = (time - ends[i]!) / GLOW;
        const visible = since >= 0 && since < 1;
        one.position.copy(nuclei[i]!.at).addScaledVector(nuclei[i]!.way, visible ? since * 5 : 0);
        one.scale.setScalar(visible ? 1.2 - since : 0.0001);
      });
    });
  };
}
