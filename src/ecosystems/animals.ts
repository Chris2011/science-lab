import { type BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const COLORS = { grass: '#6fcf6a', hares: '#d9b48a', foxes: '#ff8a3d' } as const;

const ball = (radius: number, [x, y, z]: [number, number, number], [sx, sy, sz]: [number, number, number] = [1, 1, 1]) =>
  new SphereGeometry(radius, 12, 9).scale(sx, sy, sz).translate(x, y, z);
const legs = (height: number, width: number, length: number): BufferGeometry[] =>
  [-1, 1].flatMap((side) =>
    [-1, 1].map((end) => new CylinderGeometry(0.02, 0.018, height, 6).translate(side * width, height / 2, end * length)),
  );

/** Both stand on the ground, look along +z and are one piece each, so that a whole herd is drawn at once. */
export const hareShape = () =>
  mergeGeometries([
    ball(0.1, [0, 0.1, 0], [0.8, 0.9, 1.3]),
    ball(0.065, [0, 0.19, 0.12]),
    ball(0.03, [-0.03, 0.29, 0.09], [0.6, 2.4, 0.6]),
    ball(0.03, [0.03, 0.29, 0.09], [0.6, 2.4, 0.6]),
    ball(0.035, [0, 0.12, -0.14]),
  ]);
export const foxShape = () =>
  mergeGeometries([
    ball(0.12, [0, 0.22, 0], [0.8, 0.8, 1.9]),
    ball(0.09, [0, 0.31, 0.24]),
    new ConeGeometry(0.05, 0.14, 10).rotateX(Math.PI / 2).translate(0, 0.29, 0.36),
    new ConeGeometry(0.035, 0.09, 8).translate(-0.05, 0.41, 0.22),
    new ConeGeometry(0.035, 0.09, 8).translate(0.05, 0.41, 0.22),
    ball(0.07, [0, 0.24, -0.38], [0.9, 0.9, 2.4]),
    ...legs(0.2, 0.06, 0.14),
  ]);
