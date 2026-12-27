---
title: Vue reactivity
sources: [https://vuejs.org/guide/essentials/reactivity-fundamentals.html, src/settings/settings.ts]
updated: 2026-12-26
---

# Vue reactivity

## Choosing the primitive

- Primitives (string, number, boolean): `shallowRef`.
- Arrays and objects that are replaced as a whole: `shallowRef`. Deep `ref` only for data edited in place.
- Derive with `computed`; use `watch` only for side effects (saving, a theme on `<html>`).
- Never deep-watch a large document: a deep watch walks all of it on every change. Watch the one value or an event.

## Pinia

General rules: skill `vue-pinia-best-practices`.
- Setup stores (`defineStore('id', () => { … })`) return every piece of state, so devtools see it (`src/settings/settings.ts`).
- Stores hold app state the UI shares. Logic that needs no Vue (parsing, rules) stays in plain functions the store calls, so tests use it directly.
- Never destructure a store without `storeToRefs`: plain destructuring loses reactivity.

## Values that leave the app

Everything stored or sent is plain JSON. Strip Vue proxies first (`toRaw`, or a JSON round trip); never put class instances, functions, `Date`s, Maps or DOM nodes into stored data.
