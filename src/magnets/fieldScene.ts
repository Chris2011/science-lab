import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
} from 'three';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';
import { EARTH_LEVEL, fieldAt, fieldLine, LENGTH, RADIUS, type SourceId } from './magnets';

/** Read on every frame. */
export interface FieldState {
  readonly source: SourceId;
  /** T in the middle, with sign. */
  readonly middle: number;
  readonly compasses: boolean;
}

export const POLE_COLORS = { north: '#ff5a4d', south: '#3fc17a' } as const;
/** Scene units per radius of the magnet. */
const SCALE = 0.42;
const HALF = (LENGTH / RADIUS / 2) * SCALE;
const PLANES = 8;
const FAINT = 0.35;

/** A magnet or coil with field lines around it, or with compass needles that also feel the Earth. */
export function fieldScene(state: FieldState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.2, 2.6, 8.4);
    const model = new Group();
    scene.add(model);

    // the bar magnet: two halves, turned with the north pole to the right
    const bar = new Group();
    const half = new CylinderGeometry(SCALE, SCALE, HALF, 48);
    for (const [side, color] of [
      [1, POLE_COLORS.north],
      [-1, POLE_COLORS.south],
    ] as const) {
      const mesh = meshAt(half, plastic(color), [(side * HALF) / 2, 0, 0]);
      mesh.rotation.z = Math.PI / 2;
      bar.add(mesh);
    }
    const turns = 22;
    const coil = new Mesh(
      new TubeGeometry(
        new CatmullRomCurve3(
          Array.from({ length: turns * 16 + 1 }, (_, i) => {
            const angle = (i / 16) * Math.PI * 2;
            return new Vector3((i / (turns * 16) - 0.5) * 2 * HALF, Math.cos(angle) * SCALE, Math.sin(angle) * SCALE);
          }),
        ),
        turns * 32,
        0.035,
        8,
      ),
      new MeshStandardMaterial({ color: '#e08a4a', roughness: 0.3, metalness: 0.4 }),
    );
    const core = meshAt(new CylinderGeometry(SCALE * 0.85, SCALE * 0.85, HALF * 2.1, 48), plastic('#8a909c'), [0, 0, 0]);
    core.rotation.z = Math.PI / 2;
    model.add(bar, coil, core);
    const names = { north: textLabel('N', 0.42), south: textLabel('S', 0.42) };
    model.add(names.north, names.south);

    const lines = new Group();
    model.add(lines);
    const ink = new LineBasicMaterial({ color: '#ffffff', transparent: true });
    const arrows: { at: Vector3; direction: Vector3 }[] = [];
    for (const across of [0.12, 0.35, 0.55, 0.72, 0.86]) {
      const quarter = fieldLine(across);
      const closed = quarter.at(-1)![0] === 0;
      const right = quarter.map(([x, y]) => new Vector3(x * SCALE, y * SCALE, 0));
      const left = right.slice(1).map(({ x, y }) => new Vector3(-x, y, 0));
      // from the middle of the magnet out to the right; a closed line comes back on the left
      const path = closed ? [...right, ...left.toReversed().slice(1), right[0]!] : [...left.toReversed(), ...right];
      const geometry = new BufferGeometry().setFromPoints(path);
      for (let plane = 0; plane < PLANES; plane++) {
        const line = new Line(geometry, ink);
        line.rotation.x = (plane / PLANES) * Math.PI * 2;
        lines.add(line);
        for (const [i, turn] of [
          [Math.floor(right.length * 0.62), 1],
          [Math.floor(right.length * 0.62), -1],
        ] as const) {
          const [from, to] = [right[i]!, right[i + 1]!];
          const at = new Vector3(from.x * turn, from.y, 0);
          const direction = new Vector3(to.x - from.x, (to.y - from.y) * turn, 0).normalize();
          const axis = new Vector3(1, 0, 0);
          arrows.push({ at: at.applyAxisAngle(axis, line.rotation.x), direction: direction.applyAxisAngle(axis, line.rotation.x) });
        }
      }
    }
    const tips = movingCopies(new ConeGeometry(0.055, 0.17, 12), new MeshBasicMaterial({ color: '#ffd84a' }), arrows.length);
    tips.mesh.frustumCulled = false;
    lines.add(tips.mesh);

    // compasses lie on a table: x to the right, −z away from the viewer, where the Earth's north is
    const places = Array.from({ length: 11 * 7 }, (_, i) => new Vector3(((i % 11) - 5) * 0.72, 0, (Math.floor(i / 11) - 3) * 0.72)).filter(
      ({ x, z }) => Math.abs(z) > 0.6 || Math.abs(x) > HALF + 0.3,
    );
    const table = new Group();
    model.add(table);
    const needle = (color: string) => {
      const part = movingCopies(new BoxGeometry(0.27, 0.05, 0.09), plastic(color), places.length);
      part.mesh.frustumCulled = false;
      table.add(part.mesh);
      return part;
    };
    const needles = [
      { part: needle(POLE_COLORS.north), side: 1 },
      { part: needle('#ffffff'), side: -1 },
    ];
    const shares = places.map(({ x, z }) => {
      const [along, across] = fieldAt(x / SCALE, Math.abs(z) / SCALE);
      return new Vector3(along, 0, across * Math.sign(z));
    });
    const headings = places.map(() => new Vector3(0, 0, -1));
    const wanted = new Vector3();
    const up = new Vector3(0, 1, 0);
    const heading = new Vector3();
    const white = new Color('#ffffff');

    onFrame(({ delta, motion }) => {
      const { source, middle, compasses } = state;
      bar.visible = source === 'magnet';
      coil.visible = !bar.visible;
      core.visible = source === 'iron';
      const sign = Math.sign(middle);
      names.north.visible = names.south.visible = sign !== 0;
      names.north.position.set(sign * (HALF + 0.3), 0, 0);
      names.south.position.set(-sign * (HALF + 0.3), 0, 0);
      lines.visible = !compasses && sign !== 0;
      table.visible = compasses;
      // the table tips towards the viewer, so the needles are seen from above
      model.rotation.x = follow(model.rotation.x, compasses ? 0.85 : 0, delta);
      // from a millitesla to a tesla in even steps of brightness
      ink.opacity = Math.min(1, Math.max(FAINT, FAINT + 0.22 * Math.log10(Math.abs(middle) * 1000)));
      ink.color.copy(white);
      tips.update((one, i) => {
        const { at, direction } = arrows[i]!;
        one.position.copy(at);
        one.quaternion.setFromUnitVectors(up, heading.copy(direction).multiplyScalar(sign || 1));
      });
      headings.forEach((one, i) => {
        wanted.copy(shares[i]!).multiplyScalar(middle);
        wanted.z -= EARTH_LEVEL;
        wanted.normalize();
        // turns the short way round, also from the exact opposite
        const turn = Math.atan2(one.x * wanted.z - one.z * wanted.x, one.x * wanted.x + one.z * wanted.z);
        one.applyAxisAngle(up, -turn * (1 - Math.exp(-Math.max(delta, motion) * 6)));
      });
      for (const { part, side } of needles) {
        part.update((one, i) => {
          one.rotation.y = -Math.atan2(headings[i]!.z, headings[i]!.x);
          one.position.copy(places[i]!).addScaledVector(headings[i]!, side * 0.135);
        });
      }
    });
  };
}
