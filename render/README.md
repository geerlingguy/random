# Render

Renders each stage of the NIST-7 and NIST-F4 pages to a 4K (3840×2160) clip at 29.97 fps, on black, for editing.

Every frame is exact: the page runs on a virtual clock that only advances when a frame is captured, and `Math.random` is seeded, so a re-render gives the same frames however long each one takes.

## Setup

On a Mac:

```
brew install node ffmpeg
cd render
npm install
npx playwright install chromium
```

## Usage

```
node render.mjs
```

That renders every shot in [`shots.json`](shots.json) to `out/<page>/<nn>-<stage>.mov` (ProRes 422 HQ, Rec. 709), skipping clips that already exist. A Chromium window opens while it works. Leave it be; it's rendering on the GPU.

| Option | What it does |
| --- | --- |
| `--page nist-7` | Only this page (repeatable). |
| `--stage drift` | Only this stage (repeatable). |
| `--motion-blur 4` | Average 4 subframes per frame over a 180° shutter. Multiplies render time by 4. Default 1. |
| `--preview` | 1080p H.264 `.mp4`, no motion blur, for checking framing quickly. |
| `--hud` | Keep the on-page HUD (stage name, legend, side charts). |
| `--no-labels` | Hide the part labels and leader lines. |
| `--label-size 18` | Label font size in CSS pixels (doubled at 4K). Default 15. |
| `--force` | Re-render clips that already exist. |
| `-h`, `--help` | List options and every page's stages. |
| `--headless` | No window. Chromium may fall back to software rendering, which is much slower; the script warns if it does. |

## Shots

Each entry in `shots.json` is one clip: a page stage, held for `seconds` (default 10) while the camera turns slowly from the first `yaw` offset to the second, in degrees. `click` runs a page control at a given second, for example switching NIST-7's beam to the west oven halfway through the reversal shot.

The pages expose stage and camera control only when loaded with `?render`.
