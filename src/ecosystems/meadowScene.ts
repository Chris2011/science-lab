import { ConeGeometry, CylinderGeometry, Group, type Object3D } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { COLORS, foxShape, hareShape } from './animals';
import { HERD, type Meadow } from './meadow';

const RADIUS = 3.6;
const BLADES = 1100;
/** More animals than this are not drawn. */
const MOST = { hares: 170, foxes: 30 } as const;
const HIDDEN = 0.0001;

/** The meadow lives on; `move` gets the seconds passed and returns how it is now. */
export function meadowScene(move: (seconds: number) => Meadow): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 5, 8);
    const model = new Group();
    model.position.y = 0.1;
    scene.add(model, meshAt(new CylinderGeometry(RADIUS + 0.2, RADIUS + 0.1, 0.3, 64), plastic('#6b4a2f'), [0, -0.06, 0]));
    const random = seededRandom(4);
    const blade = movingCopies(new ConeGeometry(0.035, 0.42, 5).translate(0, 0.21, 0), plastic(COLORS.grass), BLADES);
    const blades = Array.from({ length: BLADES }, () => {
      const [angle, far] = [random() * Math.PI * 2, Math.sqrt(random()) * RADIUS];
      return { x: Math.sin(angle) * far, z: Math.cos(angle) * far, tall: 0.6 + random() * 0.8, lean: random() - 0.5 };
    });
    blade.mesh.frustumCulled = false;
    model.add(blade.mesh);

    let time = 0;
    /** Animals wander on smooth loops of their own; `size` lets them come and go softly. */
    const herd = (kind: keyof typeof HERD, pace: number, place: (dummy: Object3D, i: number) => void) => {
      const animals = movingCopies(kind === 'hares' ? hareShape() : foxShape(), plastic(COLORS[kind]), MOST[kind]);
      animals.mesh.frustumCulled = false;
      model.add(animals.mesh);
      const loops = Array.from({ length: MOST[kind] }, () => Array.from({ length: 6 }, random));
      const sizes = loops.map(() => HIDDEN);
      const at = ([a, b, c, d, e, f]: number[], now: number): [number, number] => {
        const angle = a! * 6.3 + now * pace * (b! - 0.5) * 0.6 + Math.sin(now * pace * 0.5 + c! * 6.3) * 0.7;
        const far = RADIUS * 0.92 * Math.sqrt(0.04 + 0.9 * (0.5 + 0.5 * Math.sin(now * pace * (0.2 + e! * 0.3) + d! * 6.3 + f!)));
        return [Math.sin(angle) * far, Math.cos(angle) * far];
      };
      return (count: number, delta: number) =>
        animals.update((dummy, i) => {
          sizes[i] = sizes[i]! + ((i < count ? 1 : HIDDEN) - sizes[i]!) * (1 - Math.exp(-delta * 5));
          const [x, z] = at(loops[i]!, time);
          const [nextX, nextZ] = at(loops[i]!, time + 0.05);
          dummy.position.set(x, 0, z);
          dummy.rotation.y = Math.atan2(nextX - x, nextZ - z);
          dummy.scale.setScalar(sizes[i]!);
          place(dummy, i);
        });
    };
    const hares = herd('hares', 0.5, (dummy, i) => (dummy.position.y = Math.abs(Math.sin(time * 5 + i * 1.7)) * 0.1));
    const foxes = herd('foxes', 0.8, () => {});

    let height = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      const now = move(motion);
      height += (now.grass - height) * (1 - Math.exp(-delta * 6));
      blade.update((dummy, i) => {
        const { x, z, tall, lean } = blades[i]!;
        dummy.position.set(x, 0, z);
        dummy.rotation.z = lean * 0.4 + Math.sin(time * 1.6 + x + z) * 0.08;
        dummy.scale.set(1, Math.max(0.03, height * 1.5 * tall), 1);
      });
      hares(Math.round(now.hares * HERD.hares), delta);
      foxes(Math.round(now.foxes * HERD.foxes), delta);
    });
  };
}
