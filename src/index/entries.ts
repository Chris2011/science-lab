import { ELEMENTS } from '@/elements/elements';
import { SUBSTANCES } from '@/substances/substances';
import { EXERCISES, PATHS, TOPICS } from '@/topics/topics';

/** What an entry of the register is; the texts differ per kind, so each carries its own key. */
export const KINDS = ['topic', 'path', 'substance', 'element', 'exercise'] as const;
export type KindId = (typeof KINDS)[number];

export interface Entry {
  /** Unique over all kinds, as two kinds can share an id. */
  key: string;
  kind: KindId;
  /** The i18n key of the name the reader sees. */
  nameKey: string;
  /** Shown beside the name: a formula, a symbol, or nothing. */
  note?: string;
  path: string;
}

/** Every page of the app that is worth looking up, in no particular order. */
export const ENTRIES: Entry[] = [
  ...TOPICS.map(({ id, path }): Entry => ({ key: `topic:${id}`, kind: 'topic', nameKey: `topics.${id}.title`, path })),
  ...PATHS.map(({ id, path }): Entry => ({ key: `path:${id}`, kind: 'path', nameKey: `topics.${id}.title`, path })),
  ...SUBSTANCES.map(({ id, formula }): Entry => ({
    key: `substance:${id}`,
    kind: 'substance',
    nameKey: `substance.${id}.name`,
    note: formula,
    path: `/chemistry/inside/${id}`,
  })),
  ...ELEMENTS.map(({ symbol }): Entry => ({
    key: `element:${symbol}`,
    kind: 'element',
    nameKey: `element.name.${symbol}`,
    note: symbol,
    path: `/chemistry/elements/${symbol}`,
  })),
  ...EXERCISES.map(({ id, path }): Entry => ({ key: `exercise:${id}`, kind: 'exercise', nameKey: `topics.exercise.${id}`, path })),
];
