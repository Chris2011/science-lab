import { BoxGeometry, DoubleSide, Group, LatheGeometry, Mesh, type Object3D, SphereGeometry, Vector2 } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { glass, plastic, water } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type StateId, stateAt } from './browsing';
import type { Substance } from './substances';

const BUBBLES = 70;
const VAPOUR = 90;
const SHARDS = 26;
/** Inside of the glass: where the stuff sits. */
const [FLOOR, LEVEL, WIDE] = [-1.7, 0.9, 1.2];

/** The walls of a drinking glass, seen through: real refraction rather than a faded-out white. */
function walls() {
  const wall = glass('#ffffff', 0.25);
  wall.side = DoubleSide;
  const profile = [
    new Vector2(0, -1.9),
    new Vector2(1.15, -1.9),
    new Vector2(1.45, 1.9),
    new Vector2(1.38, 1.9),
    new Vector2(1.1, -1.75),
    new Vector2(0, -1.75),
  ];
  return new Mesh(new LatheGeometry(profile, 64), wall);
}

/**
 * The substance in a glass at a temperature one can change: ice at the bottom, a liquid that bubbles as
 * it boils, and vapour that rises out of the glass. What each one looks like is drawn, not computed; the
 * temperatures at which it changes are the measured ones of the substance.
 */
export function glassScene(state: () => { substance: Substance; celsius: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 7);
    const model = new Group();
    scene.add(model);
    model.add(walls());
    const first = state();
    // the liquid body bends what is behind it, the way a glass of water does
    const paint = water(first.substance.tint);
    const liquid = new Mesh(new BoxGeometry(1, 1, 1), paint);
    const body = new Mesh(
      new LatheGeometry([new Vector2(0, -1.75), new Vector2(1.1, -1.75), new Vector2(1.31, 1), new Vector2(0, 1)], 48),
      paint,
    );
    model.add(body);
    liquid.visible = false;
    const random = seededRandom(53);
    const spots = Array.from({ length: VAPOUR }, () => [random(), random(), random(), random()] as const);
    const shards = movingCopies(new BoxGeometry(0.42, 0.42, 0.42), plastic(first.substance.tint, 0.85), SHARDS);
    const bubbles = movingCopies(new SphereGeometry(0.1, 12, 10), plastic('#ffffff', 0.5), BUBBLES);
    const vapour = movingCopies(new SphereGeometry(0.13, 10, 8), plastic('#ffffff', 0.35), VAPOUR);
    for (const { mesh } of [shards, bubbles, vapour]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    let time = 0;
    onFrame(({ motion }) => {
      const now = state();
      time += motion;
      paint.color.set(now.substance.tint);
      paint.attenuationColor.set(now.substance.tint);
      const kind: StateId = stateAt(now.substance, now.celsius);
      const hasLiquid = kind === 'liquid' || kind === 'boiling' || kind === 'melting';
      const hasIce = kind === 'solid' || kind === 'melting' || kind === 'sublimating' || kind === 'decomposed';
      // the liquid fills less while it is melting and nothing at all once it has boiled away
      const full = kind === 'melting' ? 0.45 : kind === 'boiling' ? 0.8 : 1;
      body.visible = hasLiquid;
      body.scale.set(1, full, 1);
      body.position.y = FLOOR + (1 - full) * -0.2;
      shards.mesh.visible = hasIce;
      shards.update((dummy: Object3D, i) => {
        const [a, b, c, d] = spots[i]!;
        const heap = kind === 'melting' ? 0.55 : 1;
        dummy.position.set((a * 2 - 1) * WIDE * 0.75 * heap, FLOOR + 0.3 + b * 1.1 * heap, (c * 2 - 1) * 0.6 * heap);
        dummy.rotation.set(a * 6, d * 6 + time * 0.1, c * 6);
        dummy.scale.setScalar(kind === 'decomposed' ? 0.7 : 1);
      });
      bubbles.mesh.visible = kind === 'boiling';
      bubbles.update((dummy: Object3D, i) => {
        const [a, b, c] = spots[i % spots.length]!;
        const up = (a + time * (0.5 + b * 0.5)) % 1;
        dummy.position.set((b * 2 - 1) * WIDE * 0.8, FLOOR + up * (LEVEL - FLOOR), (c * 2 - 1) * 0.6);
        dummy.scale.setScalar(0.5 + up);
      });
      const steams = kind === 'gas' || kind === 'boiling' || kind === 'sublimating';
      vapour.mesh.visible = steams;
      vapour.update((dummy: Object3D, i) => {
        const [a, b, c, d] = spots[i]!;
        const up = (a + time * (0.25 + b * 0.25)) % 1;
        dummy.position.set((c * 2 - 1) * (0.6 + up * 1.6), LEVEL + up * 3.2, (d * 2 - 1) * (0.5 + up));
        // they grow as they rise and fade out at the top
        dummy.scale.setScalar(Math.max(0.0001, (0.5 + up * 1.4) * Math.min(1, (1 - up) * 3)));
      });
    });
  };
}
