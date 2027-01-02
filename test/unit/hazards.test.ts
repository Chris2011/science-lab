import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { ELEMENTS } from '@/elements/elements';
import de from '@/hazards/de.json';
import en from '@/hazards/en.json';
import { hazardOf, isHazardous } from '@/hazards/hazards';
import { PICTOGRAMS } from '@/hazards/pictograms';

const SYMBOLS_OF_ELEMENTS = new Set(ELEMENTS.map((one) => one.symbol));

test('every hazard record belongs to a real element', () => {
  for (const { symbol } of ELEMENTS) {
    const hazard = hazardOf(symbol);
    if (hazard) {
      expect(SYMBOLS_OF_ELEMENTS.has(symbol), symbol).toBe(true);
    }
  }
});

test('every code used has a text in both languages', () => {
  for (const { symbol } of ELEMENTS) {
    const hazard = hazardOf(symbol);
    if (!hazard) {
      continue;
    }
    for (const code of hazard.hazards) {
      expect(en.hazards.h, `${symbol} ${code}`).toHaveProperty(code);
      expect(de.hazards.h, `${symbol} ${code}`).toHaveProperty(code);
    }
    for (const code of hazard.precautions) {
      expect(en.hazards.p, `${symbol} ${code}`).toHaveProperty(code);
      expect(de.hazards.p, `${symbol} ${code}`).toHaveProperty(code);
    }
  }
});

test('every pictogram used is one we have, and all nine are named', () => {
  for (const { symbol } of ELEMENTS) {
    for (const id of hazardOf(symbol)?.pictograms ?? []) {
      expect(PICTOGRAMS, `${symbol} ${id}`).toContain(id);
    }
  }
  for (const id of PICTOGRAMS) {
    expect(en.hazards.pictogram, id).toHaveProperty(id);
    expect(de.hazards.pictogram, id).toHaveProperty(id);
  }
});

test('the official artwork of all nine pictograms is in the repository', async () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const folder = join(here, '..', '..', 'src', 'hazards', 'pictograms');
  const credits = await readFile(join(folder, 'CREDITS.md'), 'utf8');
  for (const id of PICTOGRAMS) {
    const file = await readFile(join(folder, `${id}.svg`), 'utf8');
    expect(file, id).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 719\.7 719\.7">/);
    // The regulated colours: the red of the border and the black of the symbol.
    expect(file, id).toContain('#ff1a25');
    expect(file, id).toContain('#000000');
    expect(credits, id).toContain(`\`${id}.svg\``);
  }
});

test('a classified element carries a signal word, an unclassified one does not', () => {
  for (const { symbol } of ELEMENTS) {
    const hazard = hazardOf(symbol);
    if (!hazard) {
      continue;
    }
    if (hazard.hazards.length > 0) {
      expect(hazard.signal, symbol).toMatch(/^(danger|warning)$/);
    } else {
      expect(hazard.signal, symbol).toBeNull();
      expect(hazard.pictograms, symbol).toHaveLength(0);
    }
  }
});

test('the elements known to be dangerous are marked as such', () => {
  // a spot check against what the classification has to say
  for (const symbol of ['F', 'Cl', 'Na', 'Hg', 'P', 'U']) {
    expect(isHazardous(symbol), symbol).toBe(true);
    expect(hazardOf(symbol)?.signal, symbol).toBe('danger');
  }
  // gold is on record and explicitly not classified
  expect(hazardOf('Au')).toBeDefined();
  expect(isHazardous('Au')).toBe(false);
  // the synthetic ones have no record at all
  expect(hazardOf('Og')).toBeUndefined();
});

test('chlorine carries the classification it is known for', () => {
  const chlorine = hazardOf('Cl')!;
  expect(chlorine.pictograms).toContain('GHS06');
  expect(chlorine.hazards).toContain('H331');
  expect(chlorine.precautions.length).toBeGreaterThan(0);
});

test('no text is left over for a code nothing uses', () => {
  const used = new Set<string>();
  for (const { symbol } of ELEMENTS) {
    const hazard = hazardOf(symbol);
    for (const code of hazard?.hazards ?? []) {
      used.add(`h.${code}`);
    }
    for (const code of hazard?.precautions ?? []) {
      used.add(`p.${code}`);
    }
  }
  for (const code of Object.keys(en.hazards.h)) {
    expect(used, `h.${code}`).toContain(`h.${code}`);
  }
  for (const code of Object.keys(en.hazards.p)) {
    expect(used, `p.${code}`).toContain(`p.${code}`);
  }
});
