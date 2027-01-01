# Science Lab

Learn physics, chemistry and biology by looking inside things: zoom from everyday substances down to atoms, at every level.

**[Try it in your browser](https://chris2011.github.io/science-lab/)** – nothing to install, and it works offline once it has loaded.

[![A glass of water, with the steps down to a single proton beside it](docs/screenshots/01-zoom-into-water.jpg)](https://chris2011.github.io/science-lab/)

## What is in it

42 topics across the three subjects, three paths that cross them, 24 kinds of exercises and 465 substances to look inside.
Every text comes in three levels – simple, school, advanced – in English and German. The figures have their sources in
[CONTRIBUTING.md](CONTRIBUTING.md).

### Look inside 465 substances

Search them, filter by first letter or by what they are at room temperature, then open one and watch it freeze, melt and boil.

![The list of substances, filtered by state, each with its shape and whether it is solid, liquid or a gas](docs/screenshots/02-substances.jpg)

### Watch models run, not pictures of them

Bacteria divide every 20 minutes until the dish is full; add a medicine and the tough ones take over.

![A dish of bacteria filling up, with the curve of living cells beside it](docs/screenshots/03-bacteria.jpg)

A flying clock really does tick more slowly, because the light in it has further to go.

![Two light clocks side by side, the flying one ticking 1.67 times slower](docs/screenshots/04-relativity.jpg)

### Practise with exercises that never run out

24 kinds, five levels each, generated from a seed with a solution that is always reachable. Three solved in a row move you up.

![An optical bench: move the screen until the picture of the candle is sharp](docs/screenshots/05-exercise-lenses.jpg)

### Find anything from A to Z

All 653 pages in one list: topics, paths, substances, elements and exercises.

![The register, grouped by letter, with a badge on each entry saying what it is](docs/screenshots/06-register.jpg)

## Run it yourself

```bash
npm install
npm run dev
```

Then open the address it prints.

Start with the glass of water: scroll, pinch or click to go deeper. At the top you choose the level (simple, school,
advanced), the language and the theme. Your progress stays in your browser; one button on the start page clears it.

Signing in is optional and switched off unless the build has keys for it. With them, you can sign in with GitHub and
your progress follows you to another device; only the solved questions and the exercise levels are stored, and one
button deletes them again. [supabase/README.md](supabase/README.md) says how to set that up.

Developers: setup, structure and rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache-2.0](LICENSE)
