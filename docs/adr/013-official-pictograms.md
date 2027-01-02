# ADR-013: The official GHS pictograms, converted from the published artwork

Status: accepted (2027-01-02)

Supersedes decision 1 of [ADR-012](012-hazards-and-photos.md).

## Context

ADR-012 drew the nine GHS pictograms for this project, because UNECE's pages refuse automated
requests and the public-domain tag on Wikimedia Commons is Commons' own assertion about someone
else's work. Drawing them avoided the licence question, but it also meant that what the app showed
was a likeness of a regulated symbol rather than the symbol itself. For a teaching tool that is the
wrong trade: a learner should recognise the mark they will meet on a real bottle, down to the
shape of the flame and the set of the skull.

A second look found the artwork published for download by a national authority. The Austrian
Federal Ministry of Agriculture and Forestry, Climate and Environmental Protection, Regions and
Water Management offers each of the nine as a ZIP of EPS, GIF and TIF, under the sentence "You can
download all hazard pictograms here". The EPS files carry the original Illustrator geometry from
2009 — the same drawings annexed to the UN model regulations and adopted into EU law by the CLP
Regulation (EC) No 1272/2008.

## Decision

1. **The pictograms are the official artwork.** `src/hazards/pictograms/GHS0*.svg` hold the nine
   drawings, converted from the published EPS. The shapes are prescribed by the regulation rather
   than authored by anyone here or by the ministry that publishes them; the conversion changed no
   geometry. `src/hazards/pictograms/CREDITS.md` records the source page and the file each SVG came
   from.

2. **The conversion is a translation, not a rasterisation.** These EPS files use only the operators
   `mo`, `li`, `cv`, `cp`, `cmyk`, `f` and `clp`, which map one to one onto SVG path commands, so
   the paths are exact. Coordinates are rounded to one decimal of the 720-unit grid, which is far
   below a rendered pixel. No tracing, no bitmap, no dependency: the repository holds vector SVG
   that stays sharp at any size.

3. **Two placements are ours, because the files are made for print.** GHS05 is published upright,
   as a square for label printing, where the other eight are published already standing on a
   corner; its border is turned 45° and the symbol inside left upright, which is how the regulation
   shows it. And the files carry no background, because print assumes white paper — so each SVG
   gets a white field inside the red border. That field is part of the pictogram as the regulation
   defines it (a black symbol on a white ground), and without it the symbol is unreadable in dark
   mode.

4. **Each pictogram is fetched with the element that shows it**, as ADR-010 requires. They are
   `import.meta.glob` URLs used as `<img>` sources, so none of the nine is in the main bundle and a
   page loads only the ones it draws.

## Consequences

The marks on an element page are now the marks on a real container. The repository holds artwork it
did not author, which ADR-012 had avoided; this is acceptable because the shapes are prescribed by
law, published by a government for download, and carry no authorship claim that our use could
infringe. The provenance is written down so a later reader does not have to rediscover it.

`SYMBOLS` is gone from `src/hazards/pictograms.ts`, replaced by `pictogramOf`. The pictogram
component no longer draws the diamond itself, since the artwork contains it.
