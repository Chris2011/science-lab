import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { distanceOf, launched, type Launch, move, speedOf } from './launch';

/** What the page reads while the planet flies. */
export interface FlightState {
  launch: Launch;
  /** Raise it to start again. */
  round: number;
  distance: number;
  speed: number;
  years: number;
  /** False once the planet hit the star or left the picture. */
  flying: boolean;
}

/** Scene units per astronomical unit. */
const SCALE = 2.1;
const YEARS_PER_SECOND = 0.16;
/** Beyond this distance nobody sees the planet any more. */
const GONE = 14;
const TRAIL = 6000;

/** One planet around one star, with the path it has flown. A changed launch starts it again. */
export function launchScene(state: FlightState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 7, 6.5);
    const star = new Mesh(new SphereGeometry(0.16, 40, 28), new MeshBasicMaterial({ color: '#ffd84a' }));
    const planet = new Mesh(new SphereGeometry(0.11, 32, 24), plastic('#4d9bff'));
    const trail = new BufferAttribute(new Float32Array(TRAIL * 3), 3);
    const path = new BufferGeometry();
    path.setAttribute('position', trail);
    const line = new Line(path, new LineBasicMaterial({ color: '#ffffff' }));
    line.frustumCulled = false;
    scene.add(star, planet, line);

    let started = '';
    let body = launched(state.launch);
    let points = 0;
    onFrame(({ motion }) => {
      const { speed, star: mass } = state.launch;
      const wanted = `${speed} ${mass} ${state.round}`;
      if (wanted !== started) {
        started = wanted;
        body = launched(state.launch);
        points = 0;
        Object.assign(state, { years: 0, flying: true });
        star.scale.setScalar(mass ** 0.6);
      }
      if (state.flying && motion > 0) {
        const years = motion * YEARS_PER_SECOND;
        state.flying = move(body, mass, years) && distanceOf(body) < GONE;
        state.years += years;
      }
      state.distance = distanceOf(body);
      state.speed = speedOf(body);
      planet.position.set(body.x * SCALE, 0, -body.y * SCALE);
      if (points < TRAIL && (motion > 0 || points === 0)) {
        trail.setXYZ(points, planet.position.x, 0, planet.position.z);
        trail.needsUpdate = true;
        points += 1;
        path.setDrawRange(0, points);
      }
    });
  };
}
