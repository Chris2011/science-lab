import { BoxGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { gammaOf } from './relativity';

/** Distance of the mirrors; light needs one second for it here. */
const HEIGHT = 1.9;
const HALF = 5.4;
const TRAIL = 220;
/** Seconds of the past that the trail shows. */
const PAST = 5;
const TINY = 0.0001;

export interface ClockState {
  beta: number;
  /** Counts up to set both clocks to zero. */
  round: number;
  /** Ticks of the clock at rest and of the one flying past; written by the scene. */
  rest: number;
  moving: number;
}

/** Up and down between the mirrors, 0–1, touching a mirror at every whole number. */
export function bounce(ticks: number): number {
  const phase = ((ticks % 2) + 2) % 2;
  return phase < 1 ? phase : 2 - phase;
}

function clock(color: string) {
  const group = new Group();
  const mirror = plastic(color);
  for (const y of [-0.12, HEIGHT + 0.12]) {
    const plate = new Mesh(new BoxGeometry(1.5, 0.14, 0.9), mirror);
    plate.position.y = y;
    group.add(plate);
  }
  const back = new Mesh(new BoxGeometry(1.5, HEIGHT, 0.05), plastic(color, 0.2));
  back.position.set(0, HEIGHT / 2, -0.45);
  const light = new Mesh(new SphereGeometry(0.16, 24, 16), new MeshBasicMaterial({ color: '#ffe066' }));
  group.add(back, light);
  return { group, light };
}

/** Two light clocks: above one that flies past, below one at rest. The light is equally fast in both. */
export function clockScene(state: ClockState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 9);
    const flying = clock('#ff9d5c');
    const resting = clock('#7fc4ff');
    flying.group.position.y = 0.45;
    resting.group.position.y = -2.45;
    const trail = movingCopies(new SphereGeometry(0.045, 8, 6), new MeshBasicMaterial({ color: '#ffe066' }), TRAIL);
    trail.mesh.frustumCulled = false;
    trail.mesh.position.y = 0.45;
    scene.add(flying.group, resting.group, trail.mesh);
    let time = 0;
    let own = 0;
    let x = -HALF;
    let round = state.round;
    let beta = state.beta;
    /** When the trail began: at the last wrap or change of speed. */
    let since = 0;
    onFrame(({ motion }) => {
      if (round !== state.round || beta !== state.beta) {
        ({ round, beta } = state);
        [time, own, since, x] = [0, 0, 0, beta === 0 ? 0 : -HALF];
      }
      const gamma = gammaOf(beta);
      time += motion;
      own += motion / gamma;
      x += beta * HEIGHT * motion;
      if (x > HALF) {
        x = -HALF;
        since = time;
      }
      flying.group.position.x = x;
      // shortened along the way
      flying.group.scale.x = 1 / gamma;
      flying.light.scale.x = gamma;
      flying.light.position.y = bounce(own) * HEIGHT;
      resting.light.position.y = bounce(time) * HEIGHT;
      trail.update((dot, i) => {
        const ago = (i / TRAIL) * PAST;
        dot.position.set(x - beta * HEIGHT * ago, bounce(own - ago / gamma) * HEIGHT, 0);
        dot.scale.setScalar(ago > time - since ? TINY : 1 - ago / PAST);
      });
      state.rest = Math.floor(time);
      state.moving = Math.floor(own);
    });
  };
}
