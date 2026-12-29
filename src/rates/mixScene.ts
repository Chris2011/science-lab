import { BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, OctahedronGeometry, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { copies, meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { BALL, BOX, type Mix } from './mix';

export const MIX_COLORS = { first: '#ffb547', second: '#62d6ff', catalyst: '#7dffb2' } as const;
const DUST = 70;

/** `move` runs the reaction on and returns it. A pair is drawn as two balls that touch and turn. */
export function mixScene(move: (seconds: number) => Mix, catalyst: () => boolean): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.6, 1.2, 6.6);
    const model = new Group();
    scene.add(model);
    const shape = new BoxGeometry(BOX.width, BOX.height, BOX.depth);
    const edges = new LineSegments(new EdgesGeometry(shape), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
    model.add(edges, meshAt(shape, plastic('#ffffff', 0.05), [0, 0, 0]));
    const random = seededRandom(8);
    const dust = copies(new OctahedronGeometry(0.045), plastic(MIX_COLORS.catalyst), DUST, (one) =>
      one.position.set((random() - 0.5) * BOX.width, (random() - 0.5) * BOX.height, (random() - 0.5) * BOX.depth),
    );
    model.add(dust);
    const MOST = 120;
    const ball = new SphereGeometry(BALL, 20, 14);
    const [first, second] = [MIX_COLORS.first, MIX_COLORS.second].map((color) => movingCopies(ball, plastic(color), MOST));
    for (const { mesh } of [first!, second!]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }

    let time = 0;
    const way = new Vector3();
    const place = (mix: Mix, i: number, position: Vector3) => {
      const other = mix.partner[i]!;
      const host = other >= 0 && i >= mix.count ? other : i;
      position.fromArray(mix.at, host * 3);
      if (other >= 0) {
        const turn = time * 3 + host * 2.4;
        way.set(Math.cos(turn), Math.sin(turn) * Math.cos(host), Math.sin(turn) * Math.sin(host));
        position.addScaledVector(way, (i === host ? 1 : -1) * BALL * 0.85);
      }
    };
    onFrame(({ motion }) => {
      time += motion;
      dust.visible = catalyst();
      const mix = move(motion);
      for (const [kind, balls] of [first!, second!].entries()) {
        balls.update((one, i) => {
          if (i < mix.count) {
            place(mix, kind * mix.count + i, one.position);
          } else {
            one.scale.setScalar(0.0001);
          }
        });
      }
    });
  };
}
