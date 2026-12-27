// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Outside src/shared/ui components use the Sl* library instead of raw controls or daisyUI component classes
 * (docs/llm-wiki/ui-and-styling.md, docs/adr/002-own-ui-library.md). This guard keeps it that way.
 */
const SRC = join(import.meta.dirname, '../../src');
const LIB = join(SRC, 'shared/ui');
const DAISY_CLASS = /class="[^"]*\b(btn|card|badge|kbd|menu|alert|radio|input|join|dock|modal|toggle|select|tabs?)(-[\w-]+)?\b/;
const RAW_ELEMENT = /<(button|input|kbd|select|textarea)\b/;

function componentFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return path === LIB ? [] : componentFiles(path);
    }
    return entry.name.endsWith('.vue') ? [path] : [];
  });
}

describe('UI library usage', () => {
  it('no raw controls or daisyUI classes outside src/shared/ui', () => {
    const offenders = componentFiles(SRC).flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => ({ line, at: `${relative(SRC, file)}:${i + 1}` }))
        .filter(({ line }) => DAISY_CLASS.test(line) || RAW_ELEMENT.test(line))
        .map(({ at, line }) => `${at}  ${line.trim()}`),
    );
    expect(offenders).toEqual([]);
  });

  it('inside the library, buttons and inputs have one base component the others build on', () => {
    // The raw element → the only files that may use it.
    const BASES = [
      { element: '<button', files: ['SlButton.vue', 'SlDialog.vue'], use: 'SlButton (variant="bare" for a different look)' },
      { element: '<input', files: ['SlInput.vue'], use: 'SlInput' },
    ];
    const offenders = readdirSync(LIB)
      .filter((f) => f.endsWith('.vue'))
      .flatMap((file) => {
        const text = readFileSync(join(LIB, file), 'utf8');
        return BASES.filter((b) => !b.files.includes(file) && text.includes(b.element)).map(
          (b) => `${file} has a raw ${b.element}> – use ${b.use}`,
        );
      });
    expect(offenders).toEqual([]);
  });

  it('every library component has a Storybook story', () => {
    const files = readdirSync(LIB);
    const missing = files.filter((f) => f.endsWith('.vue')).filter((f) => !files.includes(f.replace('.vue', '.stories.ts')));
    expect(missing).toEqual([]);
  });
});
