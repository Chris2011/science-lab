import { BoxGeometry, CapsuleGeometry, Group, Mesh, type MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import { meshAt, movingCopies, travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './parts';
import { footAt, STEP } from './sunToMuscle';

const HIP = 1.36;
const LEG = 0.88;
const STAIRS = 8;
const UP = new Vector3(0, 1, 0);

function limb(material: MeshStandardMaterial, radius: number, length: number) {
  const mesh = new Mesh(new CapsuleGeometry(radius, length, 8, 16), material);
  const way = new Vector3();
  return {
    mesh,
    between(from: Vector3, to: Vector3) {
      way.copy(to).sub(from);
      mesh.position.copy(from).addScaledVector(way, 0.5);
      mesh.quaternion.setFromUnitVectors(UP, way.normalize());
    },
  };
}

/** Where the knee is when both halves of the leg are `LEG` long; it bends forwards. */
export function kneeOf(hip: Vector3, foot: Vector3): Vector3 {
  const way = foot.clone().sub(hip);
  const half = Math.min(LEG, way.length() / 2);
  const out = Math.sqrt(LEG ** 2 - half ** 2);
  // at a right angle to the line from hip to foot, to the front
  const front = new Vector3(-way.y, way.x, 0).normalize();
  return hip.clone().addScaledVector(way.normalize(), half).addScaledVector(front, out);
}

/** Someone climbs an endless staircase. The person stays in the middle, the steps move. */
export function createClimber(nameOf: NameOf): StageModel {
  const group = new Group();
  const person = new Group();
  const skin = plastic('#f0c39c');
  const shirt = plastic('#3d7bd9');
  const muscle = plastic('#d9534a');

  const stairs = movingCopies(new BoxGeometry(STEP.depth, 0.3, 1.7), plastic('#e8dcc8'), STAIRS);
  stairs.mesh.frustumCulled = false;
  const shoulder = new Vector3(0.14, HIP + 0.92, 0);
  const torso = limb(shirt, 0.27, 0.66);
  torso.between(new Vector3(0, HIP + 0.12, 0), shoulder);
  person.add(torso.mesh, meshAt(new SphereGeometry(0.27, 32, 24), skin, [0.24, HIP + 1.52, 0]));

  const sides = ([0, 1] as const).map((side) => {
    const z = side === 0 ? -0.17 : 0.17;
    const parts = {
      side,
      hip: new Vector3(0, HIP, z),
      foot: new Vector3(0, 0, z),
      hand: new Vector3(0, 0, z * 2),
      shoulder: shoulder.clone().setZ(z * 2),
      thigh: limb(muscle, 0.15, LEG - 0.16),
      shin: limb(muscle, 0.11, LEG - 0.14),
      arm: limb(skin, 0.08, 0.66),
      shoe: new Mesh(new SphereGeometry(0.14, 16, 12), shirt),
    };
    parts.shoe.scale.set(1.5, 0.7, 0.9);
    person.add(parts.thigh.mesh, parts.shin.mesh, parts.arm.mesh, parts.shoe);
    return parts;
  });

  const heat = travellers('#ff9a3d', 0.045, 26, (at, share, i) =>
    at.set(
      Math.sin(i * 2.4) * (0.35 + share * 0.5),
      HIP - 0.5 + ((i * 0.618) % 1) * 1.6 + share * 1.1,
      Math.cos(i * 2.4) * (0.35 + share * 0.5),
    ),
  );
  const label = textLabel(nameOf('heat'), 0.3);
  label.position.set(1.15, HIP + 1.75, 0.6);
  person.add(heat.mesh, label);
  group.add(stairs.mesh, person);
  group.position.y = -1.35;
  const model = new Group();
  model.add(group);
  model.rotation.y = -0.35;

  let steps = 0;
  let time = 0;
  return {
    group: model,
    focus: new Vector3(),
    update(motion, strength) {
      steps += motion * 1.1 * strength;
      time += motion * 0.3;
      const between = steps - Math.floor(steps);
      stairs.update((one, i) => {
        const ahead = i - STAIRS / 2 - between + 0.5;
        // steps shrink away at both ends instead of popping
        const size = Math.min(1, Math.max(0.0001, (STAIRS / 2 - Math.abs(ahead)) / 1));
        one.position.set(ahead * STEP.depth, ahead * STEP.rise - 0.15, 0);
        one.scale.set(size, size, size);
      });
      for (const { side, hip, foot, hand, shoulder: top, thigh, shin, arm, shoe } of sides) {
        const { ahead, lift } = footAt(steps, side);
        foot.set(ahead * STEP.depth, ahead * STEP.rise + 0.1 + lift * 0.25, foot.z);
        const knee = kneeOf(hip, foot);
        thigh.between(hip, knee);
        shin.between(knee, foot);
        shoe.position.copy(foot).add(new Vector3(0.08, 0, 0));
        // the arm swings against the leg on its side
        const swing = -ahead * 0.7;
        hand.set(top.x + Math.sin(swing) * 0.8, top.y - Math.cos(swing) * 0.8, top.z);
        arm.between(top, hand);
      }
      heat.update(time, strength);
    },
  };
}
