import { Color, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, SphereGeometry, Vector2, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';
import { INDICATORS, type IndicatorId, shareOf } from './acids';

export interface BeakerState {
  readonly ph: number;
  readonly indicator: IndicatorId;
  /** How full the beaker is, 0–1. */
  readonly level: number;
}

export const ION_COLORS = { proton: '#ff4b42', hydroxide: '#35c9ff' } as const;
const RADIUS = 1.7;
const HEIGHT = 3.4;
const MOST = 90;

/** Balls to draw. A real step of the pH is ten times more; that would be none or millions. */
export function ballsAt(ph: number): { proton: number; hydroxide: number } {
  const count = (distance: number) => Math.min(MOST, Math.round(5 * 1.55 ** distance));
  return { proton: count(7 - ph), hydroxide: count(ph - 7) };
}

/** A beaker whose liquid shows the colour of the indicator, with the ions that make it acid or basic. */
export function beakerScene(state: BeakerState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.6, 8);
    const beaker = new Group();
    beaker.position.y = -HEIGHT / 2;
    scene.add(beaker);

    const wall = plastic('#ffffff', 0.2);
    wall.side = DoubleSide;
    const outline = [
      [0, 0],
      [RADIUS, 0],
      [RADIUS + 0.06, 0.1],
      [RADIUS + 0.06, HEIGHT],
      [RADIUS + 0.18, HEIGHT + 0.08],
    ].map(([x, y]) => new Vector2(x, y));
    const liquid = plastic('#ffffff', 0.45);
    const filling = new Mesh(new CylinderGeometry(RADIUS, RADIUS, 1, 64), liquid);
    beaker.add(new Mesh(new LatheGeometry(outline, 64), wall), filling);

    const random = seededRandom(4);
    const places = Array.from({ length: MOST }, () => {
      const [distance, angle] = [Math.sqrt(random()) * (RADIUS - 0.2), random() * Math.PI * 2];
      return { at: new Vector3(Math.cos(angle) * distance, random(), Math.sin(angle) * distance), pace: 0.4 + random() };
    });
    const ball = () => new SphereGeometry(0.1, 16, 12);
    const kinds = (['proton', 'hydroxide'] as const).map((kind) => {
      const balls = movingCopies(ball(), plastic(ION_COLORS[kind]), MOST);
      balls.mesh.frustumCulled = false;
      beaker.add(balls.mesh);
      return { kind, balls, turn: kind === 'proton' ? 0 : 2 };
    });

    const [acid, base] = [new Color(), new Color()];
    let time = 0;
    let ph = state.ph;
    let level = state.level;
    onFrame(({ delta, motion }) => {
      time += motion;
      ph = follow(ph, state.ph, delta * 1.5);
      level = follow(level, state.level, delta);
      const height = HEIGHT * level;
      filling.scale.y = height;
      filling.position.y = height / 2 + 0.02;
      const indicator = INDICATORS[state.indicator];
      liquid.color.lerpColors(acid.set(indicator.acid), base.set(indicator.base), shareOf(indicator, ph));
      const wanted = ballsAt(ph);
      for (const { kind, balls, turn } of kinds) {
        balls.update((one, i) => {
          const { at, pace } = places[i]!;
          one.position.set(at.x, 0.15 + at.y * (height - 0.3), at.z).applyAxisAngle(one.up, turn);
          one.position.x += Math.sin(time * pace + i) * 0.08;
          one.position.y += Math.sin(time * pace * 1.3 + i * 2) * 0.05;
          one.scale.setScalar(i < wanted[kind] ? 1 : 0.0001);
        });
      }
    });
  };
}
