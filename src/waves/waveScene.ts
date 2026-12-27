import { BufferAttribute, Color, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from 'three';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { heightAt, type WaveSettings } from './waves';

const SIZE = 12;
const CELLS = 130;
const LIFT = 0.2;

/** A water surface seen from above at an angle; crests are light, troughs dark. */
export function waveScene(show: () => WaveSettings): SceneSetup {
  return ({ scene, camera, controls, onFrame }) => {
    camera.position.set(0, 10, 7.5);
    controls.maxPolarAngle = Math.PI / 2.15;
    const surface = new PlaneGeometry(SIZE, SIZE, CELLS, CELLS);
    surface.rotateX(-Math.PI / 2);
    const position = surface.attributes.position as BufferAttribute;
    const color = new BufferAttribute(new Float32Array(position.count * 3), 3);
    surface.setAttribute('color', color);
    scene.add(new Mesh(surface, new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })));
    const fingers = [-1, 1].map((side) => {
      const finger = new Mesh(new SphereGeometry(0.14, 24, 16), plastic('#ffd23f'));
      scene.add(finger);
      return { finger, side };
    });

    const low = new Color('#3d1300');
    const high = new Color('#ffe2b8');
    const mixed = new Color();
    let time = 0;
    onFrame(({ motion }) => {
      time += motion;
      const settings = show();
      for (let i = 0; i < position.count; i++) {
        const height = heightAt(position.getX(i), position.getZ(i), time, settings);
        position.setY(i, height * LIFT);
        mixed.lerpColors(low, high, Math.min(1, Math.max(0, height * 0.75 + 0.5)));
        color.setXYZ(i, mixed.r, mixed.g, mixed.b);
      }
      position.needsUpdate = true;
      color.needsUpdate = true;
      surface.computeVertexNormals();
      for (const { finger, side } of fingers) {
        finger.visible = settings.both || side < 0;
        const x = settings.both ? (side * settings.distance) / 2 : 0;
        finger.position.set(x, heightAt(x, 0, time, settings) * LIFT + 0.12, 0);
      }
    });
  };
}
