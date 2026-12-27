---
title: Project conventions
sources: [AGENTS.md, MASTERPLAN.md, docs/adr/001-package-by-feature.md, src/app/startApp.ts, test/unit/boundaries.test.ts]
updated: 2026-12-26
---

# Project conventions

## Where code belongs: package by feature

Code is grouped by **feature**, not by layer ([ADR-001](../adr/001-package-by-feature.md)). There are no `components/`, `composables/`, `views/`, `utils/` or `core/` folders.

| Folder | Holds |
| --- | --- |
| `src/app/` | Bootstrap and `styles.css`; `src/app/startApp.ts` only wires (no logic) |
| `src/app/router.ts` | The routes; each page lives in its feature folder and loads on demand |
| `src/home/` | The start page – an example feature folder |
| `src/settings/` | App settings (theme) |
| `src/shared/` | Generic code only: `errors.ts` and the folders below |
| `src/shared/ui/` | The `Sl*` UI library, imported from `@/shared/ui` |
| `src/shared/i18n/` | vue-i18n setup and the core texts (`en.json`, `de.json`) |
| `src-tauri/` | The app shell for desktop and mobile (Rust, Tauri 2, [ADR-005](../adr/005-apps-with-tauri.md)); no app logic here |
| `Dockerfile`, `docker/`, `compose.yaml` | The production image: build + nginx ([ADR-006](../adr/006-docker.md)) |

Rules:

- A new feature gets a new folder in `src/` with everything that changes with it: page, components, state, repository, pure helpers, its own texts.
- `src/shared/` holds only what has no feature of its own; it never imports a feature. The UI library `src/shared/ui/` imports nothing from the app.
- Features may import each other's files (`@/settings/…`); within a feature, import relatively.
- Barrels only at public boundaries: `src/shared/ui/index.ts`. Everywhere else import the file directly – Vite loads a whole barrel per import in dev, barrels invite circular imports, and a direct path shows where code lives.

`test/unit/boundaries.test.ts` enforces these rules.

## Names

- Components: PascalCase, multi-word. Library components start with `Sl` (`SlButton`).
- Composables and stores `useThing`.
- Never a daisyUI word (`card`, `menu`, `badge` …) in your own class names: `test/unit/uiLibrary.test.ts` reads `board-card` as the daisyUI class. Say `tile` or `item`.

## Texts

- English first. Every visible text is a key in `src/shared/i18n/en.json`; German sits next to it in `de.json`. `test/unit/translations.test.ts` fails on missing or extra keys.
- vue-i18n reads `@` as a linked message: a literal `@` in a text crashes the render. Write `{'@'}`. The same holds for `{`, `}`, `|` and `$`.
- Own words only: no texts, names, logos or icons of other products.

## Hooks and checks

- husky + lint-staged before each commit (oxlint `--fix`, oxfmt on `src/` and `test/`); `.husky/pre-push` runs `npm run lint` and `npm run format:check`.
- Format only with `npm run format` (`src/`, `test/`): `oxfmt .` would rewrite the Markdown front matter of this wiki.
- Scripts take folders, never shell globs (Windows passes `*.ts` through literally).

```bash
npm run lint && npm run format:check && npm run typecheck && npm run test && npm run wiki:lint && npm run build
```

Browser tests (`npm run test:e2e`) run in CI on every push, not locally. Then check the change in the browser at desktop width and at 375 px, and update status and log in `MASTERPLAN.md`.

## App shell

- App logic stays in `src/`; `src-tauri/` only opens the window and adds native plugins. A native feature is used behind `'__TAURI_INTERNALS__' in window`, so the browser version keeps working.
- New native plugin → its permission in `src-tauri/capabilities/default.json`, nothing more than needed.

## Language of the repository

Everything is English: code, comments, commits, UI source texts and all Markdown. `README.md` is for users; setup, structure and rules for developers go to `CONTRIBUTING.md`, which links here.
