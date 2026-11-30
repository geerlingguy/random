# Random

Random stuff I'm testing or working on.

## A list of stuff

  - [Antenna Pattern Lab](https://random.jeffgeerling.com/antenna-pattern-lab.html): A page to visualize different RF antenna patterns in 3D.
  - [Rubidium Fountain Clock](https://random.jeffgeerling.com/rubidium-fountain.html): A scrolling 3D walkthrough of one shot of a USNO rubidium fountain atomic clock.
  - [NIST-7 Cesium Beam Clock](https://random.jeffgeerling.com/nist-7.html): A sourced 3D walkthrough of NIST-7 with a continuous cesium beam, optical pumping, beam reversal, and an interactive frequency servo.

All pages are listed at [random.jeffgeerling.com](https://random.jeffgeerling.com/).

## Adding a page

Drop a self-contained `.html` file into `pages/`. If a page needs images, put them in `pages/img/`, prefixed with the page's name. On every push to `master`, the [Pages workflow](.github/workflows/pages.yml) generates an index from each page's `<title>` and `<meta name="description">` and deploys the `pages/` folder to GitHub Pages.

To preview the index locally:

```
python3 .github/scripts/build-index.py pages && open pages/index.html
```

(The generated `pages/index.html` is ignored by git.)

For pages using JavaScript modules, preview over HTTP instead of opening the HTML file directly:

```sh
python3 .github/scripts/build-index.py pages
python3 -m http.server 8000 --bind 127.0.0.1 --directory pages
```

Open `http://127.0.0.1:8000/`. The 3D pages load three.js and fonts from external CDNs, so the full preview needs internet access. No package installation or build step is required.

Before submitting a page, inspect every section at desktop and phone widths, exercise its controls, and check the browser console. Keep primary-source links beside factual claims, label calculations and photo-based estimates, and document model assumptions. NIST-7 also provides readable story content if its model cannot load; motion starts paused when reduced motion is requested.

## License

MIT, unless otherwise stated.
