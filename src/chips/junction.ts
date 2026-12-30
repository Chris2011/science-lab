import { GAP } from './crystal';

/** A diode and an LED: everything for one junction. */
export const MATERIALS = {
  silicon: { gap: GAP, drop: 0.7, colour: null },
  germanium: { gap: 0.67, drop: 0.3, colour: null },
  gallium: { gap: 1.9, drop: 1.9, colour: 650 },
  indium: { gap: 2.25, drop: 2.2, colour: 550 },
  nitride: { gap: 2.7, drop: 3.2, colour: 460 },
} as const;
export type MaterialId = keyof typeof MATERIALS;
export const VOLTS = { min: -5, max: 4, step: 0.05 } as const;
/** mA that the model shows at most. */
export const MOST_CURRENT = 50;
/** eV·nm */
const PLANCK = 1239.84;

/** Light that a junction of this gap sends out, nm; null when the light is infrared or the stuff does not glow. */
export const lightOf = (material: MaterialId) => MATERIALS[material].colour;
export const gapFor = (nanometres: number) => PLANCK / nanometres;

/** kT/q at room temperature, times the ideality of a real diode. */
const THERMAL = 0.0259 * 2;
/** mA at the voltage each material is named for; that is where one says it conducts. */
const AT_DROP = 10;
/** Current in mA through the junction at that voltage (Shockley equation). */
export function currentAt(material: MaterialId, volts: number): number {
  const saturation = AT_DROP / Math.exp(MATERIALS[material].drop / THERMAL);
  return Math.min(MOST_CURRENT, Math.max(-saturation, saturation * (Math.exp(volts / THERMAL) - 1)));
}
/** How wide the zone without carriers is, 0–1: it grows the other way round. */
export const zoneWidth = (material: MaterialId, volts: number) =>
  Math.max(0.1, Math.min(1, 0.45 - (volts - MATERIALS[material].drop) * 0.35));

export type Situation = 'blocks' | 'opens' | 'conducts' | 'glows';
export function situationOf(material: MaterialId, volts: number): Situation {
  const current = currentAt(material, volts);
  if (current < 0.05) {
    return 'blocks';
  }
  if (lightOf(material) && current > 1) {
    return 'glows';
  }
  return current > 5 ? 'conducts' : 'opens';
}
