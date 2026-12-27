import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Line,
  LineBasicMaterial,
  Mesh,
  Points,
  PointsMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { seededRandom } from '@/shared/random';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { looks, type Orbital, radiusOf } from './orbitals';

export interface OrbitalState extends Orbital {
  /** Take the front half away. */
  cut: boolean;
}

export const SIGN_COLORS = { plus: '#ffd84a', minus: '#7fe3ff' } as const;
const DOTS = 16_000;
/** Scene units from the nucleus within which 90 % of the dots lie. */
const RADIUS = 2.3;
/** The axes of the formulas in the scene: z points up. */
const AXES = [
  ['x', new Vector3(1, 0, 0)],
  ['y', new Vector3(0, 0, -1)],
  ['z', new Vector3(0, 1, 0)],
] as const;

/** The orbital as a cloud: one dot for each time the electron was looked for. */
export function orbitalScene(state: OrbitalState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(3.2, 2.4, 8);
    const position = new BufferAttribute(new Float32Array(DOTS * 3), 3);
    const color = new BufferAttribute(new Float32Array(DOTS * 3), 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', position);
    geometry.setAttribute('color', color);
    const cloud = new Points(geometry, new PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.8 }));
    cloud.frustumCulled = false;
    const nucleus = new Mesh(new SphereGeometry(0.06, 20, 14), plastic('#ffffff'));
    scene.add(cloud, nucleus);
    for (const [name, way] of AXES) {
      const line = new BufferGeometry().setFromPoints([way.clone().multiplyScalar(-3.1), way.clone().multiplyScalar(3.1)]);
      scene.add(new Line(line, new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 })));
      const label = textLabel(name, 0.34);
      label.position.copy(way).multiplyScalar(3.35);
      scene.add(label);
    }

    const plus = new Color(SIGN_COLORS.plus);
    const minus = new Color(SIGN_COLORS.minus);
    let shown = '';
    onFrame(() => {
      const wanted = `${state.shell}${state.type}${state.shape}${state.cut}`;
      if (wanted === shown) {
        return;
      }
      shown = wanted;
      const scale = RADIUS / radiusOf(state);
      let used = 0;
      for (const { x, y, z, sign } of looks(state, DOTS, seededRandom(11))) {
        // the formula's y points away from the viewer
        if (state.cut && y < 0) {
          continue;
        }
        position.setXYZ(used, x * scale, z * scale, -y * scale);
        const { r, g, b } = sign > 0 ? plus : minus;
        color.setXYZ(used, r, g, b);
        used += 1;
      }
      geometry.setDrawRange(0, used);
      position.needsUpdate = true;
      color.needsUpdate = true;
    });
  };
}
