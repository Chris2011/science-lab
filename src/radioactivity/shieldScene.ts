import { BoxGeometry, CylinderGeometry, Group, MeshBasicMaterial, SphereGeometry } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';
import { type MaterialId, type RayId, shareThrough } from './shielding';

/** Read on every frame. */
export interface ShieldState {
  readonly ray: RayId;
  readonly material: MaterialId;
  /** mm */
  readonly thickness: number;
}

const RAY_LOOK: Record<RayId, { color: string; size: number; pace: number }> = {
  alpha: { color: '#ff6b5e', size: 1.7, pace: 0.35 },
  beta: { color: '#6cc4ff', size: 0.8, pace: 0.7 },
  gamma: { color: '#ffe45c', size: 0.8, pace: 0.7 },
};
const PLATE_COLORS: Record<MaterialId, string> = { paper: '#f4efe2', aluminium: '#c5ccd6', lead: '#59606e' };
const COUNT = 70;
const [FROM, TO] = [-3.1, 3.4];

/** Scene units: a tenfold thickness adds an equal piece, or paper could not be seen beside a block of lead. */
const widthOf = (thickness: number) => 0.06 + 0.4 * Math.max(0, Math.log10(thickness / 0.01));

/** A source, a plate in the way and what gets through it. */
export function shieldScene(state: ShieldState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.2, 1.9, 8);
    const model = new Group();
    scene.add(model);
    const holder = meshAt(new CylinderGeometry(0.55, 0.55, 0.7, 40), plastic('#39415a'), [FROM - 0.35, 0, 0]);
    const opening = meshAt(new CylinderGeometry(0.3, 0.3, 0.08, 32), new MeshBasicMaterial({ color: '#ffd84a' }), [FROM + 0.01, 0, 0]);
    holder.rotation.z = opening.rotation.z = Math.PI / 2;
    const look = plastic(PLATE_COLORS.paper, 0.8);
    const plate = meshAt(new BoxGeometry(1, 2.8, 2.8), look, [0, 0, 0]);
    const material = new MeshBasicMaterial({ color: RAY_LOOK.alpha.color });
    const balls = movingCopies(new SphereGeometry(0.075, 14, 10), material, COUNT);
    balls.mesh.frustumCulled = false;
    model.add(holder, opening, balls.mesh, plate);

    const random = seededRandom(4);
    const flights = Array.from({ length: COUNT }, (_, i) => ({
      start: i / COUNT,
      slopeY: (random() - 0.5) * 0.34,
      slopeZ: (random() - 0.5) * 0.34,
      /** Gets through as long as the share that does is higher than this. */
      luck: (i * 0.618034) % 1,
    }));
    /** How deep in the plate (0–1) a particle ends that does not get through. */
    const depthOf = (luck: number) => {
      let [low, high] = [0, 1];
      for (let i = 0; i < 12; i++) {
        const middle = (low + high) / 2;
        [low, high] = shareThrough(state.ray, state.material, state.thickness * middle) > luck ? [middle, high] : [low, middle];
      }
      return low;
    };

    let time = 0;
    let width = widthOf(state.thickness);
    onFrame(({ delta, motion }) => {
      const { color, size, pace } = RAY_LOOK[state.ray];
      time += motion * pace;
      width = follow(width, widthOf(state.thickness), delta * 2);
      plate.scale.x = width;
      plate.position.x = width / 2;
      look.color.set(PLATE_COLORS[state.material]);
      material.color.set(color);
      const through = shareThrough(state.ray, state.material, state.thickness);
      balls.update((one, i) => {
        const { start, slopeY, slopeZ, luck } = flights[i]!;
        const x = FROM + ((time + start) % 1) * (TO - FROM);
        const end = luck < through ? TO : depthOf(luck) * width;
        const way = x - FROM;
        one.position.set(x, way * slopeY, way * slopeZ);
        one.scale.setScalar(x > end ? 0.0001 : size);
        if (state.ray === 'gamma') {
          // light, not a ball: a short wave train
          one.scale.x *= 3;
          one.position.y += Math.sin(x * 12) * 0.06;
        }
      });
    });
  };
}
