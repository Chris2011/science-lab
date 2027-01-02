import { expect, test } from 'vitest';
import { browse, lettersIn, PER_PAGE, PLAIN_STATES, ROOM, stateAt, STATES, sublimates } from '@/substances/browsing';
import { moleculeAt } from '@/molecules/molecules';
import { loadShapesOf, type Substance, SUBSTANCES, unitOf } from '@/substances/substances';

const nameOf = ({ id }: Substance) => id;
const query = (over: Partial<Parameters<typeof browse>[1]> = {}) => ({
  search: '',
  letter: 'all',
  state: 'all' as const,
  page: 1,
  nameOf,
  ...over,
});

// one file per shape (ADR-010), so warming up all of them takes longer than the default timeout
test('every substance has a shape and sensible temperatures', async () => {
  await loadShapesOf(SUBSTANCES);
  expect(SUBSTANCES.length).toBeGreaterThan(80);
  expect(new Set(SUBSTANCES.map((one) => one.id)).size).toBe(SUBSTANCES.length);
  for (const one of SUBSTANCES) {
    expect(unitOf(one).length, one.id).toBeGreaterThan(0);
    if (one.bond === 'molecule') {
      expect(moleculeAt(one.molecule), one.id).toBeDefined();
    }
    if (one.melts !== null && one.boils !== null) {
      expect(one.boils, one.id).toBeGreaterThanOrEqual(one.melts);
    }
  }
}, 60_000);

test('what a substance is at a temperature', () => {
  const water = SUBSTANCES.find((one) => one.id === 'water')!;
  expect(stateAt(water, -10)).toBe('solid');
  expect(stateAt(water, 20)).toBe('liquid');
  expect(stateAt(water, 120)).toBe('gas');
  // at the point itself both forms stand side by side
  expect(stateAt(water, 0)).toBe('melting');
  expect(stateAt(water, 100)).toBe('boiling');
  expect(stateAt(water, 0.2)).toBe('melting');
  expect(stateAt(water, 2)).toBe('liquid');
  // mercury-like: a metal that is liquid at room temperature is in the list as a liquid
  const oxygen = SUBSTANCES.find((one) => one.id === 'oxygen')!;
  expect(stateAt(oxygen, ROOM)).toBe('gas');
  const iron = SUBSTANCES.find((one) => one.id === 'iron')!;
  expect(stateAt(iron, ROOM)).toBe('solid');
  // sugar falls apart instead of melting
  const sugar = SUBSTANCES.find((one) => one.id === 'sugar')!;
  expect(stateAt(sugar, 200)).toBe('decomposed');
  expect(stateAt(sugar, 20)).toBe('solid');
});

test('some substances never are a liquid: they go straight from solid to gas', () => {
  const dryIce = SUBSTANCES.find((one) => one.id === 'carbonDioxide')!;
  expect(sublimates(dryIce)).toBe(true);
  expect(stateAt(dryIce, -100)).toBe('solid');
  expect(stateAt(dryIce, -78)).toBe('sublimating');
  expect(stateAt(dryIce, 20)).toBe('gas');
  // and none of them is ever reported as a liquid
  for (const one of SUBSTANCES.filter(sublimates)) {
    const states = Array.from({ length: 400 }, (_, i) => stateAt(one, i * 10 - 273));
    expect(states, one.id).not.toContain('liquid');
  }
  expect(SUBSTANCES.filter(sublimates).map((one) => one.id)).toContain('caffeine');
});

test('all three states are there at room temperature', () => {
  const states = new Set(SUBSTANCES.map((one) => stateAt(one, ROOM)));
  for (const state of ['solid', 'liquid', 'gas'] as const) {
    expect(states, state).toContain(state);
  }
  expect(PLAIN_STATES).toHaveLength(3);
  expect(STATES.length).toBeGreaterThan(PLAIN_STATES.length);
});

test('the list filters by letter, by state and by search', () => {
  const all = browse(SUBSTANCES, query());
  expect(all.all).toHaveLength(SUBSTANCES.length);
  expect(all.page).toHaveLength(PER_PAGE);
  expect(all.pages).toBe(Math.ceil(SUBSTANCES.length / PER_PAGE));
  // sorted by the name the reader sees
  expect(all.all.map(nameOf)).toEqual(all.all.map(nameOf).toSorted((a, b) => a.localeCompare(b)));
  const letter = browse(SUBSTANCES, query({ letter: 'W' }));
  expect(letter.all.every((one) => nameOf(one).toUpperCase().startsWith('W'))).toBe(true);
  const gases = browse(SUBSTANCES, query({ state: 'gas' }));
  expect(gases.all.length).toBeGreaterThan(5);
  expect(gases.all.every((one) => stateAt(one, ROOM) === 'gas')).toBe(true);
  // the search looks at the formula too
  expect(browse(SUBSTANCES, query({ search: 'H2O' })).all.map((one) => one.id)).toContain('water');
  expect(browse(SUBSTANCES, query({ search: 'zzz' })).all).toHaveLength(0);
});

test('paging stays inside the pages there are', () => {
  const last = browse(SUBSTANCES, query({ page: 999 }));
  expect(last.page.length).toBeGreaterThan(0);
  expect(last.page.length).toBeLessThanOrEqual(PER_PAGE);
  expect(browse(SUBSTANCES, query({ page: -5 })).page[0]).toEqual(browse(SUBSTANCES, query({ page: 1 })).page[0]);
  // the pages together are the whole list, with nothing twice
  const pages = Array.from({ length: last.pages }, (_, i) => browse(SUBSTANCES, query({ page: i + 1 })).page).flat();
  expect(new Set(pages.map((one) => one.id)).size).toBe(SUBSTANCES.length);
});

test('the letters that can be picked are the ones a substance starts with', () => {
  const letters = lettersIn(SUBSTANCES, nameOf);
  expect(letters.has('W')).toBe(true);
  for (const one of letters) {
    expect(browse(SUBSTANCES, query({ letter: one })).all.length, one).toBeGreaterThan(0);
  }
});
