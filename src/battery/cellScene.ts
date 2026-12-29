import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, travellers } from '@/shared/scene/copies';
import { plastic, stick, textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';
import { type Half, ionOf, METALS, type Side } from './battery';

/** Read on every frame. The metals must stay the same; another metal needs a new scene. */
export interface CellState {
  readonly left: Half;
  readonly right: Half;
  readonly voltage: number;
  readonly minus: Side | null;
  /** The switch in the wire. */
  readonly closed: boolean;
}

const BESIDE = 1.75;
const RADIUS = 1.2;
const FLOOR = -2.3;
const DEEP = 1.9;
const TOP = 1.9;
const LAMP = new Vector3(0, TOP, 0);
const SIDES = { left: -1, right: 1 } as const;
const ELECTRONS = 16;
const IONS = 12;
/** Volts at which the lamp shines at its brightest. */
const BRIGHT = 2.5;

/** Two beakers, each with a metal in a solution of its ions, joined by a salt bridge and a wire with a lamp. */
export function cellScene(state: CellState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.9, 8.6);
    const model = new Group();
    model.position.y = 0.15;
    scene.add(model);
    const random = seededRandom(5);
    const glass = plastic('#ffffff', 0.16);
    glass.side = DoubleSide;
    const wire = plastic('#2b3246');

    const halves = (['left', 'right'] as const).map((side) => {
      const { metal } = state[side];
      const x = SIDES[side] * BESIDE;
      const { color, solution } = METALS[metal];
      const liquid = plastic(solution, 0.4);
      const rod = meshAt(new BoxGeometry(0.62, 2.5, 0.2), new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 }), [
        x,
        FLOOR + 1.55,
        0,
      ]);
      const name = textLabel(ionOf(metal), 0.34);
      name.position.set(x + SIDES[side] * 0.75, FLOOR + 0.35, 0.9);
      const poles = { minus: textLabel('−', 0.7), plus: textLabel('+', 0.7) };
      for (const pole of Object.values(poles)) {
        pole.position.set(x + SIDES[side] * 0.6, 0.85, 0);
      }
      model.add(
        meshAt(new CylinderGeometry(RADIUS, RADIUS, 2.5, 48, 1, true), glass, [x, FLOOR + 1.25, 0]),
        meshAt(new CylinderGeometry(RADIUS - 0.03, RADIUS - 0.03, DEEP, 48), liquid, [x, FLOOR + DEEP / 2, 0]),
        rod,
        name,
        poles.minus,
        poles.plus,
        stick(new Vector3(x, 0.4, 0), new Vector3(x, TOP, 0), 0.045, wire),
        stick(new Vector3(x, TOP, 0), new Vector3(SIDES[side] * 0.2, TOP, 0), 0.045, wire),
      );
      const spots = Array.from({ length: IONS }, () => {
        const angle = random() * Math.PI * 2;
        const height = FLOOR + 0.4 + random() * 1.3;
        const far = 0.7 + random() * 0.35;
        return {
          near: new Vector3(x + Math.sign(Math.cos(angle)) * 0.25, height, 0.1),
          far: new Vector3(x + Math.cos(angle) * far, height + (random() - 0.5) * 0.4, Math.sin(angle) * far),
        };
      });
      const ions = travellers(color, 0.1, IONS, (position, share, i) => {
        const { near, far } = spots[i]!;
        // at minus the ions leave the metal, at plus they settle on it
        position.lerpVectors(near, far, state.minus === side ? share : 1 - share);
      });
      model.add(ions.mesh);
      return { side, liquid, rod, poles, ions, size: 1 };
    });

    const bridge = new CatmullRomCurve3(
      [
        [-1, -1.3],
        [-1, 0.1],
        [-0.6, 0.55],
        [0.6, 0.55],
        [1, 0.1],
        [1, -1.3],
      ].map(([x, y]) => new Vector3(x, y, 0.35)),
    );
    model.add(new Mesh(new TubeGeometry(bridge, 60, 0.15, 16), plastic('#ffffff', 0.4)));

    const bulb = new MeshStandardMaterial({
      color: '#fff3c4',
      emissive: '#ffd84a',
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0.85,
    });
    model.add(meshAt(new SphereGeometry(0.36, 32, 24), bulb, [0, TOP + 0.28, 0]));
    model.add(meshAt(new CylinderGeometry(0.2, 0.17, 0.3, 24), plastic('#9aa3b5'), [0, TOP - 0.05, 0]));

    const electrons = travellers('#ffd84a', 0.075, ELECTRONS, (position, share) => {
      const way = (state.minus === 'left' ? share : 1 - share) * 2 - 1;
      const [rise, across] = [TOP - 0.4, BESIDE];
      const from = Math.abs(way) * (rise + across);
      position.set(Math.sign(way) * Math.min(across, from), from > across ? TOP - (from - across) : LAMP.y, 0.08);
    });
    model.add(electrons.mesh);

    let time = 0;
    let flow = 0;
    onFrame(({ delta, motion }) => {
      const running = state.closed && state.minus !== null;
      flow = follow(flow, running ? 1 : 0, delta);
      const pace = 0.05 + 0.05 * Math.min(3, state.voltage);
      time += motion * pace;
      electrons.update(time, flow);
      bulb.emissiveIntensity = flow * Math.min(1, state.voltage / BRIGHT) * 2.2;
      for (const half of halves) {
        const { side, liquid, rod, poles, ions } = half;
        ions.update(time * 1.5, flow);
        liquid.opacity = 0.12 + 0.07 * Math.log10(state[side].concentration * 1000);
        poles.minus.visible = state.minus === side;
        poles.plus.visible = state.minus !== null && state.minus !== side;
        // shortcut: the change of the metal is exaggerated and stops at a limit; compute it from the charge if amounts matter
        if (running) {
          half.size += (state.minus === side ? 0.5 - half.size : 1.6 - half.size) * motion * pace * 0.25;
        }
        rod.scale.set(half.size, 1, half.size);
      }
    });
  };
}
