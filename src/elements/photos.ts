import slugs from './photos.json';

/**
 * Photographs of the elements by Jurii, from images-of-elements.com, under CC BY 3.0. The licence
 * asks for a link to the element's page there, which `ElementPhoto.vue` shows beside the picture;
 * `photos/CREDITS.md` lists them all. One import per file, so a page fetches only the one it shows.
 */
const FILES = import.meta.glob<{ default: string }>('./photos/*.webp', { query: '?url' });
const SLUGS = slugs as Record<string, string>;

export interface Photo {
  /** The URL of the picture, once it is fetched. */
  src: string;
  /** The page it came from, which the licence asks us to link to. */
  from: string;
}

/** The picture of an element, or undefined when there is none: the synthetic ones have no photograph. */
export async function photoOf(symbol: string): Promise<Photo | undefined> {
  const slug = SLUGS[symbol];
  const file = FILES[`./photos/${symbol}.webp`];
  if (!slug || !file) {
    return undefined;
  }
  return { src: (await file()).default, from: `https://images-of-elements.com/${slug}.php` };
}

/** Whether an element has a photograph at all, without fetching it. */
export function hasPhoto(symbol: string): boolean {
  return symbol in SLUGS;
}
