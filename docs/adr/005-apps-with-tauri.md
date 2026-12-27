# ADR-005: Desktop and mobile apps with Tauri 2

- **Status:** accepted
- **Date:** 2026-12-26

## Context

Science Lab should also run as an installed app, without a second code base and without shipping a whole browser (Electron).

## Decision

1. Tauri 2 wraps the same web build in a native window: `src-tauri/` holds the Rust shell (`src/lib.rs`), its settings (`tauri.conf.json`) and permissions (`capabilities/`).
2. Android and iOS use the same shell through the mobile entry point in `src-tauri/src/lib.rs`. `npm run android:init` / `ios:init` create the native projects once in `src-tauri/gen/`; they are committed.
3. The app version lives only in `package.json`; `tauri.conf.json` reads it.
4. The icons are made from `public/icon.svg` with `npm run desktop:icons`; never edit them by hand.
5. Native features come as Tauri plugins, each with its permission added to `capabilities/default.json` – nothing more than the feature needs. The web code checks `'__TAURI_INTERNALS__' in window` before using one, so the browser version keeps working.
6. The content security policy of the app is set in `tauri.conf.json`; widen it only for a real need and say why in the commit.

## Consequences

- One code base for browser and apps; app-only code stays behind the check in rule 5.
- Building the apps needs Rust; Android also Android Studio with SDK and NDK, iOS a Mac with Xcode.
