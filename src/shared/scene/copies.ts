import { type BufferGeometry, InstancedMesh, type Material, Mesh, MeshBasicMaterial, Object3D, SphereGeometry, type Vector3 } from 'three';

export function meshAt(geometry: BufferGeometry, material: Material, [x, y, z]: [number, number, number]) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
}

/** Many copies of one shape; `place` puts copy `i` where it belongs. Calling `update` places them all again. */
export function movingCopies(geometry: BufferGeometry, material: Material, count: number) {
  const mesh = new InstancedMesh(geometry, material, count);
  const dummy = new Object3D();
  return {
    mesh,
    update(place: (dummy: Object3D, i: number) => void) {
      for (let i = 0; i < count; i++) {
        dummy.position.set(0, 0, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        place(dummy, i);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Many copies of one shape that stay where `place` puts them. */
export function copies(geometry: BufferGeometry, material: Material, count: number, place: (dummy: Object3D, i: number) => void) {
  const { mesh, update } = movingCopies(geometry, material, count);
  update(place);
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Small balls that travel along `path` one after the other; `share` is how far along (0–1), `i` tells the balls apart.
 * They shrink away as `strength` goes to 0.
 */
export function travellers(color: string, radius: number, count: number, path: (position: Vector3, share: number, i: number) => void) {
  const { mesh, update } = movingCopies(new SphereGeometry(radius, 12, 8), new MeshBasicMaterial({ color }), count);
  mesh.frustumCulled = false;
  return {
    mesh,
    update(time: number, strength: number) {
      update((dummy, i) => {
        const share = (time + i / count) % 1;
        path(dummy.position, share, i);
        // grows at the start and shrinks at the end, so nothing pops in or out
        dummy.scale.setScalar(Math.max(0.0001, Math.min(1, share * 8, (1 - share) * 8) * strength));
      });
    },
  };
}
