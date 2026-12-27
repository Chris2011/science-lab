import { Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { plastic, stick, textLabel } from '@/shared/scene/parts';
import { disposeObject, type SceneSetup } from '@/shared/scene/stage';
import { BASE_COLORS } from './baseColors';
import { type Base, partnerOf } from './dna';

const RISE = 0.42;
/** B-DNA makes a full turn in about 10.5 pairs. */
const TWIST = (Math.PI * 2) / 10.5;
const RADIUS = 1.25;

function strandPiece(base: Base, side: 1 | -1) {
  const piece = new Group();
  const ball = new Mesh(new SphereGeometry(0.2, 20, 14), plastic('#eef3ee'));
  ball.position.x = RADIUS * side;
  const color = plastic(BASE_COLORS[base]);
  const arm = stick(new Vector3(RADIUS * side, 0, 0), new Vector3(0.04 * side, 0, 0), 0.1, color);
  const label = textLabel(base, 0.34);
  label.position.x = 0.6 * side;
  piece.add(ball, arm, label);
  return piece;
}

/** The double helix of the sequence. `open` 0–1 pulls the strands apart from the top, as when the cell reads the DNA. */
export function helixScene(show: () => { sequence: Base[]; open: number }): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0, 10.5);
    const helix = new Group();
    // lying slightly tilted, long sequences fit better
    helix.rotation.z = Math.PI / 2 - 0.25;
    scene.add(helix);
    let built = '';
    let pairs: { left: Group; right: Group }[] = [];

    function build(sequence: Base[]) {
      disposeObject(helix);
      helix.clear();
      pairs = sequence.map((base, i) => {
        const left = strandPiece(base, -1);
        const right = strandPiece(partnerOf(base), 1);
        const rung = new Group();
        rung.position.y = ((sequence.length - 1) / 2 - i) * RISE;
        rung.rotation.y = i * TWIST;
        rung.add(left, right);
        helix.add(rung);
        return { left, right };
      });
      // the backbones: each ball linked with the next one of its strand
      for (const side of [-1, 1]) {
        for (let i = 0; i + 1 < sequence.length; i++) {
          const at = (n: number) =>
            new Vector3(Math.cos(n * TWIST) * RADIUS * side, ((sequence.length - 1) / 2 - n) * RISE, -Math.sin(n * TWIST) * RADIUS * side);
          const link = stick(at(i), at(i + 1), 0.07, plastic('#eef3ee'));
          link.userData = { side, pair: i };
          helix.add(link);
        }
      }
    }

    let turned = 0;
    onFrame(({ delta, motion }) => {
      const { sequence, open } = show();
      if (sequence.join('') !== built) {
        built = sequence.join('');
        build(sequence);
      }
      turned += motion * 0.35;
      helix.rotation.x = turned;
      helix.scale.setScalar(Math.min(1, 16 / Math.max(sequence.length, 1)));
      const ease = 1 - Math.exp(-delta * 6);
      const gapOf = (i: number) => Math.max(0, open * pairs.length * 1.2 - i) * 0.12;
      pairs.forEach(({ left, right }, i) => {
        const gap = Math.min(gapOf(i), 1.1);
        left.position.x += (-gap - left.position.x) * ease;
        right.position.x += (gap - right.position.x) * ease;
      });
      for (const link of helix.children) {
        if (link.userData.side !== undefined) {
          // the backbone of an opened stretch would cross the gap, so it goes with it
          const { side, pair } = link.userData as { side: number; pair: number };
          const gap = Math.min(gapOf(pair + 0.5), 1.1);
          const angle = (pair + 0.5) * TWIST;
          link.userData.rest ??= link.position.clone();
          const rest = link.userData.rest as Vector3;
          link.position.x += (rest.x + Math.cos(angle) * gap * side - link.position.x) * ease;
          link.position.z += (rest.z - Math.sin(angle) * gap * side - link.position.z) * ease;
        }
      }
    });
  };
}
