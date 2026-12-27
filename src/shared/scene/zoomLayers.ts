import { Group, type Material, type Mesh, Vector3 } from 'three';

/** How much bigger the picture gets from one stage to the next. The real steps are far bigger; the ruler tells them. */
export const MAGNIFY = 4;

export function clampDepth(depth: number, stages: number): number {
  return Math.min(stages - 1, Math.max(0, depth));
}

/** One stage of a zoom: a model that grows past the viewer when the zoom goes on. */
export interface ZoomLayer {
  group: Group;
  /** The point the zoom goes into to reach the next layer. */
  focus: Vector3;
  update?: (motion: number) => void;
  /** Materials with their own look, to fade the layer as a whole and bring it back. */
  materials: Map<Material, { opacity: number; transparent: boolean }>;
}

export function zoomLayer(group: Group, focus = new Vector3(), update?: (motion: number) => void): ZoomLayer {
  const materials: ZoomLayer['materials'] = new Map();
  group.traverse((object) => {
    for (const material of [(object as Mesh).material ?? []].flat()) {
      materials.set(material, { opacity: material.opacity, transparent: material.transparent });
    }
  });
  // scaling happens around the origin, the model keeps its own rotation inside
  const outer = new Group();
  outer.add(group);
  return { group: outer, focus, update, materials };
}

/** Shows a layer by its distance to the current depth: small before it is reached, growing past the viewer afterwards. */
function present({ group, focus, materials }: ZoomLayer, distance: number) {
  const visibility = 1 - Math.min(1, Math.max(0, (Math.abs(distance) - 0.3) / 0.55));
  group.visible = visibility > 0;
  if (!group.visible) {
    return;
  }
  const scale = MAGNIFY ** distance;
  group.scale.setScalar(scale);
  group.position.copy(focus).multiplyScalar(-scale * Math.min(1, Math.max(0, distance)));
  for (const [material, { opacity, transparent }] of materials) {
    const blended = transparent || visibility < 1;
    if (material.transparent !== blended) {
      material.transparent = blended;
      material.needsUpdate = true;
    }
    material.opacity = opacity * visibility;
  }
}

/** One frame of all layers; only visible ones move. */
export function presentLayers(layers: ZoomLayer[], depth: number, motion: number) {
  layers.forEach((layer, i) => {
    present(layer, depth - i);
    if (layer.group.visible) {
      layer.update?.(motion);
    }
  });
}

/** The depth of the picture, which follows the wanted one softly. */
export function follow(depth: number, wanted: number, delta: number): number {
  return depth + (wanted - depth) * (1 - Math.exp(-delta * 4.5));
}
