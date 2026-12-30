import { BoxGeometry, Group, type Vector3 } from 'three';
import { meshAt, travellers } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { LEVELS, type LevelId } from './pyramid';

export const LEVEL_COLORS: Record<LevelId, string> = { producers: '#6fcf6a', grazers: '#ffd84d', hunters: '#ff8a3d', top: '#ff5e6c' };
const HEAT_COLOR = '#ffb199';
const HIDDEN = 0.0001;
const SIDE = 4;
const HEIGHT = 0.8;

/** `sides` between 0 and 1 from the plants up; with `heat` each level gives off warmth. */
export function pyramidScene(state: () => { sides: number[]; heat: boolean }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    // low enough to see a small slab below a large one
    camera.position.set(2, 0.7, 8.6);
    const model = new Group();
    model.position.y = -1.6;
    scene.add(model);
    const slabs = LEVELS.map((id, i) =>
      meshAt(new BoxGeometry(1, HEIGHT * 0.94, 1), plastic(LEVEL_COLORS[id]), [0, (i + 0.5) * HEIGHT, 0]),
    );
    const sides = LEVELS.map(() => HIDDEN);
    const flows = LEVELS.map((_, level) =>
      travellers(HEAT_COLOR, 0.045, level === 0 ? 40 : 12, (position: Vector3, share, i) => {
        const angle = i * 2.4;
        const start = (sides[level]! * SIDE) / 2;
        position.set(
          Math.sin(angle) * (start + share * 1.3),
          (level + 0.5) * HEIGHT + share * 0.9,
          Math.cos(angle) * (start + share * 1.3),
        );
      }),
    );
    model.add(...slabs, ...flows.map(({ mesh }) => mesh));
    let time = 0;
    let warmth = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      const goal = state();
      const ease = 1 - Math.exp(-delta * 5);
      warmth += (Number(goal.heat) - warmth) * ease;
      slabs.forEach((slab, i) => {
        sides[i] = sides[i]! + ((goal.sides[i] ?? HIDDEN) - sides[i]!) * ease;
        slab.scale.set(sides[i]! * SIDE, 1, sides[i]! * SIDE);
        slab.visible = sides[i]! > 0.002;
        flows[i]!.update(time * 0.25, warmth * Math.min(1, sides[i]! * 3));
      });
      model.rotation.y = time * 0.12;
    });
  };
}
