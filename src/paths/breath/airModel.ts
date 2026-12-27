import { Group, SphereGeometry, Vector3 } from 'three';
import { elementOf } from '@/elements/elements';
import { seededRandom } from '@/shared/random';
import { movingCopies } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './breath';

const ROOM = new Vector3(2.2, 1.9, 1.5);
/** To and fro between -1 and 1 at an even speed, as if between two walls. */
const bounce = (way: number) => 1 - 2 * Math.abs((((way % 2) + 2) % 2) - 1);

/** A hundred particles of dry air: 78 of nitrogen, 21 of oxygen, one of argon. */
export function createAir(nameOf: NameOf): StageModel {
  const random = seededRandom(5);
  const group = new Group();
  const kinds = [
    { symbol: 'N', count: 78, half: 0.1, radius: 0.13, name: nameOf('nitrogen') },
    { symbol: 'O', count: 21, half: 0.11, radius: 0.13, name: nameOf('oxygen') },
    { symbol: 'Ar', count: 1, half: 0, radius: 0.17, name: nameOf('argon') },
  ].map(({ symbol, count, half, radius, name }) => {
    const balls = movingCopies(new SphereGeometry(radius, 18, 12), plastic(elementOf(symbol).color), count * 2);
    balls.mesh.frustumCulled = false;
    const label = textLabel(name, 0.28);
    group.add(balls.mesh, label);
    const particles = Array.from({ length: count }, () => ({
      from: new Vector3(random(), random(), random()).multiplyScalar(2),
      pace: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).setLength(0.3 + random() * 0.25),
      turn: random() * 6,
    }));
    return { balls, half, label, particles };
  });
  // the named ones stay in front
  for (const { particles } of kinds) {
    particles[0]!.pace.z = 0;
    particles[0]!.from.z = 0.98;
  }

  let time = 0;
  const axis = new Vector3();
  return {
    group,
    focus: new Vector3(),
    update(motion) {
      time += motion;
      for (const { balls, half, label, particles } of kinds) {
        balls.update((ball, i) => {
          const { from, pace, turn } = particles[i >> 1]!;
          ball.position.set(bounce(from.x + pace.x * time), bounce(from.y + pace.y * time), bounce(from.z + pace.z * time)).multiply(ROOM);
          if (i === 0) {
            label.position.copy(ball.position).add(axis.set(0, 0.36, 0.2));
          }
          axis.set(Math.cos(turn + time), Math.sin(turn + time), Math.sin(turn * 2 + time * 0.7)).setLength(half);
          ball.position.addScaledVector(axis, i % 2 === 0 ? 1 : -1);
        });
      }
    },
  };
}
