/** Place along the inner ear, 0 at the inner tip and 1 at the entrance, and the tone it answers to (Greenwood), Hz. */
export const toneAt = (place: number) => 165.4 * (10 ** (2.1 * place) - 0.88);
export const placeOf = (hertz: number) => Math.log10(hertz / 165.4 + 0.88) / 2.1;
export const HEARING = { min: 20, max: 20000 } as const;

export const CELLS = 200;
export const placeOfCell = (i: number) => i / (CELLS - 1);

/** How far the membrane swings at a place, 0–1: the wave grows from the entrance and dies right behind its peak. */
export function swingAt(place: number, hertz: number): number {
  const ahead = place - placeOf(hertz);
  return Math.exp(-((ahead / (ahead > 0 ? 0.11 : 0.035)) ** 2));
}

/** Share of the hair cells near the peak that still work, 0–1. */
export function hears(alive: readonly boolean[], hertz: number): number {
  let [all, left] = [0, 0];
  alive.forEach((works, i) => {
    const weight = swingAt(placeOfCell(i), hertz) ** 4;
    all += weight;
    left += works ? weight : 0;
  });
  return left / all;
}

/** Far too loud: at most places near the peak the hair cells die. */
export const damage = (alive: readonly boolean[], hertz: number, random: () => number): boolean[] =>
  alive.map((works, i) => works && random() > swingAt(placeOfCell(i), hertz) * 0.75);

export type Region = 'deep' | 'middle' | 'high';
export const regionOf = (hertz: number): Region => (hertz < 250 ? 'deep' : hertz < 4000 ? 'middle' : 'high');
