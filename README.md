# Random

Random stuff I'm testing or working on.

## A list of stuff

  - [Antenna Pattern Lab](https://geerlingguy.github.io/random/antenna-pattern-lab.html): A page to visualize different RF antenna patterns in 3D.

All pages are listed at [geerlingguy.github.io/random](https://geerlingguy.github.io/random/).

## Adding a page

Drop a self-contained `.html` file into `pages/`. On every push to `master`, the [Pages workflow](.github/workflows/pages.yml) generates an index from each page's `<title>` and `<meta name="description">` and deploys the `pages/` folder to GitHub Pages.

To preview the index locally:

```
python3 .github/scripts/build-index.py pages && open pages/index.html
```

(The generated `pages/index.html` is ignored by git.)

## GitHub Pages setup

In the repository's Settings > Pages, set Source to **GitHub Actions**.

## License

MIT, unless otherwise stated.
