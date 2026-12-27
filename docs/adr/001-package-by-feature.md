# ADR-001: Package by feature

- **Status:** accepted
- **Date:** 2026-12-26

## Context

Sorting `src/` by layer (`components/`, `composables/`, `views/`, `utils/`, `core/`) spreads one feature over up to five folders, and files such as one big `utils.ts` mix several features. One folder per feature keeps everything that changes together in one place.

## Decision

1. `src/` is organised **by feature**. Each feature is one folder with everything that changes with it: page, components, state, repository, pure helpers.
2. `src/app/startApp.ts` only wires; a feature that needs setup brings its own `start…`/`register…` function.
3. `src/shared/` holds only generic code without a feature of its own (errors, the UI library). It never imports a feature; the UI library imports nothing from the app.
4. Barrels only at public boundaries (`src/shared/ui/index.ts`); everything else imports the file directly.
6. `test/unit/boundaries.test.ts` enforces the rules.

## Consequences

- A change to one feature touches one folder; finding all code of a feature is one directory listing.
- Features may import each other's files; such dependencies are visible in the import path. When two features grow too entangled, rethink the boundary.
