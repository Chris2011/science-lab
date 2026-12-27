import { BackSide, CylinderGeometry, Group, Mesh, MeshBasicMaterial, type MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import { elementOf } from '@/elements/elements';
import { plastic, textLabel } from '@/shared/scene/parts';
import { disposeObject, type SceneSetup } from '@/shared/scene/stage';
import type { Draft } from './draft';
import { shapeOf } from './shape';

const UP = new Vector3(0, 1, 0);
const REACH = 2.5;
const ARM = 0.95;

/** A cylinder that follows two moving points. */
function link(radius: number, material: MeshStandardMaterial) {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, 1, 12), material);
  return {
    mesh,
    between(from: Vector3, to: Vector3) {
      const way = to.clone().sub(from);
      mesh.position.copy(from).addScaledVector(way, 0.5);
      mesh.scale.y = Math.max(way.length(), 0.001);
      mesh.quaternion.setFromUnitVectors(UP, way.normalize());
    },
  };
}

/** Balls, sticks and free arms of one draft; atoms start at `from` and move to their place. */
function createModel(draft: Draft, from: Vector3[]) {
  const group = new Group();
  const { positions, arms } = shapeOf(draft);
  const now = draft.map(({ parent }, i) => (from[i] ?? from[parent] ?? new Vector3()).clone());
  const stickMaterial = plastic('#dfe5f2');
  const armMaterial = plastic('#ffffff', 0.35);

  const balls = draft.map(({ symbol }, atom) => {
    const element = elementOf(symbol);
    const ball = new Group();
    const radius = (element.radius ?? 170) * 0.0023;
    const body = new Mesh(new SphereGeometry(radius, 32, 24), plastic(element.color));
    const halo = new Mesh(new SphereGeometry(radius + 0.08, 32, 24), new MeshBasicMaterial({ color: '#ffd84a', side: BackSide }));
    ball.add(body, halo, textLabel(symbol, 0.36));
    body.userData.atom = atom;
    for (const direction of arms[atom]!) {
      const hand = new Mesh(new SphereGeometry(0.13, 16, 12), armMaterial);
      hand.position.copy(direction).multiplyScalar(ARM);
      hand.userData.atom = atom;
      const arm = link(0.05, armMaterial);
      arm.between(new Vector3(), hand.position);
      ball.add(arm.mesh, hand);
    }
    group.add(ball);
    return { ball, halo };
  });
  const sticks = draft.flatMap(({ parent, order }, atom) =>
    parent < 0
      ? []
      : Array.from({ length: order }, (_, i) => {
          const stick = link(order === 1 ? 0.1 : 0.06, stickMaterial);
          group.add(stick.mesh);
          return { stick, parent, atom, shift: (i - (order - 1) / 2) * 0.19 };
        }),
  );

  return {
    group,
    now,
    /** Farthest point from the centre, to fit the molecule into the picture. */
    reach: Math.max(1.4, ...positions.map((position) => position.length() + 0.5)),
    update(ease: number, selected: number) {
      positions.forEach((target, i) => now[i]!.lerp(target, ease));
      balls.forEach(({ ball, halo }, i) => {
        ball.position.copy(now[i]!);
        halo.visible = i === selected;
      });
      for (const { stick, parent, atom, shift } of sticks) {
        const start = now[parent]!;
        const end = now[atom]!;
        const side = end
          .clone()
          .sub(start)
          .cross(new Vector3(0, 0, 1));
        if (side.length() < 0.01) {
          side.set(1, 0, 0);
        }
        side.setLength(1).multiplyScalar(shift);
        stick.between(start.clone().add(side), end.clone().add(side));
      }
    },
  };
}

/** The molecule being built. A click on an atom or one of its free arms selects the atom. */
export function draftScene(show: () => { draft: Draft; selected: number }, select: (atom: number) => void): SceneSetup {
  return ({ scene, camera, onFrame, onPick }) => {
    camera.position.set(0, 1.2, 8);
    const turning = new Group();
    scene.add(turning);
    let shown: Draft = [];
    let model = createModel(shown, []);
    let time = 0;
    onFrame(({ delta, motion }) => {
      const { draft, selected } = show();
      if (draft !== shown) {
        turning.remove(model.group);
        disposeObject(model.group);
        model = createModel(draft, model.now);
        turning.add(model.group);
        shown = draft;
      }
      const ease = 1 - Math.exp(-delta * 7);
      model.update(ease, selected);
      turning.scale.lerp(new Vector3().setScalar(Math.min(REACH / model.reach, 1.4)), ease);
      time += motion;
      turning.rotation.set(0.15, Math.sin(time * 0.4) * 0.5, 0);
    });
    onPick((hits) => {
      const atom = hits.find(({ object }) => object.userData.atom !== undefined)?.object.userData.atom as number | undefined;
      if (atom !== undefined) {
        select(atom);
      }
    });
  };
}
