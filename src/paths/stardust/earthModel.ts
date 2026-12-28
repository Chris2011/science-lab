import { BoxGeometry, Group, Mesh, Vector3 } from 'three';
import { travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { createCutBall } from './cutBall';
import { IRON, type NameOf } from './stardust';

const EARTH = 2.4;
/** The real ratio: 3485 of 6371 km. */
const CORE = (EARTH * 3485) / 6371;

/** The young Earth cut open: iron sinks through the hot rock to the middle. The crust is drawn far too thick. */
export function createYoungEarth(nameOf: NameOf): StageModel {
  const group = createCutBall(
    [
      { name: nameOf('crust'), radius: EARTH, color: '#6b8f71' },
      { name: nameOf('mantle'), radius: EARTH - 0.16, color: '#e2572b' },
      { name: nameOf('core'), radius: CORE, color: '#ffd166' },
    ],
    0.3,
  );
  const drops = travellers(IRON, 0.075, 60, (at, share, i) => {
    const angle = i * 2.39996;
    const distance = EARTH - 0.2 - share * (EARTH - 0.2 - CORE);
    at.set(Math.cos(angle) * distance, Math.sin(angle) * distance, 0.1);
  });
  const iron = textLabel(nameOf('iron'), 0.3, IRON);
  iron.position.set(-1.25, -1.35, 0.5);
  group.add(drops.mesh, iron);
  let time = 0;
  return {
    group,
    focus: new Vector3(0, EARTH - 0.08, 0),
    update(motion, strength) {
      time += motion;
      group.rotation.y = Math.sin(time * 0.3) * 0.35;
      drops.update(time * 0.12, strength);
    },
  };
}

const WIDE = 4.6;
const DEEP = 2;
const BANDS = 8;

/** The early sea: iron is dissolved in it. Oxygen turns it into rust, which sinks and builds red layers. */
export function createRustySea(nameOf: NameOf): StageModel {
  const group = new Group();
  const sea = new Mesh(new BoxGeometry(WIDE, 2.4, DEEP), plastic('#4aa3d8', 0.3));
  sea.position.y = 0.7;
  group.add(sea);
  for (let i = 0; i < BANDS; i++) {
    const band = new Mesh(new BoxGeometry(WIDE, 0.17, DEEP), plastic(i % 2 === 0 ? '#a8321f' : '#6d6a72'));
    band.position.y = -0.6 - i * 0.17;
    group.add(band);
  }
  const place = (at: Vector3, i: number, y: number) =>
    at.set((((i * 0.618) % 1) - 0.5) * (WIDE - 0.4), y, (((i * 0.414) % 1) - 0.5) * (DEEP - 0.3));
  // both meet in the middle of the water, where the rust begins to sink
  const oxygen = travellers('#8fe3ff', 0.06, 36, (at, share, i) => place(at, i, 1.8 - share * 0.9));
  const iron = travellers(IRON, 0.07, 36, (at, share, i) => place(at, i, -0.4 + share * 1.3));
  const rust = travellers('#c8371f', 0.1, 36, (at, share, i) => place(at, i, 0.9 - share * 1.35));
  group.add(oxygen.mesh, iron.mesh, rust.mesh);
  for (const [text, x, y, color] of [
    [nameOf('oxygen'), -1.2, 2.2, '#8fe3ff'],
    [nameOf('sea'), 1.3, 1.4, '#ffffff'],
    [nameOf('iron'), -1.2, 0.2, IRON],
    [nameOf('rust'), 0, -1.2, '#ffffff'],
  ] as const) {
    const label = textLabel(text, 0.32, color);
    label.position.set(x, y, DEEP / 2 + 0.2);
    group.add(label);
  }
  group.rotation.set(0.12, -0.45, 0);
  group.updateMatrixWorld();
  let time = 0;
  return {
    group,
    focus: new Vector3(0, -0.6, 0).applyMatrix4(group.matrixWorld),
    update(motion, strength) {
      time += motion * 0.16;
      for (const one of [oxygen, iron, rust]) {
        one.update(time, strength);
      }
    },
  };
}
