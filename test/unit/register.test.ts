import { expect, test } from 'vitest';
import { ENTRIES, type Entry, KINDS } from '@/index/entries';
import { browse, byLetter, letterOf, lettersIn, PER_PAGE } from '@/index/register';
import { ELEMENTS } from '@/elements/elements';
import { SUBSTANCES } from '@/substances/substances';
import { EXERCISES, PATHS, TOPICS } from '@/topics/topics';

/** The tests use the key as the name, so they do not depend on the texts. */
const nameOf = (entry: Entry) => entry.nameKey;
const query = (over: Partial<Parameters<typeof browse>[1]> = {}) => ({
  search: '',
  letter: 'all',
  kind: 'all' as const,
  page: 1,
  nameOf,
  ...over,
});

test('the register holds every page of the app, each one once', () => {
  expect(ENTRIES).toHaveLength(TOPICS.length + PATHS.length + SUBSTANCES.length + ELEMENTS.length + EXERCISES.length);
  expect(new Set(ENTRIES.map((one) => one.key)).size).toBe(ENTRIES.length);
  // two kinds may share an id, and the key keeps them apart
  expect(new Set(ENTRIES.map((one) => one.path)).size).toBe(ENTRIES.length);
  for (const kind of KINDS) {
    expect(ENTRIES.filter((one) => one.kind === kind).length, kind).toBeGreaterThan(0);
  }
  for (const entry of ENTRIES) {
    expect(entry.path, entry.key).toMatch(/^\//);
    expect(entry.nameKey, entry.key).not.toBe('');
  }
});

test('the first letter decides the group', () => {
  expect(letterOf('Water')).toBe('W');
  expect(letterOf('  aspirin')).toBe('A');
  expect(letterOf('Östradiol')).toBe('Ö');
  // anything that is no letter goes under the same heading
  expect(letterOf('3D')).toBe('#');
  expect(letterOf('')).toBe('#');
});

test('the list filters by kind, by letter and by search', () => {
  const all = browse(ENTRIES, query());
  expect(all.all).toHaveLength(ENTRIES.length);
  expect(all.page).toHaveLength(PER_PAGE);
  expect(all.all.map(nameOf)).toEqual(all.all.map(nameOf).toSorted((a, b) => a.localeCompare(b)));
  const elements = browse(ENTRIES, query({ kind: 'element' }));
  expect(elements.all).toHaveLength(ELEMENTS.length);
  expect(elements.all.every((one) => one.kind === 'element')).toBe(true);
  // the counts are of the search alone, so the kind buttons keep their numbers while one is picked
  expect(elements.counts.all).toBe(ENTRIES.length);
  expect(elements.counts.element).toBe(ELEMENTS.length);
  expect(browse(ENTRIES, query({ search: 'zzzz' })).all).toHaveLength(0);
});

test('paging stays inside the pages there are and loses nothing', () => {
  const first = browse(ENTRIES, query());
  const pages = Array.from({ length: first.pages }, (_, i) => browse(ENTRIES, query({ page: i + 1 })).page).flat();
  expect(new Set(pages.map((one) => one.key)).size).toBe(ENTRIES.length);
  expect(browse(ENTRIES, query({ page: 999 })).page.length).toBeGreaterThan(0);
  expect(browse(ENTRIES, query({ page: 0 })).page[0]).toEqual(first.page[0]);
});

test('entries are grouped under their letter, each letter once', () => {
  // the i18n keys nearly all begin with the same letter, so the grouping is tested on names of its own.
  // byLetter groups runs of a sorted list, and it is given every match rather than one page of 60,
  // which by now can sit inside a single letter.
  const shown = (entry: Entry) => entry.key.split(':')[1]!;
  const page = browse(ENTRIES, query({ nameOf: shown })).all;
  const groups = byLetter(page, shown);
  expect(groups.length).toBeGreaterThan(1);
  expect(new Set(groups.map((one) => one.letter)).size).toBe(groups.length);
  expect(groups.flatMap((one) => one.entries)).toHaveLength(page.length);
  for (const group of groups) {
    expect(
      group.entries.every((one) => letterOf(shown(one)) === group.letter),
      group.letter,
    ).toBe(true);
  }
});

test('only letters that lead somewhere can be picked', () => {
  for (const letter of lettersIn(ENTRIES, nameOf)) {
    expect(browse(ENTRIES, query({ letter })).all.length, letter).toBeGreaterThan(0);
  }
});
