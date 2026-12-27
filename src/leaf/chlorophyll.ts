import { Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { elementOf } from '@/elements/elements';
import { plastic, stick, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { LIGHT_COLOR, type NameOf } from './model';

type Atom = [symbol: string, x: number, y: number, z: number];

/** A quarter of the ring in Å, measured from the magnesium: nitrogen, its five-ring, and the bridge to the next quarter. */
const QUARTER: Atom[] = [
  ['N', 2.05, 0, 0],
  ['C', 2.84, 1.09, 0],
  ['C', 2.84, -1.09, 0],
  ['C', 4.25, 0.68, 0],
  ['C', 4.25, -0.68, 0],
  ['C', 2.42, 2.42, 0],
];
const QUARTER_BONDS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [1, 5],
];
const TAIL = 14;
const TAIL_OXYGEN = 3;

/** The flat ring with magnesium in the middle and the start of the tail, without hydrogen and small side groups. */
export function chlorophyllAtoms(): { atoms: Atom[]; bonds: [number, number][] } {
  const atoms: Atom[] = [['Mg', 0, 0, 0]];
  const bonds: [number, number][] = [];
  const size = QUARTER.length;
  for (let k = 0; k < 4; k++) {
    const turn = (k * Math.PI) / 2;
    const start = 1 + k * size;
    for (const [symbol, x, y, z] of QUARTER) {
      atoms.push([symbol, x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), z]);
    }
    bonds.push([0, start], ...QUARTER_BONDS.map(([a, b]): [number, number] => [start + a, start + b]));
    // the bridge holds on to the next quarter
    bonds.push([start + 5, 1 + ((k + 1) % 4) * size + 2]);
  }
  // the tail hangs on the lower right five-ring
  const from = 1 + 3 * size + 3;
  const [, x, y] = atoms[from]!;
  const [along, across] = [
    [0.8, -0.6],
    [0.6, 0.8],
  ] as const;
  for (let i = 0; i < TAIL; i++) {
    // a zigzag with bonds of 1.52 Å
    const way = 1.27 * (i + 1);
    const side = i % 2 === 0 ? 0.84 : 0;
    atoms.push([i === TAIL_OXYGEN ? 'O' : 'C', x + along[0] * way + across[0] * side, y + along[1] * way + across[1] * side, 0]);
    bonds.push([i === 0 ? from : atoms.length - 2, atoms.length - 1]);
  }
  return { atoms, bonds };
}

const SCALE = 0.42;

/** The molecule that catches the light. In the light it glows up again and again: an electron takes up the energy. */
export function createChlorophyll(nameOf: NameOf): StageModel {
  const group = new Group();
  const { atoms, bonds } = chlorophyllAtoms();
  const at = atoms.map(([, x, y, z]) => new Vector3(x - 1.4, y + 1, z).multiplyScalar(SCALE));
  const materials = new Map([...new Set(atoms.map(([symbol]) => symbol))].map((symbol) => [symbol, plastic(elementOf(symbol).color)]));
  atoms.forEach(([symbol], i) => {
    const ball = new Mesh(new SphereGeometry((symbol === 'Mg' ? 0.8 : 0.45) * SCALE, 24, 18), materials.get(symbol)!);
    ball.position.copy(at[i]!);
    group.add(ball);
    if (symbol !== 'C' && symbol !== 'Mg') {
      const label = textLabel(symbol, 0.26);
      label.position.copy(at[i]!);
      group.add(label);
    }
  });
  const sticks = plastic('#dfe5f2');
  group.add(...bonds.map(([a, b]) => stick(at[a]!, at[b]!, 0.12 * SCALE, sticks)));
  const label = textLabel(nameOf('magnesium'), 0.3);
  label.position.copy(at[0]!);
  group.add(label);
  group.rotation.set(-0.35, 0.35, 0);

  let time = 0;
  return {
    group,
    focus: new Vector3(),
    update(motion, light) {
      time += motion;
      const glow = light * Math.max(0, Math.sin(time * 2.2)) ** 6 * 0.55;
      for (const material of materials.values()) {
        material.emissive.set(LIGHT_COLOR).multiplyScalar(glow);
      }
    },
  };
}
