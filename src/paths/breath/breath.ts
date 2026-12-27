import type { Subject } from '@/topics/topics';
import air from './air.json';

export type StationId = 'air' | 'lungs' | 'alveolus' | 'haemoglobin' | 'cell' | 'acid' | 'voice';
export type PartId =
  | 'nitrogen'
  | 'argon'
  | 'oxygen'
  | 'carbonDioxide'
  | 'lungs'
  | 'diaphragm'
  | 'alveolus'
  | 'vessel'
  | 'mitochondrion'
  | 'water'
  | 'carbonicAcid'
  | 'bicarbonate'
  | 'proton'
  | 'sound';
export type NameOf = (part: PartId) => string;

export interface Station {
  subject: Subject;
  /** The topic that goes deeper here. */
  topic: string;
  /** Partial pressures in kPa. A gas always moves to where its own pressure is lower. */
  oxygen: number;
  carbonDioxide: number;
}

const KPA = 0.133322;
function pressures(place: keyof typeof air.millimetresOfMercury) {
  const { oxygen, carbonDioxide } = air.millimetresOfMercury[place];
  return { oxygen: oxygen * KPA, carbonDioxide: carbonDioxide * KPA };
}

export const STATION: Record<StationId, Station> = {
  air: { subject: 'physics', topic: 'planets', ...pressures('outside') },
  lungs: { subject: 'biology', topic: 'body', ...pressures('alveolus') },
  alveolus: { subject: 'biology', topic: 'blood', ...pressures('alveolus') },
  haemoglobin: { subject: 'chemistry', topic: 'elements', ...pressures('arteries') },
  cell: { subject: 'biology', topic: 'cell', ...pressures('tissue') },
  acid: { subject: 'chemistry', topic: 'acids', ...pressures('tissue') },
  // the last air of a breath comes from the alveoli
  voice: { subject: 'physics', topic: 'waves', ...pressures('alveolus') },
};
/** What a full bar stands for, in kPa. */
export const MOST = STATION.air.oxygen;

/** What an adult at rest breathes in `hours`; everything but the breaths in litres. */
export function breathing(hours: number) {
  const minutes = hours * 60;
  const breaths = minutes * air.breathsPerMinute;
  return {
    breaths,
    air: breaths * air.litresPerBreath,
    oxygen: minutes * air.oxygenLitresPerMinute,
    carbonDioxide: minutes * air.carbonDioxideLitresPerMinute,
  };
}

/** Seconds for one breath. */
export const BREATH = 60 / air.breathsPerMinute;
/** The share of a breath that goes into breathing in. */
export const INHALE = 0.4;
/** How full the lungs are after `seconds` (0 breathed out, 1 breathed in); breathing out takes longer. */
export function fullness(seconds: number): number {
  const share = (seconds / BREATH) % 1;
  const angle = share < INHALE ? share / INHALE : 1 + (share - INHALE) / (1 - INHALE);
  return (1 - Math.cos(Math.PI * angle)) / 2;
}
export const breathesOut = (seconds: number) => (seconds / BREATH) % 1 >= INHALE;

export type Flat = [x: number, y: number];
/** The atoms of the reaction, always the same six; bonds are pairs of their indexes. */
export const ATOMS = ['C', 'O', 'O', 'O', 'H', 'H'] as const;
/** Three pictures of CO₂ + H₂O ⇌ H₂CO₃ ⇌ HCO₃⁻ + H⁺, lengths in Å. */
export const PICTURES: { at: Flat[]; bonds: [number, number][] }[] = [
  {
    at: [
      [-1.2, 0],
      [-1.2, 1.16],
      [-1.2, -1.16],
      [1.3, 0.1],
      [1.9, 0.86],
      [1.9, -0.66],
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [3, 4],
      [3, 5],
    ],
  },
  {
    at: [
      [-0.2, 0],
      [-0.8, 1.04],
      [-0.88, -1.17],
      [1.14, 0],
      [1.46, 0.92],
      [-0.3, -1.95],
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [3, 4],
      [2, 5],
    ],
  },
  {
    at: [
      [-0.7, 0.1],
      [-1.32, 1.18],
      [-1.32, -0.98],
      [0.64, 0.1],
      [0.96, 1.02],
      [1.9, -1.2],
    ],
    bonds: [
      [0, 1],
      [0, 2],
      [0, 3],
      [3, 4],
    ],
  },
];
/** Which picture is due after `seconds`: 0 to 2 and back, resting at each. */
export function pictureAt(seconds: number): number {
  const REST = 0.6;
  const way = (seconds / 3.2) % 4;
  const step = Math.floor(way);
  const move = Math.max(0, (way - step - REST) / (1 - REST));
  const there = step + move * move * (3 - 2 * move);
  return there <= 2 ? there : 4 - there;
}
