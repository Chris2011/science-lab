import { CylinderGeometry, Group, SphereGeometry, Vector3 } from 'three';
import { elementOf } from '@/elements/elements';
import type { PlacedAtom } from '@/molecules/molecules';
import { copies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import { disposeObject, type SceneSetup } from '@/shared/scene/stage';

/** Å; farther apart two atoms are not bonded in any of these molecules. */
const REACH = 1.85;
/** Hydrogen has only one bond, and two of them on the same carbon come close. */
const HYDROGEN_REACH = 1.2;
const UP = new Vector3(0, 1, 0);

/** Pairs of atoms that hold on to each other. */
export function bondsOf(atoms: PlacedAtom[]): [number, number][] {
  return atoms.flatMap(([symbol, x, y, z], i) =>
    atoms.flatMap(([other, x2, y2, z2], j): [number, number][] =>
      j > i && Math.hypot(x - x2, y - y2, z - z2) < (symbol === 'H' || other === 'H' ? HYDROGEN_REACH : REACH) ? [[i, j]] : [],
    ),
  );
}

function modelOf(atoms: PlacedAtom[]) {
  const model = new Group();
  for (const symbol of new Set(atoms.map(([one]) => one))) {
    const { radius, color } = elementOf(symbol);
    const same = atoms.filter(([one]) => one === symbol);
    model.add(
      copies(new SphereGeometry((radius ?? 170) * 0.0023, 24, 18), plastic(color), same.length, (ball, i) => {
        const [, x, y, z] = same[i]!;
        ball.position.set(x, y, z);
      }),
    );
  }
  const bonds = bondsOf(atoms);
  const at = (i: number) => new Vector3(atoms[i]![1], atoms[i]![2], atoms[i]![3]);
  model.add(
    copies(new CylinderGeometry(0.1, 0.1, 1, 10), plastic('#dfe5f2'), bonds.length, (stick, i) => {
      const [from, to] = bonds[i]!.map(at) as [Vector3, Vector3];
      const way = to.clone().sub(from);
      stick.position.copy(from).add(to).multiplyScalar(0.5);
      stick.scale.y = way.length();
      stick.quaternion.setFromUnitVectors(UP, way.normalize());
    }),
  );
  return model;
}

/** Ball-and-stick model of whatever `show` returns, slowly turning and always as large as the picture allows. */
export function atomsScene(show: () => PlacedAtom[]): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.4, 8);
    const turning = new Group();
    scene.add(turning);
    let shown: PlacedAtom[] | undefined;
    let size = 1;
    let time = 0;
    onFrame(({ delta, motion }) => {
      const atoms = show();
      if (atoms !== shown) {
        for (const old of turning.children) {
          disposeObject(old);
        }
        turning.clear();
        turning.add(modelOf(atoms));
        const reach = Math.max(...atoms.map(([, x, y, z]) => Math.max(Math.hypot(x, z), Math.abs(y) * 1.5))) + 0.6;
        size = Math.min(0.75, 3.3 / reach);
        if (shown === undefined) {
          turning.scale.setScalar(size);
        }
        shown = atoms;
      }
      turning.scale.setScalar(turning.scale.x + (size - turning.scale.x) * (1 - Math.exp(-delta * 6)));
      time += motion;
      turning.rotation.set(0.25, Math.sin(time * 0.35) * 0.7, 0);
    });
  };
}
