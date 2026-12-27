# ADR-002: Own UI library `Sl*`

- **Status:** accepted
- **Date:** 2026-12-26

## Context

Class strings repeated in many components drift apart, and each copy needs its own accessibility fixes. A component framework brings a look and API that is not ours and is hard to change.

## Decision

1. The app's controls come from `src/shared/ui/` (`SlButton`, `SlInput`, `SlDialog` …), thin Vue components on top of daisyUI 5 classes and the theme colours.
2. Outside the library there are no raw `<button>`/`<input>`/`<select>`/`<textarea>` and no daisyUI component classes; inside, each kind of control has one base component the others build on.
3. Small components, one job each; texts come in through props or slots; the library imports nothing from the app.
4. Colours only from the two themes in `src/app/styles.css`, never hex or palette colours in components.
5. Every library component has a Storybook story next to it.
6. `test/unit/uiLibrary.test.ts` enforces the rules.

## Consequences

- One place to fix a control's look or accessibility.
- A missing building block means adding a component first – slower once, faster every time after.
