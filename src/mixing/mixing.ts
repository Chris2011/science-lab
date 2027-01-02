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
