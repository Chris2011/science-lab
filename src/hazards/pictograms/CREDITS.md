# GHS hazard pictograms

The nine pictograms are the official artwork of the Globally Harmonized System, annexed to the UN
model regulations and adopted into EU law by the CLP Regulation (EC) No 1272/2008. The shapes are
prescribed by those regulations rather than authored for this project.

The files here were downloaded from the Austrian Federal Ministry of Agriculture and Forestry,
Climate and Environmental Protection, Regions and Water Management, which publishes them for
download on its page on hazard pictograms:

<https://www.bmluk.gv.at/en/topics/climate-environment/chemicals-policy-biocide/environmental-pollutants-and-hazardous-chemicals/hazard-pictograms.html>

Each download is a ZIP holding the same drawing as EPS, GIF and TIF. We took the EPS, the vector
original, and converted its paths to SVG so the pictogram stays sharp at every size. Nothing about
the geometry was redrawn; the coordinates are rounded to one decimal of the 720-unit grid, which is
far below one rendered pixel.

One file needed a placement change rather than a change to the drawing. GHS05 (corrosion) is
distributed upright, as a square for label printing, where the other eight are distributed already
standing on a corner. Its red border is therefore turned 45°, and the symbol inside is left upright,
which is how the regulations show it.

| File        | Downloaded as                            | Pictogram            |
| ----------- | ---------------------------------------- | -------------------- |
| `GHS01.svg` | `explos.eps`                             | Exploding bomb       |
| `GHS02.svg` | `flamme.eps`                             | Flame                |
| `GHS03.svg` | `rondflam.eps`                           | Flame over circle    |
| `GHS04.svg` | `bottle_gase_unter_druck.eps`            | Gas cylinder         |
| `GHS05.svg` | `acid_red_aetzend_korrosiv.eps`          | Corrosion            |
| `GHS06.svg` | `skull_giftig.eps`                       | Skull and crossbones |
| `GHS07.svg` | `exclam_gesundheitsgefahr.eps`           | Exclamation mark     |
| `GHS08.svg` | `silhouete_ernste_gesundheitsgefahr.eps` | Health hazard        |
| `GHS09.svg` | `Aquatic-pollut-red.eps`                 | Environment          |
