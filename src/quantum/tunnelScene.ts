import { BoxGeometry, Color, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { type Barrier, solve } from './tunnel';

const COUNT = 420;
/** Scene units per nm, and the part of the wave that is drawn, in nm around the barrier. */
const SCALE = 2.4;
const REACH = 1.7;

/** The wave of an electron at a barrier: a corkscrew, because it has two parts at right angles. */
export function tunnelScene(barrier: Barrier): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.2, 2.6, 7.4);
    const model = new Group();
    scene.add(model);
    const block = new Mesh(new BoxGeometry(1, 1, 2.6), plastic('#ff6b6b', 0.35));
    const beads = movingCopies(new SphereGeometry(0.05, 10, 8), new MeshStandardMaterial({ roughness: 0.4 }), COUNT);
    beads.mesh.frustumCulled = false;
    model.add(block, beads.mesh);
    const [front, behind] = [new Color('#7cc8ff'), new Color('#7be07b')];
    let time = 0;
    onFrame(({ motion }) => {
      time += motion;
      const { width, height, energy } = barrier;
      const wave = solve(barrier);
      block.scale.set(width * SCALE, 0.9 + height * 0.18, 1);
      const [c, s] = [Math.cos(time * (0.8 + energy * 0.25)), Math.sin(time * (0.8 + energy * 0.25))];
      beads.update((bead, i) => {
        const x = (i / (COUNT - 1)) * 2 * REACH - REACH + width / 2;
        const [re, im] = wave.at(x);
        // everything turns with the same rhythm; that makes the wave move
        bead.position.set((x - width / 2) * SCALE, (re * c + im * s) * 0.6, (im * c - re * s) * 0.6);
        beads.mesh.setColorAt(i, x > width ? behind : front);
      });
      beads.mesh.instanceColor!.needsUpdate = true;
    });
  };
}
