import { ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Object3D, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { levelOf, type Moment } from './infection';

export const DEFENCE_COLORS = { virus: '#ff6b5e', phagocyte: '#f3e9ff', nucleus: '#8f6fd6', antibody: '#ffd84a', cell: '#5ec8ff' } as const;
const VIRUSES = 170;
const ANTIBODIES = 260;
const PHAGOCYTES = 9;
const CELLS = 16;
/** Half of the room, in scene units. */
const ROOM = new Vector3(3.6, 2.1, 1.5);
const HIDDEN = 0.0001;

/** A ball with spikes on its twelve corners. */
function virusGeometry() {
  const radius = 0.09;
  const helper = new Object3D();
  const corners = new IcosahedronGeometry(1).getAttribute('position');
  const seen = new Map<string, Vector3>();
  for (let i = 0; i < corners.count; i++) {
    const corner = new Vector3().fromBufferAttribute(corners, i);
    seen.set(
      corner
        .toArray()
        .map((value) => value.toFixed(2))
        .join(),
      corner,
    );
  }
  const spikes = [...seen.values()].map((corner) => {
    helper.position.copy(corner).multiplyScalar(radius * 1.3);
    helper.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), corner.clone().normalize());
    helper.updateMatrix();
    return new ConeGeometry(0.028, 0.07, 6).applyMatrix4(helper.matrix);
  });
  return mergeGeometries([new SphereGeometry(radius, 14, 10), ...spikes]);
}

/** The Y of an antibody; its foot points down. */
function antibodyGeometry() {
  const arm = (side: number) => new CylinderGeometry(0.014, 0.014, 0.09, 6).rotateZ(-side * 0.7).translate(side * 0.03, 0.035, 0);
  return mergeGeometries([new CylinderGeometry(0.014, 0.014, 0.09, 6).translate(0, -0.045, 0), arm(1), arm(-1)]);
}

/** A drop of tissue: how many of each are there follows `moment`. Sizes are not to scale. */
export function defenceScene(moment: () => Moment): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 7.4);
    const model = new Group();
    scene.add(model);
    const random = seededRandom(21);
    /** Wanders around `home` without ever leaving the room. */
    const wanderer = (reach: number) => ({
      home: new Vector3((random() * 2 - 1) * ROOM.x, (random() * 2 - 1) * ROOM.y, (random() * 2 - 1) * ROOM.z),
      phase: random() * 100,
      pace: 0.25 + random() * 0.35,
      reach,
    });
    type Wanderer = ReturnType<typeof wanderer>;
    const drift = ({ home, phase, pace, reach }: Wanderer, time: number, to: Vector3) =>
      to.set(
        home.x + reach * Math.sin(time * pace + phase),
        home.y + reach * Math.sin(time * pace * 1.3 + phase * 2),
        home.z + reach * 0.6 * Math.sin(time * pace * 0.8 + phase * 3),
      );
    const viruses = Array.from({ length: VIRUSES }, () => wanderer(0.5));
    const floating = Array.from({ length: ANTIBODIES }, () => wanderer(0.8));
    const phagocytes = Array.from({ length: PHAGOCYTES }, () => wanderer(1.3));
    const makers = Array.from({ length: CELLS }, () => wanderer(0.3));

    const virus = movingCopies(virusGeometry(), plastic(DEFENCE_COLORS.virus), VIRUSES);
    const antibody = movingCopies(antibodyGeometry(), plastic(DEFENCE_COLORS.antibody), ANTIBODIES);
    const phagocyte = movingCopies(new SphereGeometry(0.46, 28, 20), plastic(DEFENCE_COLORS.phagocyte, 0.45), PHAGOCYTES);
    const nucleus = movingCopies(new SphereGeometry(0.15, 16, 12), plastic(DEFENCE_COLORS.nucleus), PHAGOCYTES * 3);
    const maker = movingCopies(new SphereGeometry(0.21, 20, 14), plastic(DEFENCE_COLORS.cell), CELLS);
    for (const { mesh } of [virus, antibody, maker, nucleus, phagocyte]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }

    let time = 0;
    const eaters = Array.from({ length: PHAGOCYTES }, () => new Vector3());
    const spots = Array.from({ length: VIRUSES }, () => new Vector3());
    const sizes = Array.from({ length: VIRUSES }, () => 0);
    const out = new Vector3();
    const up = new Vector3(0, -1, 0);
    onFrame(({ motion }) => {
      time += motion;
      const now = moment();
      const share = (value: number, all: number) => Math.round(Math.min(1, value) * all);
      const here = now.viruses > 0 ? Math.max(1, share(levelOf(now.viruses), VIRUSES)) : 0;
      const eating = Math.max(1, share(now.innate * 1.15, PHAGOCYTES));
      const making = share(now.cells, CELLS);
      const armed = share(now.antibodies / 2, ANTIBODIES);
      eaters.forEach((spot, i) => drift(phagocytes[i]!, time, spot));
      viruses.forEach((one, i) => {
        const spot = drift(one, time, spots[i]!);
        // a virus that a scavenger cell has swallowed is digested
        const near = Math.min(...eaters.slice(0, eating).map((eater) => eater.distanceTo(spot)));
        sizes[i] = i < here ? Math.min(1, Math.max(0, (near - 0.15) / 0.3)) : 0;
      });
      virus.update((one, i) => {
        one.position.copy(spots[i]!);
        one.rotation.set(time * 0.6 + i, i * 2, 0);
        one.scale.setScalar(Math.max(HIDDEN, sizes[i]!));
      });
      antibody.update((one, i) => {
        const target = i % VIRUSES;
        if (i >= armed) {
          one.scale.setScalar(HIDDEN);
        } else if (here > 0 && sizes[target]! > 0) {
          // two of them sit on opposite sides, arms towards the virus
          out.set(Math.cos(i * 2.4), Math.sin(i * 2.4), Math.cos(i * 1.7) * 0.5).normalize();
          one.position.copy(spots[target]!).addScaledVector(out, 0.21 * sizes[target]!);
          one.quaternion.setFromUnitVectors(up, out);
        } else {
          drift(floating[i]!, time, one.position);
          one.rotation.set(time * 0.4 + i, i, time * 0.3 + i * 2);
        }
      });
      phagocyte.update((one, i) => {
        one.position.copy(eaters[i]!);
        const wobble = Math.sin(time * 2 + i * 2) * 0.09;
        one.scale.set(1 + wobble, 1 - wobble, 1).multiplyScalar(i < eating ? 1 : HIDDEN);
      });
      nucleus.update((one, i) => {
        const [k, part] = [Math.floor(i / 3), i % 3];
        const turn = k + part * 0.9;
        one.position.copy(eaters[k]!).add(out.set(Math.cos(turn) * 0.19, Math.sin(turn) * 0.19, 0));
        one.scale.setScalar(k < eating ? 0.8 : HIDDEN);
      });
      maker.update((one, i) => {
        drift(makers[i]!, time, one.position);
        one.scale.setScalar(i < making ? 1 : HIDDEN);
      });
    });
  };
}
