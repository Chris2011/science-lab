import { Box3, Color, Group, MeshBasicMaterial, type Object3D, QuadraticBezierCurve3, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { createBody, TARGETS } from './bodyModel';
import { type Activity, flowOf, FLOWS, type OrganId, totalFlow } from './organs';

const DARK = new Color('#000000');
const BLOOD = '#ff3b4e';
const HEART = new Vector3(0.14, 0.9, 0.3);
/** One drawn ball stands for this many ml per minute. All balls take equally long, so more balls mean more blood. */
export const ML_PER_BALL = 100;
/** Steps by the golden ratio: however many balls there are, they spread evenly along the way. */
const GOLDEN = 0.618034;

/** A see-through person. The selected organ glows, and balls show how much blood goes where. */
export function bodyScene(
  selected: () => OrganId,
  activity: () => Activity,
  nameOf: (id: OrganId) => string,
  select: (id: OrganId) => void,
): SceneSetup {
  return ({ scene, camera, onFrame, onPick }) => {
    camera.position.set(0, 0.3, 9.4);
    const body = new Group();
    scene.add(body);
    const parts = createBody().map((part) => {
      body.add(part.group);
      const label = textLabel(nameOf(part.id), 0.34);
      const box = new Box3().setFromObject(part.group.children[0]!);
      box.getCenter(label.position);
      label.position.y = Math.min(box.max.y + 0.22, 3.25);
      label.position.z = 0.7;
      body.add(label);
      return { ...part, label, glow: new Color(part.material.color).multiplyScalar(0.5) };
    });

    const random = seededRandom(9);
    const flows = FLOWS.map(({ id, flow }) => {
      const most = Math.ceil(Math.max(...flow) / ML_PER_BALL);
      const ways = TARGETS[id]!.map((target) => {
        const end = new Vector3(...target);
        const middle = HEART.clone().add(end).multiplyScalar(0.5);
        middle.z += 0.25;
        return new QuadraticBezierCurve3(HEART, middle, end);
      });
      const offsets = Array.from({ length: most }, () => new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(0.14));
      const balls = movingCopies(new SphereGeometry(0.045, 12, 8), new MeshBasicMaterial({ color: BLOOD }), most);
      balls.mesh.frustumCulled = false;
      balls.mesh.raycast = () => {};
      body.add(balls.mesh);
      return { id, ways, offsets, balls };
    });

    let time = 0;
    let beat = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      body.rotation.y = Math.sin(time * 0.3) * 0.3;
      const now = activity();
      // only shows "faster": how fast a real heart beats is not in the table
      beat += motion * 6 * Math.sqrt(totalFlow(now) / totalFlow('rest'));
      const ease = 1 - Math.exp(-delta * 8);
      for (const { id, group, material, label, glow } of parts) {
        const active = id === selected();
        label.visible = active;
        material.emissive.lerp(active ? glow : DARK, ease);
        if (id === 'heart') {
          const size = 1 + 0.07 * Math.max(0, Math.sin(beat));
          group.scale.setScalar(size);
          group.position.copy(HEART).multiplyScalar(1 - size);
        }
      }
      for (const { id, ways, offsets, balls } of flows) {
        const count = Math.round(flowOf(id, now) / ML_PER_BALL);
        balls.update((ball, i) => {
          const share = (time * 0.35 + i * GOLDEN) % 1;
          ways[i % ways.length]!.getPoint(share, ball.position).addScaledVector(offsets[i]!, share);
          ball.scale.setScalar(i < count ? Math.min(1, share * 8, (1 - share) * 8) + 0.0001 : 0.0001);
        });
      }
    });

    onPick((hits) => {
      const organAt = (object: Object3D | null): OrganId | undefined =>
        parts.find(({ group }) => group === object)?.id ?? (object ? organAt(object.parent) : undefined);
      const found = hits.map((hit) => organAt(hit.object)).filter((id) => id !== undefined);
      // the skin lies in front of everything: prefer what is inside
      const inside = found.find((id) => id !== 'skin') ?? found[0];
      if (inside) {
        select(inside);
      }
    });
  };
}
