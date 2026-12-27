import { Color, Euler, Group, Mesh, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { discGeometry } from '@/blood/bloodModel';
import { movingCopies, travellers } from '@/shared/scene/copies';
import { plastic, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import type { NameOf } from './breath';
import { GAS_COLORS } from './lungsModel';

const RADIUS = 1.3;
const AROUND = 1.62;
const DARK = new Color('#8a1030');
const BRIGHT = new Color('#ff3a3f');
const CELLS = 11;
/** How each fine vessel is turned around the bubble. */
const TURNS = [new Euler(0.25, 0.3, 0), new Euler(1.25, 0.45, 0.5), new Euler(-1.05, 0.5, 0.2)];

/** One air bubble of the lungs with fine blood vessels around it. Red cells come dark and leave bright. */
export function createAlveolus(nameOf: NameOf): StageModel {
  const group = new Group();
  const bubble = new Mesh(new SphereGeometry(RADIUS, 48, 32), plastic('#ffc2cf', 0.28));
  group.add(bubble);
  const disc = discGeometry(0.23);
  const vessels = TURNS.map((turn) => {
    const ring = new Group();
    ring.rotation.copy(turn);
    ring.add(new Mesh(new TorusGeometry(AROUND, 0.28, 16, 72), plastic('#ff9d9d', 0.22)));
    const cells = movingCopies(disc, plastic('#ffffff'), CELLS);
    cells.mesh.frustumCulled = false;
    ring.add(cells.mesh);
    group.add(ring);
    return cells;
  });

  const place = (at: Vector3, i: number, distance: number, turn = 0) => {
    const angle = i * 2.39996 + turn;
    return at.set(Math.cos(angle) * distance, Math.sin(angle) * distance, 0).applyEuler(TURNS[i % TURNS.length]!);
  };
  const oxygen = travellers(GAS_COLORS.oxygen, 0.06, 45, (at, share, i) => place(at, i, 0.3 + share * (AROUND - 0.3)));
  const carbonDioxide = travellers(GAS_COLORS.carbonDioxide, 0.06, 36, (at, share, i) =>
    place(at, i, AROUND - share * (AROUND - 0.3), 1.2),
  );
  group.add(oxygen.mesh, carbonDioxide.mesh);
  for (const [text, x, y, color] of [
    [nameOf('alveolus'), 0, 0, '#ffffff'],
    [nameOf('vessel'), 0, -2, '#ffffff'],
    [nameOf('oxygen'), -1.5, 2.15, GAS_COLORS.oxygen],
    [nameOf('carbonDioxide'), 1.3, 2.15, GAS_COLORS.carbonDioxide],
  ] as const) {
    const label = textLabel(text, 0.28, color);
    label.position.set(x, y, 1.6);
    group.add(label);
  }

  let time = 0;
  const color = new Color();
  return {
    group,
    focus: new Vector3(AROUND, 0, 0).applyEuler(TURNS[0]!),
    update(motion, strength) {
      time += motion;
      group.rotation.y = Math.sin(time * 0.25) * 0.25;
      oxygen.update(time * 0.28, strength);
      carbonDioxide.update(time * 0.28, strength);
      vessels.forEach(({ mesh, update }) => {
        update((cell, i) => {
          const share = (i / CELLS + time * 0.05) % 1;
          const angle = share * Math.PI * 2;
          cell.position.set(Math.cos(angle) * AROUND, Math.sin(angle) * AROUND, 0);
          cell.rotation.set(0.5, 0, angle);
          // one round stands for one way along the bubble: small at the seam, where it starts again
          cell.scale.setScalar(Math.max(0.0001, Math.min(1, share * 14, (1 - share) * 14)));
          // full after about a third of the way
          mesh.setColorAt(i, color.lerpColors(DARK, BRIGHT, Math.min(1, share * 3) * strength));
        });
        mesh.instanceColor!.needsUpdate = true;
      });
    },
  };
}
