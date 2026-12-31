---
title: Project conventions
sources: [AGENTS.md, MASTERPLAN.md, docs/adr/001-package-by-feature.md, src/app/startApp.ts, test/unit/boundaries.test.ts]
updated: 2026-12-27
---

# Project conventions

## Where code belongs: package by feature

Code is grouped by **feature**, not by layer ([ADR-001](../adr/001-package-by-feature.md)). There are no `components/`, `composables/`, `views/`, `utils/` or `core/` folders.

| Folder | Holds |
| --- | --- |
| `src/app/` | Bootstrap and `styles.css`; `src/app/startApp.ts` only wires (no logic) |
| `src/app/router.ts` | The routes; each page lives in its feature folder and loads on demand |
| `src/home/` | The start page |
| `src/exercises/` | Generated exercises, one folder per subject: one generator with its check and one view per kind |
| `src/settings/` | App settings (level, language, theme) and clearing the progress |
| `src/index/` | The register from A to Z: one list built from what the other features export |
| `src/offline/` | Registering the service worker |
| `src/account/` | Optional sign-in with Supabase; off unless the build has the keys |
| `src/topics/` | The list of topics and what every topic page shares: `TopicPage`, `LevelText`, `TopicQuiz`, and the solved questions (`progress.ts`, browser storage only) |
| `src/elements/`, `src/orbitals/`, `src/molecules/`, `src/substances/`, `src/bonding/`, `src/reactions/`, `src/acids/`, `src/battery/`, `src/states/`, `src/rates/`, `src/carbon/`, `src/solutions/`, `src/equilibrium/` | Chemistry |
| `src/cell/`, `src/leaf/`, `src/blood/`, `src/body/`, `src/nerves/`, `src/immunity/`, `src/dna/`, `src/protein/`, `src/division/`, `src/heredity/`, `src/evolution/`, `src/ecosystems/`, `src/senses/` | Biology |
| `src/motion/`, `src/planets/`, `src/waves/`, `src/light/`, `src/energy/`, `src/circuit/`, `src/magnets/`, `src/radioactivity/`, `src/sound/`, `src/relativity/`, `src/quantum/`, `src/pressure/` | Physics |
| `src/paths/` | Paths through several subjects, listed in `PATHS` in `src/topics/topics.ts`; their stations reuse the models of the topics. `PathView.vue` shows the stations of any path; a new path gets its own folder such as `breath/` or `stardust/` |
| `src/shared/` | Generic code only: `errors.ts` and the folders below |
| `src/shared/ui/` | The `Sl*` UI library, imported from `@/shared/ui` |
| `src/shared/scene/` | 3D scenes: `SceneView` runs a `SceneSetup` function ([ADR-007](../adr/007-three-scenes.md)); `ZoomView` and `zoomLayers.ts` for a zoom through stages, `stagedZoom.ts` when each stage is one fixed model |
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

- English first. Every visible text is a key in an `en.json`; German sits next to it in `de.json`. Core texts are in `src/shared/i18n/`, a feature keeps its own in its folder and calls `registerTexts` so they load with its page. `test/unit/translations.test.ts` fails on missing or extra keys.
- vue-i18n reads `@` as a linked message: a literal `@` in a text crashes the render. Write `{'@'}`. The same holds for `{`, `}`, `|` and `$`.
- Own words only: no texts, names, logos or icons of other products.

## A new topic

1. Folder in `src/` with the logic as a pure `.ts` file, the page, `en.json` and `de.json`.
2. Entry in `src/topics/topics.ts`, route in `src/app/router.ts`.
3. Texts for all three levels and a quiz; in the quiz texts option `a` is always the right one, the app shuffles.
4. A unit test for the logic.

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
