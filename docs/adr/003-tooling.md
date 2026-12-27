# ADR-003: Tooling – Vue, Vitest, oxlint, oxfmt

- **Status:** accepted
- **Date:** 2026-12-26

## Context

Every project should feel the same: the same commands, the same checks, fast feedback.

## Decision

1. Vite builds and serves. Unit tests: Vitest 5, happy-dom, `@vue/test-utils` (`vitest.config.ts`).
2. TypeScript strict, checked with `npm run typecheck` (`vue-tsc --noEmit`).
3. oxlint lints and oxfmt formats – one fast tool each, configured in `.oxlintrc.json` and `.oxfmtrc.json`.
4. husky + lint-staged fix staged files before each commit.
   The pre-push hook runs lint and the format check.
5. GitHub Actions run the same checks on every push (`.github/workflows/ci.yml`).
6. Playwright runs browser tests in the installed Chrome at desktop width and 375 px.

## Consequences

- `npm run lint`, `format:check`, `typecheck`, `test`, `wiki:lint` and `build` mean the same in every project.
- oxlint has fewer rules than ESLint; a rule we miss is written down in the wiki instead.
