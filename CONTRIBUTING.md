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

| Script                                  | Does                                                                                    |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `npm run dev`                           | dev server                                                                              |
| `npm run build`                         | type check + production build into `dist/`                                              |
| `npm run typecheck`                     | `vue-tsc --noEmit`                                                                      |
| `npm run lint` / `lint:fix`             | oxlint                                                                                  |
| `npm run format` / `format:check`       | oxfmt on `src/` and `test/`                                                             |
| `npm run test` / `test:watch`           | Vitest unit tests                                                                       |
| `npm run test:e2e`                      | Playwright browser tests (installed Chrome; `PW_CHANNEL=chromium` for Playwright's own) |
| `npm run storybook`                     | the UI library in Storybook                                                             |
| `npm run wiki:lint`                     | checks `docs/llm-wiki/`                                                                 |
| `npm run desktop` / `desktop:build`     | the desktop app in development / installers in `src-tauri/target/release/bundle/`       |
| `npm run desktop:icons`                 | all app icons from `public/icon.svg`                                                    |
| `npm run android:init` / `ios:init`     | once: creates the native projects in `src-tauri/gen/` (commit them)                     |
| `npm run android:dev` / `android:build` | Android app on a device or emulator / APK and AAB                                       |
| `npm run ios:dev` / `ios:build`         | iOS app in the simulator or on a device / IPA (Mac only)                                |
| `npm run docker:build` / `docker:up`    | the production image / it running on http://localhost:8080                              |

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
- Calculated: fields and field lines, gain by the iron core, induced voltages, voltages at other concentrations, times of the signals.

Figures of the topics added on 2026-12-30:

- Metals: yield and tensile strengths ([Ultimate tensile strength](https://en.wikipedia.org/wiki/Ultimate_tensile_strength), annealed elements and alloys), bronze with about 12 % tin ([Bronze](https://en.wikipedia.org/wiki/Bronze)), dislocations since 1934 ([Dislocation](https://en.wikipedia.org/wiki/Dislocation)).
- Blast furnace: zones, reactions and the hot blast of 900 to 1,300 °C ([Blast furnace](https://en.wikipedia.org/wiki/Blast_furnace)), about 4 % carbon in the iron that comes out ([Pig iron](https://en.wikipedia.org/wiki/Pig_iron), [Steelmaking](https://en.wikipedia.org/wiki/Steelmaking)).
- Rust: losses in the first year by corrosivity class ([ISO 9223, table 1 in Materials 14 5219](https://pmc.ncbi.nlm.nih.gov/articles/PMC8467660/table/materials-14-05219-t001)), the time law of [ISO 9224](https://webstore.ansi.org/preview-pages/ISO/preview_ISO+9224-2012.pdf), 85 µm of zinc for steel over 6 mm ([ISO 1461](https://galvanizing.org.uk/galvanizing-standards/iso-1461/)), zinc as a sacrificial anode ([Galvanization](https://en.wikipedia.org/wiki/Galvanization)).
- Blood sugar: the model of [Topp and others 2000](https://models.physiomeproject.org/exposure/675910ec5edea85f533ec5585da88ed1/topp_promislow_devries_miura_finegood_2000.cellml/view), limits of the sugar tolerance test ([UCSF Health](https://www.ucsfhealth.org/medical-tests/glucose-tolerance-test---non-pregnant)), below 70 mg/dl is too low ([Hypoglycemia](https://en.wikipedia.org/wiki/Hypoglycemia)). Meal, injection and run are chosen so that a healthy body behaves as measured.
- Messengers: insulin 4 to 6 minutes ([Insulin](https://en.wikipedia.org/wiki/Insulin)), adrenaline 2 to 3 minutes ([Adrenaline](https://en.wikipedia.org/wiki/Adrenaline)), testosterone 30 to 60 minutes ([Testosterone](https://en.wikipedia.org/wiki/Testosterone)), cortisol 66 minutes ([Colorado State, endocrine basics](https://vivo.colostate.edu/hbooks/pathphys/endocrine/basics/chem.html)), thyroxine 7.5 days ([Levothyroxine](https://en.wikipedia.org/wiki/Levothyroxine)).
- Thyroid: a twofold change of thyroxine moves TSH a hundredfold ([review in PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5321289)), over 90 % of goitres come from a lack of iodine ([Goitre](https://en.wikipedia.org/wiki/Goitre)), antibodies that act like TSH ([Graves' disease](https://en.wikipedia.org/wiki/Graves%27_disease)), the gland destroyed slowly ([Hashimoto's thyroiditis](https://en.wikipedia.org/wiki/Hashimoto%27s_thyroiditis)).
- Heat: conductivities of building materials ([SEAI](https://deapguide.seai.ie/fabric/heat-loss-u-value/thermal-conductivity)), still air 0.025 W/(m·K) and the surface layers ([University of Colorado, appendix 5](https://academics.uccs.edu/rtirado/PES_1600_SolarEnergy/Text_2e/appendix05/app_5.pdf)), silvered faces against radiation ([Vacuum flask](https://en.wikipedia.org/wiki/Vacuum_flask), [Radiant barrier](https://en.wikipedia.org/wiki/Radiant_barrier)).
- Engines: a car engine about 25 %, a coal plant up to 46 % ([Thermal efficiency](https://en.wikipedia.org/wiki/Thermal_efficiency)), combined cycle up to 64 % ([Combined-cycle power plant](https://en.wikipedia.org/wiki/Combined-cycle_power_plant)), large diesels up to 55 % ([Diesel engine](https://en.wikipedia.org/wiki/Diesel_engine)), heat pumps about half of the Carnot gain ([OpenEnergyMonitor](https://docs.openenergymonitor.org/heatpumpmonitor/prc_carnot.html)).
- Spreading: the objection that every path can be reversed ([Loschmidt's paradox](https://en.wikipedia.org/wiki/Loschmidt%27s_paradox)).

Figures that had no source at first, checked on 2026-12-30:

- Water and ions: six water molecules around most ions ([Metal ions in aqueous solution](https://en.wikipedia.org/wiki/Metal_ions_in_aqueous_solution)), heat of solution of salt +3.87 kJ/mol ([Enthalpy change of solution](https://en.wikipedia.org/wiki/Enthalpy_change_of_solution)), enthalpies of water, salt and ammonia ([Standard enthalpy of formation](https://en.wikipedia.org/wiki/Standard_enthalpy_of_formation), [Haber–Bosch process](https://en.wikipedia.org/wiki/Haber%E2%80%93Bosch_process)), neutral point at 60 °C between the values for 50 and 75 °C ([Self-ionization of water](https://en.wikipedia.org/wiki/Self-ionization_of_water)).
- Gypsum and anhydrite: 58 °C is the value used for Naica, [Voigt and Freyer 2023](https://www.frontiersin.org/articles/10.3389/fnuen.2023.1208582/full) get 42 ± 1 °C.
- Carbon: crude oil cracks above 370 to 380 °C ([Vacuum distillation](https://en.wikipedia.org/wiki/Vacuum_distillation)), diamond 5.5 eV ([Band gap](https://en.wikipedia.org/wiki/Band_gap)), graphite 3642 °C ([Carbon](https://en.wikipedia.org/wiki/Carbon)), caffeine 178 °C ([data page](<https://en.wikipedia.org/wiki/Caffeine_(data_page)>)), propane 8.53 bar at 21.1 °C ([Propane](https://en.wikipedia.org/wiki/Propane)), 8.4 bar at 20 °C calculated from the [NIST](https://webbook.nist.gov/cgi/cbook.cgi?ID=C74986&Units=SI&Mask=4) coefficients.
- Ammonia: about 10,000 attempts ([Alwin Mittasch](https://en.wikipedia.org/wiki/Alwin_Mittasch)).
- Isotopes and ions: [stable isotopes](https://en.wikipedia.org/wiki/List_of_elements_by_stability_of_isotopes), [Oxidation state](https://en.wikipedia.org/wiki/Oxidation_state). Cu⁺, Ti²⁺, V²⁺, V³⁺ and Cr²⁺ exist, but are not the most common ones.
- Blood: a red cell of 90 fL can swell to a ball of 150 fL ([Red blood cell](https://en.wikipedia.org/wiki/Red_blood_cell)), iron 0.4 Å out of the plane ([BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=104201); others measured 0.2 to 0.56 Å). The part of the cell without free water is given as [0.41 to 0.48](https://www.sciencedirect.com/science/article/abs/pii/S0011224008000898), measured dry about 0.3; the model uses 0.4.
- Cells: 330 billion new cells a day, almost 4 million a second ([Sender and Milo 2021](https://www.nature.com/articles/s41591-020-01182-9)), chemotherapy ([Chemotherapy](https://en.wikipedia.org/wiki/Chemotherapy)).
- Proteins: 8 pairs of RNA and DNA, 10 to 100 letters per second ([RNA polymerase](https://en.wikipedia.org/wiki/RNA_polymerase)), loss of the A in codon 7, called codon 6 in the old numbering ([HbVar](<https://globin.bx.psu.edu/html/huisman/thals/beta/Codon.6.(-A)..GAG(Glu)-@G-G.html>)), start of the gene ([LOVD](https://databases.lovd.nl/shared/refseq/HBB_NM_000518.4_codingDNA.html)), proteins melt between 30 and 90 °C ([Meltome atlas](https://plantae.org/meltome-atlas-revealing-protein-thermal-stability-across-the-tree-of-life-nature-methods/)).
- Peas: starch-branching enzyme ([John Innes Centre](https://www.jic.ac.uk/research-impact/molecules-from-nature/impact/peas/the-history-of-pea-research-at-the-john-innes-centre/unravelling-the-riddle-of-round-and-wrinkled-pea-seeds-2/)). Brain: about 120 g of glucose a day (Stryer, Biochemistry, from a search summary).
- Leaves and seas: chloroplasts per cell ([BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=107029), mesophyll in general), pH 4 inside the thylakoids ([Thylakoid](https://en.wikipedia.org/wiki/Thylakoid)), algae turn over in 2 to 6 days ([BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=102947), Field and others 1998), length of food chains ([Food chain](https://en.wikipedia.org/wiki/Food_chain)), peat ([Peat](https://en.wikipedia.org/wiki/Peat), [FAO](https://www.fao.org/4/x5872e/x5872e05.htm)).
- Immune system: lifelong after measles ([Measles](https://en.wikipedia.org/wiki/Measles)), coronaviruses often again after 12 months ([Edridge 2020](https://pubmed.ncbi.nlm.nih.gov/32929268/)), memory cells for decades ([Memory B cell](https://en.wikipedia.org/wiki/Memory_B_cell)).
- Nerves: 31 pairs ([Spinal nerve](https://en.wikipedia.org/wiki/Spinal_nerve)), speed and thickness ([Action potential](https://en.wikipedia.org/wiki/Action_potential)).
- Hearing and seeing: speech 125 to 4,000 Hz ([StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK578179/), [speech banana](https://learn.helenkeller.org/mod/page/view.php?id=2696)), 10 dB twice as loud ([Sone](https://en.wikipedia.org/wiki/Sone)), [Medical ultrasound](https://en.wikipedia.org/wiki/Medical_ultrasound), [Infrasound](https://en.wikipedia.org/wiki/Infrasound), [Whip](https://en.wikipedia.org/wiki/Whip), octopus eyes ([Cephalopod eye](https://en.wikipedia.org/wiki/Cephalopod_eye)), matrix without M cones ([libDaltonLens](https://github.com/DaltonLens/libDaltonLens/blob/master/libDaltonLens.c)). Calculated: air swings by about 10 nm at 60 dB and 1,000 Hz.
- Radiation: factor 20 ([Equivalent dose](https://en.wikipedia.org/wiki/Equivalent_dose)), 0.7 Gy and first signs from 0.35 Gy ([Acute radiation syndrome](https://en.wikipedia.org/wiki/Acute_radiation_syndrome)), 50,000 years ([Radiocarbon dating](https://en.wikipedia.org/wiki/Radiocarbon_dating)), beta rays 17/E^1.14 ([Ilten, page 183](https://arxiv.org/pdf/1009.1698), after Evans), one dental image 1 to 8 µSv ([IAEA](https://www.iaea.org/resources/rpop/health-professionals/dentistry/radiation-doses), from a search summary).
- Magnets: 20 µT ([Erdmagnetfeld](https://de.wikipedia.org/wiki/Erdmagnetfeld)), 1.6 to 2.2 T ([Saturation](<https://en.wikipedia.org/wiki/Saturation_(magnetic)>)), permeability of iron up to 5,000 ([Permeability](<https://en.wikipedia.org/wiki/Permeability_(electromagnetism)>)).
- Relativity: 20 years to the centre ([Baez](https://math.ucr.edu/home/baez/physics/Relativity/SR/Rocket/rocket.html)), clocks and 1 mm ([Bothwell 2022](https://www.nature.com/articles/s41586-021-04349-7)), [Hafele–Keating](https://en.wikipedia.org/wiki/Hafele%E2%80%93Keating_experiment), [Large Hadron Collider](https://en.wikipedia.org/wiki/Large_Hadron_Collider), funnel ([Schwarzschild metric](https://en.wikipedia.org/wiki/Schwarzschild_metric)). Orbits: [JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html), at worst 600 arcseconds for Saturn.
- Flying and height: lift coefficients of 3.0 to 3.2 with flaps ([Mason, table 1](https://archive.aoe.vt.edu/mason/Mason_f/ConfigAeroHiLift.pdf)), [Cabin pressurization](https://en.wikipedia.org/wiki/Cabin_pressurization), [Death zone](https://en.wikipedia.org/wiki/Death_zone), 337 mbar on the summit ([Mount Everest](https://en.wikipedia.org/wiki/Mount_Everest)), water boils at 81.3 °C at 50 kPa ([TLV](https://www.tlv.com/en-gb/steam-info/steam-theory/steam-basics/how-to-read-a-steam-table)), sweat 2.4 kJ/g calculated with the formula in [Latent heat](https://en.wikipedia.org/wiki/Latent_heat).
- Flash memory: 6 nm ([arXiv](https://arxiv.org/pdf/1508.02590)) to 12 nm ([patent](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6229176)), from search summaries.
- Silver 10.49 g/cm³ for the crown exercise ([Matmatch](https://matmatch.com/materials/wiam878980-silver-ag-), from a search summary).
- Still without a source: bond lengths of the side groups in plastics (Wikipedia only has 1.76 Å for carbon and chlorine in general).
