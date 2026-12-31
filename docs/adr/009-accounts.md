# ADR-009: Signing in with Supabase, and progress that follows you

Status: accepted (2026-12-31)

## Context

ADR-008 left the progress in the browser: whoever changes device or browser starts again. An account fixes
that, but this app has no server of its own and should not get one — it is a static build on GitHub Pages,
and a server would mean hosting, updates and a database to look after.

Anything that stores a person's data brings duties with it. This app is used by learners, possibly children,
and until now nothing about them has ever left their own machine. Whatever is added must not quietly change
that for everyone.

## Decision

1. **Supabase.** Postgres with a GitHub login and row-level rules, reached straight from the browser with the
   anonymous key. No server part of our own, which keeps ADR-008 intact.

2. **Signing in is optional, and off by default.** The app reads `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` at build time. Without them the feature does not exist: no button, no network,
   nothing loaded. A fork, a local checkout, the Docker image and the Tauri apps therefore behave exactly as
   they do today, and the test suite runs without a Supabase project.

3. **The browser stays the source of truth.** Signed in or not, progress is written to local storage first
   and the page works offline. The server is a copy that is pushed up and pulled down; it is never asked
   before something can be shown.

4. **Merging, not overwriting.** Progress here only ever grows: a solved question stays solved, a level
   reached stays reached. So the two sides are merged by union (questions) and maximum (levels). That rule
   needs no clock and no last-writer-wins, and it cannot lose work when two devices were used offline.

5. **Only what is needed.** One row per person: the user id Supabase gives, the solved questions and the
   exercise levels. No name, no email, no address, nothing about which page was looked at when. Row-level
   security lets each person read and write only their own row.

6. **Leaving is as easy as arriving.** Signing out keeps the local progress. A button deletes the row on the
   server, and the existing "clear progress" keeps clearing the browser.

## Consequences

- A second code path to keep working: with an account and without. The tests must cover both, and the
  without case is the default one.
- The anonymous key is in the build and visible to anyone. That is how Supabase is meant to be used; the
  row-level rules, not the key, are what protect the data.
- The published app now sends data to a third party for anyone who signs in. The page has to say so plainly
  before the button is pressed, not in a policy nobody reads.
- Supabase pauses a free project that is idle for a week. The app must therefore survive the server being
  away — which point 3 already gives us.
- If Supabase ever has to go, the browser still holds everything; only the sync would be rewritten.
