# ADR-010: Substance data fetched per page, not with the app

Status: accepted (2027-01-01)

## Context

Every round of new substances made two files bigger: `src/molecules/molecules.json`, one object with every
3D shape, and the two text files, which hold a name and three descriptions for each substance. Both were
plain imports, so they were bundled and shipped whole.

Measured on the built site at 465 substances, the home page fetched 625 KB, of which 299 KB were substance
data: a 142 KB chunk of shapes and a 157 KB chunk of texts. The home page shows exactly one substance,
water. The two files grow with every round, so the page would have kept getting heavier for data it never
uses, and a reader on a phone pays for all of it before seeing anything.

## Decision

1. **One file per shape.** `src/molecules/shapes/<id>.json`, loaded through `import.meta.glob`, so Vite
   emits one chunk each and a page fetches only what it draws. `loadMolecules` keeps what it has fetched,
   so a shape is fetched once per visit.

2. **A small core that is always there.** `src/molecules/core.json` holds the nine shapes that modules need
   while they are still being set up — `reactions.ts` builds its species list at import time and cannot
   wait for a fetch. `coreMolecule` throws if asked for anything else, so that list cannot quietly grow.

3. **Names apart from descriptions.** `src/substances/{en,de}.json` keeps the wording of the pages and the
   465 names (16 KB), because the register and the list sort and search over all of them. The descriptions
   move to `src/substances/about/{en,de}.json` and are fetched by a substance page, in the shown language
   only. Water's description stays in the main file, as the home page shows it.

4. **The wait is visible, not hidden.** `ShapesReady` fetches what its substances need and shows `SlSpinner`
   until they are there. Pages render through it rather than guessing that data has arrived.

## Consequences

The home page went from 625 KB to 350 KB; the biggest thing it loads is now Three.js, not substance data.
The substance list fetches 24 shapes for its 24 cards, and a substance page one. Adding substances no longer
makes the first page heavier, which is what made this worth doing.

`moleculeOf` now answers `undefined` for a shape that has not been fetched, where before every shape was
always there. Anything that draws a substance has to go through `ShapesReady` or call `loadShapesOf` first —
`test/unit/moleculeFiles.test.ts` holds that line, and the tests that check all 465 formulas load the shapes
up front, so they still check every one.

The build emits about 580 chunks instead of 90. That is fine over HTTP/2 and they are cached separately, but
it does mean a slow first paint on a substance page is now one more round trip, not a bigger download.
