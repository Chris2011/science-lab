import { BoxGeometry, Color, Group, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { hueOf, leftover, type MetalId, METALS } from './photo';

const PHOTONS = 60;
const ELECTRONS = 90;
const TINY = 0.0001;
const TOP = -1.2;

export interface PhotoState {
  metal: MetalId;
  /** nm */
  length: number;
  /** Photons per second. */
  amount: number;
}

/** Light falls on a metal plate; photons with enough energy knock out electrons. */
export function photoScene(state: PhotoState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.6, 7.6);
    const model = new Group();
    scene.add(model);
    const metal = new MeshStandardMaterial({ roughness: 0.35, metalness: 0.3 });
    model.add(meshAt(new BoxGeometry(5.4, 0.5, 2.6), metal, [0, TOP - 0.25, 0]));
    const light = new MeshBasicMaterial();
    const photons = movingCopies(new SphereGeometry(0.09, 14, 10), light, PHOTONS);
    const electrons = movingCopies(new SphereGeometry(0.075, 14, 10), plastic('#ffd24a'), ELECTRONS);
    for (const { mesh } of [photons, electrons]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const random = seededRandom(3);
    const WAY = new Vector3(0.62, -0.78, 0);
    const beams = Array.from({ length: PHOTONS }, () => ({ at: new Vector3(), flying: false }));
    const freed = Array.from({ length: ELECTRONS }, () => ({ at: new Vector3(), way: new Vector3(), age: Infinity }));
    let next = 0;
    let due = 0;
    onFrame(({ motion }) => {
      metal.color = new Color(METALS[state.metal].color);
      light.color = new Color().setHSL(hueOf(state.length) / 360, 1, 0.62);
      due += motion * state.amount;
      while (due >= 1) {
        due--;
        const free = beams.find(({ flying }) => !flying);
        if (free) {
          free.flying = true;
          const hit = new Vector3((random() - 0.5) * 3.4, TOP, (random() - 0.5) * 1.8);
          free.at.copy(hit).addScaledVector(WAY, -5.2);
        }
      }
      const most = leftover(state.metal, state.length);
      for (const beam of beams) {
        if (beam.flying) {
          beam.at.addScaledVector(WAY, motion * 4);
          if (beam.at.y <= TOP) {
            beam.flying = false;
            if (most > 0) {
              // electrons from deeper down lose some of their energy on the way out
              const speed = 0.35 + 1.5 * Math.sqrt(most * (0.4 + 0.6 * random()));
              const one = freed[next++ % ELECTRONS]!;
              one.at.copy(beam.at);
              one.way
                .set((random() - 0.3) * 1.1, 1, (random() - 0.5) * 0.9)
                .normalize()
                .multiplyScalar(speed);
              one.age = 0;
            }
          }
        }
      }
      photons.update((ball, i) => {
        const { at, flying } = beams[i]!;
        ball.position.copy(at);
        ball.scale.setScalar(flying ? 1 : TINY);
      });
      electrons.update((ball, i) => {
        const one = freed[i]!;
        one.age += motion;
        one.at.addScaledVector(one.way, motion);
        ball.position.copy(one.at);
        ball.scale.setScalar(one.at.length() < 5 && one.age < 12 ? Math.min(1, one.age * 6 + 0.2) : TINY);
      });
    });
  };
}
