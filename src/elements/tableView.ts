import { type Category, type Element, ELEMENTS, matterAt } from './elements';

/** What the colour (and in 3D the height) of the tiles shows. */
export const VIEWS = ['category', 'matter', 'electronegativity', 'radius', 'ionization', 'melts', 'density'] as const;
export type View = (typeof VIEWS)[number];
type Property = Exclude<View, 'category' | 'matter'>;

export const CATEGORY_COLORS: Record<Category, string> = {
  nonmetal: '#3fb8af',
  noble: '#8a7cf0',
  halogen: '#5fbf4a',
  alkali: '#f0524b',
  alkaline: '#f58a2c',
  metalloid: '#b9a13a',
  postTransition: '#5b9bd9',
  transition: '#e6b62e',
  lanthanide: '#e573b0',
  actinide: '#b56ad6',
};
export const MATTER_COLORS = { solid: '#d99a4e', liquid: '#3a86f0', gas: '#9fd8c0' } as const;
const UNKNOWN = '#8b93a5';
const LOW = [120, 205, 240] as const;
const HIGH = [255, 120, 40] as const;

const isProperty = (view: View): view is Property => view !== 'category' && view !== 'matter';

const maximum = new Map<Property, number>();
for (const view of VIEWS.filter(isProperty)) {
  maximum.set(view, Math.max(...ELEMENTS.map((e) => e[view] ?? 0)));
}

/** 0–1 within the table; `undefined` when the view has no amount or the value is not known. */
export function shareOf(element: Element, view: View): number | undefined {
  if (!isProperty(view) || element[view] === null) {
    return undefined;
  }
  return element[view] / maximum.get(view)!;
}

/** Colour of an amount from 0 (lowest) to 1 (highest). */
export function shareColor(share: number): string {
  return `rgb(${LOW.map((low, i) => Math.round(low + (HIGH[i]! - low) * share)).join(', ')})`;
}

/** `kelvin` only matters for the view "matter". */
export function colorOf(element: Element, view: View, kelvin: number): string {
  if (view === 'category') {
    return CATEGORY_COLORS[element.category];
  }
  if (view === 'matter') {
    const matter = matterAt(kelvin, element.melts, element.boils);
    return matter ? MATTER_COLORS[matter] : UNKNOWN;
  }
  const share = shareOf(element, view);
  return share === undefined ? UNKNOWN : shareColor(share);
}
