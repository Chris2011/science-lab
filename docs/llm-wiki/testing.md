---
title: Testing
sources: [vitest.config.ts, test/unit/boundaries.test.ts, test/unit/uiLibrary.test.ts]
updated: 2026-12-26
---

# Testing

General rules: skill `vue-testing-best-practices`.

## What runs where

| Kind | Tool | Files | Covers |
| --- | --- | --- | --- |
| Unit | Vitest 5, happy-dom, `@vue/test-utils` | `test/unit/*.test.ts` | pure logic, state, components; guard tests |
| Browser | Playwright with the installed Chrome, desktop and 375 px | `test/e2e/*.spec.ts` | real flows through the UI |

`npm run test` must be green before a change is done; the browser tests run in CI on every push and must be green there.

## Guard tests

| Test | Guards |
| --- | --- |
| `test/unit/boundaries.test.ts` | package by feature: shared imports no feature, the UI library imports nothing, no layer folders, no barrels inside features |
| `test/unit/uiLibrary.test.ts` | no raw controls or daisyUI classes outside `src/shared/ui/`; one base component per control |
| `test/unit/translations.test.ts` | `de.json` has exactly the keys of `en.json` |

## Rules

- Test behaviour through the public API: what the user sees and does (text, roles, clicks), what a function returns. Do not reach into private fields. Example: `test/unit/home.test.ts`.
- Every bug fix gets a test that fails without the fix.
- Every `AppError` code a function can return has a test that checks the code.
- Pure functions get table-style tests (`it.each`).
- Library components with behaviour get a component test with `@vue/test-utils` (`mount`, `trigger`, `emitted`).
- Tests find elements by role and visible text first, `data-testid` second. Never by CSS classes.
- Each phase of the master plan adds at least one browser test for its main flow.
