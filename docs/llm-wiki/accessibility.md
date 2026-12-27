---
title: Accessibility
sources: [https://www.w3.org/TR/WCAG22/, src/app/App.vue, src/app/styles.css]
updated: 2026-12-26
---

# Accessibility

Target: WCAG 2.2 AA.
General rules: skill `accessibility`.

## Always

- Native elements first: `<button>`, `<a>`, `<input>`, `<dialog>`. ARIA only where no element exists.
- Every control has a name. Icon-only buttons need a label (`label` prop).
- Visible focus: `:focus-visible` outline in `src/app/styles.css`. Never remove it.
- One `h1` per page; the page content sits in `<main id="main">` (`src/app/App.vue`).
- `lang` on `<html>` matches the UI language.
- Respect `prefers-reduced-motion` (global rule in `src/app/styles.css`).
- Errors: `role="alert"`; other messages `role="status"`.
- Everything works from the keyboard. Drag and drop always has a keyboard or menu alternative.
- Never colour alone: states also have text or an icon.

## Check

- Keyboard only: Tab through the page, open and close dialogs with Enter and Escape.
- 375 px width and 200 % zoom without lost content.
- Lighthouse or axe for the automatic part; a passing score is not conformance.
