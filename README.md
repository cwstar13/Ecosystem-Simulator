# Ecosystem Simulator

A browser ecosystem simulator built on real-world data, with cited sources. It has seven worlds: deciduous forest, the Nobles campus, Amazon rainforest and others.

**To run it:** open `index.html` in any web browser. It needs no install, no server and no internet connection.

## Files

- `index.html`: the whole simulator in one file. This is the only file the website needs.
- `src/`: the source code, split into parts so it's easier to edit:
  - `data.js`: real-world species data and the source list
  - `core.js`: the simulation (worlds, species, food, breeding, weather)
  - `sprites.js`: how the animals and plants are drawn
  - `ui.js`: the screen, controls, food web and charts
  - `shell.html`: the page layout and styles
  - `build.py`: combines the parts above into `index.html`

## Making changes

1. Edit the files in `src/`.
2. In a terminal, inside the `src` folder, run `python3 build.py`. It writes a new `index.html` in `src/`.
3. Copy that `index.html` into the main folder, replacing the old one.
4. Upload it to GitHub. The website updates within a minute or two.
