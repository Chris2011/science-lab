import data from './materials.json';

/** Wavelengths in nanometres with the colour a screen shows for them. */
export const COLORS = [
  { id: 'violet', length: 420, color: '#a06bff' },
  { id: 'blue', length: 470, color: '#4d9bff' },
  { id: 'green', length: 530, color: '#45e07a' },
  { id: 'yellow', length: 589, color: '#ffe45c' },
  { id: 'orange', length: 610, color: '#ffab3d' },
  { id: 'red', length: 660, color: '#ff5b55' },
] as const;
export type Wavelength = (typeof COLORS)[number]['length'];

export const MATERIALS = ['air', 'water', 'glass', 'diamond'] as const;
export type MaterialId = (typeof MATERIALS)[number];

/** How much slower light is in a material than in a vacuum. Without a colour: yellow light. */
export function indexOf(material: MaterialId, length: Wavelength = 589): number {
  // air is 1.0003, which no picture shows
  return material === 'air' ? 1 : data[material][length];
}

export interface Crossing {
  /** Angle to the normal behind the surface in degrees; `null` when all light is reflected. */
  angle: number | null;
  /** Share of the light that is thrown back, 0–1. */
  reflected: number;
}

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;

/** Light meets a surface: law of Snell for the way, Fresnel for the share (average of both polarisations). */
export function cross(angle: number, from: number, to: number): Crossing {
  const sine = (from / to) * Math.sin(rad(angle));
  if (sine > 1) {
    return { angle: null, reflected: 1 };
  }
  const [a, b] = [Math.cos(rad(angle)), Math.sqrt(1 - sine * sine)];
  const across = (from * a - to * b) / (from * a + to * b);
  const along = (from * b - to * a) / (from * b + to * a);
  return { angle: deg(Math.asin(sine)), reflected: (across * across + along * along) / 2 };
}

/** From this angle on nothing gets through; `null` when light always does. */
export function limitAngle(from: number, to: number): number | null {
  return from > to ? deg(Math.asin(to / from)) : null;
}

export interface Picture {
  /** Distance behind the lens; negative = in front of it, where light only seems to come from. */
  distance: number;
  /** Size compared to the object; negative = upside down. */
  size: number;
}

/** Where a thin lens makes the picture of an object. `null`: the light leaves parallel, there is none. */
export function pictureOf(object: number, focal: number): Picture | null {
  if (object === focal) {
    return null;
  }
  const distance = (object * focal) / (object - focal);
  return { distance, size: -distance / object };
}

export type LensCase = 'smaller' | 'same' | 'bigger' | 'none' | 'magnifier' | 'spread';
export function caseOf(object: number, focal: number): LensCase {
  if (focal < 0) {
    return 'spread';
  }
  if (object <= focal) {
    return object === focal ? 'none' : 'magnifier';
  }
  return object === 2 * focal ? 'same' : object > 2 * focal ? 'smaller' : 'bigger';
}

export type Point = readonly [x: number, y: number];

const minus = ([ax, ay]: Point, [bx, by]: Point): Point => [ax - bx, ay - by];
const dot = ([ax, ay]: Point, [bx, by]: Point) => ax * bx + ay * by;

/**
 * The way of one ray through a body with straight sides in air. `corners` run around the body.
 * Returns the points where it turns and a last one `far` away. It follows the strongest part of the light only.
 */
export function trace(start: Point, direction: Point, corners: Point[], index: number, far: number): Point[] {
  const points = [start];
  const length = Math.hypot(...direction);
  let way: Point = [direction[0] / length, direction[1] / length];
  let at = start;
  let inside = false;
  for (let turns = 0; turns < 12; turns++) {
    let hit: { distance: number; side: Point } | undefined;
    for (const [i, corner] of corners.entries()) {
      const side = minus(corners[(i + 1) % corners.length]!, corner);
      const cut = way[0] * side[1] - way[1] * side[0];
      const [dx, dy] = minus(corner, at);
      const distance = (dx * side[1] - dy * side[0]) / cut;
      const share = (dx * way[1] - dy * way[0]) / cut;
      if (distance > 1e-6 && share >= 0 && share <= 1 && distance < (hit?.distance ?? Infinity)) {
        hit = { distance, side };
      }
    }
    if (!hit) {
      break;
    }
    at = [at[0] + way[0] * hit.distance, at[1] + way[1] * hit.distance];
    points.push(at);
    const size = Math.hypot(...hit.side);
    let normal: Point = [hit.side[1] / size, -hit.side[0] / size];
    if (dot(normal, way) > 0) {
      normal = [-normal[0], -normal[1]];
    }
    const ratio = inside ? index : 1 / index;
    const head = -dot(normal, way);
    const rest = 1 - ratio * ratio * (1 - head * head);
    if (rest < 0) {
      way = [way[0] + 2 * head * normal[0], way[1] + 2 * head * normal[1]];
      continue;
    }
    const push = ratio * head - Math.sqrt(rest);
    way = [ratio * way[0] + push * normal[0], ratio * way[1] + push * normal[1]];
    inside = !inside;
  }
  points.push([at[0] + way[0] * far, at[1] + way[1] * far]);
  return points;
}

/** Direction of the last piece of a way against the first one, in degrees. */
export function turnOf(points: Point[]): number {
  const angle = (from: Point, to: Point) => Math.atan2(to[1] - from[1], to[0] - from[0]);
  return deg(angle(points.at(-2)!, points.at(-1)!) - angle(points[0]!, points[1]!));
}
