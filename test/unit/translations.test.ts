// @vitest-environment node
import { describe, expect, it } from 'vitest';

/** English is the source; German has exactly the same keys and placeholders (docs/llm-wiki/project-conventions.md). */
const files = import.meta.glob<object>('../../src/**/{en,de,names.en,names.de}.json', { eager: true, import: 'default' });
const pairs = Object.keys(files)
  .filter((path) => path.endsWith('en.json'))
  .map((path) => ({ path, en: files[path]!, de: files[path.replace(/en\.json$/, 'de.json')] }));

function texts(messages: object, prefix = ''): [key: string, text: string][] {
  return Object.entries(messages).flatMap(([key, value]): [string, string][] =>
    typeof value === 'object' && value !== null ? texts(value, `${prefix}${key}.`) : [[`${prefix}${key}`, String(value)]],
  );
}
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([name]) => name).toSorted();

describe('translations', () => {
  it('finds the texts of the features', () => {
    expect(pairs.length).toBeGreaterThan(9);
  });

  it.each(pairs)('$path has the same keys and placeholders in German', ({ en, de }) => {
    const german = new Map(texts(de ?? {}));
    expect([...german.keys()].toSorted()).toEqual(
      texts(en)
        .map(([key]) => key)
        .toSorted(),
    );
    const different = texts(en).filter(([key, text]) => placeholders(text).join() !== placeholders(german.get(key)!).join());
    expect(different).toEqual([]);
  });

  it.each(pairs)('$path uses no characters with a meaning in vue-i18n', ({ en, de }) => {
    expect([...texts(en), ...texts(de!)].filter(([, text]) => /[@|$]/.test(text))).toEqual([]);
  });
});
