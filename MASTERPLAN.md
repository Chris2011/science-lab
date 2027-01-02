# Science Lab – master plan

Learn physics, chemistry and biology by looking inside things: zoom from everyday substances down to atoms, at every level.

## 1. Goal

Anyone who is curious, from a child to a student, learns chemistry, biology and physics by looking inside things and trying them out. Every topic explains itself at three levels: simple, school and advanced.

We grow sideways: first a base in all three subjects, then every round deepens each subject by one step. No subject runs ahead.

The first release is done when the base stands, reads well at all three levels in English and German, and works on a phone.

## 2. Architecture

- Package by feature ([ADR-001](docs/adr/001-package-by-feature.md)), own UI library `Sl*` ([ADR-002](docs/adr/002-own-ui-library.md)), tooling ([ADR-003](docs/adr/003-tooling.md)), 3D scenes ([ADR-007](docs/adr/007-three-scenes.md)).
- Rules for code: [docs/llm-wiki/](docs/llm-wiki/README.md).

## 3. Status

### Phase 1 – the base in all subjects

- [x] Project created with create-web-stack (2026-12-26)
- [x] Shared: levels, languages, themes, 3D scenes, quiz per topic
- [x] Chemistry: zoom into 20 substances down to the proton, periodic table (flat and 3D), balancing reactions
- [x] Biology: the cell, DNA, evolution
- [x] Physics: throwing and falling, waves, circuit
- [x] Browser tests green in CI
- [ ] Texts checked by someone who teaches the subject

### Phase 2 – one step deeper in each subject

- [x] Chemistry: build a molecule
- [x] Chemistry: electron orbitals
- [x] Chemistry: acids and bases
- [x] Biology: zoom into a leaf down to chlorophyll, with photosynthesis
- [x] Biology: zoom into blood down to the iron in haemoglobin
- [x] Biology: organs of the body
- [x] Physics: planets and gravity
- [x] Physics: light and lenses
- [x] Physics: energy
- [x] Shared: remember quiz progress

### Phase 3 – connections

- [x] First path: from sunlight through leaf, sugar and blood to the muscle
- [x] Second path: a breath from the air to the cell and back
- [x] Third path: iron from a star to the blood
- [ ] More paths that cross subjects

### Phase 4 – another step deeper in each subject

- [x] Chemistry: redox reactions and batteries
- [x] Biology: nerves and brain
- [x] Physics: magnets and induction
- [x] Chemistry: states of matter
- [x] Biology: heredity
- [x] Physics: radioactivity
- [x] Chemistry: reaction speed
- [x] Biology: immune system
- [x] Physics: sound and tones
- [x] Chemistry: carbon and plastics
- [x] Biology: from gene to protein
- [x] Physics: relativity
- [x] Chemistry: solutions and crystals
- [x] Biology: cell division
- [x] Physics: quantum physics
- [x] Biology: ecosystems
- [x] Chemistry: chemical equilibrium
- [x] Biology: senses
- [x] Physics: pressure and buoyancy
- [x] Chemistry: metals and alloys
- [x] Biology: hormones
- [x] Physics: heat
- [x] Chemistry: fire and burning
- [x] Biology: bacteria and viruses
- [x] Physics: semiconductors and computers

### Phase 5 – practise

- [x] Six kinds of generated exercises with five levels
- [x] Nine more kinds, five for each subject
- [x] One more for each subject: equilibrium, senses, pressure
- [x] One more for each subject: metals, hormones, heat
- [x] One more for each subject: fire, microbes, chips
- [x] Chemistry: mixing two substances and seeing what comes out

## 4. Log

Newest first: date, what, notes.

- 2027-01-02: Third round of the mixing bench: 76 reagents, 151 reactions. This round was aimed at the dead ends rather than at size: seventeen reagents had exactly one partner, so choosing them led nowhere, and the test now demands at least two. Of the new equations every one balanced on the first run, which the two earlier rounds had not managed. Two entries were still wrong for other reasons and the test did not catch either, because both balanced: acetone with permanganate, whose real stoichiometry breaks the molecule down to carbonate and teaches nothing, and a first attempt at acetone with water that was dissolving again rather than a reaction. Both were replaced by hand.
- 2027-01-02: Formulas are set low everywhere. ChemicalFormula.vue already existed and eight files used it; six did not, so the mixing bench, the blast furnace, the carbon chains and the register showed flat formulas. ChainsView had built subscripts of its own out of the Unicode digits, and furnace.ts stored 'Fe₂O₃' that way in its data, where a formula can no longer be searched or compared. Both now hold plain digits and let the component do the setting, and a test walks the formula fields of all six data files to keep it that way, because on screen the two look identical. The component had no test at all; it has five now, including the bracket cases the mixing data brought in (Ca(OH)2, Fe2(SO4)3). The equation's two sides were duplicated markup in MixResult, so they became EquationSide.vue rather than being duplicated again with the subscripts.
- 2027-01-02: The mixing bench grew to 55 reagents and 83 reactions. The equation test paid for itself again: of 42 new entries it rejected four. One was dissolving dressed up as a reaction (water with potash lye), two were missing a reactant that comes in with the lye or the acid rather than from the shelf (2 Al + 2 KOH + 6 H2O, and the permanganate titration which only runs in sulfuric acid), and one redox equation I had balanced wrongly by hand — 14 KMnO4 + 3 C3H8O3, not 4, with 2 CO2 and 12 H2O. The third reactant became a field of its own, alsoNeeds, so such a reaction can be written honestly instead of being left out. Two new guard tests: a dangerous mix must carry its own warning text in both languages, and every mix, reagent and product must be named in both. That first test found 13 gaps at once, one of them from the previous round (nitric acid on copper), which had shipped without a warning line.
- 2027-01-02: The mixing bench at /chemistry/mixing. The substance catalogue is built on molecules and crystals, so the everyday laboratory bottles are missing from it: no NaOH, no Zn, no NaHCO3. The bench therefore carries its own shelf of 35 reagents in src/mixing/reagents.ts, each pointing at the catalogue entry where there is one, and the catalogue stays untouched. 44 reactions, and every one of their equations is checked by the unit test rather than trusted: that test caught three entries at once, two of which were not reactions at all but dissolving (water with sulfuric acid, water with caustic soda, where water stood unchanged on both sides), and it also found sugar and silver sitting on the shelf without a single partner. A pair that does nothing says so, which is why no reagent may be a dead end. Dragging works, but the bench is built on pick-up-and-place like DivideTask.vue, so every step is a button and works from the keyboard.
- 2027-01-02: Hazards and photographs on the element pages (ADR-012). The nine GHS pictograms are the official artwork (ADR-013): UNECE blocks automated requests, but the Austrian environment ministry publishes the same drawings for download, so the EPS originals were converted to SVG path by path. A learner should recognise the mark on a real bottle, not a likeness of it. Classification from PubChem: 81 classified, 3 explicitly not, 34 without a record, and the page distinguishes the three. Photographs are Jurii's under CC BY 3.0, 93 of 118, scaled from 26 MB to 1 MB; the credit sits under each picture because the licence asks for it. The periodic-table tile became ElementTile.vue so the element page can show it too.
- 2027-01-02: 99 more substances (564 in all), the shapes and entries pulled in an earlier session and the texts written now. The formula test passed on all 564, so the shapes were kept rather than fetched again. Two tests had quietly outgrown their assumptions and were fixed: loading 561 shape files takes longer than the default hook timeout, and a register page of 60 entries can now sit inside a single letter, so the grouping test runs over every entry instead.
- 2027-01-01: A live PubChem search at /pubchem (ADR-011). PUG REST allows any origin, so the browser asks it directly; no proxy, no key, nothing stored. A formula goes to the fastformula index (asked as a name it returns unrelated compounds), an exact name to its ids, anything else through PubChem's dictionary. Measured while building: ten suggested names in a row took 3.7 s and drew 503s, so it looks up five, three at a time, debounced 400 ms, with one retry on a busy answer. Unit tests stub fetch and the browser tests route the host, so no test sends traffic to NIH.
- 2027-01-01: Substance data is fetched per page (ADR-010). molecules.json became one file per shape under src/molecules/shapes/, with nine in core.json for the modules that need a shape while they are still starting; the descriptions moved out of the text files into src/substances/about/ and are fetched in the shown language only. Measured on the built site: the home page fell from 625 KB to 350 KB, and the biggest thing it loads is now Three.js. The formula tests load the shapes up front, so they still check all 465.
- 2027-01-01: 92 more substances (465 in all). Of 105 asked for, 5 had no 3D record and 8 CIDs were the wrong compound, every one of them caught by the formula check: among others CID 9635 returned a freon instead of tropine and CID 443019 returned tangeretin's formula instead of swainsonine. Alanine already had its molecule and only needed the substance entry.
- 2027-01-01: 91 more substances (373 in all). Of 96 asked for, 3 had no 3D record and 2 CIDs were the wrong compound, both caught by the formula check: CID 5282380 is not indigo carmine and CID 7311 is not syringol. One more, nicotinic acid, already had its molecule from an earlier round and only needed the substance entry.
- 2027-01-01: 51 more substances (282 in all). Of 70 asked for, 9 had no 3D record, 6 were already here and 3 CIDs were the wrong compound. The formula check then caught two more: CID 26808 is mercaptobenzothiazole, not the skunk thiol it was asked for, and dAMP has seven oxygens, not six. That test has now found a wrong CID in every round – it is the one that earns its keep.
- 2027-01-01: 46 more substances (231 in all). Of 70 asked for, 10 had no 3D record and were dropped, 7 were already here, 2 CIDs turned out to be the wrong compound (caught by the formula check). Five controlled drugs were left out on purpose: this is a school tool, and a precursor page helps nobody learn.
- 2026-12-31: 51 more substances (185 in all). This round only took what PubChem has a real 3D record for: of 75 asked for, 6 had none (stearic acid, SO2, CO, N2O, cyanide, boric acid) and were dropped rather than drawn flat, 16 were already here. The fetch now also rejects a record whose z is all zero, which is a flat one in disguise.
- 2026-12-31: Accounts with Supabase (ADR-009), off unless the build has the two keys. The merge is union and maximum, so no clock is needed and nothing offline is lost. The library is behind a dynamic import, so a build without keys does not ship it. What the user still has to do is in supabase/README.md.
- 2026-12-31: 43 more substances (133 in all): tastes, vitamins, transmitters, medicines, solvents, fuels, dyes. Shapes from PubChem by compound id; melting and boiling points by hand again, as the free text still parses wrong. Four wanted ones had no 3D record (B12, insulin, an endorphin piece, lycopene) and were left out rather than drawn flat.
- 2026-12-31: A register of everything (src/index/), built from the lists the features already export, so a new topic or substance appears in it by itself. The letter filter became SlAlphabet in the UI library, as two features need it and no feature may import another.
- 2026-12-30: 70 more substances, their shapes pulled from PubChem by compound id and centred (src/molecules/molecules.json, 72 KB). The list browses with search, letters, state and pages (src/substances/browsing.ts); the glass shows the states at a temperature one sets. Melting and boiling points were read by hand, as parsing PubChem's free text gave wrong values.
- 2026-12-30: The service worker is registered by src/offline/serviceWorker.ts, not by the plugin: GitHub Pages serves unknown paths with status 404, and a browser refuses to register a worker from such a page.
- 2026-12-30: GitHub Pages publishes every push to main (ADR-008). The build takes its base path from BASE_PATH, and 404.html is a copy of index.html so that the router gets every path. Accounts with Supabase come next; until then the progress stays in the browser. No plugin system: the public interface for one is not there yet, and topics bring their own 3D models, which data alone cannot carry.
- 2026-12-30: Version 1.0.0: own icons for every platform from public/icon.svg, a button that clears the progress, and the changelog of the release. No new content.
- 2026-12-30: Exercises on fire, microbes and chips. The air and the medicine tasks look for their answer the way the learner does, by walking the slider; the salt task only offers choices whose own lines lie far from the one asked for.
- 2026-12-30: Semiconductors: the carriers follow the mass action law and the real band gap, the diode the Shockley equation scaled so that each material reaches 10 mA at its own voltage; the adder is built from single bits.
- 2026-12-30: Bacteria and viruses: growth with lag, log and a full dish, and resistance that is there before the medicine and only gets its chance from it; the phage follows the times of the one-step growth experiment.
- 2026-12-30: Fire: the zones of the flame are drawn from measured temperatures, the windows and ignition temperatures are measured, and how fiercely a mixture burns is only drawn from its distance to the best one.
- 2026-12-30: Exercises on metals, hormones and heat. The insulin task looks for its answer the way the learner does, by trying every dose and taking the middle of the ones that work; the resting state of a body is worked out once and kept, as it takes three days of model time.
- 2026-12-30: Heat: the wall adds up conduction, circling air and radiation and gives a U-value as in building practice; the box of particles is an ideal gas without collisions, so every position can be computed at any time, which is what lets time run backwards.
- 2026-12-30: Hormones: blood sugar follows the equations of Topp and others, the thyroid uses the measured log-linear rule between thyroxine and TSH.
- 2026-12-30: Metals and alloys: measured yield and tensile strengths, the way between them is drawn; rust follows the classes of ISO 9223 and the time law of ISO 9224.
- 2026-12-30: Exercises on equilibrium, senses and pressure. They use the models of the topics; the patches in the colour exercise are calculated back from the answers of the cones, so equal answers always look equal.
- 2026-12-30: Figures without a source looked up: all but the bond lengths of plastic side groups have one now, ten texts were corrected (list in CONTRIBUTING.md).
- 2026-12-30: Pressure and buoyancy: the air around the wing is the exact solution for flow without friction, the lift numbers follow a small four-seater; the whirls after the stall are only drawn.
- 2026-12-30: Senses: colours come from computed cone curves, so red and green lamps really excite the cones like yellow light; which hair cells die from noise is drawn by chance.
- 2026-12-30: Chemical equilibrium: the gas reaches its balance by single particles that meet and part, not by moving towards a computed number.
- 2026-12-30: Ecosystems: the meadow and the cycle run with chosen rates, the pyramids use Odum's measured energy budget; the food web exercise has its topic now.
- 2026-12-30: Nine more kinds of exercises, sorted into one folder per subject. They use the calculations of the topics; only the food web has no topic, so its animals eat and breed by chosen round numbers.
- 2026-12-30: Exercises are generated from a seed together with one solution, so every task can be solved; the tests try 150 seeds on each level. Any right answer counts, not only the generated one.
- 2026-12-30: Quantum physics: hits are drawn from the calculated distribution, and the tunnelling wave is the exact solution, so picture and numbers always agree.
- 2026-12-30: Cell division: three pairs of chromosomes instead of 23, so that everyone can follow each of them; the tissue is a model without measured rates.
- 2026-12-30: Solutions and crystals: crystals grow by counting neighbours; that alone makes slow ones smooth and fast ones rough.
- 2026-12-29: Relativity: light paths and the depth of the funnel are computed with the Schwarzschild metric, nothing is exaggerated.
- 2026-12-29: From gene to protein: uses the genetic code of the DNA topic with the real start of the beta-globin gene; folding is a bead model.
- 2026-12-29: Carbon and plastics: chains, plastics and lattices are built from bond lengths and angles, no stored models.
- 2026-12-29: Sound: first topic that can be heard, with the audio of the browser and no sound files.
- 2026-12-29: Immune system: an infection from four coupled equations, and an outbreak with random meetings.
- 2026-12-29: Reaction speed: the equilibrium is not drawn but results from single collisions.
- 2026-12-29: Radioactivity: every nucleus draws its own time of decay, so time can also run back; shielding from ranges and attenuation.
- 2026-12-29: Heredity: one engine for peas, blood groups and genes on the X chromosome.
- 2026-12-29: States of matter: the lines of the phase diagram are the reference equations, checked against tabulated values.
- 2026-12-29: Magnets and induction: the field is added up from ring currents, the voltage follows Faraday's law for a dipole.
- 2026-12-29: Nerves and brain: five stages, and the impulse computed with the equations of Hodgkin and Huxley.
- 2026-12-29: Batteries from eight metals with the Nernst equation, and four batteries of everyday life.
- 2026-12-28: Figures in the 18 topics checked against sources; what was found and what stays open is in CONTRIBUTING.md.
- 2026-12-28: Third path: seven stations of the iron, with the grams of it per kilogram at each.
- 2026-12-28: Figures in the texts of both paths checked against sources, listed in CONTRIBUTING.md.
- 2026-12-27: Second path: seven stations of a breath, with the pressure of oxygen and carbon dioxide at each. What both paths share is in `src/paths/PathView.vue`.
- 2026-12-27: First path through the subjects: six stations from the sun to climbing stairs, with the energy that is left at each.
- 2026-12-27: Quiz progress, kept in the browser and shown on the start page. Phase 2 is done.
- 2026-12-27: Energy: a ball on a track with friction, and what the energy in food could do.
- 2026-12-27: Organs of the body with the blood flow at rest and during exercise.
- 2026-12-27: Acids and bases: pH scale and a titration computed from the charge balance.
- 2026-12-27: Light and lenses: thin lens, refraction and a prism with measured refractive indices.
- 2026-12-27: Zoom into blood in five stages with the measured structure of haemoglobin (PDB 2DN1).
- 2026-12-27: Orbitals from the exact solutions for hydrogen, and filling the first 36 atoms.
- 2026-12-27: Planets at their real places (JPL orbital elements) and a planet of your own to launch.
- 2026-12-27: Zoom into a leaf in six stages; the zoom is shared code now (`ZoomView`).
- 2026-12-27: Building molecules with 23 to find; the shape is computed from electron pair repulsion. First CI run was green.
- 2026-12-27: Base for all three subjects: nine topics, three levels, English and German.
- 2026-12-26: Project created with create-web-stack.
