import { CylinderGeometry, Group, type MeshStandardMaterial, type Object3D, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { HORMONES, type HormoneId } from './messengers';

export const CELL_COLORS = { skin: '#7dd3a0', nucleus: '#8f6fd6', receptor: '#ffffff' } as const;
const FLOATING = 120;
const ROOM = new Vector3(3.2, 1.9, 1.2);

/**
 * A cell with messengers around it. A hormone that waits outside docks onto the skin, one that waits inside goes
 * through it to the nucleus. How many are left follows `share`.
 */
export function cellScene(state: () => { hormone: HormoneId; share: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.3, 7.6);
    const model = new Group();
    scene.add(model);
    const skin = meshAt(new SphereGeometry(1.5, 32, 22), plastic(CELL_COLORS.skin, 0.34), [0, 0, 0]);
    const nucleus = meshAt(new SphereGeometry(0.55, 24, 16), plastic(CELL_COLORS.nucleus, 0.9), [0, 0, 0]);
    model.add(skin, nucleus);
    const docks = new Group();
    const dockPlaces: Vector3[] = [];
    for (let i = 0; i < 14; i++) {
      const turn = (i / 14) * Math.PI * 2;
      const at = new Vector3(Math.cos(turn) * 1.5, Math.sin(turn) * 1.5, 0);
      dockPlaces.push(at);
      const dock = meshAt(new TorusGeometry(0.12, 0.04, 8, 14), plastic(CELL_COLORS.receptor), [at.x, at.y, 0]);
      dock.lookAt(at.clone().multiplyScalar(2));
      docks.add(dock);
    }
    model.add(docks);
    const inside = meshAt(new CylinderGeometry(0.06, 0.06, 0.4, 8), plastic(CELL_COLORS.receptor), [0, 0, 0]);
    model.add(inside);
    const random = seededRandom(19);
    const spots = Array.from({ length: FLOATING }, () => [random(), random(), random(), random()] as const);
    const balls = movingCopies(new SphereGeometry(0.1, 12, 9), plastic(HORMONES.adrenaline.color), FLOATING);
    balls.mesh.frustumCulled = false;
    model.add(balls.mesh);
    let time = 0;
    onFrame(({ motion }) => {
      const { hormone, share } = state();
      const kind = HORMONES[hormone];
      time += motion;
      (balls.mesh.material as MeshStandardMaterial).color.set(kind.color);
      docks.visible = kind.waits === 'outside';
      inside.visible = kind.waits === 'inside';
      inside.position.set(0, 0.75, 0);
      const count = Math.round(share * FLOATING);
      balls.update((dummy: Object3D, i) => {
        if (i >= count) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        dummy.scale.setScalar(1);
        const [a, b, c, d] = spots[i]!;
        // a few of them sit where they work, the rest drift through the blood
        if (i % 6 === 0) {
          const home = kind.waits === 'outside' ? dockPlaces[i % dockPlaces.length]!.clone().multiplyScalar(1.12) : new Vector3(0, 0.75, 0);
          dummy.position.copy(home).add(new Vector3(Math.sin(time + a * 6) * 0.04, Math.cos(time + b * 6) * 0.04, 0));
          return;
        }
        dummy.position.set(
          (((a + time * 0.05 * (0.5 + b)) % 1) - 0.5) * ROOM.x * 2,
          (c * 2 - 1) * ROOM.y + Math.sin(time * 0.7 + a * 6) * 0.1,
          (d * 2 - 1) * ROOM.z,
        );
        // nothing floats through the cell
        if (dummy.position.length() < 1.75) {
          dummy.position.setLength(1.75 + d * 0.5);
        }
      });
    });
  };
}
