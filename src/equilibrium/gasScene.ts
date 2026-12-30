import { BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, SphereGeometry, Vector3 } from 'three';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { BOX, type Gas } from './gas';

export const GAS_COLORS = { single: '#d9772b', pair: '#eef2ff' } as const;
const MOST = 260;
const BALL = 0.085;

/** A flask with a piston. The more single halves in a small room, the browner the gas. */
export function gasScene(move: (seconds: number) => Gas, volume: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.4, 1.2, 6.8);
    const model = new Group();
    scene.add(model);
    const shape = new BoxGeometry(BOX.width * 2, BOX.height * 2, BOX.depth * 2);
    const fog = meshAt(shape, plastic(GAS_COLORS.single, 0.2), [0, 0, 0]);
    const edges = new LineSegments(new EdgesGeometry(shape), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
    const piston = meshAt(new BoxGeometry(0.12, BOX.height * 2, BOX.depth * 2), plastic('#c3cbe0'), [0, 0, 0]);
    const rod = meshAt(new BoxGeometry(3, 0.14, 0.14), plastic('#c3cbe0'), [0, 0, 0]);
    const ball = new SphereGeometry(BALL, 14, 10);
    const [singles, pairs] = [GAS_COLORS.single, GAS_COLORS.pair].map((color) => movingCopies(ball, plastic(color), MOST));
    for (const { mesh } of [singles!, pairs!]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    model.add(edges, piston, rod, fog);
    let width = 1;
    const way = new Vector3();
    onFrame(({ delta, motion }) => {
      const gas = move(motion);
      width += (volume() - width) * (1 - Math.exp(-delta * 6));
      fog.scale.x = edges.scale.x = width;
      // the left wall stays, the piston comes from the right
      model.position.x = -BOX.width * (1 - width);
      piston.position.x = BOX.width * width + 0.1;
      rod.position.x = piston.position.x + 1.5;
      const free = gas.halves.filter(({ partner }) => !partner).length;
      fog.material.opacity = Math.min(0.75, (free / width) * 0.004);
      const show = (paired: boolean) => (dummy: { position: Vector3; scale: Vector3 }, i: number) => {
        const half = gas.halves[i];
        if (!half || (half.partner !== null) !== paired) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        dummy.position.fromArray(half.at);
        if (half.partner) {
          way.fromArray(half.partner.at).sub(dummy.position);
          const gap = way.length();
          const first = gas.halves.indexOf(half.partner) > i;
          if (gap < BALL * 1.7) {
            // pushed apart so that both halves stay visible
            way.set(Math.cos(i), Math.sin(i), 0.3).setLength(((first ? 1 : -1) * (BALL * 1.7 - gap)) / 2);
            dummy.position.add(way);
          }
        }
      };
      singles!.update(show(false));
      pairs!.update(show(true));
    });
  };
}
