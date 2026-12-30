import { BoxGeometry, Color, Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { BINS, binOf, landing, type ParticleId, type Slits } from './slits';

export const PARTICLE_COLORS: Record<ParticleId, string> = { light: '#ffe066', electron: '#7cc8ff', molecule: '#c58cff' };
const MOST = 4000;
const [SOURCE, WALL, SCREEN] = [-3.6, -0.6, 3.2];
const WIDTH = 4.4;
const HEIGHT = 2.4;
const RINGS = 9;

export interface SlitsState extends Slits {
  particle: ParticleId;
  /** Particles per second. */
  rate: number;
  /** Written by the scene. */
  hits: number;
  bins: number[];
}

/** Particles fly one after the other through a wall with slits; every hit stays on the screen as a dot. */
export function slitsScene(state: SlitsState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(-4.6, 3.6, 7.4);
    const model = new Group();
    scene.add(model);
    const stone = plastic('#5b6480');
    const wall = new Group();
    const boxes = Array.from({ length: 3 }, () => new Mesh(new BoxGeometry(0.12, HEIGHT, 1), stone));
    const cover = new Mesh(new BoxGeometry(0.16, HEIGHT, 0.3), plastic('#ff6b6b'));
    wall.add(...boxes, cover);
    wall.position.x = WALL;
    const eyes = [1, -1].map(() => new Mesh(new SphereGeometry(0.14, 20, 14), plastic('#7be07b')));
    model.add(wall, ...eyes, meshAt(new BoxGeometry(0.08, HEIGHT, WIDTH), plastic('#10182e'), [SCREEN + 0.08, 0, 0]));
    model.add(meshAt(new SphereGeometry(0.22, 24, 16), plastic('#d9dee8'), [SOURCE, 0, 0]));
    const paint = new MeshBasicMaterial({ color: '#ffffff' });
    const dots = movingCopies(new SphereGeometry(0.022, 6, 5), paint, MOST);
    // the wave of possibilities: dots on circles that spread from the source and from each open slit
    const haze = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 });
    const PER_RING = 26;
    const waves = movingCopies(new SphereGeometry(0.03, 6, 5), haze, RINGS * PER_RING * 3);
    const flying = movingCopies(new SphereGeometry(0.07, 14, 10), paint, 1);
    for (const { mesh } of [dots, waves, flying]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }

    const random = seededRandom(9);
    const places: [number, number][] = [];
    let shown = '';
    let due = 0;
    let time = 0;
    onFrame(({ motion }) => {
      const { gap, open, length, watched, particle, rate } = state;
      const settings = [gap, open, length, watched, particle].join();
      if (settings !== shown) {
        shown = settings;
        places.length = 0;
        state.hits = 0;
        state.bins = Array.from({ length: BINS }, () => 0);
        const offset = 0.12 + gap * 0.09;
        const slit = 0.12;
        const outer = WIDTH / 2 - offset - slit / 2;
        boxes[0]!.scale.z = 2 * offset - slit;
        for (const [i, side] of [
          [1, 1],
          [2, -1],
        ] as const) {
          boxes[i]!.scale.z = outer;
          boxes[i]!.position.z = side * (WIDTH / 2 - outer / 2);
          eyes[i - 1]!.position.set(WALL + 0.22, HEIGHT / 2 + 0.16, side * offset);
          eyes[i - 1]!.visible = watched && (open === 'both' || side === 1);
        }
        cover.position.z = -offset;
        cover.visible = open === 'one';
        paint.color = new Color(PARTICLE_COLORS[particle]);
        haze.color = paint.color;
      }
      time += motion;
      due += motion * rate;
      const now = Math.min(60, Math.floor(due));
      due -= Math.floor(due);
      if (now > 0 && state.hits < MOST) {
        for (let i = 0; i < now && places.length < MOST; i++) {
          const x = landing(state, random);
          places.push([x, random() - 0.5]);
          state.bins[binOf(x)]!++;
        }
        state.hits = places.length;
      }
      dots.mesh.count = places.length;
      dots.update((dot, i) => {
        const place = places[i];
        if (place) {
          dot.position.set(SCREEN, place[1] * (HEIGHT - 0.2), place[0] * (WIDTH / 2 - 0.1));
        }
      });
      const offset = 0.12 + gap * 0.09;
      const step = 0.16 + length * 0.09;
      const phase = (time * 0.9) % step;
      waves.update((dot, n) => {
        const [i, of] = [n % PER_RING, Math.floor(n / PER_RING)];
        const [ring, from] = [of % RINGS, Math.floor(of / RINGS)];
        const radius = ring * step + phase;
        const angle = (i / (PER_RING - 1) - 0.5) * 2.4;
        const start = from === 0 ? new Vector3(SOURCE, 0, 0) : new Vector3(WALL, 0, from === 1 ? offset : -offset);
        dot.position.set(start.x + Math.cos(angle) * radius, 0, start.z + Math.sin(angle) * radius);
        const end = from === 0 ? WALL : SCREEN;
        const closed = (open === 'one' && from === 2) || (watched && from > 0);
        const gone = dot.position.x > end || Math.abs(dot.position.z) > WIDTH / 2 || closed;
        dot.scale.setScalar(gone ? 0.0001 : 1);
      });
      // once it is watched, the particle can be drawn as a ball behind the wall
      flying.update((ball) => {
        const share = (time * 0.7) % 1;
        const i = Math.floor(time * 0.7);
        const side = open === 'one' || i % 2 === 0 ? 1 : -1;
        const goal = (((i * 0.618) % 1) - 0.5) * 2.4;
        ball.position.set(WALL + (SCREEN - WALL) * share, 0, side * offset + (goal - side * offset) * share);
        ball.scale.setScalar(watched ? 1 : 0.0001);
      });
    });
  };
}
