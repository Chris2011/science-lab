import { CapsuleGeometry, Color, CylinderGeometry, Group, Mesh, SphereGeometry, type Sprite, Vector3 } from 'three';
import { BASE_COLORS } from '@/dna/baseColors';
import { type Base, partnerOf, translate } from '@/dna/dna';
import { movingCopies } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';
import { between } from './copyScene';
import { KIND_COLORS, kindOf, SHORT } from './gene';

/** Width of a codon on the messenger RNA. */
const CODON = 1.5;
const TOP = 3;
const TINY = 0.0001;

/**
 * The ribosome at work on `gene`. `show`: amino acids linked so far. With n of them, codon n − 1 sits in the left place
 * and carries the chain; codon n is on the right, where the next carrier waits with its amino acid.
 */
export function ribosomeScene(gene: Base[], show: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 0.6, 10);
    const model = new Group();
    model.position.y = -2.2;
    scene.add(model);
    const aminos = translate(gene).flatMap(({ amino }) => (amino === '*' ? [] : [amino]));
    const bar = (radius: number) => new CylinderGeometry(radius, radius, 1, 8);
    const white = () => plastic('#ffffff');
    const balls = movingCopies(new SphereGeometry(0.16, 14, 10), plastic('#ff9ecb'), gene.length);
    const links = movingCopies(bar(0.06), plastic('#ff9ecb'), gene.length - 1);
    const letters = movingCopies(bar(0.11), white(), gene.length);
    const partners = movingCopies(bar(0.11), white(), aminos.length * 3);
    const carriers = movingCopies(new CapsuleGeometry(0.34, 0.75, 6, 16), plastic('#8fb8ff'), aminos.length);
    const beads = movingCopies(new SphereGeometry(0.36, 24, 18), white(), aminos.length);
    const bonds = movingCopies(bar(0.1), plastic('#eef3ee'), aminos.length - 1);
    gene.forEach((base, i) => letters.mesh.setColorAt(i, new Color(BASE_COLORS[base])));
    gene.slice(0, aminos.length * 3).forEach((base, i) => partners.mesh.setColorAt(i, new Color(BASE_COLORS[partnerOf(base)])));
    aminos.forEach((amino, k) => beads.mesh.setColorAt(k, new Color(KIND_COLORS[kindOf(amino)])));
    for (const { mesh } of [balls, links, letters, partners, carriers, beads, bonds]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    const names: Sprite[] = aminos.map((amino) => textLabel(SHORT[amino]!, 0.34));
    model.add(...names);
    const small = new Mesh(new SphereGeometry(1, 48, 32), plastic('#c99bff', 0.3));
    small.scale.set(2.5, 0.75, 1.5);
    small.position.set(CODON / 2, -0.55, 0);
    const large = new Mesh(new SphereGeometry(1, 48, 32), plastic('#c99bff', 0.2));
    large.scale.set(2.9, 2.1, 1.9);
    large.position.set(CODON / 2, 1.9, -0.2);
    model.add(small, large);

    let done = show();
    let time = 0;
    /** Where the middle of codon `k` is; the left place is at 0. */
    const codonX = (k: number) => (k - done + 1) * CODON;
    /** A carrier drops in from the upper right before its turn and drifts off to the upper left afterwards. */
    function carrier(k: number) {
      const age = done - k;
      const away = age < 0 ? -age : Math.max(0, age - 1);
      return {
        x: codonX(k) + (age < 0 ? away * 0.6 : 0),
        lift: away * 2.4,
        size: Math.max(TINY, 1 - away),
      };
    }
    function bead(k: number) {
      const age = done - k;
      const { x, lift, size } = carrier(k);
      if (age <= 1) {
        return { at: new Vector3(x, TOP + lift, 0), size };
      }
      // the finished part winds out of the ribosome
      const far = age - 1;
      const out = Math.min(1, far);
      return {
        at: new Vector3(
          -far * 0.38,
          TOP + 1.5 * (1 - Math.exp(-far / 2)) + Math.sin(far * 1.1) * 0.55 * out,
          Math.sin(far * 1.1 + 1.6) * 0.45 * out,
        ),
        size: 1,
      };
    }

    onFrame(({ delta, motion }) => {
      done = follow(done, show(), delta);
      time += motion;
      const place = (i: number) => new Vector3(codonX(Math.floor(i / 3)) + ((i % 3) - 1) * 0.46, 0, 0);
      balls.update((ball, i) => ball.position.copy(place(i)));
      links.update((link, i) => between(link, place(i), place(i + 1)));
      letters.update((letter, i) => between(letter, place(i), place(i).setY(0.62)));
      partners.update((partner, i) => {
        const { x, lift, size } = carrier(Math.floor(i / 3));
        partner.position.set(x + ((i % 3) - 1) * 0.46 * size, 0.92 + lift, 0);
        partner.scale.set(size, 0.52 * size, size);
      });
      carriers.update((body, k) => {
        const { x, lift, size } = carrier(k);
        body.position.set(x, 1.9 + lift, 0);
        body.scale.setScalar(size);
      });
      beads.update((ball, k) => {
        const { at, size } = bead(k);
        ball.position.copy(at);
        ball.scale.setScalar(size);
      });
      bonds.update((bond, k) => {
        // the bond forms while the carrier moves from the right to the left place
        const formed = Math.min(1, Math.max(0, (done - k - 1.2) * 4));
        between(bond, bead(k).at, bead(k + 1).at);
        if (formed === 0) {
          bond.scale.setScalar(TINY);
        }
      });
      names.forEach((name, k) => {
        const { at, size } = bead(k);
        name.position.copy(at);
        name.visible = size > 0.6;
      });
      large.scale.y = 2.1 + Math.sin(time * 1.8) * 0.03;
      model.rotation.y = Math.sin(time * 0.35) * 0.15;
    });
  };
}
