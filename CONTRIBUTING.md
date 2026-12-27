# Contributing to Science Lab

## Setup

Node `^20.19.0 || >=22.12.0`.
For the apps also [Rust](https://rustup.rs) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) of your system.
Android: Android Studio with SDK and NDK (`ANDROID_HOME`, `NDK_HOME`). iOS: a Mac with Xcode.
Docker for the production image.

```bash
npm install
npm run dev
```

| Script | Does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | type check + production build into `dist/` |
| `npm run typecheck` | `vue-tsc --noEmit` |
| `npm run lint` / `lint:fix` | oxlint |
| `npm run format` / `format:check` | oxfmt on `src/` and `test/` |
| `npm run test` / `test:watch` | Vitest unit tests |
| `npm run test:e2e` | Playwright browser tests (installed Chrome; `PW_CHANNEL=chromium` for Playwright's own) |
| `npm run storybook` | the UI library in Storybook |
| `npm run wiki:lint` | checks `docs/llm-wiki/` |
| `npm run desktop` / `desktop:build` | the desktop app in development / installers in `src-tauri/target/release/bundle/` |
| `npm run desktop:icons` | all app icons from `public/icon.svg` |
| `npm run android:init` / `ios:init` | once: creates the native projects in `src-tauri/gen/` (commit them) |
| `npm run android:dev` / `android:build` | Android app on a device or emulator / APK and AAB |
| `npm run ios:dev` / `ios:build` | iOS app in the simulator or on a device / IPA (Mac only) |
| `npm run docker:build` / `docker:up` | the production image / it running on http://localhost:8080 |

## Structure: package by feature

One folder per feature in `src/`, generic code in `src/shared/`, the UI library in `src/shared/ui/` ([ADR-001](docs/adr/001-package-by-feature.md)). Details: [docs/llm-wiki/project-conventions.md](docs/llm-wiki/project-conventions.md).

## Rules

The rules for code are in [docs/llm-wiki/](docs/llm-wiki/README.md); decisions in [docs/adr/](docs/adr/README.md). Guard tests (`test/unit/boundaries.test.ts`, `test/unit/uiLibrary.test.ts`) enforce the main ones.

## Before you open a pull request

```bash
npm run lint && npm run format:check && npm run typecheck && npm run test && npm run wiki:lint && npm run build
```

Add the change to `CHANGELOG.md` under "Unreleased". Commit messages: one line, [Conventional Commits](https://www.conventionalcommits.org/).

## Releases

Move the "Unreleased" entries of `CHANGELOG.md` under a new version heading, raise `version` in `package.json` to match (SemVer: features minor, fixes patch).

## Dependencies

Runtime libraries and their licences: Vue (MIT), VueUse (MIT), vue-router (MIT), Pinia (MIT), vue-i18n (MIT), Lucide icons (ISC), Three.js (MIT), Atkinson Hyperlegible Next (font, OFL-1.1).

Element data and molecule shapes come from [PubChem](https://pubchem.ncbi.nlm.nih.gov/) and are stored in `src/elements/elements.json` and `src/molecules/molecules.json`. The structure of haemoglobin comes from the [Protein Data Bank](https://www.rcsb.org/structure/2DN1) (`src/blood/haemoglobin.json`: one point per amino acid; `src/blood/haem.json`: one haem atom by atom). The pH values in `src/acids/samples.json` and the indicator ranges come from [OpenStax](https://openstax.org/) Biology 2e and Chemistry 2e, the pKa of acetic acid from PubChem. The blood flow in `src/body/bloodFlow.json` comes from Table 20.3 of OpenStax Anatomy and Physiology 2e, the food energies in `src/energy/sources.json` from USDA FoodData Central (173944, 167587). The values in `src/paths/efficiency.json` come from the NIST Chemistry WebBook (heat of combustion of glucose), Zhu, Long and Ort 2008 (doi 10.1016/j.copbio.2008.02.004, best case for plants) and OpenStax College Physics 2e, Table 7.2 (climbing). The values in `src/paths/breath/air.json` come from OpenStax Anatomy and Physiology 2e, chapter 22 (partial pressures, breaths, volume of a breath) and [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK531494/) (oxygen used and carbon dioxide made at rest). Refractive indices are computed from the dispersion formulas of [refractiveindex.info](https://refractiveindex.info/) (`src/light/materials.json`). Planet data comes from [JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html) (orbits) and the [NASA fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/), stored in `src/planets/planets.json`.
