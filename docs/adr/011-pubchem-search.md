# ADR-011: Searching PubChem live, from the reader's browser

Status: accepted (2027-01-01)

## Context

Science Lab holds 465 substances with a 3D view and written explanations. Every round adds more, but the
ceiling is not storage: it is that each substance needs melting points read by hand and six texts written by
hand. PubChem holds over 120 million compounds. The wish was for all of them to be at least findable.

Three ways were weighed. Bundling them is impossible: even name, formula and CID alone would be 8-12 GB,
past what a Git repository or GitHub Pages will take. Downloading a subset still fixes an arbitrary line and
goes stale. Asking PubChem at the moment of the search costs nothing to store and covers everything.

## Decision

1. **The browser asks PubChem directly.** PUG REST sends `Access-Control-Allow-Origin: *`, so no proxy and
   no server of our own is needed, which keeps ADR-008 intact. There is no key and no account.

2. **A page of its own, not the existing search.** `/pubchem` is clearly a different thing from the A-Z
   register: the register lists what this app can show, this page looks something up elsewhere. A hit that
   matches one of our substances by formula links into the 3D view.

3. **The reader is told.** The page says in plain words, before any search, that typing here sends the term
   to the US National Institutes of Health. Nothing is sent until someone types; no other page calls out.

4. **Three ways in, by what was typed.** A molecular formula (`C8H10N4O2`) goes to PubChem's formula index;
   asked as a name it returns unrelated compounds. An exact name goes straight to its ids. Anything else
   goes through PubChem's dictionary, whose suggestions are then looked up.

5. **Gentle with someone else's service.** The term is debounced 400 ms, a new search aborts the one before
   it, at most five suggested names are looked up, three requests at a time, and details for a whole page of
   hits are fetched in one call. A busy answer is retried once after 700 ms.

6. **Nothing is stored.** No caching layer, no copy of PubChem in the repository. Pictures are `<img>` tags
   pointing at PubChem's own PNG endpoint.

## Consequences

Every compound PubChem holds is findable, and the repository does not grow. The page needs a connection and
is as fast as PubChem is; offline it says so. Searching is the one place in the app where something leaves
the reader's machine, which is why it says so on the page and why it happens only on a keystroke.

We depend on a service we do not run: if PubChem changes its REST paths or its terms, this page breaks and
nothing else does. The failure modes are handled as values (`pubchemOffline`, `pubchemBusy`, `pubchemNothing`,
`pubchemFailed`) and each has its own sentence. Tests answer PubChem themselves — the unit tests stub
`fetch`, the browser tests route the host — so neither CI nor a test run sends traffic to NIH.
