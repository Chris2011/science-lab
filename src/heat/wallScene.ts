import { BoxGeometry, Group, type MeshStandardMaterial, type Object3D, SphereGeometry } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import type { FillingId, Wall, WayId } from './wall';

export const HEAT_COLORS = {
  warm: '#ff7a3c',
  cold: '#6ea2ff',
  conduction: '#ffd84a',
  convection: '#7dffb2',
  radiation: '#ff6b5e',
} as const;
const FILLING_COLORS: Record<FillingId, string> = {
  concrete: '#9aa4b8',
  glass: '#bfe6ff',
  brick: '#b4603a',
  wood: '#c99a66',
  wool: '#ffe9a8',
  air: '#2f3a52',
  vacuum: '#121a2c',
  mirror: '#dfe6f2',
};
const [HIGH, DEEP] = [3.2, 1.6];
const DOTS = 54;

/** A wall from the side: the warm room on the left, the cold outside on the right, and dots that show how heat gets through. */
export function wallScene(state: () => { wall: Wall; filling: FillingId; centimetres: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.2, 7.4);
    const model = new Group();
    scene.add(model);
    const warm = meshAt(new BoxGeometry(2.2, HIGH, DEEP), plastic(HEAT_COLORS.warm, 0.22), [-2.4, 0, 0]);
    const cold = meshAt(new BoxGeometry(2.2, HIGH, DEEP), plastic(HEAT_COLORS.cold, 0.22), [2.4, 0, 0]);
    const layer = meshAt(new BoxGeometry(1, HIGH, DEEP), plastic(FILLING_COLORS.brick), [0, 0, 0]);
    const silver = [1, -1].map((side) => meshAt(new BoxGeometry(0.06, HIGH, DEEP), plastic('#f2f6ff'), [side, 0, 0]));
    model.add(warm, cold, layer, ...silver);
    const random = seededRandom(29);
    const spots = Array.from({ length: DOTS }, () => [random(), random(), random(), random()] as const);
    const dots = (['conduction', 'convection', 'radiation'] as const).map((way) => ({
      way,
      ...movingCopies(new SphereGeometry(0.07, 10, 8), plastic(HEAT_COLORS[way]), DOTS),
    }));
    for (const { mesh } of dots) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    let time = 0;
    onFrame(({ motion }) => {
      const { wall, filling, centimetres } = state();
      time += motion;
      const thick = 0.4 + (centimetres / 40) * 2;
      layer.scale.x = thick;
      layer.visible = filling !== 'vacuum';
      const paint = layer.material as MeshStandardMaterial;
      paint.color.set(FILLING_COLORS[filling]);
      paint.opacity = filling === 'air' ? 0.35 : 1;
      paint.transparent = filling === 'air';
      silver.forEach((side, i) => {
        side.visible = filling === 'mirror';
        side.position.x = (i === 0 ? 1 : -1) * (thick / 2);
      });
      warm.position.x = -thick / 2 - 1.1;
      cold.position.x = thick / 2 + 1.1;
      const all = wall.ways.conduction + wall.ways.convection + wall.ways.radiation;
      for (const dot of dots) {
        const share = all > 0 ? wall.ways[dot.way as WayId] / all : 0;
        const count = Math.round(share * DOTS * Math.min(1, wall.u / 3));
        dot.update((dummy: Object3D, i) => {
          if (i >= count) {
            dummy.scale.setScalar(0.0001);
            return;
          }
          dummy.scale.setScalar(1);
          const [a, b, c] = spots[i]!;
          const pace = dot.way === 'radiation' ? 0.6 : dot.way === 'convection' ? 0.22 : 0.12;
          const along = (a + time * pace) % 1;
          const left = -thick / 2 - 1.6;
          dummy.position.set(left + along * (thick + 3.2), (b * 2 - 1) * HIGH * 0.42, (c * 2 - 1) * DEEP * 0.3);
          // circling air goes up and down inside the gap
          if (dot.way === 'convection') {
            const inside = Math.abs(dummy.position.x) < thick / 2;
            dummy.position.y = inside ? Math.sin(time * 1.4 + a * 6) * HIGH * 0.4 : dummy.position.y;
          }
        });
      }
    });
  };
}
