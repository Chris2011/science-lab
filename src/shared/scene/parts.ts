import {
  CanvasTexture,
  type ColorRepresentation,
  CylinderGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three';

/**
 * Matte plastic, like the balls of a classroom model kit. A thin clear coat sits on top, which is what
 * makes a moulded ball read as plastic rather than as chalk: the highlight stays white whatever colour
 * the ball has, because it is a reflection of the light, not of the paint underneath.
 */
export function plastic(color: ColorRepresentation, opacity = 1) {
  return new MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.35,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity >= 1,
  });
}

/**
 * Glass that is actually seen through rather than faded out: light is refracted by `ior` and bent
 * further the thicker the wall is. Unlike an opacity of 0.2 this keeps what is behind it sharp and
 * bends it, which is what tells an eye that something is glass.
 */
export function glass(color: ColorRepresentation = '#ffffff', thickness = 0.35) {
  return new MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0.03,
    // not the full 1: a scene on one flat colour would otherwise refract that colour into itself and
    // the glass would vanish. A little of it left opaque keeps the rim and the curve readable.
    transmission: 0.82,
    thickness,
    // window glass is 1.52; this is the value a physics book gives
    ior: 1.52,
    // the sheen that picks out an edge against a flat background, as a real rim does against a wall
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
}

/** Water: the same kind of material as glass, but bending light less, as water really does. */
export function water(color: ColorRepresentation = '#9fd4ff', thickness = 1.2) {
  return new MeshPhysicalMaterial({
    color,
    metalness: 0,
    roughness: 0.02,
    // body enough to be seen as a filled glass rather than an empty one
    transmission: 0.72,
    thickness,
    // 1.333, the measured value for water at 20 °C
    ior: 1.333,
    // the deeper the light travels, the more of the colour it picks up, as in a real glass
    attenuationColor: color,
    attenuationDistance: 2.5,
    clearcoat: 0.8,
    clearcoatRoughness: 0.05,
  });
}

/**
 * A real metal: it has no colour of its own in the way plastic has, it shows what is around it.
 * `polish` runs from 0 (cast and dull) to 1 (mirror).
 */
export function metal(color: ColorRepresentation, polish = 0.6) {
  return new MeshStandardMaterial({ color, metalness: 1, roughness: 0.5 - polish * 0.45 });
}

const UP = new Vector3(0, 1, 0);

/** A stick between two points. */
export function stick(from: Vector3, to: Vector3, radius: number, material: MeshStandardMaterial) {
  const direction = to.clone().sub(from);
  const mesh = new Mesh(new CylinderGeometry(radius, radius, direction.length(), 12), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, direction.normalize());
  return mesh;
}

/** Lays a bar of length 1 between two points. */
export function between(bar: Object3D, from: Vector3, to: Vector3) {
  const way = to.clone().sub(from);
  bar.position.copy(from).add(to).multiplyScalar(0.5);
  bar.scale.y = Math.max(way.length(), 0.0001);
  bar.quaternion.setFromUnitVectors(UP, way.normalize());
}

/** Text that always faces the camera and shows through the model. `height` in scene units. */
export function textLabel(text: string, height: number, color = '#ffffff') {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  const font = "700 64px 'Atkinson Hyperlegible Next Variable', sans-serif";
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + 24;
  canvas.height = 84;
  context.font = font;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';
  context.lineWidth = 12;
  context.strokeStyle = 'rgba(8, 14, 32, 0.75)';
  context.strokeText(text, canvas.width / 2, 44);
  context.fillStyle = color;
  context.fillText(text, canvas.width / 2, 44);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const sprite = new Sprite(new SpriteMaterial({ map, depthTest: false, transparent: true }));
  sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
  sprite.renderOrder = 10;
  // labels must not catch clicks meant for the ball behind them
  sprite.raycast = () => {};
  return sprite;
}
