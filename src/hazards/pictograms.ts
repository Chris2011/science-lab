/**
 * The nine GHS hazard pictograms, drawn here rather than copied in: a red square standing on its
 * corner with a black symbol inside, as the UN model regulations describe them. Only the eight that
 * any element carries are drawn; GHS01 (exploding bomb) is kept for completeness of the set.
 */
export const PICTOGRAMS = ['GHS01', 'GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09'] as const;
export type PictogramId = (typeof PICTOGRAMS)[number];

/** The black symbol of each pictogram, drawn inside a 100x100 box centred on (50,50). */
export const SYMBOLS: Record<PictogramId, string> = {
  // exploding bomb
  GHS01: 'M50 30l5 11 11-5-5 11 11 5-11 5 5 11-11-5-5 11-5-11-11 5 5-11-11-5 11-5-5-11 11 5z M44 58a11 11 0 1 0 16 0 11 11 0 1 0-16 0z',
  // flame
  GHS02: 'M50 22c3 9-2 13-6 18-5 6-8 11-8 18a14 14 0 0 0 28 0c0-5-2-8-4-12 4 1 6 4 7 8 2-11-5-25-17-32z M50 76h0z',
  // flame over circle
  GHS03: 'M50 24c2 7-2 10-5 14-4 5-6 8-6 13a11 11 0 0 0 22 0c0-4-1-6-3-9 3 1 5 3 5 6 2-9-4-19-13-24z M28 74h44v5H28z',
  // gas cylinder
  GHS04: 'M43 26h14v6h-3v6a14 14 0 0 1 9 13v23a4 4 0 0 1-4 4H41a4 4 0 0 1-4-4V51a14 14 0 0 1 9-13v-6h-3z',
  // corrosion: two tubes pouring, one onto a flat surface, one onto a hand
  GHS05:
    'M22 24l14 6-3 7-14-6z M33 37l6 14 3-1-6-14z M58 24l14 6-3 7-14-6z M69 37l6 14 3-1-6-14z M20 60h32v5H20z M24 65l3 9h22l3-9z M56 66c4-4 9-5 14-4l10 2v4l-9-1 7 4-2 4-10-5-4 2-6-6z',
  // skull and crossbones
  GHS06:
    'M50 24a20 20 0 0 0-20 20c0 7 4 13 9 16v6h22v-6c5-3 9-9 9-16a20 20 0 0 0-20-20z M42 42a5 5 0 1 0 0 1z M58 42a5 5 0 1 0 0 1z M46 56h8l-4-8z M26 74l48-12 2 6-48 12z M28 62l48 12-2 6-48-12z',
  // exclamation mark
  GHS07: 'M46 28h8l-2 30h-4z M50 66a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  // health hazard: a torso with a starburst over the chest
  GHS08:
    'M50 22a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M34 42h32a6 6 0 0 1 6 6v20h-8v12H36V68h-8V48a6 6 0 0 1 6-6z M50 46l4 9 9-3-6 8 6 8-9-3-4 9-4-9-9 3 6-8-6-8 9 3z',
  // environment: a bare dead tree beside water, with a dead fish floating in it
  GHS09:
    'M28 22h5v34h-5z M33 30l10-8 2 4-12 9z M28 34l-9-7-2 4 11 8z M33 44l8-6 2 4-10 7z M16 62h68v5H16z M20 70c7-5 16-5 23 0-7 5-16 5-23 0z M24 71a2 2 0 1 0 0-1z M44 70l8-5v10z M52 72c7-4 15-4 22 0-7 4-15 4-22 0z M70 72a2 2 0 1 0 0-1z',
};
