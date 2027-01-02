import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { ELEMENTS } from '@/elements/elements';
import { hasPhoto, photoOf } from '@/elements/photos';
import slugs from '@/elements/photos.json';

const FOLDER = join(process.cwd(), 'src/elements/photos');
const onDisk = readdirSync(FOLDER)
  .filter((file) => file.endsWith('.webp'))
  .map((file) => file.replace('.webp', ''));
const credits = readFileSync(join(FOLDER, 'CREDITS.md'), 'utf8');

test('every photo file belongs to a real element', () => {
  const symbols = new Set(ELEMENTS.map((one) => one.symbol));
  for (const name of onDisk) {
    expect(symbols, name).toContain(name);
  }
});

test('the index and the files agree', () => {
  expect(Object.keys(slugs).toSorted()).toEqual(onDisk.toSorted());
});

test('every photo is credited, with the link its licence asks for', () => {
  expect(credits).toContain('Creative Commons Attribution 3.0');
  for (const [symbol, slug] of Object.entries(slugs)) {
    expect(credits, symbol).toContain(`https://images-of-elements.com/${slug}.php`);
    expect(credits, symbol).toContain(`photos/${symbol}.webp`);
  }
});

test('an element without a photo says so rather than guessing at one', async () => {
  // the synthetic ones have never been photographed
  expect(hasPhoto('Og')).toBe(false);
  expect(await photoOf('Og')).toBeUndefined();
  expect(hasPhoto('Cu')).toBe(true);
});

test('a photo carries the page it came from', async () => {
  const photo = await photoOf('Cu');
  expect(photo?.from).toBe('https://images-of-elements.com/copper.php');
  expect(photo?.src).toBeTruthy();
});
