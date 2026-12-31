import type { Entry, KindId } from './entries';

/** The letters the filter offers; '#' catches a name that starts with none of them. */
export const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/** How many entries fit on one page. */
export const PER_PAGE = 60;

export interface Query {
  /** Matched against the name and the note; empty matches everything. */
  search: string;
  /** A letter, or 'all'. */
  letter: string;
  kind: KindId | 'all';
  /** Counted from 1. */
  page: number;
  /** The name as the reader sees it; it decides the letter and the order. */
  nameOf: (entry: Entry) => string;
}

export interface Found {
  all: Entry[];
  page: Entry[];
  pages: number;
  /** How many of each kind match, before the letter and the kind are applied. */
  counts: Record<KindId | 'all', number>;
}

/** The first letter of a name, in upper case; anything that is no letter counts as '#'. */
export function letterOf(name: string): string {
  const first = name.trim().charAt(0).toUpperCase();
  return /\p{Letter}/u.test(first) ? first : '#';
}

/** Filters, sorts by name and cuts out the page. */
export function browse(entries: readonly Entry[], query: Query): Found {
  const wanted = query.search.trim().toLowerCase();
  const matches = (entry: Entry) => !wanted || `${query.nameOf(entry)} ${entry.note ?? ''}`.toLowerCase().includes(wanted);
  const searched = entries.filter(matches);
  const counts = { all: searched.length } as Record<KindId | 'all', number>;
  for (const entry of searched) {
    counts[entry.kind] = (counts[entry.kind] ?? 0) + 1;
  }
  const all = searched
    .filter(
      (entry) =>
        (query.kind === 'all' || entry.kind === query.kind) && (query.letter === 'all' || letterOf(query.nameOf(entry)) === query.letter),
    )
    .toSorted((one, other) => query.nameOf(one).localeCompare(query.nameOf(other)));
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const page = Math.min(Math.max(1, query.page), pages);
  return { all, page: all.slice((page - 1) * PER_PAGE, page * PER_PAGE), pages, counts };
}

/** Groups the entries of a page under their letter, in the order they come. */
export function byLetter(entries: readonly Entry[], nameOf: (entry: Entry) => string): { letter: string; entries: Entry[] }[] {
  const groups: { letter: string; entries: Entry[] }[] = [];
  for (const entry of entries) {
    const letter = letterOf(nameOf(entry));
    const last = groups.at(-1);
    if (last?.letter === letter) {
      last.entries.push(entry);
    } else {
      groups.push({ letter, entries: [entry] });
    }
  }
  return groups;
}

/** The letters any entry starts with, so the filter can grey the rest out. */
export const lettersIn = (entries: readonly Entry[], nameOf: (entry: Entry) => string) =>
  new Set(entries.map((entry) => letterOf(nameOf(entry))));
