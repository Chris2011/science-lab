# Architecture decisions

Short records of decisions that shape the code: why it is built this way, so nobody undoes it by accident. One file per decision, numbered, never rewritten – a later ADR supersedes an earlier one and both say so.

## Index

| ADR | Decision | Status |
| --- | --- | --- |
| [001](001-package-by-feature.md) | Package by feature | accepted |
| [002](002-own-ui-library.md) | Own UI library `Sl*` | accepted |
| [003](003-tooling.md) | Tooling: Vue, Vitest, oxlint, oxfmt | accepted |
| [005](005-apps-with-tauri.md) | Desktop and mobile apps with Tauri 2 | accepted |
| [006](006-docker.md) | Docker image with nginx | accepted |
| [007](007-three-scenes.md) | 3D scenes with Three.js, data from PubChem | accepted |
| [008](008-publishing.md) | Published on GitHub Pages, progress stays in the browser for now | accepted |
| [009](009-accounts.md) | Signing in with Supabase, and progress that follows you | accepted |
| [010](010-data-per-page.md) | Substance data fetched per page, not with the app | accepted |
| [011](011-pubchem-search.md) | Searching PubChem live, from the reader's browser | accepted |
| [012](012-hazards-and-photos.md) | Hazard data of our own, photographs of someone else's | accepted, decision 1 superseded by 013 |
| [013](013-official-pictograms.md) | The official GHS pictograms, converted from the published artwork | accepted |

## Template

Copy this into `NNN-short-title.md`, fill it in, add a row to the index.

```markdown
# ADR-NNN: Title

- **Status:** proposed | accepted | superseded by ADR-MMM
- **Date:** YYYY-MM-DD

## Context

What forces the decision: the problem, the constraints, what was tried.

## Decision

What we do, in numbered rules that code and tests can follow.

## Consequences

What gets easier, what gets harder, what to watch for.
```
