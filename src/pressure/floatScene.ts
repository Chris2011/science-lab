import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
} from 'three';
import { meshAt } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import type { Floating, FluidId, MaterialId } from './floating';

export const FORCE_COLORS = { weight: '#ff6b5e', buoyancy: '#7dffb2' } as const;
const LOOKS: Record<MaterialId, string> = {
  cork: '#c99a66',
  pine: '#e2bd85',
  oak: '#a06c3c',
  ice: '#dff4ff',
  aluminium: '#c9d0da',
  iron: '#747c8c',
  gold: '#ffcf3f',
};
const WATERS: Record<FluidId, string> = { water: '#2f9bff', sea: '#1766c4', mercury: '#b9c0cc' };
const [WIDE, FLOOR, LEVEL, DEEP] = [2.3, -1.9, 0.5, 1.2];
const SIDE = 1.1;

export interface FloatPicture extends Floating {
  material: MaterialId;
  fluid: FluidId;
  hollow: number;
}

/** An upright arrow (−1 = down) that shows through water and block. */
function arrow(up: 1 | -1, color: string) {
  const material = new MeshBasicMaterial({ color, depthTest: false, transparent: true });
  const bar = new Mesh(new CylinderGeometry(0.045, 0.045, 1, 12).translate(0, 0.5, 0), material);
  const tip = new Mesh(new ConeGeometry(0.13, 0.26, 16).translate(0, 0.13, 0), material);
  bar.renderOrder = tip.renderOrder = 3;
  const group = new Group().add(bar, tip);
  group.position.set(up * 0.18, 0, SIDE / 2 + 0.1);
  group.rotation.x = up > 0 ? 0 : Math.PI;
  const setLength = (length: number) => {
    bar.scale.y = Math.max(0.001, length - 0.26);
    tip.position.y = bar.scale.y;
  };
  return { group, setLength };
}

/** A tank with a block that bobs until it rests; arrows show both forces, longer = stronger (as a cube root, or gold would leave the picture). */
export function floatScene(state: () => FloatPicture): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(2.1, 1.3, 8.2);
    const shape = new BoxGeometry(WIDE * 2, LEVEL - FLOOR, DEEP * 2);
    const water = plastic(WATERS.water, 0.48);
    const fluid = meshAt(shape, water, [0, (LEVEL + FLOOR) / 2, 0]);
    const tank = new BoxGeometry(WIDE * 2, 3.3, DEEP * 2);
    const edges = new LineSegments(new EdgesGeometry(tank), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }));
    edges.position.y = FLOOR + 1.65;
    const block = new Group();
    const paint = plastic(LOOKS.oak);
    const body = meshAt(new BoxGeometry(SIDE, SIDE, SIDE), paint, [0, 0, 0]);
    // seen through the front of a hollow block
    const air = meshAt(new BoxGeometry(1, 1, 0.02), plastic('#0d1526'), [0, 0, SIDE / 2 + 0.005]);
    const [weight, buoyancy] = [arrow(-1, FORCE_COLORS.weight), arrow(1, FORCE_COLORS.buoyancy)] as const;
    block.add(body, air, weight.group, buoyancy.group);
    scene.add(new Group().add(block, fluid, edges).translateY(0.4));
    let [height, speed] = [1.6, 0];
    onFrame(({ motion }) => {
      const now = state();
      paint.color.set(LOOKS[now.material]);
      water.color.set(WATERS[now.fluid]);
      water.opacity = now.fluid === 'mercury' ? 0.8 : 0.48;
      const hole = Math.sqrt(now.hollow) * SIDE * 0.98;
      air.scale.set(Math.max(0.0001, hole), Math.max(0.0001, hole), 1);
      const share = now.weight / (now.buoyancy / now.below);
      for (let left = Math.min(motion, 0.05); left > 0.0005; left -= 0.005) {
        const step = Math.min(0.005, left);
        const below = Math.min(1, Math.max(0, (LEVEL - (height - SIDE / 2)) / SIDE));
        // the block has to push fluid along, so even very light ones start gently
        speed += (((below - share) * 14) / (share + 0.5 * below) - speed * (below > 0 ? 2.2 : 0.1)) * step;
        height += speed * step;
        const bottom = FLOOR + SIDE / 2;
        if (height < bottom) {
          [height, speed] = [bottom, 0];
        }
      }
      block.position.y = height;
      const below = Math.min(1, Math.max(0, (LEVEL - (height - SIDE / 2)) / SIDE));
      const lengthOf = (newton: number) => Math.max(0.01, Math.cbrt(newton) * 0.26);
      weight.setLength(lengthOf(now.weight));
      buoyancy.setLength(lengthOf((now.buoyancy / now.below) * below));
      buoyancy.group.visible = below > 0;
    });
  };
}
