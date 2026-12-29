import { Color, CylinderGeometry, Group, Mesh, type Object3D, SphereGeometry, Vector3 } from 'three';
import { BASE_COLORS } from '@/dna/baseColors';
import { type Base, partnerOf } from '@/dna/dna';
import { movingCopies } from '@/shared/scene/copies';
import { plastic } from '@/shared/scene/parts';
import type { SceneSetup } from '@/shared/scene/stage';
import { follow } from '@/shared/scene/zoomLayers';

const RISE = 0.44;
const TWIST = (Math.PI * 2) / 10.5;
const RADIUS = 1.15;
/** So many pairs are open on each side of the reading place. */
const BUBBLE = 5;
/** So many letters of the copy still hold on to the DNA. */
const HELD = 5;
/** Pairs drawn before and after the gene. */
const MARGIN = 14;
const UP = new Vector3(0, 1, 0);
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Lays a bar of length 1 between two points. */
export function between(bar: Object3D, from: Vector3, to: Vector3) {
  const way = to.clone().sub(from);
  bar.position.copy(from).add(to).multiplyScalar(0.5);
  bar.scale.y = Math.max(way.length(), 0.0001);
  bar.quaternion.setFromUnitVectors(UP, way.normalize());
}

/** The enzyme (RNA polymerase) opens the DNA and writes the messenger RNA. `done`: letters written so far. */
export function copyScene(gene: Base[], show: () => number): SceneSetup {
  return ({ scene, camera, onFrame }) => {
    camera.position.set(0, 1.5, 9.5);
    const total = gene.length + 2 * MARGIN;
    // the margin repeats the gene, only as scenery
    const letter = (pair: number) => gene[(pair - MARGIN + gene.length) % gene.length]!;
    const bar = (radius: number) => new CylinderGeometry(radius, radius, 1, 8);
    const spine = plastic('#eef3ee');
    const balls = movingCopies(new SphereGeometry(0.17, 14, 10), spine, total * 2);
    const links = movingCopies(bar(0.06), spine, (total - 1) * 2);
    const arms = movingCopies(bar(0.1), plastic('#ffffff'), total * 2);
    const copyBalls = movingCopies(new SphereGeometry(0.17, 14, 10), plastic('#ff9ecb'), gene.length);
    const copyLinks = movingCopies(bar(0.06), plastic('#ff9ecb'), gene.length - 1);
    const copyArms = movingCopies(bar(0.1), plastic('#ffffff'), gene.length);
    for (let pair = 0; pair < total; pair++) {
      const base = letter(pair);
      arms.mesh.setColorAt(pair * 2, new Color(BASE_COLORS[base]));
      arms.mesh.setColorAt(pair * 2 + 1, new Color(BASE_COLORS[partnerOf(base)]));
    }
    gene.forEach((base, i) => copyArms.mesh.setColorAt(i, new Color(BASE_COLORS[base])));
    const enzyme = new Mesh(new SphereGeometry(1, 48, 32), plastic('#6fd3a8', 0.24));
    enzyme.scale.set(3.1, 2.3, 2);
    const model = new Group();
    for (const { mesh } of [balls, links, arms, copyBalls, copyLinks, copyArms]) {
      mesh.frustumCulled = false;
      model.add(mesh);
    }
    model.add(enzyme);
    scene.add(model);

    let done = show();
    let time = 0;
    /** Backbone of a strand at a pair: side 1 is the strand with the gene's text, −1 the one that is read. */
    function strand(pair: number, side: 1 | -1) {
      const offset = pair - MARGIN - done;
      const open = smooth(clamp((BUBBLE + 1.5 - Math.abs(offset + 2)) / 2.5));
      const angle = pair * TWIST;
      const twisted = new Vector3(offset * RISE, Math.cos(angle) * RADIUS * side, Math.sin(angle) * RADIUS * side);
      return {
        at: twisted.lerp(new Vector3(offset * RISE, side * 1.55, 0), open),
        open,
      };
    }
    /** Backbone and tip of letter `i` of the copy: first on the DNA, then hanging out of the enzyme. */
    function copied(i: number) {
      const behind = done - i;
      const loose = Math.max(0, behind - HELD);
      const free = smooth(clamp(loose / 4));
      const at = new Vector3(-behind * RISE + loose * RISE * 0.35, -0.35 - free * 0.9 + Math.sin(loose * 0.45) * 0.35 * free, free * 2.2);
      return { at, tip: at.clone().add(new Vector3(0, -0.5, 0)) };
    }

    onFrame(({ delta, motion }) => {
      done = follow(done, show(), delta);
      time += motion;
      balls.update((ball, i) => ball.position.copy(strand(i >> 1, i % 2 === 0 ? 1 : -1).at));
      links.update((link, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        between(link, strand(i >> 1, side).at, strand((i >> 1) + 1, side).at);
      });
      arms.update((arm, i) => {
        const { at, open } = strand(i >> 1, i % 2 === 0 ? 1 : -1);
        const inner = new Vector3(at.x, 0, 0).lerp(new Vector3(at.x, at.y * 0.6, 0), open);
        between(arm, at, inner);
      });
      const hidden = (i: number) => i > done - 0.5;
      copyBalls.update((ball, i) => {
        ball.position.copy(copied(i).at);
        ball.scale.setScalar(hidden(i) ? 0.0001 : 1);
      });
      copyLinks.update((link, i) => {
        between(link, copied(i).at, copied(i + 1).at);
        if (hidden(i + 1)) {
          link.scale.setScalar(0.0001);
        }
      });
      copyArms.update((arm, i) => {
        const { at, tip } = copied(i);
        between(arm, at, tip);
        if (hidden(i)) {
          arm.scale.setScalar(0.0001);
        }
      });
      enzyme.position.x = -0.8;
      enzyme.scale.y = 2.3 + Math.sin(time * 2) * 0.04;
      model.rotation.x = 0.12 + Math.sin(time * 0.4) * 0.12;
    });
  };
}
