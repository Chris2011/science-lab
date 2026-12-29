import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { meshAt } from '@/shared/scene/copies';
import { plastic, stick, textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { POLE_COLORS } from './fieldScene';
import { BESIDE, type Generator, placeAt, RADIUS } from './magnets';

/** Scene units per metre. */
const SCALE = 0.95 / RADIUS;
/** V at which a light shines at its brightest; below the second value it stays dark. */
const BRIGHT = 3;
const DARK = 1.6;

/** A magnet that is shaken through a coil or spins beside it, and two lamps, one for each direction of the current. */
export function inductionScene(state: Generator, phase: () => number, move: (seconds: number) => void, voltage: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.6, 1.8, 8.6);
    const model = new Group();
    model.position.set(-0.3, 0.3, 0);
    scene.add(model);
    const copper = new MeshStandardMaterial({ color: '#e08a4a', roughness: 0.3, metalness: 0.4 });
    const ring = new TorusGeometry(0.95, 0.04, 10, 64);
    for (let i = 0; i < 9; i++) {
      const one = meshAt(ring, copper, [(i - 4) * 0.085, 0, 0]);
      one.rotation.y = Math.PI / 2;
      model.add(one);
    }
    const magnet = new Group();
    // 2 cm long, 1.6 cm thick
    const half = new CylinderGeometry(0.008 * SCALE, 0.008 * SCALE, 0.01 * SCALE, 40);
    for (const [side, color, name] of [
      [1, POLE_COLORS.north, 'N'],
      [-1, POLE_COLORS.south, 'S'],
    ] as const) {
      const mesh = meshAt(half, plastic(color), [side * 0.005 * SCALE, 0, 0]);
      mesh.rotation.z = Math.PI / 2;
      const label = textLabel(name, 0.36);
      label.position.set(side * 0.006 * SCALE, 0, 0);
      magnet.add(mesh, label);
    }
    model.add(magnet);

    const wire = plastic('#2b3246');
    const lamps = [-1, 1].map((side) => {
      const color = side > 0 ? '#ff5a4d' : '#5aa9ff';
      const material = new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0, roughness: 0.3 });
      model.add(
        stick(new Vector3(side * 0.34, -0.95, 0), new Vector3(side * 0.7, -2, 0), 0.03, wire),
        new Mesh(new SphereGeometry(0.24, 32, 24), material).translateX(side * 0.7).translateY(-2.1),
      );
      return { side, material };
    });
    model.add(stick(new Vector3(-0.5, -2.1, 0), new Vector3(0.5, -2.1, 0), 0.03, wire));

    onFrame(({ motion }) => {
      move(motion);
      const spins = state.motion === 'spin';
      magnet.position.x = (spins ? BESIDE : placeAt(phase())) * SCALE;
      magnet.rotation.z = spins ? phase() : 0;
      for (const { side, material } of lamps) {
        material.emissiveIntensity = Math.min(1, Math.max(0, (voltage() * side - DARK) / (BRIGHT - DARK))) * 2.5;
      }
    });
  };
}
