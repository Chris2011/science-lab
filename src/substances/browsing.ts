import type { Substance } from './substances';

/** How many fit on one page of the list. */
export const PER_PAGE = 24;
/** The letters the filter offers; "all" stands for no filter. */
export const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/**
 * The three states of matter and the three ways between them, plus what falls apart before it melts.
 * `melting` and `boiling` are the points themselves, where both forms stand side by side: at 0 °C
 * water is ice and water at once, and only more heat moves it on.
 */
export const STATES = ['solid', 'melting', 'liquid', 'boiling', 'gas', 'sublimating', 'decomposed'] as const;
export type StateId = (typeof STATES)[number];
/** The three that a substance simply is; the others are a point or a change. */
export const PLAIN_STATES = ['solid', 'liquid', 'gas'] as const;

/** How near a temperature has to be to a point to count as being at it, in °C. */
const AT_THE_POINT = 0.5;
const near = (celsius: number, point: number) => Math.abs(celsius - point) <= AT_THE_POINT;

/**
 * What the substance is at that temperature, in °C. A substance whose melting and boiling point are the
 * same goes straight from solid to gas, as dry ice does: that is sublimation.
 */
export function stateAt({ melts, boils, decomposes }: Substance, celsius: number): StateId {
  if (decomposes !== undefined && celsius >= decomposes) {
    return 'decomposed';
  }
  if (melts === null) {
    // nothing is known about melting: it is taken as a solid until it falls apart
    return 'solid';
  }
  const sublimes = boils !== null && boils <= melts;
  if (near(celsius, melts)) {
    return sublimes ? 'sublimating' : 'melting';
  }
  if (celsius < melts) {
    return 'solid';
  }
  if (boils === null) {
    return 'liquid';
  }
  if (near(celsius, boils)) {
    return 'boiling';
  }
  return celsius > boils ? 'gas' : 'liquid';
}

/** Whether it never is a liquid at normal pressure, but goes straight from solid to gas. */
export const sublimates = ({ melts, boils }: Substance) => melts !== null && boils !== null && boils <= melts;
/** Room temperature, the state people mean when they name a substance. */
export const ROOM = 20;

export interface Found {
  /** The ones that match, over all pages. */
  all: Substance[];
  /** The ones on the page that is open. */
  page: Substance[];
  /** How many pages there are, at least one. */
  pages: number;
}

export interface Query {
  /** Matched against the name and the formula; empty matches everything. */
  search: string;
  /** A letter of the alphabet, or 'all'. */
  letter: string;
  /** What it is at room temperature, or 'all'. */
  state: StateId | 'all';
  /** Counted from 1. */
  page: number;
  /** The name as the reader sees it, which decides the letter and the order. */
  nameOf: (substance: Substance) => string;
}

/** Filters, sorts by name and cuts the page out. */
export function browse(substances: readonly Substance[], query: Query): Found {
  const wanted = query.search.trim().toLowerCase();
  const all = substances
    .filter((one) => {
      const name = query.nameOf(one);
      if (wanted && !`${name} ${one.formula}`.toLowerCase().includes(wanted)) {
        return false;
      }
      if (query.letter !== 'all' && !name.toUpperCase().startsWith(query.letter)) {
        return false;
      }
      if (query.state === 'all') {
        return true;
      }
      // the filter offers the three plain states; a substance at its point counts as the one before it
      const now = stateAt(one, ROOM);
      const plain = now === 'melting' ? 'solid' : now === 'boiling' || now === 'sublimating' ? 'liquid' : now;
      return plain === query.state;
    })
    .toSorted((one, other) => query.nameOf(one).localeCompare(query.nameOf(other)));
  const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const page = Math.min(Math.max(1, query.page), pages);
  return { all, page: all.slice((page - 1) * PER_PAGE, page * PER_PAGE), pages };
}

/** The letters that any substance starts with, so the filter can grey out the rest. */
export function lettersIn(substances: readonly Substance[], nameOf: (substance: Substance) => string): Set<string> {
  return new Set(substances.map((one) => nameOf(one).charAt(0).toUpperCase()));
}
