import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import { disposeObject, type SceneSetup } from '@/shared/scene/stage';
import { BODIES, type BodyId, depthAt, type Ray } from './relativity';

/** Outer edge of the grid in radii of the body. */
export const RIM = 8;
const LOOKS: Record<BodyId, string> = {
  earth: '#4f9dde',
  sun: '#ffc845',
  whiteDwarf: '#dfeaff',
  neutronStar: '#a9b8ff',
  blackHole: '#000000',
};
const DOTS = 260;
const TINY = 0.0001;

function gridOf(share: number, inner: number) {
  const places: number[] = [];
  const point = (r: number, angle: number) => places.push(Math.cos(angle) * r, -depthAt(r, share, RIM), Math.sin(angle) * r);
  const TURN = Math.PI * 2;
  for (let ring = 0; ring <= 20; ring++) {
    // closer together near the middle, where the slope is steep
    const r = inner + (RIM - inner) * (ring / 20) ** 1.6;
    for (let i = 0; i < 72; i++) {
      point(r, (i / 72) * TURN);
      point(r, ((i + 1) / 72) * TURN);
    }
  }
  for (let ray = 0; ray < 36; ray++) {
    for (let i = 0; i < 48; i++) {
      point(inner + (RIM - inner) * (i / 48) ** 2, (ray / 36) * TURN);
      point(inner + (RIM - inner) * ((i + 1) / 48) ** 2, (ray / 36) * TURN);
    }
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(places, 3));
}

/** The body in its true dent of space, and light that passes by. */
export function spaceScene(show: () => { body: BodyId; ray: Ray }): SceneSetup {
  return ({ scene, camera, controls, onFrame }) => {
    camera.position.set(0, 7.5, 10.5);
    controls.target.set(0, -1.2, 0);
    const model = new Group();
    scene.add(model);
    const dots = movingCopies(new SphereGeometry(0.05, 8, 6), new MeshBasicMaterial({ color: '#ffe066' }), DOTS);
    dots.mesh.frustumCulled = false;
    const pulse = new Mesh(new SphereGeometry(0.17, 20, 14), new MeshBasicMaterial({ color: '#fff6c2' }));
    scene.add(dots.mesh, pulse);
    let shown: BodyId | undefined;
    let drawn: Ray | undefined;
    let share = 0;
    let path: [number, number, number][] = [];
    let time = 0;

    function build(id: BodyId) {
      for (const old of model.children) {
        disposeObject(old);
      }
      model.clear();
      const hole = id === 'blackHole';
      model.add(
        new LineSegments(
          gridOf(share, hole ? 1 : 0.001),
          new LineBasicMaterial({
            color: new Color('#cfe3ff'),
            transparent: true,
            opacity: 0.45,
          }),
        ),
      );
      const ball = new Mesh(
        new SphereGeometry(hole ? 0.98 : 1, 48, 32),
        hole ? new MeshBasicMaterial({ color: LOOKS[id] }) : plastic(LOOKS[id]),
      );
      ball.position.y = -depthAt(1, share, RIM);
      model.add(ball);
      if (hole) {
        // where light can run in a circle
        const ring = new Mesh(new TorusGeometry(1.5, 0.03, 10, 96), new MeshBasicMaterial({ color: '#ff8a4c' }));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -depthAt(1.5, share, RIM);
        model.add(ring);
      }
    }

    /** Evenly spaced points of the ray on the funnel. */
    function trace({ points }: Ray) {
      const inside = points.filter(([x, z]) => Math.hypot(x, z) <= RIM);
      const lengths = [0];
      for (let i = 1; i < inside.length; i++) {
        lengths.push(lengths[i - 1]! + Math.hypot(inside[i]![0] - inside[i - 1]![0], inside[i]![1] - inside[i - 1]![1]));
      }
      const total = lengths.at(-1) ?? 0;
      let next = 0;
      path = [];
      for (let i = 0; i < DOTS && inside.length > 0; i++) {
        while (next < lengths.length - 1 && lengths[next]! < (i / (DOTS - 1)) * total) {
          next++;
        }
        const [x, z] = inside[next]!;
        path.push([x, -depthAt(Math.hypot(x, z), share, RIM) + 0.05, -z]);
      }
    }

    onFrame(({ motion }) => {
      const { body, ray } = show();
      if (body !== shown) {
        shown = body;
        share = BODIES[body].horizon / BODIES[body].radius;
        build(body);
      }
      if (ray !== drawn) {
        drawn = ray;
        trace(ray);
        dots.update((dot, i) => (path[i] ? dot.position.fromArray(path[i]) : dot.scale.setScalar(TINY)));
      }
      time += motion;
      const at = path[Math.floor(((time * 0.28) % 1) * path.length)];
      if (at) {
        pulse.position.fromArray(at);
      }
    });
  };
}
