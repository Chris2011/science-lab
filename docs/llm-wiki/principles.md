---
title: Principles
sources: [docs/adr/001-package-by-feature.md, docs/adr/002-own-ui-library.md, src/shared/errors.ts, src/app/startApp.ts]
updated: 2026-12-26
---

# Principles

Principles serve one goal: code that is correct and easy to change. When two conflict, the order is correct, safe, simple, then elegant.

## KISS: keep it simple

- Take the simplest thing that fully works. Fully means edge cases and error handling too: simple is not incomplete.
- Prefer a plain function to a class, a class to a framework, the platform to a new dependency.
- Example: the modal is the native `<dialog>` (`src/shared/ui/SlDialog.vue`), not a library.
- Test it: can someone who has never seen this code follow it in one read?

## YAGNI: you aren't gonna need it

- No option, parameter or abstraction until a real caller needs it.
- A known limit gets a `shortcut:` comment naming the limit and when to lift it.

## DRY: don't repeat yourself

- DRY is about knowledge, not text. Two pieces of code that must change together are a duplicate; two that only look alike are not.
- Wait for the third copy before extracting, unless the rule must never differ (validation of input from outside).
- A UI pattern used in three places becomes a `Sl*` component.

## SOLID, for TypeScript and Vue

Apply the idea, not the ceremony: a function or a type often does the job of an interface hierarchy.

| Principle | Means here |
| --- | --- |
| Single responsibility | One reason to change. A component shows, a plain function decides, a repository stores |
| Open/closed | Add behaviour by adding a file or registering, not by editing a central switch |
| Liskov substitution | An implementation keeps the promises of its contract (a fake repository in tests behaves like the real one) |
| Interface segregation | Small, focused props and APIs: pass what a component shows, not a whole object it could dig through |
| Dependency inversion | High-level code depends on a contract (a type, a function parameter), not on a concrete storage or service |

Split by job, never by line count. A helper that only makes a function shorter hides the flow.

## Separation of concerns – always

Every file, function and component has one concern, and every concern has one home ([ADR-001](../adr/001-package-by-feature.md)).

- The bootstrap only wires: `src/app/startApp.ts`. A feature that needs setup gets its own `start…`/`register…` function in its folder, and the bootstrap only calls it.
- A component shows, a plain function holds logic, a store holds state, a repository talks to storage.
- Signs of a mixed concern: a file imports from many features to do work (not just to wire), a function needs "and" to describe it, a change to one feature touches a file of another.

## Errors are values

Anything that can go wrong for a user becomes an `AppError` with a stable code (`src/shared/errors.ts`); functions that may fail return `Result<T>` (`ok`/`fail`) instead of throwing through the UI.
The user text lives under `errors.<code>` in `src/shared/i18n/en.json`; `errorText` turns an error into it.

## Fail at the boundary

Check data where it enters: user input, files, network, storage. Inside, trust your own types.

## Checklist before finishing

- Does every line serve the task?
- Is there an existing helper or `Sl*` component that does this?
- Did the change reach every caller, test, text and translation it affects?
- What did you not check? Say so.
