import data from './hazards.json';
import type { PictogramId } from './pictograms';

/**
 * GHS hazard classification per element, from PubChem's aggregate of notifications to the European
 * Chemicals Agency. It describes the pure element as a laboratory chemical: sodium metal, not the
 * salt on your chips. An element missing here has no classification on record at all, which is the
 * case for the radioactive and the synthetic ones.
 */
export interface Hazard {
  /** null when the element is on record but explicitly not classified as hazardous. */
  signal: 'danger' | 'warning' | null;
  pictograms: PictogramId[];
  /** H codes, keys below `hazards.h`. */
  hazards: string[];
  /** P codes, keys below `hazards.p`. */
  precautions: string[];
}

const HAZARDS = data as unknown as Record<string, Hazard>;

/** What is known about an element; undefined when nothing is on record. */
export function hazardOf(symbol: string): Hazard | undefined {
  return HAZARDS[symbol];
}

/** Elements with a classification, for the table's hazard view. */
export function isHazardous(symbol: string): boolean {
  return (hazardOf(symbol)?.hazards.length ?? 0) > 0;
}
