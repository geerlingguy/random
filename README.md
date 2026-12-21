# Random

Random stuff I'm testing or working on.

## A list of stuff

  - [Antenna Pattern Lab](https://random.jeffgeerling.com/antenna-pattern-lab.html): A page to visualize different RF antenna patterns in 3D.
  - [Rubidium Fountain Clock](https://random.jeffgeerling.com/rubidium-fountain.html): A scrolling 3D walkthrough of one shot of a USNO rubidium fountain atomic clock.
  - [NIST-7 Cesium Beam Clock](https://random.jeffgeerling.com/nist-7.html): A scrolling 3D walkthrough of NIST-7, the last US cesium beam primary frequency standard.
  - [NIST-F4 Cesium Fountain Clock](https://random.jeffgeerling.com/nist-f4.html): A scrolling 3D walkthrough of the NIST-F4 lab and one shot of the US primary frequency standard.
  - [Clock Atoms](https://random.jeffgeerling.com/clock-atoms.html): Animated models of the atoms used in atomic clocks (cesium, rubidium, hydrogen, strontium, ytterbium, aluminum, thorium), the transition each clock is built on, and how each type of clock drives it.
  - [Clock Stability Lab](https://random.jeffgeerling.com/clock-stability-lab.html): Drop in a PPS analyzer or time interval counter log to plot Allan deviation and phase.

All pages are listed at [random.jeffgeerling.com](https://random.jeffgeerling.com/).

## Adding a page

Drop a self-contained `.html` file into `pages/`. If a page needs images, put them in `pages/img/`, prefixed with the page's name. On every push to `master`, the [Pages workflow](.github/workflows/pages.yml) generates an index from each page's `<title>` and `<meta name="description">` and deploys the `pages/` folder to GitHub Pages.

For link previews, also add `og:title`, `og:description` and `og:url` meta tags matching the title and description (see the existing pages).

To preview the index locally:

```
python3 .github/scripts/build-index.py pages && open pages/index.html
```

(The generated `pages/index.html` is ignored by git.)

## License

MIT, unless otherwise stated.
