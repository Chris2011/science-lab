import { Color, ConeGeometry, CylinderGeometry, Group } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import type { ConeId } from './colour';

export const CELL_COLORS: Record<ConeId | 'rod', string> = { long: '#ff6a5c', middle: '#5fe08a', short: '#6ea2ff', rod: '#cfd4e6' };
const [COLUMNS, ROWS, GAP] = [23, 13, 0.29];

export type Answers = Record<ConeId | 'rod', number>;

/** A small piece of the retina from its edge: pointed cones between many thin rods. The brighter, the stronger the answer. */
export function retinaScene(answers: () => Answers): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 4.2, 5.4);
    const model = new Group();
    scene.add(model);
    const random = seededRandom(12);
    const cells = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
      const [column, row] = [i % COLUMNS, Math.floor(i / COLUMNS)];
      const lot = random();
      const cone = (column + row * 2) % 3 === 0;
      const kind: ConeId | 'rod' = cone ? (lot < 0.1 ? 'short' : lot < 0.4 ? 'middle' : 'long') : 'rod';
      return { kind, x: (column - (COLUMNS - 1) / 2 + (row % 2) / 2) * GAP, z: (row - (ROWS - 1) / 2) * GAP * 0.87 };
    });
    const groups = (['long', 'middle', 'short', 'rod'] as const).map((kind) => {
      const own = cells.filter((cell) => cell.kind === kind);
      const shape = kind === 'rod' ? new CylinderGeometry(0.05, 0.05, 1.1, 10) : new ConeGeometry(0.13, 0.9, 14);
      const material = plastic('#ffffff');
      const copies = movingCopies(shape, material, own.length);
      model.add(copies.mesh);
      return { kind, own, copies, material, bright: 0 };
    });
    const [dark, full] = [new Color(), new Color()];
    let time = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      const now = answers();
      for (const group of groups) {
        group.bright += (now[group.kind] - group.bright) * (1 - Math.exp(-delta * 6));
        full.set(CELL_COLORS[group.kind]);
        group.material.color.copy(dark.set('#101a2c').lerp(full, 0.12 + 0.88 * group.bright));
        group.material.emissive.copy(full).multiplyScalar(0.55 * group.bright ** 2);
        group.copies.update((one, i) => {
          const { x, z } = group.own[i]!;
          one.position.set(x, Math.sin(time * 9 + i * 2) * 0.05 * group.bright, z);
        });
        group.copies.mesh.computeBoundingSphere();
      }
      model.rotation.y = Math.sin(time * 0.2) * 0.25;
    });
  };
}
