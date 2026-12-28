import { elementOf } from '@/elements/elements';
import type { Subject } from '@/topics/topics';
import iron from './iron.json';

export type StationId = 'star' | 'onion' | 'supernova' | 'earth' | 'rust' | 'plant' | 'blood';
export type PartId =
  | 'hydrogen'
  | 'helium'
  | 'carbon'
  | 'oxygen'
  | 'silicon'
  | 'iron'
  | 'neutronStar'
  | 'core'
  | 'mantle'
  | 'crust'
  | 'sea'
  | 'rust'
  | 'root'
  | 'leaf';
export type NameOf = (part: PartId) => string;
/** The colour of iron at every station. */
export const IRON = '#ffb08a';

export interface Station {
  subject: Subject;
  /** The topic that goes deeper here. */
  topic: string;
  /** Grams of iron in a kilogram of what the station shows. */
  iron: number;
}

const IRON_MASS = elementOf('Fe').mass;
const { gramsPerKilogram, supernova, haemoglobin, body } = iron;
/** Iron in a kilogram of blood; nearly all of it sits in haemoglobin. */
const inBlood =
  (haemoglobin.gramsPerLitreOfBlood * haemoglobin.ironAtoms * IRON_MASS) / haemoglobin.gramsPerMole / iron.bloodKilogramsPerLitre;

export const STATION: Record<StationId, Station> = {
  star: { subject: 'physics', topic: 'light', iron: gramsPerKilogram.youngStar },
  onion: { subject: 'chemistry', topic: 'elements', iron: gramsPerKilogram.ironCore },
  supernova: { subject: 'physics', topic: 'energy', iron: (1000 * supernova.ironSolarMasses) / supernova.thrownOutSolarMasses },
  earth: { subject: 'physics', topic: 'planets', iron: gramsPerKilogram.earth },
  rust: { subject: 'chemistry', topic: 'reactions', iron: gramsPerKilogram.crust },
  plant: { subject: 'biology', topic: 'leaf', iron: gramsPerKilogram.dryLeaf },
  blood: { subject: 'biology', topic: 'blood', iron: inBlood },
};

const AVOGADRO = 6.02214076e23;
/** Where the matter of a person of `kilograms` comes from: hydrogen from the Big Bang, nearly all the rest from stars. */
export function originOf(kilograms: number) {
  const grams = kilograms * body.ironGramsPerKilogram;
  const hydrogen = kilograms * body.hydrogenShare;
  return {
    /** g */
    iron: grams,
    ironAtoms: (grams / IRON_MASS) * AVOGADRO,
    /** kg */
    hydrogen,
    fromStars: kilograms - hydrogen,
  };
}

/** Seconds from one collapse to the next. */
export const CYCLE = 9;
const COLLAPSE = 1.2;
/** The star after `seconds`: `star` is its size (1 to 0), `spread` how far its layers have flown (0 to 1). */
export function explosion(seconds: number): { star: number; spread: number } {
  const now = seconds % CYCLE;
  if (now < COLLAPSE) {
    return { star: 1 - (now / COLLAPSE) ** 3, spread: 0 };
  }
  // fast at first, then slower and slower
  return { star: 0, spread: 1 - (1 - (now - COLLAPSE) / (CYCLE - COLLAPSE)) ** 2 };
}
