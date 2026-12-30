import { CatmullRomCurve3, Color, CylinderGeometry, Group, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { between, plastic } from '@/shared/scene/parts';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import type { SceneSetup } from '@/shared/scene/stage';
import { CELLS, placeOfCell, swingAt } from './ear';

export const EAR_COLORS = { resting: '#8fb7a6', moving: '#ffd84a', dead: '#3b3f4f', drum: '#ffc7a8', bone: '#f3ead6' } as const;
const MOVING = new Color(EAR_COLORS.moving);
const TURNS = 2.75;

/** From the inner tip (0) to the entrance (1). */
export function spiral(place: number, target = new Vector3()): Vector3 {
  const angle = place * TURNS * Math.PI * 2 - 0.5 * Math.PI;
  const radius = 0.3 + place * 1.45;
  return target.set(0.9 + Math.cos(angle) * radius, 1 - place * 1.2, Math.sin(angle) * radius);
}

/** Ear drum, small bones and the snail with its hair cells; the swing is far too large and too slow. */
export function earScene(state: () => { hertz: number; alive: readonly boolean[]; sounding: boolean }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(-0.6, 5.2, 5.6);
    const model = new Group();
    model.position.x = 0.35;
    scene.add(model);
    const path = new CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => spiral(i / 89)));
    model.add(new Mesh(new TubeGeometry(path, 240, 0.2, 14), plastic('#a9d8ff', 0.22)));
    const cells = movingCopies(new SphereGeometry(0.05, 10, 8), plastic('#ffffff'), CELLS);
    cells.mesh.frustumCulled = false;
    model.add(cells.mesh);

    const entrance = spiral(1);
    const drum = meshAt(new CylinderGeometry(0.62, 0.62, 0.05, 40).rotateZ(Math.PI / 2), plastic(EAR_COLORS.drum, 0.85), [
      -2.9,
      0.1,
      entrance.z,
    ]);
    const bones = Array.from({ length: 3 }, () => new Mesh(new CylinderGeometry(0.07, 0.07, 1, 12), plastic(EAR_COLORS.bone)));
    model.add(drum, ...bones);
    const joints = [
      new Vector3(-2.9, 0.1, entrance.z),
      new Vector3(-2.2, 0.75, entrance.z),
      new Vector3(-1.5, 0.35, entrance.z),
      entrance.clone(),
    ];
    const color = new Color();
    const point = new Vector3();
    let time = 0;
    let strength = 0;
    onFrame(({ delta, motion }) => {
      time += motion;
      const { hertz, alive, sounding } = state();
      strength += (Number(sounding) - strength) * (1 - Math.exp(-delta * 5));
      const beat = Math.sin(time * 9) * strength;
      drum.position.x = -2.9 + beat * 0.07;
      joints[0]!.x = -2.9 + beat * 0.07;
      joints[1]!.x = -2.2 + beat * 0.07;
      joints[2]!.x = -1.5 + beat * 0.05;
      bones.forEach((bone, i) => between(bone, joints[i]!, joints[i + 1]!));
      cells.update((one, i) => {
        const place = placeOfCell(i);
        const swing = swingAt(place, hertz) * strength;
        spiral(place, point);
        // the wave runs from the entrance to the tip
        one.position.set(point.x, point.y + Math.sin(time * 9 + place * 40) * swing * 0.15, point.z);
        one.scale.setScalar(alive[i] ? 1 + swing * 0.5 : 0.55);
        cells.mesh.setColorAt(i, alive[i] ? color.set(EAR_COLORS.resting).lerp(MOVING, swing) : color.set(EAR_COLORS.dead));
      });
      cells.mesh.instanceColor!.needsUpdate = true;
    });
  };
}
