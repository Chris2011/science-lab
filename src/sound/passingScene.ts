import { BufferGeometry, ConeGeometry, Group, Line, LineBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { meshAt } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';

const COUNT = 26;
/** Seconds between two crests, and scene units per second that sound travels in the picture. */
const EVERY = 0.32;
const SOUND = 1.25;
const [FROM, TO] = [-3.6, 3.6];

/** Seen from above: a source sends out a crest again and again, each one a growing circle around the place where it was sent. */
export function passingScene(mach: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 7.6, 5.6);
    const model = new Group();
    scene.add(model);
    const source = new Group();
    const body = meshAt(new ConeGeometry(0.16, 0.5, 20), plastic('#ffd84a'), [0, 0, 0]);
    body.rotation.z = -Math.PI / 2;
    source.add(body);
    const listeners = [-3.9, 3.9].map((x) => meshAt(new SphereGeometry(0.16, 20, 14), plastic('#7fd0ff'), [x, 0, 0]));
    model.add(source, ...listeners);
    const circle = new BufferGeometry().setFromPoints(
      Array.from({ length: 97 }, (_, i) => new Vector3(Math.cos((i / 48) * Math.PI), 0, Math.sin((i / 48) * Math.PI))),
    );
    const crests = Array.from({ length: COUNT }, () => {
      const line = new Line(circle, new LineBasicMaterial({ color: '#ffffff', transparent: true }));
      line.visible = false;
      model.add(line);
      return { line, age: Infinity };
    });

    let place = FROM;
    let next = 0;
    let wait = 0;
    onFrame(({ motion }) => {
      place += motion * mach() * SOUND;
      if (mach() === 0) {
        place += (0 - place) * Math.min(1, motion * 2);
      }
      if (place > TO) {
        place = FROM;
        for (const crest of crests) {
          crest.age = Infinity;
        }
      }
      source.position.x = place;
      wait -= motion;
      if (wait <= 0 && motion > 0) {
        wait += EVERY;
        const crest = crests[next]!;
        crest.age = 0;
        crest.line.position.x = place;
        next = (next + 1) % COUNT;
      }
      for (const crest of crests) {
        crest.age += motion;
        const radius = crest.age * SOUND;
        crest.line.visible = radius < 9;
        if (crest.line.visible) {
          crest.line.scale.setScalar(Math.max(0.001, radius));
          crest.line.material.opacity = Math.max(0, 0.95 - radius / 9);
        }
      }
    });
  };
}
