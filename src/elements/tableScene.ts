import { BoxGeometry, Color, Group, Mesh, MeshStandardMaterial, type Object3D } from 'three';
import type { SceneSetup } from '@/shared/scene/stage';
import { textLabel } from '@/shared/scene/parts';
import { type Element, ELEMENTS, placeOf } from './elements';
import { colorOf, shareOf, type View } from './tableView';

const FLAT = 0.35;
const TALLEST = 4;

/** The table as blocks: colour and height follow the view and grow into place when it changes. A click opens the element. */
export function tableScene(show: () => { view: View; kelvin: number }, open: (symbol: string) => void): SceneSetup {
  return ({ scene, camera, controls, onFrame, onPick }) => {
    camera.position.set(0, 13, 11);
    controls.target.set(0, 0, 0.6);
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI / 2.1;

    const table = new Group();
    const box = new BoxGeometry(0.92, 1, 0.92);
    // the block stands on the ground and grows upwards
    box.translate(0, 0.5, 0);
    const blocks = ELEMENTS.map((element) => {
      const { column, row } = placeOf(element);
      const block = new Mesh(box, new MeshStandardMaterial({ roughness: 0.5 }));
      block.name = element.symbol;
      block.position.set(column - 9.5, 0, row - 5.5);
      block.scale.y = 0.01;
      const label = textLabel(element.symbol, 0.52);
      label.material.depthTest = true;
      label.position.set(block.position.x, 0, block.position.z);
      table.add(block, label);
      return { element, block, label };
    });
    scene.add(table);

    const heightOf = (element: Element, view: View) => FLAT + (shareOf(element, view) ?? 0) * TALLEST;
    const target = new Color();
    onFrame(({ delta }) => {
      const { view, kelvin } = show();
      const ease = 1 - Math.exp(-delta * 7);
      for (const { element, block, label } of blocks) {
        block.scale.y += (heightOf(element, view) - block.scale.y) * ease;
        block.material.color.lerp(target.set(colorOf(element, view, kelvin)), ease);
        label.position.y = block.scale.y + 0.3;
      }
    });
    onPick((hits) => {
      const block: Object3D | undefined = hits.find((hit) => hit.object.name !== '')?.object;
      if (block) {
        open(block.name);
      }
    });
  };
}
