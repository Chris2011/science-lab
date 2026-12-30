# ADR-008: Published on GitHub Pages, progress stays in the browser for now

Status: accepted (2026-12-30)

## Context

Anyone who wants to try the app should reach it through a link, without installing anything. The app is a
static build: Vite makes HTML, JavaScript and assets, with no server part. The progress (solved quiz
questions, levels of the exercises) lives in the browser, so it does not follow someone to another device.

## Decision

1. GitHub Pages serves the build of `main`. A second workflow (`.github/workflows/pages.yml`) builds and
   deploys it; the checks stay in `ci.yml`.
2. Pages serves the site from `/<repository>/`, so the build takes that path from `BASE_PATH`. Without the
   variable the base stays `/`, which is what the dev server, Docker and Tauri use.
3. The router keeps paths in the URL (`createWebHistory`). Pages has no server that could rewrite an unknown
   path, so the workflow copies `index.html` to `404.html`: Pages serves that for every path it does not
   know, and the router takes over from there.
4. The progress stays in the browser for this step. Accounts and a shared store come next, with Supabase
   (Postgres with a GitHub login and row-level rules), so that nothing of this app has to run a server.

## Consequences

- The repository has to be public, or Pages needs a paid plan.
- Someone who switches browsers or devices starts again. That is the price of this step; the Supabase step
  takes it away.
- A deployment is a push to `main`, so what is online is always the newest commit, not the newest tag.
