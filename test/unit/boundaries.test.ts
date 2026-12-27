// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Package by feature (docs/adr/001-package-by-feature.md, docs/llm-wiki/project-conventions.md):
 * - `src/shared/` is generic and imports no feature,
 * - the UI library `src/shared/ui/` imports nothing from the app, not even other shared code,
 * - layer folders (`components/`, `utils/` …) do not exist, and barrels exist only at public boundaries.
 */
const SRC = join(import.meta.dirname, '../../src');
const IMPORT = /^\s*import\s[^'"]*['"]([^'"]+)['"]/gm;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return files(path);
    }
    return /\.(ts|vue|svelte|astro)$/.test(entry.name) ? [path] : [];
  });
}

function violations(folder: string, allowed: (spec: string) => boolean): string[] {
  return files(join(SRC, folder)).flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(IMPORT)]
      .map(([, spec]) => spec!)
      .filter((spec) => !allowed(spec))
      .map((spec) => `${relative(SRC, file)} imports ${spec}`),
  );
}

const FEATURES = readdirSync(SRC, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== 'shared')
  .map((e) => e.name);

describe('import boundaries', () => {
  it('shared code imports no feature', () => {
    expect(violations('shared', (spec) => !spec.startsWith('@/') || spec.startsWith('@/shared/'))).toEqual([]);
  });

  it('the UI library imports nothing from the app', () => {
    expect(violations('shared/ui', (spec) => !spec.startsWith('@/') && !spec.startsWith('../'))).toEqual([]);
  });

  it('no layer folders and no barrels inside features', () => {
    const layerFolders = ['core', 'components', 'composables', 'views', 'utils', 'ui', 'helpers'].filter((d) => FEATURES.includes(d));
    const barrels = FEATURES.flatMap((f) => files(join(SRC, f)))
      .filter((file) => /[\\/]index\.ts$/.test(file))
      .map((file) => relative(SRC, file));
    expect({ layerFolders, barrels }).toEqual({ layerFolders: [], barrels: [] });
  });
});
