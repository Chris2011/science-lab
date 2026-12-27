# Science Lab – working rules

Learn physics, chemistry and biology by looking inside things: zoom from everyday substances down to atoms, at every level.
Stack: Vue 3.5, TS 6, Vite 8, Vitest 5, Tailwind 4, VueUse, oxlint + oxfmt.
Components: own `Sl*` library on daisyUI 5.
Also: vue-router, Pinia, vue-i18n, PWA, Tauri 2 (desktop + Android/iOS), Docker.
Plan, architecture and progress: **[MASTERPLAN.md](MASTERPLAN.md)** – read it before any work. Architecture decisions: **[docs/adr/](docs/adr/README.md)**.
Code rules (clean code, KISS, DRY, YAGNI, SOLID, Vue, UI, accessibility, testing): **[docs/llm-wiki/](docs/llm-wiki/README.md)** – read the relevant pages before writing code (skill `llm-wiki`).

## Each session

1. Take the first open task of the current phase in the "Status" section of the master plan.
   Think it through first and say it in a few lines: goal, options, decision, why.
2. Implement it in small steps; commit after each green step (one-line Conventional Commits message). These must be green: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test`, `npm run wiki:lint`, `npm run build`. Check the UI in the browser (desktop + 375 px).
   Browser tests (`npm run test:e2e`) are written with the change but run in CI on the push, not locally.
3. Add the change to `CHANGELOG.md` (section "Unreleased").
4. Tick the status and add a log line (date, what, notes). Learned a new rule → wiki page + `docs/llm-wiki/log.md`. A decision that shapes the code → new ADR in `docs/adr/`.

## Fixed rules

- Commit size: about 10 files or 400 changed lines (added + deleted) per commit, whichever comes first; new files, tests and docs count. A rule of thumb: what belongs together may go up to 12 files, never more. Split larger work into commits that each run on their own, with an exact file list instead of `git add -A`. Count with `git diff --numstat` and `git status --short` first; if something cannot be split, ask.
- Package by feature, not by layer (ADR-001): everything of a feature in one folder in `src/`. Generic code without a feature in `src/shared/`, which imports no feature. No `components/`, `composables/`, `views/`, `utils/` or `core/` folders (test `test/unit/boundaries.test.ts`).
- Separation of concerns, always: one concern per file/function/component. `src/app/startApp.ts` only wires.
- UI only from `src/shared/ui/` (`Sl*`) and theme colours, no hex colours in components. Outside `src/shared/ui/` no raw `<button>`/`<input>` and no daisyUI classes (test `test/unit/uiLibrary.test.ts`). Small components, one job per component (ADR-002).
- VueUse first: listeners, timers, media queries, observers, click outside etc. through `@vueuse/core` instead of by hand.
- Errors are values: `AppError` with a code and `Result<T>` from `src/shared/errors.ts`.
- English first: all UI texts through vue-i18n; `en.json` is the source, `de.json` sits next to it (test `test/unit/translations.test.ts`).
- All Markdown files in the repository are English. `README.md` is for users; everything for developers goes into `CONTRIBUTING.md`.
- Barrel files only at public boundaries (`src/shared/ui/index.ts`), otherwise import the file directly.
- Own brand only: no names, logos, icons or texts of other products. No code from GPL/AGPL projects.
- New runtime library → name it in `CONTRIBUTING.md` › Dependencies with its licence.
