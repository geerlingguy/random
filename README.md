# Random

Random stuff I'm testing or working on.

## A list of stuff

  - [Antenna Pattern Lab](https://random.jeffgeerling.com/antenna-pattern-lab.html): A page to visualize different RF antenna patterns in 3D.

All pages are listed at [random.jeffgeerling.com](https://random.jeffgeerling.com/).

## Adding a page

Drop a self-contained `.html` file into `pages/`. On every push to `master`, the [Pages workflow](.github/workflows/pages.yml) generates an index from each page's `<title>` and `<meta name="description">` and deploys the `pages/` folder to GitHub Pages.

To preview the index locally:

```
python3 .github/scripts/build-index.py pages && open pages/index.html
```

(The generated `pages/index.html` is ignored by git.)

## GitHub Pages setup

  1. In the repository's Settings > Pages, set Source to **GitHub Actions**.
  2. Add a DNS `CNAME` record: `random.jeffgeerling.com` → `geerlingguy.github.io` (DNS only, not proxied, so GitHub can issue the TLS certificate).
  3. In Settings > Pages, set Custom domain to `random.jeffgeerling.com`, wait for the DNS check, then tick **Enforce HTTPS**.

## License

MIT, unless otherwise stated.
