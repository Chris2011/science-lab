import { BoxGeometry, Color, EdgesGeometry, Group, LineBasicMaterial, LineSegments, SphereGeometry, Vector3 } from 'three';
import { seededRandom } from '@/shared/random';
import { meshAt, movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { MOST, SUBSTANCES, type SubstanceId } from './solubility';

const BOX = { width: 7, height: 4, depth: 3.4 };
const EDGE = 5;
const LAYERS = 4;
const COUNT = EDGE * EDGE * LAYERS;
const GAP = 0.36;
/** Water molecules drawn around each dissolved particle; real ones have about six. */
const SHELL = 4;
const TINY = 0.0001;

export interface DissolveState {
  substance: SubstanceId;
  celsius: number;
  /** g in 100 ml */
  grams: number;
  dissolved: number;
  water: boolean;
}

/** Particles leave the crystal and come back; as many stay dissolved as the water can take. */
export function dissolveScene(show: () => DissolveState): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(1.4, 1.5, 7.4);
    const model = new Group();
    scene.add(model);
    const shape = new BoxGeometry(BOX.width, BOX.height, BOX.depth);
    const edges = new LineSegments(new EdgesGeometry(shape), new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }));
    model.add(edges, meshAt(shape, plastic('#7cc8ff', 0.1), [0, 0, 0]));
    const balls = movingCopies(new SphereGeometry(0.17, 20, 14), plastic('#ffffff'), COUNT);
    const oxygen = movingCopies(new SphereGeometry(0.085, 10, 8), plastic('#ff5a4f'), COUNT * SHELL);
    const hydrogen = movingCopies(new SphereGeometry(0.05, 8, 6), plastic('#ffffff'), COUNT * SHELL * 2);
    for (const { mesh } of [balls, oxygen, hydrogen]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }

    // places in the crystal, from the bottom up and from the middle outwards; next to each other the kinds alternate
    const sites = Array.from({ length: COUNT }, (_, i) => {
      const [x, z, y] = [i % EDGE, Math.floor(i / EDGE) % EDGE, Math.floor(i / EDGE / EDGE)];
      const [dx, dz] = [x - (EDGE - 1) / 2, z - (EDGE - 1) / 2];
      const at = new Vector3(dx * GAP, y * GAP - BOX.height / 2 + 0.2, dz * GAP);
      return { at, kind: (x + y + z) % 2, order: y * 1.4 + Math.max(Math.abs(dx), Math.abs(dz)) };
    }).toSorted((a, b) => a.order - b.order);
    const places = [0, 1].map((kind) => sites.filter((site) => site.kind === kind).map(({ at }) => at));

    const random = seededRandom(4);
    const inside = () =>
      new Vector3((random() - 0.5) * (BOX.width - 0.8), (random() - 0.5) * (BOX.height - 0.8), (random() - 0.5) * (BOX.depth - 0.8));
    const particles = sites.map((_, i) => ({ kind: i % 2, at: inside(), goal: inside(), home: -1, shell: 0 }));
    /** Which particles sit in the crystal, in the order of their places, one list per kind. */
    const stacks: number[][] = [[], []];
    const freeOf = (kind: number, used: number) => particles.findIndex((one, i) => one.kind === kind && one.home < 0 && i < used);
    let shown: SubstanceId | undefined;
    let wait = 0;

    function settle(kind: number, i: number) {
      particles[i]!.home = stacks[kind]!.length;
      stacks[kind]!.push(i);
    }
    function release(kind: number) {
      const i = stacks[kind]!.pop();
      if (i !== undefined) {
        particles[i]!.home = -1;
        particles[i]!.goal = inside();
      }
    }

    let time = 0;
    onFrame(({ delta, motion }) => {
      const { substance, celsius, grams, dissolved, water } = show();
      if (substance !== shown) {
        shown = substance;
        particles.forEach(({ kind }, i) => balls.mesh.setColorAt(i, new Color(SUBSTANCES[substance].colors[kind])));
        balls.mesh.instanceColor!.needsUpdate = true;
      }
      time += motion;
      wait -= delta;
      const used = Math.round((grams / MOST[substance]) * (COUNT / 2)) * 2;
      const solid = Math.round(((grams - dissolved) / MOST[substance]) * (COUNT / 2));
      for (const kind of [0, 1]) {
        const stack = stacks[kind]!;
        // taken out of the glass
        while (stack.some((i) => i >= used)) {
          release(kind);
        }
        if (wait <= 0) {
          // even when nothing changes, particles keep leaving and coming back
          const swap = solid > 0 && stack.length === solid && motion > 0;
          if (stack.length > solid || swap) {
            release(kind);
          }
          if (stack.length < solid && !swap) {
            const i = freeOf(kind, used);
            if (i >= 0) {
              settle(kind, i);
            }
          }
        }
      }
      if (wait <= 0) {
        wait = 0.07;
      }
      const speed = 0.35 + celsius / 90;
      particles.forEach((one, i) => {
        if (one.home >= 0) {
          one.at.lerp(places[one.kind]![one.home]!, 1 - Math.exp(-delta * 5));
          one.shell = Math.max(0, one.shell - delta * 3);
        } else if (i < used) {
          if (one.at.distanceTo(one.goal) < 0.25) {
            one.goal = inside();
          }
          one.at.addScaledVector(one.goal.clone().sub(one.at).normalize(), motion * speed);
          one.shell = Math.min(1, one.shell + delta * 1.5);
        }
      });
      balls.update((ball, i) => {
        ball.position.copy(particles[i]!.at);
        ball.scale.setScalar(i < used ? 1 : TINY);
      });
      /** Direction from particle `i` to its water molecule `k`. */
      const way = (i: number, k: number) => {
        const angle = time * 0.8 + i * 1.7 + (k * Math.PI * 2) / SHELL;
        return new Vector3(Math.cos(angle), k % 2 === 0 ? 0.6 : -0.6, Math.sin(angle)).normalize();
      };
      const visible = (i: number) => (water && i < used ? Math.max(TINY, particles[i]!.shell) : TINY);
      oxygen.update((ball, n) => {
        const i = Math.floor(n / SHELL);
        // the oxygen points at the positive particles, the hydrogen at the negative ones
        const distance = particles[i]!.kind === 0 ? 0.27 : 0.36;
        ball.position.copy(particles[i]!.at).addScaledVector(way(i, n % SHELL), distance);
        ball.scale.setScalar(visible(i));
      });
      hydrogen.update((ball, n) => {
        const i = Math.floor(n / SHELL / 2);
        const out = way(i, Math.floor(n / 2) % SHELL);
        const side = new Vector3(-out.z, 0, out.x).normalize().multiplyScalar(n % 2 === 0 ? 0.075 : -0.075);
        ball.position
          .copy(particles[i]!.at)
          .addScaledVector(out, particles[i]!.kind === 0 ? 0.35 : 0.28)
          .add(side);
        ball.scale.setScalar(visible(i));
      });
      model.rotation.y = Math.sin(time * 0.2) * 0.2;
    });
  };
}
