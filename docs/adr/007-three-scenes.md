# ADR-007: 3D scenes with Three.js, data from PubChem

- **Status:** accepted
- **Date:** 2026-12-27

## Context

The core idea is to open a thing and zoom in until its atoms show. That needs real 3D shapes, on phones too, and numbers that are right.

## Decision

1. 3D is drawn with Three.js directly, without a Vue wrapper library: scenes are plain functions `(stage) => void`.
2. `src/shared/scene/SceneView.vue` owns renderer, size, pause button, clean-up and the message when WebGL is missing. A feature only fills the scene.
3. Pages load on demand, so Three.js is only fetched by pages that show a scene.
4. Element data and molecule shapes come from PubChem and are stored as JSON in the repository; the app works offline.
5. Every scene has a text next to it that says the same thing, because a canvas is silent for screen readers.

## Consequences

- One place for performance, reduced motion and memory clean-up.
- Three.js is by far the largest chunk (about 600 kB before compression).
- New data means a new JSON entry with its source, never a value from memory.
