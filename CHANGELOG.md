# Changelog

All notable changes, newest first. Format: [Keep a Changelog](https://keepachangelog.com/), versions: [SemVer](https://semver.org/).

## Unreleased

- The glass of water is a glass of water: poured to about two thirds with a visible surface, the liquid standing on the floor of the glass and following its wall, ice floating with the top of the heap out of the water, and steam leaving the surface rather than a fixed height.
- The 3D views are lit and shaded the way a photograph is: a filmic response curve instead of raw numbers clipped to white, soft shadows, and a small room reflected in everything, so a surface shows what is around it. Glass and water refract what is behind them now rather than being faded out, with the measured refractive indices (1.52 and 1.333), and metal is metal rather than grey paint.
- The mixing bench holds 76 bottles and 151 reactions now, up from 55 and 85: the kitchen acids, rubbing alcohol and acetone, starch, four more metals, the salts of a school test tube, and the gases of a chimney. Every bottle has at least two partners now, so picking one up always leads somewhere — before, seventeen of them had exactly one, and every other try said nothing happens.
- Chemical formulas are set with their numbers low everywhere they appear: H₂O rather than H2O. The mixing bench, the blast furnace and the carbon chains showed them flat before, and the register did too. The numbers in front of an equation stay full size, because they count molecules rather than atoms. Formulas are stored with plain digits and set low when shown, which a test now enforces: stored that way they can still be searched and compared, and the mistake is otherwise invisible on screen.
- The mixing bench carries 55 bottles now instead of 35 and knows 83 reactions instead of 44: the kitchen acids, the second strong lye, washing soda, the salts of the test tube, carbide, iodine, phosphorus, and the heavier metals down to tin, lead and mercury. The test that checks every equation found four wrong entries before anyone saw them, among them a redox equation solved wrongly and two reactions missing a reactant. A dangerous mixture must now carry its own warning in both languages, which the test checks as well.
- A mixing bench: drag two substances onto each other and see what comes out. 44 reactions between 35 laboratory bottles, each with the balanced equation, every product with its real formula, the name people use for it where there is one, and whether it is solid, liquid or gas. A pair that does nothing says so plainly, and the shelf marks what reacts with whatever already lies on the bench. The dangerous mixtures are shown rather than hidden, with the official GHS pictograms and what would really happen in a room, because not knowing is worse. Every equation is checked by a test, so no entry can quietly teach something false.
- Optional sign-in with GitHub: your progress then follows you to another browser or device. Both copies are merged, never overwritten, so nothing done offline is lost. Only the solved questions and the exercise levels are stored, and one button deletes them again. Without the keys of the build the feature does not exist at all, and the library is not even fetched.
- Every element now shows its hazard labelling: the signal word, the official GHS pictograms, what it can do to you and how to handle it. An element with no classification on record says so, which is not the same as being harmless. 93 of them also show a photograph of the real thing, and the page carries its periodic-table tile.
- Looking inside things holds 564 substances now instead of 465: the letters of DNA and RNA with their sugars, the intermediates of the energy cycle, the sugars of plants and wood, the indicators of the chemistry lab, and antibiotics from streptomycin to trimethoprim. Every one with a real 3D shape from PubChem.
- A new page searches PubChem itself, so all 120 million substances it holds can be looked up by name or by formula, with the structure, the formula and the weight. A hit that is also one of the substances here links into its 3D view. Searching sends the term to the US National Institutes of Health, which the page says before you type.
- The app fetches substance data as a page needs it instead of all at once: the first page went from 625 KB to 350 KB, and it no longer grows when substances are added. Shapes are one file each, the descriptions are fetched by the page that shows them, in the language shown.
- Looking inside things holds 465 substances now instead of 373: the plant hormones, the mould poisons of stored food, the pigments of flowers from orange to blue, the alkaloids of nightshade and poppy, the bitter substances of olive, grapefruit and coffee, and a handful of drugs that changed medicine. Every one with a real 3D shape from PubChem.
- Looking inside things holds 373 substances now instead of 282: the amino acids still missing, the flavonoids of tea and fruit, the rings that chemistry is built from, sugar alcohols and rare sugars, the steps of the energy cycle, and a handful of substances with a story, from ether to ibogaine. Every one with a real 3D shape from PubChem.
- Looking inside things holds 282 substances now instead of 231: the smells of the sea, of rain and of decay, the body's own hormones and carriers, the four letters of DNA, more monomers, and a few acids that exist only in solution. Every one with a real 3D shape from PubChem.
- Looking inside things holds 231 substances now instead of 185: plant poisons from hemlock to monkshood, the colours of turmeric and green tea, the monomers of the everyday plastics, a few molecules of the cell, and the smells of the kitchen. Every one with a real 3D shape from PubChem.
- Looking inside things holds 185 substances now instead of 133: smells of plants, the body's own amino acids and fats, more medicines, the solvents of the laboratory and a few small molecules with a history. Every one of them has a real 3D shape from PubChem.
- Looking inside things holds 133 substances now instead of 90: tastes and sweeteners, vitamins, the brain's own messengers, ten medicines, solvents, fuels and two dyes, each with its shape from PubChem.
- The README shows what the app looks like and links to the published site.
- A register from A to Z: all 278 pages of the app in one list, grouped by letter, with a search over names, formulas and symbols and a filter for topics, paths, substances, elements and exercises.
- Looking inside things holds 90 substances now instead of 20: food, medicines, the body's own, household, fuels, plastics and six more metals, each with its shape from PubChem.
- The list can be searched, filtered by first letter and by what the substance is at room temperature, and it comes in pages.
- Every substance now shows itself in a glass at a temperature you set: ice, liquid, boiling with bubbles and vapour rising out. Substances that never are a liquid, such as dry ice and caffeine, go straight from solid to gas.
- Corrected: caffeine and acetylene sublimate, so their melting and boiling point are the same one; at exactly the melting or boiling point both forms are now shown side by side instead of only the warmer one.
- Offline mode works on the published site again: the app registers its service worker itself, and skips it on a page that GitHub Pages answered with 404.
- The app is published on GitHub Pages: every push to the main branch puts the newest build online.

## 1.0.0 – 2026-12-30

Everything of the first version: 42 topics in three subjects, three paths across them, 24 kinds of
generated exercises with five levels each, and a zoom from everyday substances down to atoms. Texts in
English and German, each on three levels, and the figures with their sources in CONTRIBUTING.md.

- Your progress can be cleared again: one button on the start page takes the solved quiz questions and the levels of all exercises, and leaves the settings alone.
- The app wears its own icon everywhere: on the desktop, on Android and iOS, and when the page is installed from a browser.

- Three more kinds of exercises: read the zones, the air and the colours of a flame, count bacteria and viruses and pick what gets rid of them, and work out doping, voltages, gates and sums for a chip.
- Fire and burning: tap through the zones of a candle flame and change the air it gets, find the mixture that burns in the fire triangle, and colour a flame with seven salts, with or without blue glass.
- Bacteria and viruses: grow a dish for ten hours and watch a medicine pick out the tough ones, follow a virus from landing to bursting, and compare soap, heat, antibiotics and a vaccination.
- Semiconductors and computers: put phosphorus or boron into silicon, open a diode until an LED lights up, and switch gates until they add.
- Three more kinds of exercises: pick a metal that carries and a coat that lasts, find the insulin dose that keeps the sugar in its band, and work out thickness, watts and temperatures for walls and machines.
- Metals and alloys: pull bars of seven metals until they slip, harden and tear, ride the ore down a blast furnace, and let rust eat a beam with paint or zinc on it.
- Hormones: follow blood sugar through meals, injections and a run in three bodies, see which messenger docks outside and which goes in, and bring a thyroid back into balance.
- Heat: send heat through walls from concrete to a silvered vacuum, split it into work and waste in an engine or a heat pump, and watch particles spread and never come back.
- Three more kinds of exercises: bring a gas that changes colour into balance, match a colour for eyes with three or two kinds of cones, and hollow out blocks, build rafts, test a crown and lift weights from the sea.
- Corrected figures after checking sources: boiling point at 5,500 m, cabin pressure, onset of radiation sickness, dose of a dental X-ray, chloroplasts per cell, cracking of long chains, gypsum in Naica, oxide in flash memory, RNA–DNA pairs, attempts for the ammonia catalyst.
- Chemical equilibrium: squeeze, heat and refill a gas that changes colour, look for the best heat and pressure for ammonia, and open, shake and close a bottle of soda.
- Senses: light on a piece of the retina with three kinds of cones, mixing colours like a screen, night vision and missing cones; tones on the rolled-up inner ear and damage from noise; a test of your own blind spot.
- Pressure and buoyancy: blocks of seven materials in three liquids, solid or hollow; a balloon from the deepest trench to the height of airliners; air flowing around a wing until it stalls.
- Ecosystems: take the foxes from a living meadow and watch hares and grass, compare pyramids of energy and mass, and see nutrients go round until the fungi stop working. The exercise with the food web now links to it.
- Exercises without end, at first five for each subject. Chemistry: build a molecule, balance an equation, mix a solution, build a battery, build an atom. Biology: write a gene, choose parents, solve a family tree, divide a cell, balance a food web. Physics: hit a target, set a circuit, steer light, reach an orbit, date a sample. Each has five levels, new tasks are generated every time, and three solved in a row lead to the next level.
- Solutions and crystals: watch water pull five substances apart, heat until everything dissolves, grow a crystal slowly or in a hurry, and put a blood cell into salt water.
- Cell division: go through mitosis and meiosis step by step, shuffle chromosomes, let a pair get stuck, and see tissue with a wound, a tumour and a treatment.
- Quantum physics: particles one by one through two slits with or without a detector, light that knocks electrons out of four metals, and the wave of an electron that tunnels through a barrier.
- Carbon and plastics: lengthen a chain from methane to wax and see it melt or boil, build five plastics link by link, and compare diamond, graphite, graphene, nanotube and buckyball.
- From gene to protein: watch the copy being written and the ribosome building the start of beta-globin, change single letters and see what happens to the chain, and let a chain fold or come apart in the heat.
- Relativity: a light clock flying past, journeys to the stars with the time on board and on Earth, and light passing the Earth, the Sun, a neutron star or a black hole in truly curved space.
- Reaction speed: let particles collide, change temperature, amount and catalyst until the equilibrium is reached, and see what a fridge does.
- Immune system: an infection day by day for the first time, with memory and without antibodies, and herd immunity in a town of 600.
- Sound and tones: air particles in a sound wave, who hears what, sounds mixed from ten partials, and the Doppler effect up to the sonic boom. Tones can be played.
- States of matter: change temperature and pressure of water and carbon dioxide, see the molecules and the phase diagram, and heat ice until it is steam.
- Heredity: cross peas and count up to thousands of seeds against Mendel's laws; blood groups and red-green colour vision of children.
- Radioactivity: let 1,000 nuclei decay, and stop alpha, beta and gamma radiation with paper, aluminium and lead.
- Batteries: combine eight metals, change the ions, read the voltage and see which metal dissolves.
- Nerves and brain: zoom from the brain to the gates in the membrane, and make a nerve fire with the equations of Hodgkin and Huxley.
- Magnets and induction: field lines and compass needles around a magnet, coil and electromagnet, and current from a moving magnet.
- Corrected in the topics: 18 places after a check against sources, among them litres of blood, the pH in the stomach, gravity on Jupiter and the number of moons.
- A third path: the iron in your blood, from the inside of a star through its explosion, the Earth and a plant, and how much of you comes from stars.
- Corrected in the paths: which muscle the lengths belong to, and that part of the sunlight is reflected.
- A second path: the way of a breath from the air into the cell and out again, and how much air you need in a day.
- A path through the subjects: from sunlight through leaf, sugar and blood to the muscle, and how much sun is in your stairs.
- Quiz progress: solved questions are kept in the browser and shown on the start page.
- Look inside 20 everyday substances: zoom from the thing itself to molecules or crystals, atoms, the nucleus and the proton.
- Periodic table with all 118 elements, flat or as 3D blocks, and a page with an atom model for each element.
- Orbitals: clouds from 1s to 4f to turn and cut open, and atoms to fill electron by electron.
- Build molecules from six kinds of atoms and find 23 known ones.
- Chemical reactions to balance.
- Energy: a ball on a track turns height into motion and heat; what chocolate or a kilowatt hour could do.
- Organs of the body: nine organs in a see-through person, with the blood flow at rest and during exercise.
- Acids and bases: 13 everyday liquids, three indicators, and neutralising a strong or weak acid.
- Zoom into a leaf: cell layers, cell, chloroplast, membrane, chlorophyll, by day and by night.
- Zoom into blood: vessel, cells, red cell, haemoglobin, haem, with and without oxygen.
- Biology: animal, plant and bacterial cells, DNA, and evolution with beetles.
- Planets on their real orbits for any date, and a planet of your own to launch around a star.
- Light and lenses: pictures through a lens, the border between two materials, and a prism.
- Physics: throwing on Earth, Moon and Jupiter, water waves, and a circuit with two lamps.
- Three levels for every text, a short quiz per topic, English and German, light and dark.

## 0.1.0 – 2026-12-26

- Project created with create-web-stack.
