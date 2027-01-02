import { BoxGeometry, DoubleSide, Group, LatheGeometry, Mesh, type Object3D, SphereGeometry, Vector2 } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic, thinGlass, water } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type StateId, stateAt } from './browsing';
import type { Substance } from './substances';

const BUBBLES = 70;
const VAPOUR = 90;
const SHARDS = 26;
/** Inside of the glass: where the ice and the bubbles sit. */
const [FLOOR, WIDE] = [-1.7, 1.2];
/** The inside of the wall, as the lathe profile below draws it: floor, rim, and the radius at each. */
const [INSIDE_FLOOR, INSIDE_RIM, RADIUS_FLOOR, RADIUS_RIM] = [-1.75, 1.9, 1.1, 1.38];

/**
 * How wide the inside of the glass is at that height. A liquid is built a hair narrower than this:
 * sharing a surface exactly with the wall makes the two fight over which is in front, which shows up
 * as stripes down the side.
 */
const insideAt = (y: number) => RADIUS_FLOOR + ((y - INSIDE_FLOOR) / (INSIDE_RIM - INSIDE_FLOOR)) * (RADIUS_RIM - RADIUS_FLOOR);
const GAP = 0.015;

/**
 * A body of liquid standing on the floor of the glass with its surface at `top`: the side follows the
 * wall, so it touches it all the way round, and the surface is a real disc rather than the open end of
 * a cone. Built to the level rather than squashed to it, because squashing a cone makes it too wide.
 */
function liquidTo(top: number) {
  return new LatheGeometry(
    [
      new Vector2(0, INSIDE_FLOOR + GAP),
      new Vector2(RADIUS_FLOOR - GAP, INSIDE_FLOOR + GAP),
      new Vector2(insideAt(top) - GAP, top),
      new Vector2(0, top),
    ],
    96,
  );
}

/** The walls of a drinking glass, seen through: real refraction rather than a faded-out white. */
function walls() {
  // thin rather than refracting: the water inside is the part that bends the light, and two
  // transmitting surfaces one inside the other would hide each other
  const wall = thinGlass('#ffffff', 0.16);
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
  return ({ scene, camera, controls, onFrame }) => {
    // a little above the rim and looking slightly down, the way a glass on a table is seen; the
    // controls otherwise aim at the origin, which sits below the middle of the glass
    camera.position.set(0, 1.5, 8);
    controls.target.set(0, 0.1, 0);
    controls.update();
    const model = new Group();
    scene.add(model);
    model.add(walls());
    const first = state();
    // the liquid body bends what is behind it, the way a glass of water does
    // light crosses roughly the width of the body, about 2.6 at the surface
    const paint = water(first.substance.tint, 2.6);
    // one body per level, built to fit: switching between them is cheaper than rebuilding a geometry
    const levels = { full: 0.45, boiling: 0.1, melting: -0.5 };
    const bodies = {
      full: new Mesh(liquidTo(levels.full), paint),
      boiling: new Mesh(liquidTo(levels.boiling), paint),
      melting: new Mesh(liquidTo(levels.melting), paint),
    };
    for (const mesh of Object.values(bodies)) {
      mesh.visible = false;
      model.add(mesh);
    }
    const random = seededRandom(53);
    const spots = Array.from({ length: VAPOUR }, () => [random(), random(), random(), random()] as const);
    const shards = movingCopies(new BoxGeometry(0.42, 0.42, 0.42), plastic(first.substance.tint, 0.85), SHARDS);
    const bubbles = movingCopies(new SphereGeometry(0.055, 12, 10), plastic('#ffffff', 0.45), BUBBLES);
    const vapour = movingCopies(new SphereGeometry(0.1, 14, 12), plastic('#ffffff', 0.16), VAPOUR);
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
      // the glass holds less while the ice is still melting, and less again once it is boiling away
      const level = kind === 'melting' ? 'melting' : kind === 'boiling' ? 'boiling' : 'full';
      for (const [name, mesh] of Object.entries(bodies)) {
        mesh.visible = hasLiquid && name === level;
      }
      shards.mesh.visible = hasIce;
      shards.update((dummy: Object3D, i) => {
        const [a, b, c, d] = spots[i]!;
        // While it melts, the cubes pile up from the floor and the top of the heap stands out of the
        // water, as a glass of ice water does: ice is a tenth lighter than water, so it floats.
        const heap = kind === 'melting' ? 0.7 : 1;
        const bottom = kind === 'melting' ? INSIDE_FLOOR + 0.25 : FLOOR + 0.3;
        dummy.position.set((a * 2 - 1) * WIDE * 0.75 * heap, bottom + b * 1.5 * heap, (c * 2 - 1) * 0.6 * heap);
        dummy.rotation.set(a * 6, d * 6 + time * 0.1, c * 6);
        dummy.scale.setScalar(kind === 'decomposed' ? 0.7 : 1);
      });
      bubbles.mesh.visible = kind === 'boiling';
      bubbles.update((dummy: Object3D, i) => {
        const [a, b, c] = spots[i % spots.length]!;
        const up = (a + time * (0.5 + b * 0.5)) % 1;
        // they stop at the surface of the boiling level, not at a height that ignores how full it is
        dummy.position.set((b * 2 - 1) * WIDE * 0.8, INSIDE_FLOOR + up * (levels.boiling - INSIDE_FLOOR), (c * 2 - 1) * 0.6);
        // a bubble grows as the pressure above it drops, but only by about half again
        dummy.scale.setScalar(0.7 + up * 0.5);
      });
      const steams = kind === 'gas' || kind === 'boiling' || kind === 'sublimating';
      vapour.mesh.visible = steams;
      vapour.update((dummy: Object3D, i) => {
        const [a, b, c, d] = spots[i]!;
        const up = (a + time * (0.25 + b * 0.25)) % 1;
        // it leaves the surface of whatever is in the glass, not a height fixed in advance
        const from = kind === 'boiling' ? levels.boiling : INSIDE_RIM;
        dummy.position.set((c * 2 - 1) * (0.6 + up * 1.6), from + up * 3.2, (d * 2 - 1) * (0.5 + up));
        // they grow as they rise and fade out at the top
        // it spreads as it rises and thins out, so the top of the plume fades rather than ending
        dummy.scale.setScalar(Math.max(0.0001, (0.4 + up * 2.2) * Math.min(1, (1 - up) * 2.2)));
      });
    });
  };
}
