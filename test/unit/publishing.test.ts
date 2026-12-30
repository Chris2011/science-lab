// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');

test('the build takes its base path from BASE_PATH and falls back to the root', () => {
  const config = read('vite.config.ts');
  expect(config).toContain("base: process.env.BASE_PATH || '/'");
  // Tauri, Docker and the dev server all load the app from the root
  expect(config).not.toContain("base: '/science-lab/'");
});

test('the Pages workflow builds with the repository name and serves unknown paths', () => {
  const pages = read('.github/workflows/pages.yml');
  expect(pages).toContain('BASE_PATH: /${{ github.event.repository.name }}/');
  // the router keeps paths in the URL, and Pages has no server that could rewrite them
  expect(pages).toContain('cp dist/index.html dist/404.html');
  expect(pages).toMatch(/pages: write/);
  expect(pages).toMatch(/id-token: write/);
  // every action is pinned to a commit SHA, as in ci.yml
  for (const [, use] of pages.matchAll(/uses: (\S+)/g)) {
    expect(use).toMatch(/@[0-9a-f]{40}$/);
  }
});
