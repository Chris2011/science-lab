import { CatmullRomCurve3, CylinderGeometry, Group, Mesh, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { elementOf } from '@/elements/elements';
import { meshAt } from '@/shared/scene/copies';
import { plastic, stick, textLabel } from '@/shared/scene/parts';
import type { StageModel } from '@/shared/scene/stagedZoom';
import { colorBlood } from './bloodModel';
import haemData from './haem.json';
import chainData from './haemoglobin.json';
import type { NameOf } from './stages';

type Point = [x: number, y: number, z: number];

/** Measured structure of human haemoglobin with oxygen (Protein Data Bank, entry 2DN1). Lengths in Å. */
export interface Chain {
  kind: 'alpha' | 'beta';
  iron: Point;
  oxygen: Point[];
  /** Four corners of the haem ring. */
  ring: Point[];
  /** One point per amino acid, three numbers each. */
  trace: number[];
}
export const CHAINS = chainData as Chain[];

export interface HaemAtom {
  symbol: string;
  part: 'haem' | 'oxygen' | 'histidine';
  at: Point;
}
/** The haem of one alpha chain with its oxygen and the histidine that holds it; the iron is at 0, oxygen above. */
export const HAEM = haemData as { atoms: HaemAtom[]; bonds: [number, number][] };

/** Where the oxygen goes when it leaves. */
function leave(position: Vector3, home: Vector3, way: Vector3, oxygen: number, far: number) {
  position.copy(home).addScaledVector(way, (1 - oxygen) * far);
}

const CHAIN_COLORS = { alpha: '#ff9a8f', beta: '#ffd08a' } as const;
const CHAIN_SCALE = 0.078;

/** Four folded chains, each with a haem that holds one oxygen molecule. */
export function createHaemoglobin(nameOf: NameOf): StageModel {
  const group = new Group();
  const chains = { alpha: plastic(CHAIN_COLORS.alpha), beta: plastic(CHAIN_COLORS.beta) };
  const haem = plastic('#e8252b');
  const iron = plastic(elementOf('Fe').color);
  const red = plastic(elementOf('O').color);
  const point = ([x, y, z]: Point) => new Vector3(x, y, z).multiplyScalar(CHAIN_SCALE);
  const gases = CHAINS.map(({ kind, iron: center, oxygen, ring, trace }, k) => {
    const points = Array.from({ length: trace.length / 3 }, (_, i) => point([trace[3 * i]!, trace[3 * i + 1]!, trace[3 * i + 2]!]));
    group.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(points), points.length * 5, 0.085, 8), chains[kind]));

    const middle = point(center);
    const [a, b] = ring.map((corner) => point(corner).sub(middle));
    const plate = new Mesh(new CylinderGeometry(0.42, 0.42, 0.07, 28), haem);
    plate.position.copy(middle);
    plate.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), a!.clone().cross(b!).normalize());
    group.add(plate, meshAt(new SphereGeometry(0.15, 20, 14), iron, middle.toArray()));

    const atoms = oxygen.map(point);
    const home = atoms[0]!.clone().add(atoms[1]!).multiplyScalar(0.5);
    const gas = new Group();
    gas.add(...atoms.map((at) => meshAt(new SphereGeometry(0.12, 18, 12), red, at.clone().sub(home).toArray())));
    group.add(gas);
    if (k < 2) {
      const label = textLabel(nameOf(kind), 0.3);
      label.position.copy(points[Math.floor(points.length / 2)]!);
      group.add(label);
    }
    return { gas, home, way: middle.clone().normalize() };
  });
  group.rotation.set(0.2, 0.4, 0);
  group.updateMatrixWorld();

  let time = 0;
  return {
    group,
    focus: point(CHAINS[0]!.iron).applyMatrix4(group.matrixWorld),
    update(motion, oxygen) {
      time += motion;
      group.rotation.y = 0.4 + Math.sin(time * 0.25) * 0.35;
      colorBlood(haem, oxygen);
      for (const { gas, home, way } of gases) {
        leave(gas.position, home, way, oxygen, 5);
      }
    },
  };
}

const HAEM_SCALE = 0.37;

/** One haem, atom by atom. */
export function createHaem(nameOf: NameOf): StageModel {
  const group = new Group();
  const { atoms, bonds } = HAEM;
  const at = atoms.map(({ at: [x, y, z] }) => new Vector3(x, z, -y).multiplyScalar(HAEM_SCALE));
  const materials = new Map([...new Set(atoms.map(({ symbol }) => symbol))].map((symbol) => [symbol, plastic(elementOf(symbol).color)]));
  const sticks = plastic('#dfe5f2');
  const gas = new Group();
  atoms.forEach(({ symbol, part }, i) => {
    const ball = meshAt(new SphereGeometry((symbol === 'Fe' ? 0.8 : 0.42) * HAEM_SCALE, 24, 18), materials.get(symbol)!, at[i]!.toArray());
    (part === 'oxygen' ? gas : group).add(ball);
  });
  for (const [a, b] of bonds) {
    const kinds = [atoms[a]!.part, atoms[b]!.part];
    (kinds.includes('oxygen') ? gas : group).add(stick(at[a]!, at[b]!, 0.12 * HAEM_SCALE, sticks));
  }
  const name = (text: string, position: Vector3) => {
    const label = textLabel(text, 0.3);
    label.position.copy(position);
    return label;
  };
  const oxygens = at.filter((_, i) => atoms[i]!.part === 'oxygen');
  gas.add(name(nameOf('oxygen'), oxygens[1]!.clone().add(new Vector3(0, 0.4, 0))));
  group.add(gas, name(nameOf('iron'), new Vector3()), name(nameOf('histidine'), new Vector3(0, -2.15, 0)));
  group.rotation.set(0.45, 0.4, 0);
  // the two long arms reach to the right
  group.position.x = -0.45;

  const up = new Vector3(0.25, 1, 0).normalize();
  return {
    group,
    focus: new Vector3(),
    update(_motion, oxygen) {
      leave(gas.position, new Vector3(), up, oxygen, 4.5);
    },
  };
}
