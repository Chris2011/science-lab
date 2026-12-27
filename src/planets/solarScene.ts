import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  SphereGeometry,
} from 'three';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { orbitPoint, type Place, placeAt, type PlanetId, PLANETS } from './orbits';

/** What the controls decide; `days` after the start of 2000 is moved on by the scene. */
export interface SolarState {
  days: number;
  /** Days per second. */
  pace: number;
  /** Real proportions of the distances; otherwise the outer planets are pulled closer. */
  real: boolean;
  selected: PlanetId;
}

const EDGE = 4.8;
const FARTHEST = 30.07;
const POINTS = 160;

/** Place in the scene: from the square root of the distance (`real` = 0) to the true proportion (1). */
function sceneAt([x, y, z]: Place, real: number): Place {
  const distance = Math.hypot(x, y, z) / FARTHEST;
  const factor = (EDGE * (Math.sqrt(distance) * (1 - real) + distance * real)) / (distance * FARTHEST);
  // the plane of the orbits lies flat in the scene
  return [x * factor, z * factor, -y * factor];
}

/** Sun and planets at their real places for a date. Sizes are not to scale: a real Earth would be invisible. */
export function solarScene(state: SolarState, nameOf: (id: PlanetId) => string): SceneSetup {
  return ({ scene, camera, onFrame, onPick }) => {
    camera.position.set(0, 9.6, 8.6);
    const sun = new Mesh(new SphereGeometry(0.3, 40, 28), new MeshBasicMaterial({ color: '#ffd84a' }));
    scene.add(sun);

    const planets = PLANETS.map((planet) => {
      const size = 0.085 * Math.sqrt(planet.diameter / 12756);
      const ball = new Mesh(new SphereGeometry(size, 32, 24), plastic(planet.color));
      const halo = new Mesh(new SphereGeometry(size + 0.05, 32, 24), new MeshBasicMaterial({ color: '#ffd84a', side: BackSide }));
      const group = new Group();
      group.add(ball, halo);
      if (planet.id === 'saturn') {
        const ring = new Mesh(new RingGeometry(size * 1.35, size * 2.2, 64), new MeshBasicMaterial({ color: '#d9c48a', side: DoubleSide }));
        ring.rotation.x = Math.PI / 2 + 0.47;
        group.add(ring);
      }
      ball.userData.planet = planet.id;
      const label = textLabel(nameOf(planet.id), 0.42);
      const line = new BufferGeometry();
      line.setAttribute('position', new BufferAttribute(new Float32Array(POINTS * 3), 3));
      const material = new LineBasicMaterial({ color: '#ffffff', transparent: true });
      const loop = new LineLoop(line, material);
      loop.frustumCulled = false;
      scene.add(group, label, loop);
      return { planet, size, group, halo, label, line, material };
    });

    let real = state.real ? 1 : 0;
    let drawn = -1;
    onFrame(({ delta, motion }) => {
      state.days += motion * state.pace;
      real += ((state.real ? 1 : 0) - real) * (1 - Math.exp(-delta * 3));
      const redraw = Math.abs(real - drawn) > 0.0005;
      sun.scale.setScalar(1 - 0.85 * real);
      for (const { planet, size, group, halo, label, line, material } of planets) {
        if (redraw) {
          const position = line.attributes.position as BufferAttribute;
          for (let i = 0; i < POINTS; i++) {
            position.setXYZ(i, ...sceneAt(orbitPoint(planet, (i / POINTS) * Math.PI * 2), real));
          }
          position.needsUpdate = true;
        }
        const active = planet.id === state.selected;
        const place = sceneAt(placeAt(planet, state.days), real);
        const scale = 1 - 0.6 * real;
        group.position.set(...place);
        group.scale.setScalar(scale);
        halo.visible = active;
        label.visible = active;
        label.position.set(place[0], place[1] + size * scale + 0.32, place[2]);
        material.opacity = active ? 0.95 : 0.35;
      }
      drawn = redraw ? real : drawn;
    });
    onPick((hits) => {
      const id = hits.find(({ object }) => object.userData.planet)?.object.userData.planet as PlanetId | undefined;
      state.selected = id ?? state.selected;
    });
  };
}
