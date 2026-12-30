import { Group, type Object3D, SphereGeometry, Vector3 } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type Bar, FOREIGN, isTorn, slipOf, yieldsNow } from './bending';

export const ATOM_COLORS = { metal: '#c9d3e8', foreign: '#ffb648', step: '#ff6b5e' } as const;
const [COLUMNS, ROWS, LAYERS] = [13, 7, 3];
const GAP = 0.42;
/** The plane along which the layers slip lies between these two rows. */
const SLIP_ROW = 3;

interface Place {
  home: Vector3;
  row: number;
  foreign: boolean;
}

/** A piece of metal from the side: balls in rows. Pulling stretches it, and above the yield point whole rows slip past each other. */
export function latticeScene(state: () => { bar: Bar; load: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 7.4);
    const model = new Group();
    scene.add(model);
    const places: Place[] = [];
    // the same places are always the same kind, so the picture does not flicker
    let seed = 7;
    const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        for (let layer = 0; layer < LAYERS; layer++) {
          const shift = (row % 2) * 0.5 + layer * 0.5;
          places.push({
            home: new Vector3((column + shift - COLUMNS / 2) * GAP, (row - (ROWS - 1) / 2) * GAP, (layer - 1) * GAP * 0.9),
            row,
            foreign: next() < 0.5,
          });
        }
      }
    }
    const between = places.map(() => next());
    const balls = (['metal', 'foreign'] as const).map((kind) => ({
      kind,
      ...movingCopies(new SphereGeometry(kind === 'metal' ? 0.17 : 0.15, 14, 10), plastic(ATOM_COLORS[kind]), places.length),
    }));
    for (const { mesh } of balls) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    onFrame(() => {
      const { bar, load } = state();
      const foreign = FOREIGN[bar.metal];
      const springy = Math.min(1, load / yieldsNow(bar)) * 0.1;
      const slip = slipOf(bar) * GAP * 2.4;
      const torn = isTorn(bar);
      const place = (wanted: 'metal' | 'foreign') => (dummy: Object3D, i: number) => {
        const spot = places[i]!;
        const kind = spot.foreign && between[i]! < foreign.share * (foreign.between ? 1 : 2) ? 'foreign' : 'metal';
        if (kind !== wanted) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        const above = spot.row >= SLIP_ROW;
        dummy.position.copy(spot.home);
        dummy.position.y *= 1 + springy;
        dummy.position.x += above ? slip : -slip;
        if (torn) {
          dummy.position.x += above ? GAP * 2 : -GAP * 2;
          dummy.position.y += above ? 0.3 : -0.3;
        }
        // carbon sits in the gaps between the iron atoms and blocks the way
        if (kind === 'foreign' && foreign.between) {
          dummy.position.add(new Vector3(GAP * 0.5, GAP * 0.5, 0));
        }
      };
      for (const ball of balls) {
        ball.update(place(ball.kind));
      }
    });
  };
}
