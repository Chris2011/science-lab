import {
  type BufferGeometry,
  type Group,
  InstancedMesh,
  type Material,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
  type Vector3,
} from 'three';
import type { PartId } from './stages';

export interface LeafModel {
  group: Group;
  /** Where the zoom goes in to reach the next stage. */
  focus: Vector3;
  /** `light` runs from 0 (night) to 1 (day). */
  update?(motion: number, light: number): void;
}

export type NameOf = (part: PartId) => string;

export const LIGHT_COLOR = '#ffe45c';

export function meshAt(geometry: BufferGeometry, material: Material, [x, y, z]: [number, number, number]) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
}

/** Many copies of one shape; `place` puts copy `i` where it belongs. */
export function copies(geometry: BufferGeometry, material: Material, count: number, place: (dummy: Object3D, i: number) => void) {
  const mesh = new InstancedMesh(geometry, material, count);
  const dummy = new Object3D();
  for (let i = 0; i < count; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    place(dummy, i);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Small balls that travel along `path` one after the other; `share` is how far along (0–1), `i` tells the balls apart.
 * They shrink away as `strength` goes to 0.
 */
export function travellers(color: string, radius: number, count: number, path: (position: Vector3, share: number, i: number) => void) {
  const mesh = new InstancedMesh(new SphereGeometry(radius, 12, 8), new MeshBasicMaterial({ color }), count);
  mesh.frustumCulled = false;
  const dummy = new Object3D();
  return {
    mesh,
    update(time: number, strength: number) {
      for (let i = 0; i < count; i++) {
        const share = (time + i / count) % 1;
        path(dummy.position, share, i);
        // grows at the start and shrinks at the end, so nothing pops in or out
        dummy.scale.setScalar(Math.max(0.0001, Math.min(1, share * 8, (1 - share) * 8) * strength));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
