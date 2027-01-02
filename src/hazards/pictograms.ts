/**
 * The nine GHS hazard pictograms: the official artwork of the UN model regulations, as the
 * Austrian environment ministry publishes it for download, converted from EPS to SVG. The files
 * keep the original geometry, so the red diamond and the black symbol are the regulated shapes
 * rather than a likeness of them. `pictograms/CREDITS.md` records where they came from.
 */
export const PICTOGRAMS = ['GHS01', 'GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09'] as const;
export type PictogramId = (typeof PICTOGRAMS)[number];

/** One import per file, so a page fetches only the pictograms it shows. */
const FILES = import.meta.glob<{ default: string }>('./pictograms/GHS*.svg', { query: '?url' });

/** The URL of one pictogram's artwork, or undefined when the file is missing. */
export async function pictogramOf(id: PictogramId): Promise<string | undefined> {
  const file = FILES[`./pictograms/${id}.svg`];
  return file ? (await file()).default : undefined;
}
