import { BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, type Object3D, SphereGeometry } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { BOX, MOST, type Particles, placeOf } from './disorder';

export const DOT_COLOR = '#ffd84a';

/** A box with a wall in the middle; the particles fly, bounce off the walls and spread once the wall is open. */
export function boxScene(move: (seconds: number) => Particles): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 7.2);
    const model = new Group();
    scene.add(model);
    const shape = new BoxGeometry(BOX[0] * 2, BOX[1] * 2, BOX[2] * 2);
    model.add(new LineSegments(new EdgesGeometry(shape), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 })));
    const wall = new Group().add(
      new LineSegments(
        new EdgesGeometry(new BoxGeometry(0.06, BOX[1] * 2, BOX[2] * 2)),
        new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }),
      ),
    );
    model.add(wall);
    const dots = movingCopies(new SphereGeometry(0.075, 10, 8), plastic(DOT_COLOR), MOST);
    dots.mesh.frustumCulled = false;
    model.add(dots.mesh);
    onFrame(({ motion }) => {
      const particles = move(motion);
      wall.visible = !particles.open;
      dots.update((dummy: Object3D, i) => {
        if (i >= particles.movers.length) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        dummy.scale.setScalar(1);
        const [x, y, z] = placeOf(particles, i) as [number, number, number];
        dummy.position.set(x, y, z);
      });
    });
  };
}
