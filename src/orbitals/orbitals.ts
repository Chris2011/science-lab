import { type Element, elementOf } from '@/elements/elements';

/** Exact solutions for one electron around one proton. Lengths in Bohr radii. */
export const BOHR_PM = 52.918;
export const TYPES = ['s', 'p', 'd', 'f'] as const;
export type OrbitalType = (typeof TYPES)[number];

export interface Orbital {
  /** Shell, 1–4. */
  shell: number;
  type: OrbitalType;
  /** Index into `SHAPES[type]`. */
  shape: number;
}

type Angular = (x: number, y: number, z: number) => number;
const root = (over: number, under: number) => Math.sqrt(over / (under * Math.PI));

/** The real spherical harmonics on the unit sphere, normalised, with the usual names of the directions. */
export const SHAPES: Record<OrbitalType, { name: string; at: Angular }[]> = {
  s: [{ name: '', at: () => root(1, 4) }],
  p: [
    { name: 'z', at: (_x, _y, z) => root(3, 4) * z },
    { name: 'x', at: (x) => root(3, 4) * x },
    { name: 'y', at: (_x, y) => root(3, 4) * y },
  ],
  d: [
    { name: 'z²', at: (_x, _y, z) => root(5, 16) * (3 * z * z - 1) },
    { name: 'xz', at: (x, _y, z) => root(15, 4) * x * z },
    { name: 'yz', at: (_x, y, z) => root(15, 4) * y * z },
    { name: 'xy', at: (x, y) => root(15, 4) * x * y },
    { name: 'x²−y²', at: (x, y) => root(15, 16) * (x * x - y * y) },
  ],
  f: [
    { name: 'z³', at: (_x, _y, z) => root(7, 16) * (5 * z ** 3 - 3 * z) },
    { name: 'xz²', at: (x, _y, z) => root(21, 32) * x * (5 * z * z - 1) },
    { name: 'yz²', at: (_x, y, z) => root(21, 32) * y * (5 * z * z - 1) },
    { name: 'xyz', at: (x, y, z) => root(105, 4) * x * y * z },
    { name: 'z(x²−y²)', at: (x, y, z) => root(105, 16) * z * (x * x - y * y) },
    { name: 'x(x²−3y²)', at: (x, y) => root(35, 32) * x * (x * x - 3 * y * y) },
    { name: 'y(3x²−y²)', at: (x, y) => root(35, 32) * y * (3 * x * x - y * y) },
  ],
};

export const typesOf = (shell: number) => TYPES.slice(0, shell);

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

function laguerre(degree: number, alpha: number, x: number): number {
  let [before, now] = [0, 1];
  for (let k = 0; k < degree; k++) {
    [before, now] = [now, ((2 * k + 1 + alpha - x) * now - (k + alpha) * before) / (k + 1)];
  }
  return now;
}

/** How the wave changes with the distance from the nucleus. */
export function radial(shell: number, type: OrbitalType, r: number): number {
  const l = TYPES.indexOf(type);
  const rho = (2 * r) / shell;
  const norm = Math.sqrt(((2 / shell) ** 3 * factorial(shell - l - 1)) / (2 * shell * factorial(shell + l)));
  return norm * Math.exp(-rho / 2) * rho ** l * laguerre(shell - l - 1, 2 * l + 1, rho);
}

const STEP = 0.02;
/** Chance to find the electron closer than `i * STEP`, for growing i. */
function chances(shell: number, type: OrbitalType): number[] {
  const steps = (shell * shell * 5 + 10) / STEP;
  const sums = [0];
  for (let i = 1; i <= steps; i++) {
    const r = (i - 0.5) * STEP;
    sums.push(sums[i - 1]! + (radial(shell, type, r) * r) ** 2 * STEP);
  }
  return sums;
}

function distanceAt(sums: number[], chance: number): number {
  let [low, high] = [0, sums.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (sums[middle]! < chance) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return high * STEP;
}

/** The electron is closer than this in `share` of all looks. */
export function radiusOf({ shell, type }: Orbital, share = 0.9): number {
  return distanceAt(chances(shell, type), share);
}

/** Surfaces where the electron is never found: shells between the peaks, and flat or cone-shaped ones through the nucleus. */
export function nodesOf({ shell, type }: Orbital): { shells: number; through: number } {
  const through = TYPES.indexOf(type);
  return { shells: shell - through - 1, through };
}

export interface Look {
  x: number;
  y: number;
  z: number;
  /** Sign of the wave there. */
  sign: 1 | -1;
}

/** `count` looks at the atom: where the electron was found each time. */
export function looks({ shell, type, shape }: Orbital, count: number, random: () => number): Look[] {
  const sums = chances(shell, type);
  const total = sums.at(-1)!;
  const angular = SHAPES[type][shape]!.at;
  const direction = () => {
    const z = 2 * random() - 1;
    const angle = 2 * Math.PI * random();
    const flat = Math.sqrt(1 - z * z);
    return [flat * Math.cos(angle), flat * Math.sin(angle), z] as const;
  };
  let highest = 0;
  for (let i = 0; i < 4000; i++) {
    highest = Math.max(highest, angular(...direction()) ** 2);
  }
  return Array.from({ length: count }, () => {
    let way = direction();
    while (random() * highest * 1.02 > angular(...way) ** 2) {
      way = direction();
    }
    const r = distanceAt(sums, random() * total);
    const sign = angular(...way) * radial(shell, type, r) < 0 ? -1 : 1;
    return { x: way[0] * r, y: way[1] * r, z: way[2] * r, sign };
  });
}

export interface Subshell {
  shell: number;
  type: OrbitalType;
  /** Electrons in it. */
  count: number;
}

/** The subshells of the first 36 elements in the order they fill. */
export const LADDER: Omit<Subshell, 'count'>[] = [
  { shell: 1, type: 's' },
  { shell: 2, type: 's' },
  { shell: 2, type: 'p' },
  { shell: 3, type: 's' },
  { shell: 3, type: 'p' },
  { shell: 4, type: 's' },
  { shell: 3, type: 'd' },
  { shell: 4, type: 'p' },
];
export const LAST_ON_LADDER = 36;

function electronsOf(element: Element): Map<string, number> {
  const core = /^\[(\w+)\]/.exec(element.config)?.[1];
  const found = core ? electronsOf(elementOf(core)) : new Map<string, number>();
  for (const [, name, count] of element.config.matchAll(/(\d[spdf])(\d+)/g)) {
    found.set(name!, Number(count));
  }
  return found;
}

/** How the electrons of an atom spread over the ladder. */
export function fillOf(element: Element): Subshell[] {
  const electrons = electronsOf(element);
  return LADDER.map(({ shell, type }) => ({ shell, type, count: electrons.get(`${shell}${type}`) ?? 0 }));
}

/** Electrons per box: first one each, then the second (Hund's rule). */
export function boxesOf({ type, count }: Omit<Subshell, 'shell'>): (0 | 1 | 2)[] {
  const boxes = SHAPES[type].length;
  return SHAPES[type].map((_, i) => (count > boxes + i ? 2 : count > i ? 1 : 0));
}

/** The subshell the last electron went into, and whether another one gave an electron for it. */
export function newestOf(element: Element, before?: Element): { type: OrbitalType; moved: boolean } {
  const now = fillOf(element);
  const old = before && fillOf(before);
  const change = now.map(({ count }, i) => count - (old?.[i]!.count ?? 0));
  return { type: now[change.findIndex((one) => one > 0)]!.type, moved: change.some((one) => one < 0) };
}
