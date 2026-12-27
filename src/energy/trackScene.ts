import { CatmullRomCurve3, Group, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { plastic, stick } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { heightAt, LENGTH, type Ride } from './track';

const SCALE = 0.5;
const GAUGE = 0.22;
const RADIUS = 0.24;
/** Width of the picture in scene units, with a little air on both sides. */
const WIDTH = LENGTH * SCALE + 1.2;
const VISIBLE_HEIGHT = 6.6;

/** The ball touches the rails between which it hangs, so its middle lies a bit above the track. */
const place = (x: number, lift = 0) => new Vector3((x - LENGTH / 2) * SCALE, heightAt(x) * SCALE - 1.5 + lift, 0);

/** A wooden track with a ball. `move` advances the ride and returns it. */
export function trackScene(move: (seconds: number) => Ride, mass: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.6, 1.6, 8.2);
    const model = new Group();
    scene.add(model);
    const wood = plastic('#e0b071');
    const dark = plastic('#a87440');
    const steps = Array.from({ length: 71 }, (_, i) => (i / 70) * LENGTH);
    for (const side of [-1, 1]) {
      const curve = new CatmullRomCurve3(steps.map((x) => place(x).setZ(side * GAUGE)));
      model.add(new Mesh(new TubeGeometry(curve, 280, 0.05, 10), wood));
    }
    for (let x = 0; x <= LENGTH; x += 0.5) {
      const middle = place(x, -0.05);
      model.add(stick(middle.clone().setZ(-GAUGE), middle.clone().setZ(GAUGE), 0.035, dark));
      if (x % 2 === 0) {
        model.add(stick(middle, middle.clone().setY(-1.75), 0.05, dark));
      }
    }
    const ball = new Mesh(new SphereGeometry(RADIUS, 32, 24), plastic('#ffcf3f'));
    // two spots show that the ball rolls
    for (const side of [-1, 1]) {
      const spot = new Mesh(new SphereGeometry(RADIUS * 0.45, 16, 12), plastic('#d9480f'));
      spot.position.y = side * RADIUS * 0.62;
      ball.add(spot);
    }
    model.add(ball);

    onFrame(({ motion }) => {
      model.scale.setScalar(Math.min(1, (VISIBLE_HEIGHT * camera.aspect) / WIDTH));
      const { x } = move(motion);
      const size = 0.75 + 0.1 * mass();
      ball.position.copy(place(x, RADIUS * size * 0.75));
      ball.rotation.z = -(x * SCALE) / RADIUS;
      ball.scale.setScalar(size);
    });
  };
}
