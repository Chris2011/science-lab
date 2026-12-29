import { BoxGeometry, Group, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type PeaId, PEAS } from './cross';

export const PEA_COLORS = { yellow: '#f4cf3a', green: '#6fbf3f' } as const;
export const colorOf = (pea: PeaId) => (pea.startsWith('yellow') ? PEA_COLORS.yellow : PEA_COLORS.green);
export const isRound = (pea: PeaId) => pea.endsWith('Round');

const COLUMNS = 18;
const ROWS = 10;
/** As many seeds as fit into the tray; of more, the newest are shown. */
export const TRAY = COLUMNS * ROWS;
const SPACE = 0.36;
const RADIUS = 0.165;

function seedGeometry(round: boolean) {
  const geometry = new SphereGeometry(RADIUS, 32, 24);
  if (round) {
    return geometry;
  }
  const position = geometry.getAttribute('position');
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    const { x, y, z } = point.clone().divideScalar(RADIUS);
    const dent = Math.sin(x * 7 + 2 * Math.sin(y * 5)) * Math.sin(y * 6 + 2 * Math.sin(z * 5)) * Math.cos(z * 6 + x * 2);
    point.multiplyScalar(0.9 + 0.22 * dent);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A tray with the harvested seeds; new ones drop in. */
export function peaScene(seeds: () => readonly PeaId[]): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 6.2, 5.4);
    const model = new Group();
    scene.add(model);
    const random = seededRandom(2);
    const [width, depth] = [COLUMNS * SPACE + 0.3, ROWS * SPACE + 0.3];
    const wood = plastic('#8a5a34');
    model.add(
      meshAt(new BoxGeometry(width, 0.1, depth), plastic('#b98050'), [0, -0.25, 0]),
      ...[-1, 1].flatMap((side) => [
        meshAt(new BoxGeometry(width + 0.2, 0.35, 0.12), wood, [0, -0.12, (side * depth) / 2]),
        meshAt(new BoxGeometry(0.12, 0.35, depth), wood, [(side * width) / 2, -0.12, 0]),
      ]),
    );
    const places = Array.from({ length: TRAY }, (_, i) => ({
      x: ((i % COLUMNS) - (COLUMNS - 1) / 2 + (random() - 0.5) * 0.15) * SPACE,
      z: (Math.floor(i / COLUMNS) - (ROWS - 1) / 2 + (random() - 0.5) * 0.15) * SPACE,
      turn: random() * Math.PI * 2,
      height: 0,
    }));
    const kinds = PEAS.map((pea) => {
      const balls = movingCopies(seedGeometry(isRound(pea)), plastic(colorOf(pea)), TRAY);
      balls.mesh.frustumCulled = false;
      model.add(balls.mesh);
      return { pea, balls };
    });

    let before = 0;
    onFrame(({ delta }) => {
      const all = seeds();
      if (all.length < before) {
        before = 0;
      }
      for (let i = Math.max(before, all.length - TRAY); i < all.length; i++) {
        places[i % TRAY]!.height = 2 + random() * 3;
      }
      before = all.length;
      for (const place of places) {
        place.height = Math.max(0, place.height - delta * 7);
      }
      // seed number i lies at place i, and after a full tray it replaces an older one there
      const first = Math.max(0, all.length - TRAY);
      const shown = places.map((_, place) => all[first + ((((place - first) % TRAY) + TRAY) % TRAY)]);
      for (const { pea, balls } of kinds) {
        balls.update((one, i) => {
          const { x, z, turn, height } = places[i]!;
          one.position.set(x, height, z);
          one.rotation.set(turn, turn * 2, 0);
          one.scale.setScalar(shown[i] === pea ? 1 : 0.0001);
        });
      }
    });
  };
}
