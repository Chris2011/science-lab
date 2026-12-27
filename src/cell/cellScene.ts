import { Box3, Color, Group, type Object3D, Vector3 } from 'three';
import { textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { createCell } from './cellModel';
import type { CellKind, OrganelleId } from './organelles';

const DARK = new Color('#000000');

/** A cut-open cell. The selected organelle glows and carries its name; a click selects one. */
export function cellScene(
  kind: CellKind,
  selected: () => OrganelleId,
  nameOf: (id: OrganelleId) => string,
  select: (id: OrganelleId) => void,
): SceneSetup {
  return ({ scene, camera, onFrame, onPick }) => {
    camera.position.set(1.8, 1.6, 8);
    const cell = new Group();
    const parts = createCell(kind).map((part) => {
      cell.add(part.group);
      const label = textLabel(nameOf(part.id), 0.42);
      // above the first piece of the organelle, not in the middle of all pieces
      const box = new Box3().setFromObject(part.group.children[0] ?? part.group);
      box.getCenter(label.position);
      label.position.y = Math.min(box.max.y + 0.3, 2.9);
      cell.add(label);
      return { ...part, label, glow: part.materials.map((material) => material.color.clone().multiplyScalar(0.45)) };
    });
    scene.add(cell);

    let time = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      cell.rotation.y = Math.sin(time * 0.35) * 0.22;
      const ease = 1 - Math.exp(-delta * 8);
      for (const { id, materials, label, glow } of parts) {
        const active = id === selected();
        label.visible = active;
        materials.forEach((material, i) => material.emissive.lerp(active ? glow[i]! : DARK, ease));
      }
    });

    onPick((hits) => {
      const organelleAt = (object: Object3D | null): OrganelleId | undefined => {
        const part = parts.find(({ group }) => group === object);
        return part?.id ?? (object ? organelleAt(object.parent) : undefined);
      };
      const found = hits.map((hit) => organelleAt(hit.object)).filter((id) => id !== undefined);
      // the see-through hull lies in front of everything: prefer what is inside
      const inside = found.find((id) => id !== 'membrane' && id !== 'wall') ?? found[0];
      if (inside) {
        select(inside);
      }
    });
    camera.lookAt(new Vector3());
  };
}
