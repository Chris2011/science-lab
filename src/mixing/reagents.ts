import { findSubstance, type Substance } from '@/substances/substances';

/**
 * What stands on the shelf of the mixing bench. These are the bottles of a school laboratory, not the
 * whole substance catalogue: every one of them takes part in at least one reaction below, so dragging
 * two of them together is never a blind guess.
 *
 * A reagent is what you pour, which is not always a pure substance. Hydrochloric acid in a bottle is
 * HCl dissolved in water, and caustic soda is NaOH in water; the formula names what actually reacts.
 * `substance` points at the catalogue entry where there is one, so a reader can look the pure stuff up.
 */
export interface Reagent {
  /** The name and a line about it are in the texts below `reagent.<id>`. */
  id: string;
  /** What reacts, with plain digits, e.g. "H2O". */
  formula: string;
  /** Solid, liquid or gas in the bottle, at room temperature. */
  state: 'solid' | 'liquid' | 'gas';
  /** Colour of the stuff as it stands on the shelf, for the tile. */
  tint: string;
  /** The catalogue entry for the pure substance, where the catalogue has one. */
  substance?: string;
  /** True when the bottle holds it dissolved in water rather than pure. */
  inWater?: boolean;
}

/** Sorted the way a shelf is: water and the everyday things first, then acids, bases, metals, salts, gases. */
export const REAGENTS: Reagent[] = [
  { id: 'water', formula: 'H2O', state: 'liquid', tint: '#3ea6ff', substance: 'water' },
  { id: 'vinegar', formula: 'C2H4O2', state: 'liquid', tint: '#f4e3a1', substance: 'vinegar', inWater: true },
  { id: 'alcohol', formula: 'C2H6O', state: 'liquid', tint: '#e8f4ff', substance: 'alcohol' },
  { id: 'sugar', formula: 'C12H22O11', state: 'solid', tint: '#fff6e6', substance: 'sugar' },
  { id: 'salt', formula: 'NaCl', state: 'solid', tint: '#ffffff', substance: 'salt' },
  { id: 'citricAcid', formula: 'C6H8O7', state: 'solid', tint: '#fdfdf5', substance: 'citricAcid' },
  { id: 'glucose', formula: 'C6H12O6', state: 'solid', tint: '#ffffff', substance: 'glucose' },
  { id: 'glycerol', formula: 'C3H8O3', state: 'liquid', tint: '#f7f7ef', substance: 'glycerol' },
  { id: 'methanol', formula: 'CH4O', state: 'liquid', tint: '#eef6ff', substance: 'methanol' },
  { id: 'isopropanol', formula: 'C3H8O', state: 'liquid', tint: '#eef4fb', substance: 'isopropanol' },
  { id: 'acetone', formula: 'C3H6O', state: 'liquid', tint: '#f2f6fa', substance: 'acetone' },
  { id: 'starch', formula: 'C6H10O5', state: 'solid', tint: '#fbfbf6' },

  { id: 'hydrochloricAcid', formula: 'HCl', state: 'liquid', tint: '#eaf6ff', substance: 'hydrochloricAcid', inWater: true },
  { id: 'sulfuricAcid', formula: 'H2SO4', state: 'liquid', tint: '#f7f3e0', substance: 'sulfuricAcid' },
  { id: 'nitricAcid', formula: 'HNO3', state: 'liquid', tint: '#fff2d6', substance: 'nitricAcid', inWater: true },
  { id: 'causticSoda', formula: 'NaOH', state: 'solid', tint: '#f2f2f2', inWater: true },
  { id: 'limewater', formula: 'Ca(OH)2', state: 'liquid', tint: '#f4fbf4', inWater: true },
  { id: 'ammoniaWater', formula: 'NH3', state: 'liquid', tint: '#eefaf6', substance: 'ammonia', inWater: true },
  { id: 'phosphoricAcid', formula: 'H3PO4', state: 'liquid', tint: '#f6f4ea', substance: 'phosphoricAcid', inWater: true },
  { id: 'oxalicAcid', formula: 'C2H2O4', state: 'solid', tint: '#fafafa', substance: 'oxalicAcid', inWater: true },
  { id: 'potashLye', formula: 'KOH', state: 'solid', tint: '#f1f1ee', inWater: true },
  { id: 'formicAcid', formula: 'CH2O2', state: 'liquid', tint: '#f7f7f0', substance: 'formicAcid', inWater: true },
  { id: 'tartaricAcid', formula: 'C4H6O6', state: 'solid', tint: '#fcfcfa', substance: 'tartaricAcid', inWater: true },
  { id: 'vitaminC', formula: 'C6H8O6', state: 'solid', tint: '#fdfdf8', substance: 'vitaminC', inWater: true },
  { id: 'sodaWater', formula: 'H2CO3', state: 'liquid', tint: '#eaf4fb', inWater: true },

  { id: 'sodium', formula: 'Na', state: 'solid', tint: '#d9d9de', inWater: false },
  { id: 'potassium', formula: 'K', state: 'solid', tint: '#d2d2d8' },
  { id: 'calcium', formula: 'Ca', state: 'solid', tint: '#ddddd6' },
  { id: 'magnesium', formula: 'Mg', state: 'solid', tint: '#d5d5d0' },
  { id: 'aluminium', formula: 'Al', state: 'solid', tint: '#cfd4d8', substance: 'aluminium' },
  { id: 'zinc', formula: 'Zn', state: 'solid', tint: '#bfc6cc' },
  { id: 'iron', formula: 'Fe', state: 'solid', tint: '#a8a9ad', substance: 'iron' },
  { id: 'copper', formula: 'Cu', state: 'solid', tint: '#b87333', substance: 'copper' },
  { id: 'silver', formula: 'Ag', state: 'solid', tint: '#d5d5d5' },
  { id: 'tin', formula: 'Sn', state: 'solid', tint: '#cdd2d4' },
  { id: 'lead', formula: 'Pb', state: 'solid', tint: '#8f949c', substance: 'lead' },
  { id: 'mercury', formula: 'Hg', state: 'liquid', tint: '#c9ccd1', substance: 'mercury' },
  { id: 'nickel', formula: 'Ni', state: 'solid', tint: '#b8bcc0' },
  { id: 'manganese', formula: 'Mn', state: 'solid', tint: '#a9a9ae' },
  { id: 'barium', formula: 'Ba', state: 'solid', tint: '#d6d4c6' },
  { id: 'lithium', formula: 'Li', state: 'solid', tint: '#dcdce0' },

  { id: 'bakingSoda', formula: 'NaHCO3', state: 'solid', tint: '#ffffff' },
  { id: 'limestone', formula: 'CaCO3', state: 'solid', tint: '#f0ece2' },
  { id: 'quicklime', formula: 'CaO', state: 'solid', tint: '#f6f3ea' },
  { id: 'copperSulfate', formula: 'CuSO4', state: 'solid', tint: '#2a7fd4' },
  { id: 'silverNitrate', formula: 'AgNO3', state: 'solid', tint: '#fafafa', inWater: true },
  { id: 'potassiumIodide', formula: 'KI', state: 'solid', tint: '#fcfcf8', inWater: true },
  { id: 'bleach', formula: 'NaClO', state: 'liquid', tint: '#f1f7d8', inWater: true },
  { id: 'hydrogenPeroxide', formula: 'H2O2', state: 'liquid', tint: '#f3fbff', substance: 'hydrogenPeroxide', inWater: true },
  { id: 'washingSoda', formula: 'Na2CO3', state: 'solid', tint: '#fbfbfb', inWater: true },
  { id: 'ironSulfate', formula: 'FeSO4', state: 'solid', tint: '#9fc6a8', inWater: true },
  { id: 'bariumChloride', formula: 'BaCl2', state: 'solid', tint: '#fcfcfc', inWater: true },
  { id: 'leadNitrate', formula: 'Pb(NO3)2', state: 'solid', tint: '#fafaf6', inWater: true },
  { id: 'potassiumPermanganate', formula: 'KMnO4', state: 'solid', tint: '#6b2d6b', inWater: true },
  { id: 'calciumCarbide', formula: 'CaC2', state: 'solid', tint: '#8e8b7e' },
  { id: 'saltpetre', formula: 'KNO3', state: 'solid', tint: '#fbfbfb', inWater: true },
  { id: 'ammoniumChloride', formula: 'NH4Cl', state: 'solid', tint: '#fcfcfc', inWater: true },
  { id: 'sodiumSulfite', formula: 'Na2SO3', state: 'solid', tint: '#f8f8f4', inWater: true },
  { id: 'ironChlorideThree', formula: 'FeCl3', state: 'solid', tint: '#a8761f', inWater: true },
  { id: 'ammoniumDichromate', formula: 'Cr2H8N2O7', state: 'solid', tint: '#d9641e' },
  { id: 'sodiumThiosulfate', formula: 'Na2S2O3', state: 'solid', tint: '#fafaf7', inWater: true },

  { id: 'oxygen', formula: 'O2', state: 'gas', tint: '#bfe3ff', substance: 'oxygen' },
  { id: 'hydrogen', formula: 'H2', state: 'gas', tint: '#e6f2ff' },
  { id: 'carbonDioxide', formula: 'CO2', state: 'gas', tint: '#dfe6ea', substance: 'carbonDioxide' },
  { id: 'chlorine', formula: 'Cl2', state: 'gas', tint: '#dff0a8' },
  { id: 'sulfur', formula: 'S', state: 'solid', tint: '#ebd94f' },
  { id: 'nitrogen', formula: 'N2', state: 'gas', tint: '#d7e3ea', substance: 'nitrogen' },
  { id: 'methane', formula: 'CH4', state: 'gas', tint: '#e4eef2', substance: 'methane' },
  { id: 'acetylene', formula: 'C2H2', state: 'gas', tint: '#e7ecef', substance: 'acetylene' },
  { id: 'iodine', formula: 'I2', state: 'solid', tint: '#4a3355' },
  { id: 'phosphorus', formula: 'P', state: 'solid', tint: '#e8d9a8' },
  { id: 'carbonMonoxide', formula: 'CO', state: 'gas', tint: '#dde3e6', substance: 'carbonMonoxide' },
  { id: 'sulfurDioxide', formula: 'SO2', state: 'gas', tint: '#eeeadb', substance: 'sulfurDioxide' },
  { id: 'hydrogenSulfide', formula: 'H2S', state: 'gas', tint: '#ece9cf', substance: 'hydrogenSulfide' },
  { id: 'silica', formula: 'SiO2', state: 'solid', tint: '#e8e6df', substance: 'silica' },
  { id: 'carbon', formula: 'C', state: 'solid', tint: '#2f2f2f', substance: 'graphite' },
];

const BY_ID = new Map(REAGENTS.map((one) => [one.id, one]));

/** One reagent by its id, or undefined when nothing on the shelf has that id. */
export function reagentOf(id: string): Reagent | undefined {
  return BY_ID.get(id);
}

/** The catalogue entry behind a reagent, so the reader can read on about the pure substance. */
export function substanceBehind(reagent: Reagent): Substance | undefined {
  return reagent.substance === undefined ? undefined : findSubstance(reagent.substance);
}
