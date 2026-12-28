import { CircleGeometry, Group, Mesh, SphereGeometry } from 'three';
import { plastic, textLabel } from '@/shared/scene/parts';

export interface Layer {
  name: string;
  radius: number;
  color: string;
}

/** A ball of layers cut in half, open to the front; `layers` from outside to inside, the last one is a whole ball. */
export function createCutBall(layers: Layer[], labelHeight: number): Group {
  const group = new Group();
  const outer = layers[0]!;
  group.add(new Mesh(new SphereGeometry(outer.radius, 64, 40, Math.PI, Math.PI), plastic(outer.color)));
  layers.forEach(({ name, radius, color }, i) => {
    const inner = layers[i + 1];
    const face = new Mesh(inner ? new CircleGeometry(radius, 72) : new SphereGeometry(radius, 48, 32), plastic(color));
    face.position.z = i * 0.012;
    const label = textLabel(name, labelHeight);
    label.position.set(0, inner ? (radius + inner.radius) / 2 : 0, inner ? 0.2 : radius + 0.1);
    group.add(face, label);
  });
  return group;
}
