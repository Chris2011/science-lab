import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector2,
} from 'three';
import { plastic } from '@/shared/scene/parts';
import { seededRandom } from '@/shared/random';
import type { Look, Substance } from './substances';

function glass(tint: string) {
  const group = new Group();
  const wall = new MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.22,
    roughness: 0.05,
    side: DoubleSide,
    depthWrite: false,
  });
  const profile = [
    new Vector2(0, -1.9),
    new Vector2(1.15, -1.9),
    new Vector2(1.45, 1.9),
    new Vector2(1.38, 1.9),
    new Vector2(1.1, -1.75),
    new Vector2(0, -1.75),
  ];
  group.add(new Mesh(new LatheGeometry(profile, 64), wall));
  const liquid = new Mesh(new CylinderGeometry(1.31, 1.09, 2.7, 64), plastic(tint, 0.55));
  liquid.position.y = -0.38;
  group.add(liquid);
  return group;
}

function grains(tint: string) {
  const group = new Group();
  const random = seededRandom(7);
  const material = plastic(tint);
  for (let i = 0; i < 220; i++) {
    const size = 0.14 + random() * 0.16;
    const grain = new Mesh(new BoxGeometry(size, size, size * (0.8 + random() * 0.5)), material);
    const distance = Math.sqrt(random()) * 2.3;
    const angle = random() * Math.PI * 2;
    grain.position.set(Math.cos(angle) * distance, -1.2 + random() * 1.7 * (1 - distance / 2.4), Math.sin(angle) * distance);
    grain.rotation.set(random() * 3, random() * 3, random() * 3);
    group.add(grain);
  }
  return group;
}

function balloon(tint: string) {
  const group = new Group();
  const skin = new Mesh(new SphereGeometry(1.6, 48, 32), plastic(tint, 0.6));
  skin.scale.y = 1.18;
  skin.position.y = 0.4;
  const knot = new Mesh(new CylinderGeometry(0.03, 0.17, 0.22, 16), plastic(tint));
  knot.position.y = -1.58;
  const string = new Mesh(new CylinderGeometry(0.012, 0.012, 1.4, 6), plastic('#ffffff'));
  string.position.y = -2.3;
  group.add(skin, knot, string);
  return group;
}

function bar(tint: string) {
  const metal = new MeshStandardMaterial({ color: tint, roughness: 0.28, metalness: 0.35 });
  const ingot = new Mesh(new CylinderGeometry(1.25, 1.65, 1.1, 4, 1), metal);
  ingot.rotation.y = Math.PI / 4;
  const group = new Group();
  group.add(ingot);
  group.scale.set(1.5, 1, 0.8);
  return group;
}

function gem(tint: string) {
  const material = new MeshStandardMaterial({
    color: tint,
    roughness: 0.05,
    metalness: 0.1,
    flatShading: true,
    transparent: true,
    opacity: 0.85,
  });
  const crown = new Mesh(new CylinderGeometry(1.05, 1.8, 0.65, 8), material);
  crown.position.y = 0.75;
  const tip = new Mesh(new CylinderGeometry(1.8, 0, 1.9, 8), material);
  tip.position.y = -0.52;
  const group = new Group();
  group.add(crown, tip);
  group.rotation.x = 0.25;
  return group;
}

function pencil(tint: string) {
  const group = new Group();
  const wood = new Mesh(new CylinderGeometry(0.42, 0.42, 3.2, 6), plastic(tint));
  wood.position.y = 0.9;
  const cone = new Mesh(new CylinderGeometry(0.42, 0.12, 0.95, 24), plastic('#e9c79a'));
  cone.position.y = -1.17;
  const lead = new Mesh(new CylinderGeometry(0.12, 0.01, 0.32, 16), plastic('#3b3f48'));
  lead.position.y = -1.8;
  group.add(wood, cone, lead);
  group.rotation.z = -0.6;
  return group;
}

function tablet(tint: string) {
  const group = new Group();
  const body = new Mesh(new CylinderGeometry(1.7, 1.7, 0.6, 48), plastic(tint));
  const groove = new Mesh(new BoxGeometry(3.2, 0.04, 0.09), plastic('#b9c0cf'));
  groove.position.y = 0.3;
  const crumb = new Mesh(new IcosahedronGeometry(0.16), plastic(tint));
  crumb.position.set(2.2, -0.2, 0.6);
  group.add(body, groove, crumb);
  group.rotation.x = 0.6;
  return group;
}

const LOOKS: Record<Look, (tint: string) => Group> = { glass, grains, balloon, bar, gem, pencil, tablet };

/** The substance as you know it from everyday life. */
export function createLook({ look, tint }: Substance): Group {
  return LOOKS[look](tint);
}
