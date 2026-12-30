import { CylinderGeometry, Group, type Object3D, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { AT, BURST, type Inside, type StepId } from './phage';

export const PHAGE_COLORS = { cell: '#8fe3a0', phage: '#ff8a5c', plan: '#ffd84a', wall: '#5fa8ff' } as const;
const PARTS = 90;
const FREE = 60;

/** A phage: head, tail and legs. Every piece is made the same way, so they can be merged into one shape. */
function phageGeometry() {
  const head = new CylinderGeometry(0.3, 0.3, 0.36, 10).translate(0, 0.55, 0);
  const tail = new CylinderGeometry(0.07, 0.07, 0.5, 10).translate(0, 0.15, 0);
  const legs = [0, 1, 2, 3].map((i) =>
    new CylinderGeometry(0.025, 0.025, 0.3, 10)
      .rotateZ(0.6)
      .translate(Math.cos((i * Math.PI) / 2) * 0.12, -0.08, Math.sin((i * Math.PI) / 2) * 0.12),
  );
  return mergeGeometries([head, tail, ...legs]);
}

/** A bacterium with one phage on it: the plans and the new viruses grow inside until the cell bursts. */
export function phageScene(state: () => { minutes: number; step: StepId; inside: Inside }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.4, 7.6);
    const model = new Group();
    scene.add(model);
    const cell = meshAt(new CylinderGeometry(1.1, 1.1, 3.6, 28).rotateZ(Math.PI / 2), plastic(PHAGE_COLORS.cell, 0.45), [0, -0.4, 0]);
    const caps = [-1, 1].map((side) => meshAt(new SphereGeometry(1.1, 20, 14), plastic(PHAGE_COLORS.cell, 0.45), [side * 1.8, -0.4, 0]));
    model.add(cell, ...caps);
    const first = meshAt(phageGeometry(), plastic(PHAGE_COLORS.phage), [0, 0.9, 0]);
    model.add(first);
    const random = seededRandom(43);
    const spots = Array.from({ length: PARTS }, () => [random(), random(), random()] as const);
    const plans = movingCopies(new SphereGeometry(0.07, 8, 6), plastic(PHAGE_COLORS.plan), PARTS);
    const built = movingCopies(phageGeometry(), plastic(PHAGE_COLORS.phage), PARTS);
    const loose = movingCopies(phageGeometry(), plastic(PHAGE_COLORS.phage), FREE);
    for (const { mesh } of [plans, built, loose]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const spot = (i: number, spread: number, to: Vector3) => {
      const [a, b, c] = spots[i % spots.length]!;
      to.set((a * 2 - 1) * 1.6 * spread, -0.4 + (b * 2 - 1) * 0.8 * spread, (c * 2 - 1) * 0.7 * spread);
    };
    let time = 0;
    const place = new Vector3();
    onFrame(({ motion }) => {
      const { minutes, inside } = state();
      time += motion;
      const whole = inside.whole;
      cell.visible = whole;
      for (const cap of caps) {
        cap.visible = whole;
      }
      first.visible = minutes < AT.inject + 1 || whole;
      first.position.set(0, whole ? 0.9 : 2.4, 0);
      const show = (count: number, scale: number) => (dummy: Object3D, i: number) => {
        if (i >= count) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        spot(i, 1, place);
        dummy.position.copy(place);
        dummy.rotation.set(time * 0.4 + i, time * 0.3 + i, 0);
        dummy.scale.setScalar(scale);
      };
      plans.update(show(Math.round((inside.plans / (BURST * 1.2)) * PARTS), 1));
      built.update(show(Math.round((inside.built / BURST) * PARTS), 0.55));
      // after the cell bursts the new viruses fly apart
      const flying = inside.free > 0;
      loose.update((dummy: Object3D, i) => {
        if (!flying) {
          dummy.scale.setScalar(0.0001);
          return;
        }
        spot(i, 1, place);
        const away = Math.min(3, (minutes - AT.burst) * 0.5 + 1);
        dummy.position.copy(place).multiplyScalar(away);
        dummy.rotation.set(i, time + i, 0);
        dummy.scale.setScalar(0.55);
      });
    });
  };
}
