/** Magnetic constant in T·m/A. */
const MU0 = 4e-7 * Math.PI;
/** m; magnet and coil have the same size, so their fields have the same shape. */
export const RADIUS = 0.015;
export const LENGTH = 0.1;
export const TURNS = 200;
/** T; typical remanence of a neodymium magnet (Wikipedia). */
const REMANENCE = 1.3;
/** T; about where iron cannot get more magnetic. */
const SATURATION = 2;
/** T; around the middle of what is measured on the ground (30 to 60 µT). */
export const EARTH = 48e-6;
/** T; its level part in central Europe, the one a compass follows. */
export const EARTH_LEVEL = 20e-6;

/** Prolate ellipsoid as long and wide as the core: how much its own ends weaken the field inside. */
const slender = LENGTH / (2 * RADIUS);
const root = Math.sqrt(slender ** 2 - 1);
const DEMAGNETISING = ((slender / root) * Math.log(slender + root) - 1) / root ** 2;
/** How many times stronger soft iron makes a coil of this shape. */
export const IRON = 1 / DEMAGNETISING;

export const SOURCES = ['magnet', 'coil', 'iron'] as const;
export type SourceId = (typeof SOURCES)[number];

/** T in the middle; the sign says where north is. */
export function middleField(source: SourceId, current: number): number {
  const shape = LENGTH / Math.hypot(LENGTH, 2 * RADIUS);
  if (source === 'magnet') {
    return REMANENCE * shape;
  }
  const alone = ((MU0 * TURNS * current) / LENGTH) * shape;
  return source === 'coil' ? alone : Math.sign(alone) * Math.min(SATURATION, Math.abs(alone) * IRON);
}

export type Vector = [along: number, across: number];

const LOOPS = 24;
const PARTS = 36;
const HALF = LENGTH / RADIUS / 2;

/** Field of a stack of ring currents by adding up small pieces of wire. Lengths in radii, not yet scaled. */
function ringField(along: number, across: number): Vector {
  let [x, y] = [0, 0];
  for (let loop = 0; loop < LOOPS; loop++) {
    const distance = along - ((loop + 0.5) / LOOPS - 0.5) * 2 * HALF;
    for (let part = 0; part < PARTS; part++) {
      const cos = Math.cos((Math.PI * (part + 0.5)) / PARTS);
      // softened close to the wire, where the field of a thin wire would be endless
      const cube = (distance * distance + across * across + 1 - 2 * across * cos + 0.02) ** 1.5;
      x += (1 - across * cos) / cube;
      y += (distance * cos) / cube;
    }
  }
  return [x, y];
}
const [MIDDLE] = ringField(0, 0);

/** Field as a share of the field in the middle. `along` the axis, `across` from it (≥ 0), both in radii. */
export function fieldAt(along: number, across: number): Vector {
  const [x, y] = ringField(along, across);
  return [x / MIDDLE, y / MIDDLE];
}

const REACH = 11;
const STRIDE = 0.12;

/** The upper right quarter of a field line that crosses the middle `across` radii from the axis; the other quarters mirror it. */
export function fieldLine(across: number): Vector[] {
  const points: Vector[] = [[0, across]];
  let [x, y] = points[0]!;
  for (let i = 0; i < 400; i++) {
    const step = (from: Vector): Vector => {
      const [bx, by] = fieldAt(...from);
      const length = Math.hypot(bx, by);
      return [(bx / length) * STRIDE, (by / length) * STRIDE];
    };
    const [hx, hy] = step([x, y]);
    const [dx, dy] = step([x + hx / 2, Math.abs(y + hy / 2)]);
    [x, y] = [x + dx, Math.abs(y + dy)];
    if (x <= 0) {
      points.push([0, y]);
      break;
    }
    points.push([x, y]);
    if (Math.hypot(x, y) > REACH) {
      break;
    }
  }
  return points;
}

export const MOTIONS = ['shake', 'spin'] as const;
export type MotionId = (typeof MOTIONS)[number];
export interface Generator {
  motion: MotionId;
  /** Times to and fro, or turns, per second. */
  frequency: number;
  turns: number;
}

/** m; how far the magnet is shaken to each side, and how far from the coil it spins. */
export const SHAKE = 0.05;
export const BESIDE = 0.02;
/** A·m² of a neodymium magnet 2 cm long and 1.6 cm thick. */
const MOMENT = (REMANENCE * Math.PI * 0.008 ** 2 * 0.02) / MU0;

/** Wb through one turn of the coil, the small magnet taken as a dipole on its axis. */
export function fluxAt(distance: number, cosine = 1): number {
  return (MU0 * MOMENT * cosine * RADIUS ** 2) / (2 * Math.hypot(RADIUS, distance) ** 3);
}

/** Where the magnet is, by the phase of its motion in radians. */
export const placeAt = (phase: number) => SHAKE * Math.sin(phase);

/** Faraday's law, V: the turns times how fast the flux changes. */
export function voltageAt({ motion, frequency, turns }: Generator, phase: number): number {
  const pace = 2 * Math.PI * frequency;
  if (motion === 'spin') {
    return turns * pace * Math.sin(phase) * fluxAt(BESIDE);
  }
  const distance = placeAt(phase);
  const speed = SHAKE * pace * Math.cos(phase);
  return (turns * speed * 3 * distance * fluxAt(distance)) / (RADIUS ** 2 + distance ** 2);
}

/** V; the highest voltage of one round. */
export function peakOf(generator: Generator): number {
  return Math.max(...Array.from({ length: 360 }, (_, i) => Math.abs(voltageAt(generator, (i * Math.PI) / 180))));
}
