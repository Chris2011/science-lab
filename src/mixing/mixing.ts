import type { PictogramId } from '@/hazards/pictograms';
import { atomsIn } from '@/reactions/reactions';
import { type Reagent, reagentOf } from './reagents';

/**
 * What comes out of a reaction. The formula is the real one, the name the one people use where there
 * is one: "water" is a name of its own for H2O, while CaSO4 is just called calcium sulfate. `state`
 * is what the product is at room temperature, which is what makes a reaction visible: a gas bubbles
 * away, a solid falls out of a clear liquid.
 */
export interface Product {
  /** Plain digits, e.g. "H2O". */
  formula: string;
  /** Name and a line about it below `mixing.product.<id>`. */
  id: string;
  state: 'solid' | 'liquid' | 'gas';
  /** True when it stays dissolved rather than being something you can see on its own. */
  dissolved?: boolean;
}

/** What a reaction does that you can see, hear or feel. Texts below `mixing.sign.<id>`. */
export const SIGNS = ['gas', 'heat', 'cold', 'light', 'colour', 'precipitate', 'smell', 'bang'] as const;
export type Sign = (typeof SIGNS)[number];

/**
 * One reaction between two things on the shelf. `amounts` balances it: the two reagents first, then
 * the products, as the smallest whole numbers. A reaction is only in here when it really runs at
 * room temperature in the open, or with the heat a school burner gives.
 */
export interface Mix {
  /** The two reagent ids, in the order the equation is written. */
  between: [string, string];
  products: Product[];
  /** Left side first: reagent one, reagent two, then one per product. */
  amounts: number[];
  signs: Sign[];
  /**
   * How much care it needs. `safe` is a demonstration anyone may watch, `care` wants goggles and a
   * fume hood, `danger` is the kind that hurts people who try it at home.
   */
  risk: 'safe' | 'care' | 'danger';
  /** Shown with a dangerous mix, from the same set the element pages use. */
  pictograms?: PictogramId[];
  /** True when heat has to be put in before anything happens. */
  needsHeat?: boolean;
  /**
   * A third reactant that is not on the shelf because it comes with one of the two: the water a lye
   * or an acid is dissolved in, where that water is consumed rather than standing by as the solvent.
   * It stands in the equation like any other reactant, so the atoms still add up on both sides.
   */
  alsoNeeds?: { formula: string; amount: number };
}

const w: Product = { formula: 'H2O', id: 'water', state: 'liquid' };
const h2: Product = { formula: 'H2', id: 'hydrogen', state: 'gas' };
const co2: Product = { formula: 'CO2', id: 'carbonDioxide', state: 'gas' };
const nacl: Product = { formula: 'NaCl', id: 'salt', state: 'solid', dissolved: true };

/**
 * The reactions the bench knows. Every pair on the shelf either appears here or honestly says that
 * nothing happens, so a reader is never left guessing whether the app simply does not know.
 */
export const MIXES: Mix[] = [
  // --- the classic neutralisations: an acid and a base make a salt and water ---
  {
    between: ['hydrochloricAcid', 'causticSoda'],
    products: [nacl, w],
    amounts: [1, 1, 1, 1],
    signs: ['heat'],
    risk: 'care',
  },
  {
    between: ['hydrochloricAcid', 'ammoniaWater'],
    products: [{ formula: 'NH4Cl', id: 'ammoniumChloride', state: 'solid', dissolved: true }],
    amounts: [1, 1, 1],
    signs: ['heat', 'smell'],
    risk: 'care',
  },
  {
    between: ['sulfuricAcid', 'causticSoda'],
    products: [{ formula: 'Na2SO4', id: 'sodiumSulfate', state: 'solid', dissolved: true }, w],
    amounts: [1, 2, 1, 2],
    signs: ['heat'],
    risk: 'care',
  },
  {
    between: ['vinegar', 'causticSoda'],
    products: [{ formula: 'C2H3NaO2', id: 'sodiumAcetate', state: 'solid', dissolved: true }, w],
    amounts: [1, 1, 1, 1],
    signs: ['heat'],
    risk: 'safe',
  },
  {
    between: ['hydrochloricAcid', 'limewater'],
    products: [{ formula: 'CaCl2', id: 'calciumChloride', state: 'solid', dissolved: true }, w],
    amounts: [2, 1, 1, 2],
    signs: ['heat'],
    risk: 'care',
  },

  // --- acid on carbonate: the fizzing everyone knows from baking ---
  {
    between: ['vinegar', 'bakingSoda'],
    products: [{ formula: 'C2H3NaO2', id: 'sodiumAcetate', state: 'solid', dissolved: true }, w, co2],
    amounts: [1, 1, 1, 1, 1],
    signs: ['gas', 'cold'],
    risk: 'safe',
  },
  {
    between: ['hydrochloricAcid', 'bakingSoda'],
    products: [nacl, w, co2],
    amounts: [1, 1, 1, 1, 1],
    signs: ['gas'],
    risk: 'care',
  },
  {
    between: ['hydrochloricAcid', 'limestone'],
    products: [{ formula: 'CaCl2', id: 'calciumChloride', state: 'solid', dissolved: true }, w, co2],
    amounts: [2, 1, 1, 1, 1],
    signs: ['gas'],
    risk: 'care',
  },
  {
    between: ['vinegar', 'limestone'],
    products: [{ formula: 'C4H6CaO4', id: 'calciumAcetate', state: 'solid', dissolved: true }, w, co2],
    amounts: [2, 1, 1, 1, 1],
    signs: ['gas'],
    risk: 'safe',
  },

  // --- metal and acid: hydrogen comes off ---
  {
    between: ['hydrochloricAcid', 'zinc'],
    products: [{ formula: 'ZnCl2', id: 'zincChloride', state: 'solid', dissolved: true }, h2],
    amounts: [2, 1, 1, 1],
    signs: ['gas', 'heat'],
    risk: 'care',
  },
  {
    between: ['hydrochloricAcid', 'magnesium'],
    products: [{ formula: 'MgCl2', id: 'magnesiumChloride', state: 'solid', dissolved: true }, h2],
    amounts: [2, 1, 1, 1],
    signs: ['gas', 'heat'],
    risk: 'care',
  },
  {
    between: ['hydrochloricAcid', 'iron'],
    products: [{ formula: 'FeCl2', id: 'ironChloride', state: 'solid', dissolved: true }, h2],
    amounts: [2, 1, 1, 1],
    signs: ['gas'],
    risk: 'care',
  },
  {
    between: ['hydrochloricAcid', 'aluminium'],
    products: [{ formula: 'AlCl3', id: 'aluminiumChloride', state: 'solid', dissolved: true }, h2],
    amounts: [6, 2, 2, 3],
    signs: ['gas', 'heat'],
    risk: 'care',
  },
  {
    between: ['sulfuricAcid', 'zinc'],
    products: [{ formula: 'ZnSO4', id: 'zincSulfate', state: 'solid', dissolved: true }, h2],
    amounts: [1, 1, 1, 1],
    signs: ['gas', 'heat'],
    risk: 'care',
  },
  {
    between: ['nitricAcid', 'copper'],
    products: [
      { formula: 'Cu(NO3)2', id: 'copperNitrate', state: 'solid', dissolved: true },
      { formula: 'NO2', id: 'nitrogenDioxide', state: 'gas' },
      w,
    ],
    amounts: [4, 1, 1, 2, 2],
    signs: ['gas', 'colour', 'heat'],
    risk: 'danger',
    pictograms: ['GHS03', 'GHS05', 'GHS06'],
  },

  // --- the alkali metals in water: the demonstration everyone remembers ---
  {
    between: ['water', 'sodium'],
    products: [{ formula: 'NaOH', id: 'causticSoda', state: 'solid', dissolved: true }, h2],
    amounts: [2, 2, 2, 1],
    signs: ['gas', 'heat', 'light'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS05'],
  },
  {
    between: ['water', 'potassium'],
    products: [{ formula: 'KOH', id: 'potassiumHydroxide', state: 'solid', dissolved: true }, h2],
    amounts: [2, 2, 2, 1],
    signs: ['gas', 'heat', 'light', 'bang'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS05'],
  },
  {
    between: ['water', 'calcium'],
    products: [{ formula: 'Ca(OH)2', id: 'slakedLime', state: 'solid' }, h2],
    amounts: [2, 1, 1, 1],
    signs: ['gas', 'heat'],
    risk: 'care',
  },
  {
    between: ['water', 'quicklime'],
    products: [{ formula: 'Ca(OH)2', id: 'slakedLime', state: 'solid' }],
    amounts: [1, 1, 1],
    signs: ['heat'],
    risk: 'care',
    pictograms: ['GHS05'],
  },

  // --- burning: a fuel and oxygen ---
  {
    between: ['oxygen', 'hydrogen'],
    products: [w],
    amounts: [1, 2, 2],
    signs: ['bang', 'heat', 'light'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS04'],
  },
  {
    between: ['oxygen', 'carbon'],
    products: [co2],
    amounts: [1, 1, 1],
    signs: ['heat', 'light'],
    risk: 'care',
    needsHeat: true,
  },
  {
    between: ['oxygen', 'magnesium'],
    products: [{ formula: 'MgO', id: 'magnesiumOxide', state: 'solid' }],
    amounts: [1, 2, 2],
    signs: ['light', 'heat'],
    risk: 'care',
    needsHeat: true,
    pictograms: ['GHS02'],
  },
  {
    between: ['oxygen', 'sulfur'],
    products: [{ formula: 'SO2', id: 'sulfurDioxide', state: 'gas' }],
    amounts: [1, 1, 1],
    signs: ['smell', 'heat'],
    risk: 'care',
    needsHeat: true,
    pictograms: ['GHS05', 'GHS06'],
  },
  {
    between: ['oxygen', 'alcohol'],
    products: [co2, w],
    amounts: [3, 1, 2, 3],
    signs: ['heat', 'light'],
    risk: 'care',
    needsHeat: true,
    pictograms: ['GHS02'],
  },
  {
    between: ['oxygen', 'sugar'],
    products: [co2, w],
    amounts: [12, 1, 12, 11],
    signs: ['heat', 'light'],
    risk: 'care',
    needsHeat: true,
  },
  {
    between: ['oxygen', 'iron'],
    products: [{ formula: 'Fe2O3', id: 'rust', state: 'solid' }],
    amounts: [3, 4, 2],
    signs: ['colour'],
    risk: 'safe',
  },
  {
    between: ['oxygen', 'copper'],
    products: [{ formula: 'CuO', id: 'copperOxide', state: 'solid' }],
    amounts: [1, 2, 2],
    signs: ['colour'],
    risk: 'safe',
    needsHeat: true,
  },

  {
    between: ['sulfur', 'silver'],
    products: [{ formula: 'Ag2S', id: 'silverSulfide', state: 'solid' }],
    amounts: [1, 2, 1],
    signs: ['colour'],
    risk: 'safe',
  },
  {
    between: ['sulfur', 'iron'],
    products: [{ formula: 'FeS', id: 'ironSulfide', state: 'solid' }],
    amounts: [1, 1, 1],
    signs: ['light', 'heat'],
    risk: 'care',
    needsHeat: true,
  },

  // --- one metal pushes another out of its salt ---
  {
    between: ['copperSulfate', 'iron'],
    products: [
      { formula: 'FeSO4', id: 'ironSulfate', state: 'solid', dissolved: true },
      { formula: 'Cu', id: 'copper', state: 'solid' },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['colour'],
    risk: 'safe',
  },
  {
    between: ['copperSulfate', 'zinc'],
    products: [
      { formula: 'ZnSO4', id: 'zincSulfate', state: 'solid', dissolved: true },
      { formula: 'Cu', id: 'copper', state: 'solid' },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['colour', 'heat'],
    risk: 'safe',
  },
  {
    between: ['silverNitrate', 'copper'],
    products: [
      { formula: 'Cu(NO3)2', id: 'copperNitrate', state: 'solid', dissolved: true },
      { formula: 'Ag', id: 'silver', state: 'solid' },
    ],
    amounts: [2, 1, 1, 2],
    signs: ['colour', 'precipitate'],
    risk: 'safe',
  },

  // --- two clear liquids, and something falls out ---
  {
    between: ['silverNitrate', 'salt'],
    products: [
      { formula: 'AgCl', id: 'silverChloride', state: 'solid' },
      { formula: 'NaNO3', id: 'sodiumNitrate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['precipitate'],
    risk: 'safe',
  },
  {
    between: ['silverNitrate', 'potassiumIodide'],
    products: [
      { formula: 'AgI', id: 'silverIodide', state: 'solid' },
      { formula: 'KNO3', id: 'potassiumNitrate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['precipitate', 'colour'],
    risk: 'safe',
  },
  {
    between: ['limewater', 'carbonDioxide'],
    products: [{ formula: 'CaCO3', id: 'limestone', state: 'solid' }, w],
    amounts: [1, 1, 1, 1],
    signs: ['precipitate'],
    risk: 'safe',
  },
  {
    between: ['copperSulfate', 'causticSoda'],
    products: [
      { formula: 'Cu(OH)2', id: 'copperHydroxide', state: 'solid' },
      { formula: 'Na2SO4', id: 'sodiumSulfate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 2, 1, 1],
    signs: ['precipitate', 'colour'],
    risk: 'safe',
  },

  // --- the ones that make a poisonous gas: shown, because not knowing is worse ---
  {
    between: ['bleach', 'hydrochloricAcid'],
    products: [nacl, { formula: 'Cl2', id: 'chlorine', state: 'gas' }, w],
    amounts: [1, 2, 1, 1, 1],
    signs: ['gas', 'smell', 'colour'],
    risk: 'danger',
    pictograms: ['GHS03', 'GHS05', 'GHS06', 'GHS09'],
  },
  {
    between: ['bleach', 'vinegar'],
    products: [
      { formula: 'C2H3NaO2', id: 'sodiumAcetate', state: 'solid', dissolved: true },
      { formula: 'HClO', id: 'hypochlorousAcid', state: 'liquid', dissolved: true },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['smell'],
    risk: 'danger',
    pictograms: ['GHS05', 'GHS06'],
  },
  {
    between: ['bleach', 'ammoniaWater'],
    products: [
      { formula: 'NH2Cl', id: 'chloramine', state: 'gas' },
      { formula: 'NaOH', id: 'causticSoda', state: 'solid', dissolved: true },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['gas', 'smell'],
    risk: 'danger',
    pictograms: ['GHS06', 'GHS09'],
  },
  {
    between: ['chlorine', 'hydrogen'],
    products: [{ formula: 'HCl', id: 'hydrogenChloride', state: 'gas' }],
    amounts: [1, 1, 2],
    signs: ['bang', 'light', 'smell'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS05', 'GHS06'],
  },
  {
    between: ['chlorine', 'sodium'],
    products: [{ formula: 'NaCl', id: 'salt', state: 'solid' }],
    amounts: [1, 2, 2],
    signs: ['light', 'heat'],
    risk: 'danger',
    pictograms: ['GHS05', 'GHS06'],
  },

  // --- concentrated sulfuric acid takes the water out of things ---
  {
    between: ['sulfuricAcid', 'sugar'],
    products: [
      { formula: 'C', id: 'carbon', state: 'solid' },
      { formula: 'H2O', id: 'water', state: 'liquid', dissolved: true },
    ],
    amounts: [0, 1, 12, 11],
    signs: ['heat', 'colour', 'gas'],
    risk: 'danger',
    pictograms: ['GHS05'],
  },

  // --- water takes things up without changing them into anything new ---
  {
    between: ['water', 'carbonDioxide'],
    products: [{ formula: 'H2CO3', id: 'carbonicAcid', state: 'liquid', dissolved: true }],
    amounts: [1, 1, 1],
    signs: [],
    risk: 'safe',
  },

  // --- what the peroxide does ---
  {
    between: ['hydrogenPeroxide', 'potassiumIodide'],
    products: [w, { formula: 'O2', id: 'oxygen', state: 'gas' }],
    amounts: [2, 0, 2, 1],
    signs: ['gas', 'heat'],
    risk: 'care',
  },

  // --- the kitchen acids: weaker than the laboratory ones, and they do the same things ---
  {
    between: ['citricAcid', 'bakingSoda'],
    products: [{ formula: 'C6H5Na3O7', id: 'sodiumCitrate', state: 'solid', dissolved: true }, w, co2],
    amounts: [1, 3, 1, 3, 3],
    signs: ['gas', 'cold'],
    risk: 'safe',
  },
  {
    between: ['citricAcid', 'limestone'],
    products: [{ formula: 'C12H10Ca3O14', id: 'calciumCitrate', state: 'solid', dissolved: true }, w, co2],
    amounts: [2, 3, 1, 3, 3],
    signs: ['gas'],
    risk: 'safe',
  },
  {
    between: ['oxalicAcid', 'limewater'],
    products: [{ formula: 'CaC2O4', id: 'calciumOxalate', state: 'solid' }, w],
    amounts: [1, 1, 1, 2],
    signs: ['precipitate'],
    risk: 'care',
    pictograms: ['GHS05', 'GHS06'],
  },
  {
    between: ['phosphoricAcid', 'causticSoda'],
    products: [{ formula: 'Na3PO4', id: 'sodiumPhosphate', state: 'solid', dissolved: true }, w],
    amounts: [1, 3, 1, 3],
    signs: ['heat'],
    risk: 'care',
  },
  {
    between: ['phosphoricAcid', 'limestone'],
    products: [{ formula: 'Ca3P2O8', id: 'calciumPhosphate', state: 'solid' }, w, co2],
    amounts: [2, 3, 1, 3, 3],
    signs: ['gas', 'precipitate'],
    risk: 'care',
  },

  // --- the other strong lye behaves like the first one ---
  {
    between: ['potashLye', 'hydrochloricAcid'],
    products: [{ formula: 'KCl', id: 'potassiumChloride', state: 'solid', dissolved: true }, w],
    amounts: [1, 1, 1, 1],
    signs: ['heat'],
    risk: 'care',
    pictograms: ['GHS05'],
  },
  {
    between: ['potashLye', 'vinegar'],
    products: [{ formula: 'C2H3KO2', id: 'potassiumAcetate', state: 'solid', dissolved: true }, w],
    amounts: [1, 1, 1, 1],
    signs: ['heat'],
    risk: 'care',
  },
  {
    between: ['potashLye', 'aluminium'],
    products: [{ formula: 'KAl(OH)4', id: 'potassiumAluminate', state: 'solid', dissolved: true }, h2],
    amounts: [2, 2, 2, 3],
    signs: ['gas', 'heat'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS05'],
    /** The water of the lye reacts here, it does not merely dissolve: 2 Al + 2 KOH + 6 H2O. */
    alsoNeeds: { formula: 'H2O', amount: 6 },
  },

  // --- washing soda: the mild cousin of caustic soda ---
  {
    between: ['washingSoda', 'hydrochloricAcid'],
    products: [nacl, w, co2],
    amounts: [1, 2, 2, 1, 1],
    signs: ['gas'],
    risk: 'care',
  },
  {
    between: ['washingSoda', 'limewater'],
    products: [
      { formula: 'CaCO3', id: 'limestone', state: 'solid' },
      { formula: 'NaOH', id: 'causticSoda', state: 'solid', dissolved: true },
    ],
    amounts: [1, 1, 1, 2],
    signs: ['precipitate'],
    risk: 'safe',
  },
  {
    between: ['washingSoda', 'copperSulfate'],
    products: [
      { formula: 'CuCO3', id: 'copperCarbonate', state: 'solid' },
      { formula: 'Na2SO4', id: 'sodiumSulfate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['precipitate', 'colour'],
    risk: 'safe',
  },

  // --- the sulfate test, and the poisons that fall out of a clear liquid ---
  {
    between: ['bariumChloride', 'sulfuricAcid'],
    products: [
      { formula: 'BaSO4', id: 'bariumSulfate', state: 'solid' },
      { formula: 'HCl', id: 'hydrogenChloride', state: 'gas', dissolved: true },
    ],
    amounts: [1, 1, 1, 2],
    signs: ['precipitate'],
    risk: 'care',
    pictograms: ['GHS06'],
  },
  {
    between: ['leadNitrate', 'potassiumIodide'],
    products: [
      { formula: 'PbI2', id: 'leadIodide', state: 'solid' },
      { formula: 'KNO3', id: 'potassiumNitrate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 2, 1, 2],
    signs: ['precipitate', 'colour'],
    risk: 'danger',
    pictograms: ['GHS08', 'GHS09'],
  },
  {
    between: ['leadNitrate', 'salt'],
    products: [
      { formula: 'PbCl2', id: 'leadChloride', state: 'solid' },
      { formula: 'NaNO3', id: 'sodiumNitrate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 2, 1, 2],
    signs: ['precipitate'],
    risk: 'danger',
    pictograms: ['GHS08', 'GHS09'],
  },

  // --- the purple salt that takes electrons from almost anything ---
  {
    between: ['potassiumPermanganate', 'hydrochloricAcid'],
    products: [
      { formula: 'MnCl2', id: 'manganeseChloride', state: 'solid', dissolved: true },
      { formula: 'KCl', id: 'potassiumChloride', state: 'solid', dissolved: true },
      { formula: 'Cl2', id: 'chlorine', state: 'gas' },
      w,
    ],
    amounts: [2, 16, 2, 2, 5, 8],
    signs: ['gas', 'colour', 'smell'],
    risk: 'danger',
    pictograms: ['GHS03', 'GHS05', 'GHS06', 'GHS09'],
  },
  {
    between: ['potassiumPermanganate', 'glycerol'],
    products: [{ formula: 'K2CO3', id: 'potash', state: 'solid' }, { formula: 'MnO2', id: 'manganeseDioxide', state: 'solid' }, co2, w],
    amounts: [14, 3, 7, 14, 2, 12],
    signs: ['light', 'heat', 'smell'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS03'],
  },
  {
    between: ['potassiumPermanganate', 'ironSulfate'],
    products: [
      { formula: 'Fe2(SO4)3', id: 'ironSulfateThree', state: 'solid', dissolved: true },
      { formula: 'MnSO4', id: 'manganeseSulfate', state: 'solid', dissolved: true },
      { formula: 'K2SO4', id: 'potassiumSulfate', state: 'solid', dissolved: true },
      w,
    ],
    amounts: [2, 10, 5, 2, 1, 8],
    signs: ['colour'],
    risk: 'care',
    /** The titration is run in acid: without it the manganese stops at brown MnO2 instead. */
    alsoNeeds: { formula: 'H2SO4', amount: 8 },
  },

  // --- carbide and water: the lamp of the old miners ---
  {
    between: ['calciumCarbide', 'water'],
    products: [
      { formula: 'C2H2', id: 'acetylene', state: 'gas' },
      { formula: 'Ca(OH)2', id: 'slakedLime', state: 'solid' },
    ],
    amounts: [1, 2, 1, 1],
    signs: ['gas', 'smell', 'heat'],
    risk: 'danger',
    pictograms: ['GHS02'],
  },
  {
    between: ['acetylene', 'oxygen'],
    products: [co2, w],
    amounts: [2, 5, 4, 2],
    signs: ['light', 'heat'],
    risk: 'danger',
    needsHeat: true,
    pictograms: ['GHS02', 'GHS04'],
  },

  // --- burning the other fuels ---
  {
    between: ['methane', 'oxygen'],
    products: [co2, w],
    amounts: [1, 2, 1, 2],
    signs: ['heat', 'light'],
    risk: 'care',
    needsHeat: true,
    pictograms: ['GHS02', 'GHS04'],
  },
  {
    between: ['methanol', 'oxygen'],
    products: [co2, w],
    amounts: [2, 3, 2, 4],
    signs: ['heat'],
    risk: 'danger',
    needsHeat: true,
    pictograms: ['GHS02', 'GHS06'],
  },
  {
    between: ['glucose', 'oxygen'],
    products: [co2, w],
    amounts: [1, 6, 6, 6],
    signs: ['heat'],
    risk: 'safe',
  },
  {
    between: ['phosphorus', 'oxygen'],
    products: [{ formula: 'P4O10', id: 'phosphorusPentoxide', state: 'solid' }],
    amounts: [4, 5, 1],
    signs: ['light', 'heat', 'smell'],
    risk: 'danger',
    pictograms: ['GHS02', 'GHS05'],
  },

  // --- nitrogen, which hardly reacts with anything ---
  {
    between: ['nitrogen', 'hydrogen'],
    products: [{ formula: 'NH3', id: 'ammonia', state: 'gas' }],
    amounts: [1, 3, 2],
    signs: ['heat'],
    risk: 'care',
    needsHeat: true,
  },
  {
    between: ['nitrogen', 'magnesium'],
    products: [{ formula: 'Mg3N2', id: 'magnesiumNitride', state: 'solid' }],
    amounts: [1, 3, 1],
    signs: ['light', 'heat'],
    risk: 'care',
    needsHeat: true,
  },

  // --- iodine, which stains everything it touches ---
  {
    between: ['iodine', 'aluminium'],
    products: [{ formula: 'AlI3', id: 'aluminiumIodide', state: 'solid' }],
    amounts: [3, 2, 2],
    signs: ['smell', 'heat', 'colour'],
    risk: 'danger',
    pictograms: ['GHS05', 'GHS07'],
  },
  {
    between: ['iodine', 'zinc'],
    products: [{ formula: 'ZnI2', id: 'zincIodide', state: 'solid' }],
    amounts: [1, 1, 1],
    signs: ['heat', 'colour'],
    risk: 'care',
  },
  {
    between: ['iodine', 'potashLye'],
    products: [
      { formula: 'KI', id: 'potassiumIodide', state: 'solid', dissolved: true },
      { formula: 'KIO3', id: 'potassiumIodate', state: 'solid', dissolved: true },
      w,
    ],
    amounts: [3, 6, 5, 1, 3],
    signs: ['colour'],
    risk: 'care',
    pictograms: ['GHS05'],
  },

  // --- the metals further down: they take more to move ---
  {
    between: ['tin', 'hydrochloricAcid'],
    products: [{ formula: 'SnCl2', id: 'tinChloride', state: 'solid', dissolved: true }, h2],
    amounts: [1, 2, 1, 1],
    signs: ['gas'],
    risk: 'care',
  },
  {
    between: ['tin', 'iodine'],
    products: [{ formula: 'SnI4', id: 'tinIodide', state: 'solid' }],
    amounts: [1, 2, 1],
    signs: ['colour', 'heat'],
    risk: 'care',
    needsHeat: true,
  },
  {
    between: ['lead', 'nitricAcid'],
    products: [
      { formula: 'Pb(NO3)2', id: 'leadNitrate', state: 'solid', dissolved: true },
      { formula: 'NO2', id: 'nitrogenDioxide', state: 'gas' },
      w,
    ],
    amounts: [1, 4, 1, 2, 2],
    signs: ['gas', 'colour'],
    risk: 'danger',
    pictograms: ['GHS05', 'GHS06', 'GHS08'],
  },
  {
    between: ['mercury', 'sulfur'],
    products: [{ formula: 'HgS', id: 'mercurySulfide', state: 'solid' }],
    amounts: [1, 1, 1],
    signs: ['colour'],
    risk: 'care',
    pictograms: ['GHS06', 'GHS08'],
  },
  {
    between: ['mercury', 'iodine'],
    products: [{ formula: 'HgI2', id: 'mercuryIodide', state: 'solid' }],
    amounts: [1, 1, 1],
    signs: ['colour'],
    risk: 'danger',
    pictograms: ['GHS06', 'GHS08', 'GHS09'],
  },

  // --- iron's other salt, and what air does to it ---
  {
    between: ['ironSulfate', 'causticSoda'],
    products: [
      { formula: 'Fe(OH)2', id: 'ironHydroxide', state: 'solid' },
      { formula: 'Na2SO4', id: 'sodiumSulfate', state: 'solid', dissolved: true },
    ],
    amounts: [1, 2, 1, 1],
    signs: ['precipitate', 'colour'],
    risk: 'safe',
  },
  {
    between: ['ironSulfate', 'zinc'],
    products: [
      { formula: 'ZnSO4', id: 'zincSulfate', state: 'solid', dissolved: true },
      { formula: 'Fe', id: 'iron', state: 'solid' },
    ],
    amounts: [1, 1, 1, 1],
    signs: ['colour'],
    risk: 'safe',
  },

  // --- more of the acid-and-metal pattern ---
  {
    between: ['sulfuricAcid', 'iron'],
    products: [{ formula: 'FeSO4', id: 'ironSulfate', state: 'solid', dissolved: true }, h2],
    amounts: [1, 1, 1, 1],
    signs: ['gas'],
    risk: 'care',
  },
  {
    between: ['sulfuricAcid', 'magnesium'],
    products: [{ formula: 'MgSO4', id: 'magnesiumSulfate', state: 'solid', dissolved: true }, h2],
    amounts: [1, 1, 1, 1],
    signs: ['gas', 'heat'],
    risk: 'care',
  },
  {
    between: ['vinegar', 'magnesium'],
    products: [{ formula: 'C4H6MgO4', id: 'magnesiumAcetate', state: 'solid', dissolved: true }, h2],
    amounts: [2, 1, 1, 1],
    signs: ['gas'],
    risk: 'safe',
  },
  {
    between: ['citricAcid', 'magnesium'],
    products: [{ formula: 'C12H10Mg3O14', id: 'magnesiumCitrate', state: 'solid', dissolved: true }, h2],
    amounts: [2, 3, 1, 3],
    signs: ['gas'],
    risk: 'safe',
  },
];

/** A pair as a key, so the order they were dragged in does not matter. */
const keyOf = (one: string, other: string) => [one, other].toSorted().join('+');
const BY_PAIR = new Map(MIXES.map((mix) => [keyOf(...mix.between), mix]));

/**
 * What happens when these two meet, or undefined when they do nothing. A reagent dragged onto itself
 * is not a mix: pouring water into water leaves water.
 */
export function mixOf(one: string, other: string): Mix | undefined {
  return one === other ? undefined : BY_PAIR.get(keyOf(one, other));
}

/** Everything on the shelf that reacts with this one, so the bench can point the next step out. */
export function partnersOf(id: string): string[] {
  return MIXES.flatMap(({ between: [one, other] }) => (one === id ? [other] : other === id ? [one] : []));
}

/** The equation as it is written, with the numbers in front: "2 Na + 2 H2O → 2 NaOH + H2". */
export interface Term {
  /** Left out when it is 1, as chemists leave it out. */
  amount: number;
  formula: string;
}

export function equationOf(mix: Mix): { left: Term[]; right: Term[] } {
  const [one, other] = mix.between;
  const left = [reagentOf(one)!, reagentOf(other)!]
    .map((reagent, i) => ({ amount: mix.amounts[i]!, formula: reagent.formula }))
    // a catalyst stands above the arrow rather than in the equation, so it has no number
    .filter(({ amount }) => amount > 0);
  if (mix.alsoNeeds) {
    left.push({ ...mix.alsoNeeds });
  }
  const right = mix.products.map((product, i) => ({ amount: mix.amounts[2 + i]!, formula: product.formula }));
  return { left, right };
}

/**
 * Whether the equation really balances: the same atoms on both sides. Nothing in the app depends on
 * this at run time – it is what the unit test checks every entry with, so a typo in a formula or a
 * number cannot quietly teach a reader something false.
 */
export function balances(mix: Mix): boolean {
  const { left, right } = equationOf(mix);
  const count = (terms: Term[]) => {
    const atoms: Record<string, number> = {};
    for (const { amount, formula } of terms) {
      // brackets as in Ca(OH)2: multiply what is inside by what follows the bracket
      for (const [, inner, times] of formula.matchAll(/\(([^)]+)\)(\d*)/g)) {
        for (const [symbol, n] of Object.entries(atomsIn(inner!))) {
          atoms[symbol] = (atoms[symbol] ?? 0) + n * Number(times || 1) * amount;
        }
      }
      for (const [symbol, n] of Object.entries(atomsIn(formula.replaceAll(/\([^)]+\)\d*/g, '')))) {
        atoms[symbol] = (atoms[symbol] ?? 0) + n * amount;
      }
    }
    return atoms;
  };
  const before = count(left);
  const after = count(right);
  const symbols = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...symbols].every((symbol) => (before[symbol] ?? 0) === (after[symbol] ?? 0));
}

/** The reagents a mix is between, for the view. */
export function reagentsOf(mix: Mix): [Reagent, Reagent] {
  return [reagentOf(mix.between[0])!, reagentOf(mix.between[1])!];
}
