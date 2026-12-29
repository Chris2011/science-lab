import { CylinderGeometry, Group, SphereGeometry } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';

/** Read on every frame. */
export interface AirState {
  /** How many waves fit into the picture. */
  readonly waves: number;
  /** 0–1 */
  readonly loudness: number;
  readonly on: boolean;
}

const COUNT = 2600;
const [FROM, LENGTH] = [-3.4, 7];
const RADIUS = 1.15;

/** A loudspeaker pushes air through a tube. The balls only swing to and fro; what travels is the crowding. */
export function airScene(state: AirState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0.8, 1.3, 7.6);
    const model = new Group();
    scene.add(model);
    const random = seededRandom(3);
    const air = Array.from({ length: COUNT }, (_, i) => {
      const [turn, far] = [random() * Math.PI * 2, Math.sqrt(random()) * RADIUS];
      return { x: ((i + random()) / COUNT) * LENGTH, y: Math.cos(turn) * far, z: Math.sin(turn) * far };
    });
    const balls = movingCopies(new SphereGeometry(0.03, 8, 6), plastic('#cfe6ff'), COUNT);
    // one row stands out, so it can be seen that the air stays where it is
    const marked = movingCopies(new SphereGeometry(0.08, 14, 10), plastic('#ffd84a'), 5);
    balls.mesh.frustumCulled = marked.mesh.frustumCulled = false;
    const cone = meshAt(new CylinderGeometry(RADIUS, 0.4, 0.35, 48, 1, false), plastic('#39415a'), [FROM - 0.2, 0, 0]);
    cone.rotation.z = -Math.PI / 2;
    const rest = cone.position.x;
    model.add(balls.mesh, marked.mesh, cone);

    let time = 0;
    let strength = 0;
    onFrame(({ delta, motion }) => {
      // the picture moves equally slowly for every tone
      time += motion * 0.8;
      strength += ((state.on ? 1 : 0) - strength) * Math.min(1, delta * 5);
      const wave = LENGTH / state.waves;
      const reach = (wave / (2 * Math.PI)) * 0.95 * state.loudness * strength;
      const shift = (x: number) => reach * Math.sin(2 * Math.PI * (time - x / wave));
      cone.position.x = rest + shift(0);
      balls.update((one, i) => {
        const { x, y, z } = air[i]!;
        one.position.set(FROM + x + shift(x), y, z);
      });
      marked.update((one, i) => {
        const x = ((i + 0.7) / 5) * LENGTH;
        one.position.set(FROM + x + shift(x), 0, RADIUS);
      });
    });
  };
}
