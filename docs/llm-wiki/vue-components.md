---
title: Vue components
sources: [https://vuejs.org/style-guide/, https://vueuse.org/functions.html, src/shared/ui/SlButton.vue, src/home/HomePage.vue, src/settings/settings.ts]
updated: 2026-12-26
---

# Vue components

Vue 3.5, `<script setup lang="ts">`, Composition API only.
General rules: skill `vue-best-practices`. This page adds what is specific here.

## Structure

- Section order: `<script setup>`, then `<template>`, then `<style>` (rarely needed: use classes).
- One job per component. A page only composes parts and reads like a table of contents (`src/home/HomePage.vue`).
- A list item with its own actions is its own component.
- Stateful logic goes into a composable next to its concern; pure calculation into a plain `.ts` file of the feature.
- No logic in templates beyond one simple expression. Name it with a `computed`.
- Use the `Sl*` library (see [UI and styling](ui-and-styling.md)) instead of raw controls or repeated class strings.

## Props and events

- Type with `defineProps<{ … }>()` and `defineEmits<{ … }>()`. Destructure props with defaults (Vue 3.5 reactive destructure), as in `src/shared/ui/SlButton.vue`.
- Props down, events up. Never change a prop.
- Pass what the component shows, not a whole object it could dig through.
- Two-way contracts use `defineModel`.

## VueUse first

Before writing a listener, timer, media query, observer or storage code by hand, use the matching helper from `@vueuse/core`.

| Need | Use |
| --- | --- |
| DOM/window event | `useEventListener` |
| Light/dark, OS preference | `useColorMode` (`src/settings/settings.ts`) |
| Timeout / interval | `useTimeoutFn` / `useIntervalFn` |
| Click outside, Escape | `onClickOutside`, `onKeyStroke` |
| Cleanup that may run outside a component | `tryOnScopeDispose` |
| Deep or debounced watch | `watchDeep`, `watchDebounced` |
| Size, visibility, media query | `useElementSize`, `useIntersectionObserver`, `useMediaQuery` |

- Vue itself first where it has the API: `useTemplateRef`, `useId`, `defineModel`.

## Templates

- `v-for` always has a stable `:key` from the data (the record id).
- Never `v-if` and `v-for` on the same element: filter in a `computed`.
- Never `v-html` with user, file or network text.
- Icons are decorative (`aria-hidden`); the button carries the name.

## Testing hooks

Tests find elements by role and visible text; a `data-testid` only where neither works.
