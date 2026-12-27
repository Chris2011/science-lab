import data from './planets.json';

export type PlanetId = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

export interface Planet {
  id: PlanetId;
  color: string;
  /** 10²⁴ kg */
  mass: number;
  /** km at the equator */
  diameter: number;
  /** m/s² at the surface, for gas planets at 1 bar */
  gravity: number;
  /** Hours from noon to noon. */
  day: number;
  /** Degrees between the axis and the upright of the orbit. */
  tilt: number;
  /** °C on average */
  temperature: number;
  moons: number;
  /** Angles in degrees at the start of 2000, `axis` in astronomical units, `longitudeRate` in degrees per century. */
  orbit: {
    axis: number;
    eccentricity: number;
    inclination: number;
    longitude: number;
    longitudeRate: number;
    perihelion: number;
    node: number;
  };
}

/** Orbits: JPL, approximate positions of the planets, table 1 (good for 1800–2050). Bodies: NASA planetary fact sheet, November 2026. */
export const PLANETS = data as Planet[];

export function planetOf(id: PlanetId): Planet {
  return PLANETS.find((planet) => planet.id === id)!;
}

const RADIANS = Math.PI / 180;
const DAYS_PER_CENTURY = 36525;
const J2000 = Date.UTC(2000, 0, 1, 12);

export const daysOf = (date: Date) => (date.getTime() - J2000) / 86_400_000;
export const dateOf = (days: number) => new Date(J2000 + days * 86_400_000);

/** Length of a year in Earth years: Kepler's third law. */
export function yearOf({ orbit }: Planet): number {
  return orbit.axis ** 1.5;
}

/** Kepler's equation M = E − e·sin E, solved for E with Newton's method. */
function eccentricAnomaly(mean: number, eccentricity: number): number {
  let result = mean + eccentricity * Math.sin(mean);
  for (let i = 0; i < 6; i++) {
    result -= (result - eccentricity * Math.sin(result) - mean) / (1 - eccentricity * Math.cos(result));
  }
  return result;
}

export type Place = [x: number, y: number, z: number];

/** A point of the orbit by its eccentric anomaly, in astronomical units; x and y lie in the plane of Earth's orbit. */
export function orbitPoint({ orbit }: Planet, anomaly: number): Place {
  const x = orbit.axis * (Math.cos(anomaly) - orbit.eccentricity);
  const y = orbit.axis * Math.sqrt(1 - orbit.eccentricity ** 2) * Math.sin(anomaly);
  const turn = (orbit.perihelion - orbit.node) * RADIANS;
  const node = orbit.node * RADIANS;
  const tilt = orbit.inclination * RADIANS;
  const along = x * Math.cos(turn) - y * Math.sin(turn);
  const across = x * Math.sin(turn) + y * Math.cos(turn);
  return [
    along * Math.cos(node) - across * Math.cos(tilt) * Math.sin(node),
    along * Math.sin(node) + across * Math.cos(tilt) * Math.cos(node),
    across * Math.sin(tilt),
  ];
}

/** Where a planet is, `days` after the start of 2000. */
export function placeAt(planet: Planet, days: number): Place {
  const { longitude, longitudeRate, perihelion, eccentricity } = planet.orbit;
  const mean = (longitude + (longitudeRate * days) / DAYS_PER_CENTURY - perihelion) % 360;
  return orbitPoint(planet, eccentricAnomaly(mean * RADIANS, eccentricity));
}
