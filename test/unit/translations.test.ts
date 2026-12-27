import { describe, expect, it } from 'vitest';
import de from '@/shared/i18n/de.json';
import en from '@/shared/i18n/en.json';

/** English is the source; German has exactly the same keys (docs/llm-wiki/project-conventions.md). */
function keys(messages: object, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

describe('translations', () => {
  it('de.json has the keys of en.json, no more and no less', () => {
    expect(keys(de).toSorted()).toEqual(keys(en).toSorted());
  });
});
