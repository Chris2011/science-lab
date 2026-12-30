import { Color, ConeGeometry, Group, PlaneGeometry, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { pressureAt, volumeAt } from './depth';

const DOTS = 60;
const ARROWS = 26;
const DARK = new Color('#04101f');
const UP = new Vector3(0, 1, 0);

/** A closed balloon with always the same number of gas particles; the cones around it press as hard as air or water does. */
export function depthScene(height: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 8);
    const wall = plastic('#ffffff');
    const back = meshAt(new PlaneGeometry(60, 40), wall, [0, 0, -9]);
    const surface = meshAt(new PlaneGeometry(60, 30).rotateX(-Math.PI / 2), plastic('#1f78c4', 0.7), [0, 0, 0]);
    const balloon = new Group();
    const skin = meshAt(new SphereGeometry(1, 40, 28), plastic('#ff5e6c', 0.45), [0, 0, 0]);
    const random = seededRandom(5);
    const seeds = Array.from({ length: DOTS }, () => [random(), random(), random(), random()] as const);
    const dots = movingCopies(new SphereGeometry(0.035, 8, 6), plastic('#fff3b0'), DOTS);
    dots.mesh.frustumCulled = false;
    const cones = movingCopies(new ConeGeometry(0.09, 0.4, 10).rotateX(Math.PI).translate(0, 0.2, 0), plastic('#eaf2ff', 0.85), ARROWS);
    cones.mesh.frustumCulled = false;
    const ways = Array.from({ length: ARROWS }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / ARROWS;
      const wide = Math.sqrt(1 - y * y);
      return new Vector3(Math.cos(i * 2.4) * wide, y, Math.sin(i * 2.4) * wide);
    });
    balloon.add(dots.mesh, skin, cones.mesh);
    scene.add(back, surface, balloon);
    const [color, goal] = [new Color('#8fd3ff'), new Color()];
    const point = new Vector3();
    let size = 1.2;
    let press = 0.5;
    let time = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      const now = height();
      const ease = 1 - Math.exp(-delta * 4);
      size += (1.2 * Math.cbrt(volumeAt(now)) - size) * ease;
      press += (0.45 + Math.log10(pressureAt(now)) * 0.4 - press) * ease;
      const deep = Math.min(1, Math.log10(1 + Math.max(0, -now)) / 3);
      goal.set(now >= 0 ? '#9ad8ff' : '#2a8fd0').lerp(DARK, now >= 0 ? (now / 11000) * 0.6 : deep);
      wall.color.copy(color.lerp(goal, ease));
      // the surface is near only when the balloon is
      surface.position.y += (Math.max(-9, Math.min(9, -now * 0.4 - 1.35 * Math.sign(now || 1))) - surface.position.y) * ease;
      skin.scale.setScalar(size);
      dots.update((dot, i) => {
        const [a, b, c, d] = seeds[i]!;
        const angle = time * (0.4 + a) + b * 6.3;
        const tilt = time * (0.4 + c) + d * 6.3;
        point
          .set(Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt))
          .multiplyScalar(size * 0.92 * Math.cbrt((i + 1) / DOTS));
        dot.position.copy(point);
        dot.scale.setScalar(Math.min(1, size * 1.4));
      });
      cones.update((cone, i) => {
        const way = ways[i]!;
        cone.position.copy(way).multiplyScalar(size + 0.05 + Math.sin(time * 3 + i) * 0.02);
        cone.quaternion.setFromUnitVectors(UP, way);
        cone.scale.set(Math.max(0.35, press), Math.max(0.2, press * 1.6), Math.max(0.35, press));
      });
    });
  };
}
