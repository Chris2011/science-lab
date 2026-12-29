import { BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, SphereGeometry } from 'three';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { BALL, BOX, COUNT, createParticles, moveParticles } from './particles';
import type { Phase, SubstanceId } from './phases';

/** Read on every frame. */
export interface BoxState {
  readonly substance: SubstanceId;
  readonly phase: Phase;
  /** K */
  readonly temperature: number;
}

const COLORS: Record<SubstanceId, string> = { water: '#62c4ff', carbonDioxide: '#e6e9f0' };

/** A closed glass box; every ball is a molecule. */
export function boxScene(state: BoxState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.8, 1.4, 7.2);
    const model = new Group();
    model.position.y = -BOX.height / 2;
    scene.add(model);
    const shape = new BoxGeometry(BOX.width, BOX.height, BOX.depth);
    const edges = new LineSegments(new EdgesGeometry(shape), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
    edges.position.y = BOX.height / 2;
    model.add(edges, meshAt(shape, plastic('#ffffff', 0.05), [0, BOX.height / 2, 0]));
    const material = plastic(COLORS[state.substance]);
    const balls = movingCopies(new SphereGeometry(BALL, 24, 16), material, COUNT);
    balls.mesh.frustumCulled = false;
    model.add(balls.mesh);
    const particles = createParticles(state.substance);
    // what it is now, not the crystal it is built from
    for (let i = 0; i < 40; i++) {
      moveParticles(particles, state.substance, state.phase, state.temperature, 0.05);
    }
    onFrame(({ motion }) => {
      material.color.set(COLORS[state.substance]);
      moveParticles(particles, state.substance, state.phase, state.temperature, motion);
      balls.update((one, i) => one.position.fromArray(particles.at, i * 3));
    });
  };
}
