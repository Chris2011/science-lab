# ADR-012: Hazard data of our own, photographs of someone else's

Status: accepted (2027-01-02); decision 1 superseded by [ADR-013](013-official-pictograms.md) (2027-01-02)

## Context

The periodic table showed an atom model and numbers, but nothing of what an element is actually like
to handle or to look at. Two things were wanted: the GHS hazard labelling, and a photograph per
element. Both raise the same question in different forms — what may go into this repository.

The GHS pictograms are published by UNECE. Their pages refuse automated requests, so their own
position on copying could not be read. Wikimedia Commons hosts the same images tagged public domain
on the grounds of "no original authorship", but that is Commons' assertion about someone else's work.

Photographs cannot be drawn. The options were Images of Elements (one photographer, uniform CC BY
3.0), Wikimedia Commons (a licence per file, to be checked 118 times) or none at all.

## Decision

1. **The pictograms are drawn here.** `src/hazards/pictograms.ts` holds nine SVG paths written for
   this project: a red square on its corner with a black symbol, as the UN model regulations
   describe. No image is copied in, so no licence question arises for them at all.
   *Superseded by [ADR-013](013-official-pictograms.md): the official artwork turned out to be
   published for download by a national authority, and a teaching tool should show the real mark.*

2. **The classification comes from PubChem**, which aggregates notifications to the European
   Chemicals Agency. 81 elements carry a classification, 3 are on record as explicitly not
   classified, and 34 — the radioactive and the synthetic ones — have no record. The page says which
   of the three it is, because "no data" and "not dangerous" are not the same statement.

3. **H and P statements are written out, not fetched.** They are the wording of the CLP regulation,
   so both languages are in `src/hazards/{en,de}.json` and nothing is requested at runtime. A test
   holds the codes in the data and the texts in exact correspondence, both ways.

4. **The photographs are Jurii's, under CC BY 3.0.** 93 of the 118 elements have one. Each was
   scaled to a 320 px box and re-encoded as WebP, which took 26 MB down to 1 MB. The licence asks for
   a link to the element's page, which appears under every picture and, in full, in
   `src/elements/photos/CREDITS.md`.

5. **Pictures are fetched per element**, as ADR-010 requires of substance data. Vite inlines the
   files under 4 KB into a chunk of their own, so they are still fetched only with the element that
   shows them.

## Consequences

An element page now says what the element does to you and shows what it looks like. The hazard data
is ours to keep: no runtime dependency, no licence attached. The photographs are not — they carry an
attribution obligation for as long as they are in the repository, which is why the credit is part of
the component and not a line in a file nobody reads.

25 elements have no photograph and 34 no hazard record. Those pages show neither rather than a
placeholder, which is honest but makes the synthetic elements look sparse.

The classification describes the pure element as a laboratory chemical. Sodium metal is labelled as
dangerous; the salt on your chips is not the same thing, and the page says so under the data.
