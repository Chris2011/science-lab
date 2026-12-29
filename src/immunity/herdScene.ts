import { BoxGeometry, Color, ConeGeometry, Group, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { COLUMNS, type Outbreak, PEOPLE } from './herd';

export const PEOPLE_COLORS = { healthy: '#f2f4fa', immune: '#5ec8ff', ill: '#ff6b5e', recovered: '#a99bd1' } as const;
export type PersonState = keyof typeof PEOPLE_COLORS;
export const PERSON_STATES = Object.keys(PEOPLE_COLORS) as PersonState[];

/** `time` in rounds; everybody is ill for one. */
export function stateOf({ immune, round }: Outbreak, i: number, time: number): PersonState {
  if (immune[i]) {
    return 'immune';
  }
  if (time < round[i]!) {
    return 'healthy';
  }
  return time < round[i]! + 1 ? 'ill' : 'recovered';
}

const SPACE = 0.27;

/** A town as pawns on a board; the colour shows how each one is. */
export function herdScene(outbreak: () => Outbreak, move: (seconds: number) => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 7.6, 7.6);
    const model = new Group();
    scene.add(model);
    const rows = PEOPLE / COLUMNS;
    model.add(meshAt(new BoxGeometry(COLUMNS * SPACE + 0.3, 0.1, rows * SPACE + 0.3), plastic('#0a3f30'), [0, -0.05, 0]));
    const pawn = mergeGeometries([
      new ConeGeometry(0.1, 0.28, 14).translate(0, 0.14, 0),
      new SphereGeometry(0.07, 14, 10).translate(0, 0.3, 0),
    ]);
    const people = movingCopies(pawn, plastic('#ffffff'), PEOPLE);
    people.mesh.frustumCulled = false;
    model.add(people.mesh);
    const random = seededRandom(12);
    const shifts = Array.from({ length: PEOPLE }, () => [(random() - 0.5) * 0.09, (random() - 0.5) * 0.09] as const);
    const colors = Object.fromEntries(PERSON_STATES.map((id) => [id, new Color(PEOPLE_COLORS[id])])) as Record<PersonState, Color>;
    let clock = 0;
    onFrame(({ motion }) => {
      clock += motion;
      const time = move(motion);
      const now = outbreak();
      people.update((one, i) => {
        const state = stateOf(now, i, time);
        const [shiftX, shiftZ] = shifts[i]!;
        one.position.set(
          ((i % COLUMNS) - (COLUMNS - 1) / 2) * SPACE + shiftX,
          0,
          (Math.floor(i / COLUMNS) - (rows - 1) / 2) * SPACE + shiftZ,
        );
        // the ill ones shiver
        one.rotation.z = state === 'ill' ? Math.sin(clock * 14 + i) * 0.12 : 0;
        people.mesh.setColorAt(i, colors[state]);
      });
      people.mesh.instanceColor!.needsUpdate = true;
    });
  };
}
