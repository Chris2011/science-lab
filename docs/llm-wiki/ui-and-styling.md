---
title: UI and styling
sources: [docs/adr/002-own-ui-library.md, src/app/styles.css, src/shared/ui/index.ts, test/unit/uiLibrary.test.ts]
updated: 2026-12-27
---

# UI and styling

Tailwind CSS 4 with **daisyUI 5** (CSS only) and the own library `src/shared/ui/` (`Sl*`), imported from `@/shared/ui` ([ADR-002](../adr/002-own-ui-library.md)). The library imports nothing from the app and knows nothing about Science Lab: texts come in as props or slots.

## The `Sl*` library

| Component | Use for |
| --- | --- |
| `SlButton` | the base button: `variant` default, primary, success, error, ghost, outline, bare; `size` xs–lg; `to` router link, `href` link |
| `SlIconButton` | icon-only button; `label` required (name + tooltip) |
| `SlInput`, `SlTextarea`, `SlSelect`, `SlToggle` | form controls, all `v-model` |
| `SlRange` | slider with visible label and value text |
| `SlChoice` | one of a few options side by side (radio buttons) |
| `SlDialog` | modal on native `<dialog>`, `v-model:open` |
| `SlCard`, `SlAlert`, `SlBadge` | surface; message box (`role` alert for errors, status otherwise); status label |
| `SlEmpty` | empty state: icon, title, one sentence, optional action |
| `SlIcon` | an icon by name from `src/shared/ui/icons.ts`; unknown names fall back to `circle`. Decorative unless `label` is given |

## Rules

- **Outside `src/shared/ui/` there are no raw `<button>`, `<input>`, `<select>`, `<textarea>` and no daisyUI component classes (`btn`, `card`, `menu` …).** `test/unit/uiLibrary.test.ts` fails on one. Missing a building block? Add a `Sl*` component.
- Library components build on one base per control: `SlButton` (every raw `<button>`) and `SlInput` (every raw `<input>`).
- Clickables that only look different use `SlButton` with `variant="bare"`. Anything that navigates is a link, never a button with a click handler.
- Small components, one job each. Controls with a fixed layout take props; add a slot only when a real caller needs free content.
- Classes per prop come from maps with full class names (`VARIANTS[variant]` in `src/shared/ui/SlButton.vue`), never built as `btn-${variant}`: Tailwind only finds full names.
- Icons only through `SlIcon` and the one list in `src/shared/ui/icons.ts`.
- Every library component has a story next to it (`src/shared/ui/SlButton.stories.ts`), one per variant; `npm run storybook` shows both themes. The guard test checks the story exists.

## Colours and themes

- Themes `science-lab-light` and `science-lab-dark` in `src/app/styles.css`; `data-theme` on `<html>` is set by `src/settings/settings.ts`. `dark:` follows the chosen theme.
- Each subject has a pigment: `bg-chemistry`, `bg-biology`, `bg-physics`. An area with one gets `data-theme="science-lab-dark"`, so everything on it stays readable in both themes. `glow` is for things that shine on it.
- Use theme names only: `bg-base-100/200/300`, `text-base-content`, `text-primary`, `text-error` … Never hex or Tailwind palette colours in components. Muted text is `opacity-70`.
- Motion: short and soft, 150–250 ms ease-out; `prefers-reduced-motion` switches it off (`src/app/styles.css`).

## Layout

- Mobile first. Check at 375 px: no horizontal page scroll; wide tables scroll inside their own box.
- Targets at least 24 px (WCAG 2.2 AA), main actions on phones 44 px.
- Nothing may jump: reserve room for messages and details that appear.
