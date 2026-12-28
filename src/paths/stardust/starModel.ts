import { Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { movingCopies, travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { createCutBall } from './cutBall';
import { explosion, IRON, type NameOf } from './stardust';

/** The colour of each element in the star; the same in all pictures of it. */
const COLOR = {
  hydrogen: '#ffe28a',
  helium: '#f59f00',
  carbon: '#8d99ae',
  oxygen: '#ff6b5e',
  silicon: '#b79cff',
  iron: IRON,
} as const;
const ELEMENTS = Object.keys(COLOR) as (keyof typeof COLOR)[];

const RADIUS = 2.1;
const FUSIONS = 7;
/** Four corners of a tetrahedron: four hydrogen nuclei on their way to each other. */
const CORNERS = [new Vector3(1, 1, 1), new Vector3(-1, -1, 1), new Vector3(-1, 1, -1), new Vector3(1, -1, -1)].map((at) => at.normalize());

/** A glowing star; in its middle four hydrogen nuclei at a time become one of helium, and light leaves. */
export function createStar(nameOf: NameOf): StageModel {
  const group = new Group();
  [1, 1.1, 1.24].forEach((size, i) => {
    const material = new MeshBasicMaterial({ color: '#ffb01f', transparent: true, opacity: 0.3 - i * 0.09, depthWrite: false });
    group.add(new Mesh(new SphereGeometry(RADIUS * size, 48, 32), material));
  });
  const nuclei = movingCopies(new SphereGeometry(0.15, 20, 14), plastic('#ffffff'), FUSIONS * 4);
  nuclei.mesh.frustumCulled = false;
  const middles = Array.from({ length: FUSIONS }, (_, i) =>
    i === 0 ? new Vector3(0, 0, 0.9) : new Vector3(Math.cos(i * 1.05) * 1.45, Math.sin(i * 1.05) * 1.45, Math.sin(i * 2.4) * 0.4),
  );
  const light = travellers('#fff3b0', 0.045, 60, (at, share, i) => {
    const y = 1 - (2 * i + 1) / 60;
    const ring = Math.sqrt(1 - y * y);
    at.set(Math.cos(i * 2.39996) * ring, y, Math.sin(i * 2.39996) * ring).multiplyScalar(RADIUS * (1 + share * 0.7));
  });
  const hydrogen = textLabel(nameOf('hydrogen'), 0.32);
  const helium = textLabel(nameOf('helium'), 0.32);
  for (const label of [hydrogen, helium]) {
    label.position.set(0, -0.62, 1.6);
  }
  group.add(nuclei.mesh, light.mesh, hydrogen, helium);

  let time = 0;
  return {
    group,
    focus: new Vector3(),
    update(motion, strength) {
      time += motion;
      nuclei.update((ball, i) => {
        const one = i >> 2;
        const share = (time * 0.2 + one * 0.37) % 1;
        // together after 60 % of the time, then they stay so for a while
        const apart = Math.max(0, 1 - share / 0.6);
        ball.position
          .copy(CORNERS[i % 4]!)
          .applyAxisAngle(CORNERS[0]!, time * 0.8 + one)
          .multiplyScalar(0.15 + apart * 0.42)
          .add(middles[one]!);
        ball.scale.setScalar(Math.max(0.0001, Math.min(1, share * 10, (1 - share) * 10)));
        if (i === 0) {
          hydrogen.material.opacity = apart > 0 ? 1 : 0;
          helium.material.opacity = apart > 0 ? 0 : 1;
        }
      });
      light.update(time * 0.25, strength);
    },
  };
}

/** The star shortly before its end, cut open. The layers are drawn evenly thick; really the inner ones are tiny. */
export function createOnion(nameOf: NameOf): StageModel {
  const ball = createCutBall(
    ELEMENTS.map((id, i) => ({ name: nameOf(id), radius: 2.5 - i * 0.4, color: COLOR[id] })),
    0.28,
  );
  let time = 0;
  return {
    group: ball,
    focus: new Vector3(),
    update(motion) {
      time += motion;
      ball.rotation.y = Math.sin(time * 0.4) * 0.35;
    },
  };
}

const PIECES = 420;
const FAR = 3.6;

/** The core falls in, the layers fly apart; a neutron star is left. */
export function createSupernova(nameOf: NameOf): StageModel {
  const group = new Group();
  const star = new Mesh(new SphereGeometry(1, 48, 32), plastic(COLOR.helium));
  const flash = new Mesh(
    new SphereGeometry(1, 40, 28),
    new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }),
  );
  const rest = new Mesh(new SphereGeometry(0.1, 24, 16), new MeshBasicMaterial({ color: '#cfe6ff' }));
  // the heavier the element, the deeper it was, and the less far it flies
  const clouds = ELEMENTS.map((id, layer) => {
    const count = PIECES / ELEMENTS.length;
    const pieces = movingCopies(new SphereGeometry(0.055, 10, 8), new MeshBasicMaterial({ color: COLOR[id] }), count);
    pieces.mesh.frustumCulled = false;
    const ways = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * i + 1) / count;
      const ring = Math.sqrt(1 - y * y);
      const angle = i * 2.39996 + layer;
      const reach = FAR * (1 - layer * 0.12) * (0.75 + 0.25 * ((i * 0.618) % 1));
      return new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring).multiplyScalar(reach);
    });
    group.add(pieces.mesh);
    return { pieces, ways };
  });
  const iron = textLabel(nameOf('iron'), 0.32, IRON);
  const left = textLabel(nameOf('neutronStar'), 0.3);
  left.position.set(0, -0.4, 0.4);
  group.add(star, flash, rest, iron, left);

  // starts in the middle of it, so a paused picture shows something
  let time = 2.6;
  return {
    group,
    focus: new Vector3(),
    update(motion) {
      time += motion;
      const { star: size, spread } = explosion(time);
      star.visible = size > 0;
      star.scale.setScalar(Math.max(0.0001, 1.3 * size));
      flash.visible = spread > 0 && spread < 0.4;
      flash.scale.setScalar(0.3 + spread * 5);
      flash.material.opacity = Math.max(0, 0.6 - spread * 1.5);
      rest.visible = left.visible = iron.visible = spread > 0;
      const fade = Math.min(1, (1 - spread) * 12);
      for (const { pieces, ways } of clouds) {
        pieces.update((piece, i) => {
          piece.position.copy(ways[i]!).multiplyScalar(spread);
          piece.scale.setScalar(spread > 0 ? Math.max(0.0001, fade) : 0.0001);
        });
      }
      iron.position.set(0, 0.35 + spread * 1.1, 0.6);
      group.rotation.y = time * 0.08;
    },
  };
}
