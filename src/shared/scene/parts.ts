import {
  CanvasTexture,
  type ColorRepresentation,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three';

/** Matte plastic, like the balls of a classroom model kit. */
export function plastic(color: ColorRepresentation, opacity = 1) {
  return new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.02, opacity, transparent: opacity < 1, depthWrite: opacity >= 1 });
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
