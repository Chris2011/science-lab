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

Element data and molecule shapes come from [PubChem](https://pubchem.ncbi.nlm.nih.gov/) and are stored in `src/elements/elements.json` and `src/molecules/molecules.json`. The structure of haemoglobin comes from the [Protein Data Bank](https://www.rcsb.org/structure/2DN1) (`src/blood/haemoglobin.json`: one point per amino acid; `src/blood/haem.json`: one haem atom by atom). The pH values in `src/acids/samples.json` and the indicator ranges come from [OpenStax](https://openstax.org/) Biology 2e and Chemistry 2e, the pKa of acetic acid from PubChem. The blood flow in `src/body/bloodFlow.json` comes from Table 20.3 of OpenStax Anatomy and Physiology 2e, the food energies in `src/energy/sources.json` from USDA FoodData Central (173944, 167587). The values in `src/paths/efficiency.json` come from the NIST Chemistry WebBook (heat of combustion of glucose), Zhu, Long and Ort 2008 (doi 10.1016/j.copbio.2008.02.004, best case for plants) and OpenStax College Physics 2e, Table 7.2 (climbing). The values in `src/paths/breath/air.json` come from OpenStax Anatomy and Physiology 2e, chapter 22 (partial pressures, breaths, volume of a breath) and [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK531494/) (oxygen used and carbon dioxide made at rest). Refractive indices are computed from the dispersion formulas of [refractiveindex.info](https://refractiveindex.info/) (`src/light/materials.json`). Planet data comes from [JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html) (orbits) and the [NASA fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/), stored in `src/planets/planets.json`; the numbers of moons are from Wikipedia (December 2026) and add up to the total that [NASA](https://science.nasa.gov/solar-system/moons/facts/) gives.

Figures in the texts of the paths, checked on 2026-12-28:

- Sun and air: 5772 K from the [NASA Sun fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html), dry air and pressure from the [Earth fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html), 30 % reflected light from the [NASA Earth Observatory](https://earthobservatory.nasa.gov/features/EnergyBalance/page4.php), the way out of the core from Mitalas and Sills 1992 (170,000 years; simpler models give some thousands).
- Muscle: filament and sarcomere lengths of frog and human from [J. Exp. Biol. 204, 1529](https://cob.silverchair.com/jeb/article-pdf/204/9/1529/3144003/jexbio_204_9_1529.pdf), 30 ATP per glucose from Berg, Biochemistry, 8th edition, chapter 18 (older books say 36).
- Leaf: at least eight photons per CO₂ from Taiz, Plant Physiology, 6th edition, topic 8.4.
- Breath: 480 million alveoli of 4.2 × 10⁶ µm³ from Ochs and others 2004, equilibrium after a third of the capillary and pH 7.35 to 7.45 from StatPearls, 1.5 % dissolved oxygen, 70 % hydrogen carbonate and the solubility of CO₂ from OpenStax Anatomy and Physiology 2e, chapter 22.
- Calculated: 8.3 light minutes, the Earth's share of the sunlight (4.5 × 10⁻¹⁰), 26.7 MeV from the atomic masses, distance (9 diameters) and mean speed (470 m/s) of nitrogen molecules at 20 °C.

Figures of the path of the iron (`src/paths/stardust/iron.json` and its texts), checked on 2026-12-28:

- Star: burning times and temperatures for 25 solar masses from the [LBL nuclear science wall chart](https://abc.lbl.gov/wallchart/chapters/10/2.html), collapse and size of the core from [OpenStax Astronomy 2e, 23.2](https://openstax.org/books/astronomy-2e/pages/23-2-evolution-of-massive-stars-an-explosive-finish), the limit of 1.4 solar masses and the neutrinos from Wikipedia (Type II supernova), binding energies and half-lives from Wikipedia (Nickel-62, Isotopes of nickel, Isotopes of cobalt).
- Iron from supernovae: 0.1 solar masses per core collapse and the share of type Ia from [astro-ph/9411003](https://arxiv.org/pdf/astro-ph/9411003), [2307.00944](https://arxiv.org/pdf/2307.00944) and [2406.08036](https://arxiv.org/pdf/2406.08036), read only as search excerpts. The 23 solar masses thrown out are an estimate: 25 less a neutron star.
- Iron in the solar system, the Earth and the crust from Wikipedia (Abundance of the chemical elements, Abundance of elements in Earth's crust), 85 % in the core from Wikipedia (Planetary core), its radius from the [NASA Earth fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html), its age from hafnium and tungsten from search excerpts.
- Banded iron, siderophores and yellow leaves from Wikipedia (Banded iron formation, Siderophore, Iron deficiency). The 0.1 g per kilogram of dry leaves is a typical value; papers give 0.025 to 0.5 g.
- Body: 3 to 4 g and 1 mg a day from [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK448204/) and two thirds in haemoglobin from the [Institute of Medicine](https://www.ncbi.nlm.nih.gov/books/NBK222309/), both as search excerpts; red cells from OpenStax Anatomy and Physiology 2e, 18.3; 9.5 % hydrogen from Wikipedia (Composition of the human body). 150 g of haemoglobin per litre of blood is a typical textbook value, not looked up.

Figures in the texts of the 18 topics, checked on 2026-12-28. Wikipedia articles were partly read as extracts:

- Chemistry: Wikipedia (Sodium chloride, Lattice energy, Diamond, Graphite, Acetic acid, Ethanol, Caffeine, Nitrogen, Carbon dioxide, Ozone, Ozone layer, Ammonia, Iron, Glucose, Proton, Nuclear binding energy, Hydrogen safety), methane from the [EPA](https://www.epa.gov/ghgemissions/understanding-global-warming-potentials), phenolphthalein from OpenStax Chemistry 2e, 14.7.
- Biology: OpenStax Anatomy and Physiology 2e, 18.1 (blood), 19.1 (heart), 23.4 (stomach), 25.5 (kidneys), OpenStax Biology 2e, 4.2 and 5.1 (cells, membrane), Wikipedia (Vacuole, Turgor pressure, Flagellum, Epidermis, Photorespiration, Calvin cycle, Chlorophyll, Red blood cell, Hemoglobin, Human brain, Liver, Pulmonary alveolus, Skeletal muscle, DNA).
- Physics: NASA fact sheets (planets; Jupiter's 23.1 m/s² is the acceleration at the equator at 1 bar), Wikipedia (Mercury, Venus, Neptune, Uranus, Olympus Mons, Rings of Saturn, Refractive index, Dioptre, Opticks, Snell's window, Drift velocity, Incandescent light bulb, Tennis ball).
- Calculated: gravity at 400 km, length of years, the pH values of the titration, share of split water molecules, Brewster and limit angles, reflected share of glass, Jupiter's share of the mass, warming of the rolling ball.
- No source found yet for solutions, cell division and quantum physics: water molecules around an ion (about six), volume at which a blood cell bursts and its fixed part (0.4), temperature below which gypsum dissolves better than anhydrite (58 °C), cells dividing per second in the body, share of the chemotherapy's hits, thickness of the oxide in flash memory.
- No source found yet for carbon, proteins and relativity: temperature at which C–C bonds break (400 °C), band gap of diamond, bond lengths of side groups in plastics, letters of the beta-globin gene after the start, loss of the A in codon 7 as a cause of thalassaemia, length of the RNA–DNA pairing, 20 years on board to the Galactic Centre at 1 g, optical clocks and height; speed of transcription, the Hafele–Keating figures, the LHC protons and the depth of the funnel only from a page summary.
- No source found yet: chloroplasts per palisade cell, brain glucose per day, sublimation of caffeine and graphite, vapour pressure of propane at 20 °C, heat of solution of salt, enthalpies of water and ammonia as given, neutral pH at 60 °C, pH in the thylakoids, 0.4 Å of the iron in haem, energy of evaporating sweat on skin (2.26 kJ/g is for boiling water), error of the JPL orbits (page not reachable). They are textbook values as far as known.

Figures of the topics added on 2026-12-29:

- Batteries: electrode potentials from OpenStax Chemistry 2e, [appendix L](https://openstax.org/books/chemistry-2e/pages/l-standard-electrode-half-cell-potentials), alkaline, lead and lithium cells from [17.5](https://openstax.org/books/chemistry-2e/pages/17-5-batteries-and-fuel-cells), lemon from Wikipedia (Lemon battery).
- Nerves: resting potential and pump from OpenStax Biology 2e, [35.2](https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate); Wikipedia (Nerve conduction velocity, Node of Ranvier, Chemical synapse, Neuron, Mental chronometry). The impulse uses the equations of Hodgkin and Huxley, J. Physiol. 117 (1952) 500; their constants were entered from general knowledge and checked by the behaviour (threshold, peak near +40 mV, refractory period), not against the paper.
- Magnets: Wikipedia (Earth's magnetic field, Orders of magnitude (magnetic field), Neodymium magnet, Faraday's law of induction, Hans Christian Ørsted, Utility frequency).
- States of matter: Wikipedia (Triple point, Supercritical carbon dioxide, Dry ice, Vapour pressure of water, Properties of water, Pressure cooking, Freeze-drying). The lines use the equations of the IAPWS and of Span and Wagner; their constants were entered from general knowledge and checked against the tabulated values (see `test/unit/states.test.ts`), not against the papers.
- Heredity: OpenStax Biology 2e, [12.1](https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability); Wikipedia (Gregor Mendel, ABO blood group system, Color blindness).
- Radioactivity: half-lives, energies and doses from Wikipedia (articles on the isotopes, Alpha particle, Beta particle, Background radiation, Banana equivalent dose, Sievert); attenuation of gamma rays from [NIST](https://physics.nist.gov/PhysRefData/XrayMassCoef/tab3.html), interpolated to 0.662 MeV. The ranges by Bragg–Kleeman and Katz–Penfold and the attenuation of beta rays were entered from general knowledge and only checked for plausibility.
- Reaction speed: Wikipedia (Arrhenius equation, Haber process, Catalytic converter, Catalase). The energies in the box of particles are made up, so that something happens within a minute.
- Immune system: Wikipedia (Adaptive immune system, Neutrophil, White blood cell, Antibody, Measles, Herd immunity, Smallpox). The course of the infection is a simplified model: its rates are chosen, not measured, so that the first antibodies take the 4 to 7 days from the source.
- Sound: Wikipedia (Speed of sound, Hearing range, Sound pressure, Decibel, A440, Piano key frequencies, Equal temperament, Doppler effect, Square wave, Triangle wave, Sawtooth wave, Clarinet, Noise-induced hearing loss, Sonic boom).
- Carbon and plastics: Wikipedia (Alkane, Gasoline, Diesel fuel, Paraffin wax, Liquefied petroleum gas, Polyethylene, Polypropylene, Polyvinyl chloride, Polystyrene, Polytetrafluoroethylene, Plastic, Diamond, Graphite, Graphene, Buckminsterfullerene, Carbon nanotube, Allotropes of carbon).
- From gene to protein: Wikipedia (DNA and RNA codon tables, Genetic code, Hemoglobin subunit beta, Sickle cell disease, Translation, Transcription, Protein folding, Titin, Denaturation).
- Relativity: Wikipedia (Time dilation, Length contraction, Lorentz factor, Error analysis for the Global Positioning System, Schwarzschild radius, Tests of general relativity, Schwarzschild metric, Photon sphere, Sirius, Neutron star, Proxima Centauri, TRAPPIST-1, Galactic Center, Andromeda Galaxy, Parker Solar Probe).
- Solutions and crystals: Wikipedia (Solubility table, Sucrose, Enthalpy change of solution, Freezing-point depression, Osmosis, Osmotic pressure, Tonicity, Saline, Reverse osmosis, Seawater, Naica Mine, Snowflake, Sodium acetate). Values for potassium nitrate, table salt and sucrose come from a search summary of the table.
- Cell division: Wikipedia (Cell cycle, Mitosis, Meiosis, Nondisjunction, Down syndrome, P53, Hayflick limit, Cell cycle checkpoint, List of organisms by chromosome count).
- Quantum physics: Wikipedia (Double-slit experiment, Matter wave, Photoelectric effect, Work function, Quantum tunnelling, Rectangular potential barrier, Scanning tunneling microscope, Uncertainty principle, Schrödinger's cat); constants from CODATA.
- Ecosystems: OpenStax Biology 2e (46.1 Ecology of Ecosystems, 46.2 Energy Flow through Ecosystems: Silver Springs, English Channel, warm- and cold-blooded animals), Wikipedia (Ecological pyramid, Energy flow (ecology), Keystone species, Snowshoe hare, Paradox of enrichment, Decomposer, Nutrient cycle), USGS (sea otters and kelp). Top level of the biomass pyramid (1.5 g/m²) from textbook tables of Odum's data, as OpenStax gives 5. The rates of the meadow and of the cycle are chosen, not measured.
- Chemical equilibrium: Wikipedia (Chemical equilibrium, Dinitrogen tetroxide, Haber–Bosch process with its table of constants), Purdue University (heat and entropy of N₂O₄ ⇌ 2 NO₂), NIST Chemistry WebBook (Henry's law constant of carbon dioxide). Chosen, not measured: pace of all pictures, barriers with and without iron, contents and volumes of the bottle.
- Senses: Wikipedia (Cone cell, Rod cell, Color blindness, Blind spot (vision), Cochlea, Hair cell, Greenwood function), Govardovskii template for visual pigments, colours without one kind of cone after Viénot, Brettel and Mollon 1999. Chosen, not measured: strength of the lamps, shape of the travelling wave, damage by noise. Sources disagree on the number of rods (92 or 120 million).
- Pressure and buoyancy: Wikipedia (Density, Barometric formula, Challenger Deep, Iceberg, Magdeburg hemispheres, Freediving, Lift (force), Lift coefficient, Cessna 172). Chosen: fall of the lift after the stall, damping of the bobbing block.
- Exercises: the food web is a simplified model, its appetites, litters and yearly growth are chosen, not measured. Dating assumes that nothing got in or out of the sample.
- No source found yet for ecosystems: lifetime of algae in the sea, four to five levels as the usual length of food chains, formation of peat.
- No source found yet for equilibrium, senses and pressure: number of Mittasch's mixtures, matrix for eyes without M cones, frequency range of speech, nerve fibres of octopuses, boiling point at 5,500 m, height that cabin pressure corresponds to, lift coefficient with flaps, height above which the body no longer recovers.
- No source found yet for the exercises: the list of isotopes and usual ion charges for building atoms.
- Calculated: fields and field lines, gain by the iron core, induced voltages, voltages at other concentrations, times of the signals.
- No source found yet for states, heredity and radioactivity: pressure on Everest (33.7 kPa) and dental X-ray (5–10 µSv) only from a search summary; attenuation of beta rays; age limit of carbon dating; threshold of radiation sickness; weighting factor 20 for alpha; enzyme of the wrinkled pea.
- No source found yet for reaction speed, immune system and sound: temperature at which proteins lose their shape, how long protection lasts, how far air swings in speech, twice as loud for 10 dB, ultrasound in medicine, frequencies of infrasound sources, whip.
- No source found yet: horizontal part of the Earth's field (20 µT), saturation of iron (2 T), permeability of soft iron, 31 pairs of spinal nerves, how speed depends on the thickness of a fibre.
