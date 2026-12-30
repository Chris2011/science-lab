import { CylinderGeometry, Group, type MeshStandardMaterial, type Object3D, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { copies, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type Carriers, type KindId } from './crystal';

export const CRYSTAL_COLORS = { silicon: '#9aa4b8', donor: '#6ea2ff', acceptor: '#ff8a5c', electron: '#5fe08a', hole: '#ffd84a' } as const;
const [COLUMNS, ROWS] = [9, 6];
const GAP = 0.62;
const MOVERS = 60;

/** A piece of a silicon crystal: a grid of atoms, with a few foreign ones and the carriers that move between them. */
export function crystalScene(state: () => { kind: KindId; doping: number; carriers: Carriers; celsius: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0, 7);
    const model = new Group();
    scene.add(model);
    const places: Vector3[] = [];
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        places.push(new Vector3((column - (COLUMNS - 1) / 2) * GAP, (row - (ROWS - 1) / 2) * GAP, 0));
      }
    }
    const bar = new CylinderGeometry(0.022, 0.022, GAP, 6);
    model.add(
      copies(bar, plastic('#c3cbe0'), places.length * 2, (dummy: Object3D, i) => {
        const spot = places[Math.floor(i / 2)]!;
        const across = i % 2 === 0;
        dummy.position.set(spot.x + (across ? GAP / 2 : 0), spot.y + (across ? 0 : GAP / 2), 0);
        dummy.rotation.z = across ? Math.PI / 2 : 0;
        dummy.scale.setScalar((across && spot.x > (COLUMNS - 2) * GAP * 0.5) || (!across && spot.y > (ROWS - 2) * GAP * 0.5) ? 0.0001 : 1);
      }),
    );
    const atoms = movingCopies(new SphereGeometry(0.17, 14, 10), plastic(CRYSTAL_COLORS.silicon), places.length);
    const foreign = movingCopies(new SphereGeometry(0.19, 14, 10), plastic(CRYSTAL_COLORS.donor), places.length);
    const electrons = movingCopies(new SphereGeometry(0.075, 10, 8), plastic(CRYSTAL_COLORS.electron), MOVERS);
    const holes = movingCopies(new SphereGeometry(0.075, 10, 8), plastic(CRYSTAL_COLORS.hole), MOVERS);
    for (const { mesh } of [atoms, foreign, electrons, holes]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const random = seededRandom(47);
    /** Which places hold a foreign atom, in a fixed order. */
    const order = places.map((_, i) => i).toSorted(() => random() - 0.5);
    const paths = Array.from({ length: MOVERS }, () => [random(), random(), random()] as const);
    let time = 0;
    onFrame(({ motion }) => {
      const now = state();
      time += motion * (0.4 + Math.max(0, now.celsius + 50) / 300);
      // one foreign atom for every so many silicon atoms, shown as a share of the places
      const share = now.kind === 'pure' ? 0 : Math.min(0.3, Math.log10(Math.max(1, now.doping) / 1e12) / 24);
      const count = Math.round(share * places.length);
      const isForeign = new Set(order.slice(0, count));
      (foreign.mesh.material as MeshStandardMaterial).color.set(now.kind === 'p' ? CRYSTAL_COLORS.acceptor : CRYSTAL_COLORS.donor);
      atoms.update((dummy: Object3D, i) => {
        dummy.position.copy(places[i]!);
        dummy.scale.setScalar(isForeign.has(i) ? 0.0001 : 1);
      });
      foreign.update((dummy: Object3D, i) => {
        dummy.position.copy(places[i]!);
        dummy.scale.setScalar(isForeign.has(i) ? 1 : 0.0001);
      });
      const wide = (COLUMNS - 1) * GAP;
      const swim = (many: number, way: number) => (dummy: Object3D, i: number) => {
        if (i >= many) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        const [a, b, c] = paths[i]!;
        dummy.scale.setScalar(1);
        dummy.position.set(
          (((a + time * 0.12 * way * (0.6 + b)) % 1) - 0.5) * wide,
          (b - 0.5) * (ROWS - 1) * GAP + Math.sin(time + c * 6) * 0.08,
          0.3,
        );
      };
      /** The full picture stands for the carriers of heavily doped silicon. */
      const many = (value: number) => Math.round(Math.min(1, Math.log10(Math.max(1, value)) / 18) * MOVERS);
      electrons.update(swim(many(now.carriers.electrons), 1));
      holes.update(swim(many(now.carriers.holes), -1));
    });
  };
}
