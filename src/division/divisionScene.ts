import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { between, plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';
import { blend, CHROMATIDS, type Stage } from './stages';

export const PARENT_COLORS = ['#ff8a5c', '#5cb8ff'] as const;
/** Length of an arm for each pair. */
const ARMS = [0.52, 0.38, 0.26];
const CELLS = 4;
const TINY = 0.0001;

/**
 * Dividing cells. `stages` in their order, `show`: which one is wanted; `endOf`: whose piece sits at the lower end of a
 * chromatid (0 mother, 1 father) and from which stage on.
 */
export function divisionScene(show: () => { stages: Stage[]; at: number; ends: (0 | 1)[]; swappedFrom: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1, 8.4);
    const model = new Group();
    scene.add(model);
    // each chromatid: upper arm, lower arm, end of the lower arm; joints and ends rounded by balls
    const bars = PARENT_COLORS.map((color) => movingCopies(new CylinderGeometry(1, 1, 1, 14), plastic(color), CHROMATIDS.length * 3));
    const balls = PARENT_COLORS.map((color) => movingCopies(new SphereGeometry(1, 14, 10), plastic(color), CHROMATIDS.length * 3));
    const threads = movingCopies(
      new CylinderGeometry(0.012, 0.012, 1, 6),
      new MeshBasicMaterial({ color: '#d8ffd0', transparent: true }),
      CHROMATIDS.length,
    );
    const skins = Array.from({ length: CELLS }, () => new Mesh(new SphereGeometry(1, 48, 32), plastic('#a8f0c6', 0.16)));
    const nuclei = Array.from({ length: CELLS }, () => new Mesh(new SphereGeometry(1, 36, 24), plastic('#d9c2ff', 0.2)));
    for (const { mesh } of [...bars, ...balls, threads]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    model.add(...skins, ...nuclei);

    let at = show().at;
    let time = 0;
    onFrame(({ delta, motion }) => {
      const { stages, at: wanted, ends, swappedFrom } = show();
      at = Math.min(follow(at, wanted, delta * 0.6), stages.length - 1);
      const first = Math.min(Math.floor(at), Math.max(0, stages.length - 2));
      const { poses, cells, nucleus, poles, spindle } = blend(stages[first]!, stages[first + 1]!, at - first);
      time += motion;

      const small = cells.length > 2 ? 0.75 : 1;
      const pieces = poses.map(({ at: place, turn, bend, packed }, i) => {
        const { pair } = CHROMATIDS[i]!;
        const arm = ARMS[pair]! * (1.25 - 0.25 * packed) * small;
        const middle = new Vector3(...place);
        const wobble = (1 - packed) * 0.5;
        const point = (side: 1 | -1, share: number) => {
          // arms trail behind the middle, loose threads curl
          const [along, back] = [side * Math.cos(bend * 0.95) * arm * share, Math.sin(bend * 0.95) * arm * share];
          const curl = Math.sin(i * 2.1 + side + share * 3 + time * 0.5) * wobble * share * 0.5;
          const lying = turn === 0 ? 0 : 1;
          const [x, y] =
            lying === 0 ? [back, along] : [Math.cos(turn) * back - Math.sin(turn) * along, Math.sin(turn) * back + Math.cos(turn) * along];
          return new Vector3(x + curl, y, curl * 1.4).add(middle);
        };
        return { middle, thick: 0.035 + 0.055 * packed * small, points: [point(1, 1), middle, point(-1, 0.55), point(-1, 1)] };
      });
      const swapped = at > swappedFrom;
      bars.forEach(({ update }, color) =>
        update((bar, n) => {
          const [i, part] = [Math.floor(n / 3), n % 3];
          const { points, thick } = pieces[i]!;
          const parent = part === 2 && swapped ? ends[i]! : CHROMATIDS[i]!.parent;
          if (parent !== color) {
            bar.scale.setScalar(TINY);
            return;
          }
          between(bar, points[part]!, points[part + 1]!);
          bar.scale.x = thick;
          bar.scale.z = thick;
        }),
      );
      balls.forEach(({ update }, color) =>
        update((ball, n) => {
          const [i, part] = [Math.floor(n / 3), n % 3];
          const { points, thick } = pieces[i]!;
          const parent = part === 2 && swapped ? ends[i]! : CHROMATIDS[i]!.parent;
          ball.position.copy(points[[0, 1, 3][part]!]!);
          ball.scale.setScalar(parent === color ? thick * (part === 1 ? 1.25 : 1) : TINY);
        }),
      );
      threads.mesh.visible = spindle > 0.02;
      (threads.mesh.material as MeshBasicMaterial).opacity = spindle * 0.7;
      threads.update((thread, i) => between(thread, new Vector3(...poles[i]!, 0), pieces[i]!.middle));
      skins.forEach((skin, i) => {
        const cell = cells[i];
        // cells that have not separated yet are drawn once
        const twin = cell && cells.slice(0, i).some(([x, y]) => Math.hypot(x - cell[0], y - cell[1]) < 0.02);
        skin.visible = cell !== undefined && !twin;
        nuclei[i]!.visible = skin.visible && nucleus > 0.02;
        if (cell) {
          skin.position.set(cell[0], cell[1], 0);
          skin.scale.setScalar(cell[2] * (1 + Math.sin(time * 1.3 + i) * 0.01));
          nuclei[i]!.position.copy(skin.position);
          nuclei[i]!.scale.setScalar(cell[2] * 0.68);
          nuclei[i]!.material.opacity = 0.22 * nucleus;
        }
      });
      model.rotation.set(0.05, Math.sin(time * 0.3) * 0.25, 0);
    });
  };
}
