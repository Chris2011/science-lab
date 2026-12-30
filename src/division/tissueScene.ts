import { Color, Group, SphereGeometry } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { countOf, HEALTHY, MUTANT, placeOf, SITES, step, type Tissue } from './tissue';

export const TISSUE_COLORS = { healthy: '#8be0a4', mutant: '#ff5e6c' } as const;

export interface TissueState {
  /** Written by the scene. */
  healthy: number;
  mutant: number;
}

/** A piece of tissue seen from above at a slant; each ball is a cell. */
export function tissueScene(tissue: () => Tissue, state: TissueState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 7.5, 7);
    const model = new Group();
    model.scale.setScalar(0.42);
    scene.add(model);
    const cells = movingCopies(new SphereGeometry(0.52, 20, 14), plastic('#ffffff'), SITES.length);
    cells.mesh.frustumCulled = false;
    model.add(cells.mesh);
    const sizes = SITES.map(() => 0.0001);
    const colors = { [HEALTHY]: new Color(TISSUE_COLORS.healthy), [MUTANT]: new Color(TISSUE_COLORS.mutant) } as Record<number, Color>;
    SITES.forEach((_, i) => cells.mesh.setColorAt(i, colors[HEALTHY]!));
    let due = 0;
    let time = 0;
    onFrame(({ delta, motion }) => {
      const now = tissue();
      time += motion;
      due += motion;
      if (due > 0.5) {
        due = 0;
        step(now);
      }
      state.healthy = countOf(now, HEALTHY);
      state.mutant = countOf(now, MUTANT);
      cells.update((cell, i) => {
        const kind = now.cells[SITES[i]!]!;
        const [x, layer, z] = placeOf(SITES[i]!);
        const goal = kind === 0 ? 0.0001 : 1 + Math.sin(time * 1.5 + i * 1.3) * 0.03;
        sizes[i] = sizes[i]! + (goal - sizes[i]!) * (1 - Math.exp(-delta * 8));
        cell.position.set(x, layer * 0.8, z);
        cell.scale.set(sizes[i]!, sizes[i]! * 0.8, sizes[i]!);
        if (kind !== 0) {
          cells.mesh.setColorAt(i, colors[kind]!);
        }
      });
      cells.mesh.instanceColor!.needsUpdate = true;
      model.rotation.y = Math.sin(time * 0.15) * 0.3;
    });
  };
}
