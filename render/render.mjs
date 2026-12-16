#!/usr/bin/env node
// Renders each stage of the 3D pages in ../pages to a 4K ProRes clip, per shots.json.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const here = path.dirname(fileURLToPath(import.meta.url));
const {values: opt} = parseArgs({options: {
  page: {type: 'string', multiple: true},
  stage: {type: 'string', multiple: true},
  shots: {type: 'string', default: path.join(here, 'shots.json')},
  out: {type: 'string', default: path.join(here, 'out')},
  'motion-blur': {type: 'string', default: '1'},
  preview: {type: 'boolean'},
  hud: {type: 'boolean'},
  'no-labels': {type: 'boolean'},
  'label-size': {type: 'string', default: '15'},
  headless: {type: 'boolean'},
  force: {type: 'boolean'},
  help: {type: 'boolean', short: 'h'},
}});

const cfg = JSON.parse(fs.readFileSync(opt.shots, 'utf8'));

if (opt.help) {
  console.log(`Usage: node render.mjs [options]

  --page <name>        only this page (repeatable)
  --stage <id>         only this stage (repeatable)
  --motion-blur <n>    subframes per frame, 180° shutter (default 1)
  --preview            1080p H.264 .mp4, no motion blur
  --hud                keep the on-page HUD
  --no-labels          hide part labels
  --label-size <px>    label font size in CSS px (default 15)
  --force              re-render existing clips
  --headless           no window (may fall back to software rendering)
  --shots <file>       shot list (default shots.json)
  --out <dir>          output folder (default out/)
  -h, --help           show this help

Stages (${path.basename(opt.shots)}):`);
  for (const [name, shots] of Object.entries(cfg.pages)) console.log(`  ${name.padEnd(9)} ${shots.map(s => s.stage).join(' ')}`);
  process.exit(0);
}
const [fpsN, fpsD] = cfg.fps.split('/').map(Number);
const FD = (fpsD || 1) / fpsN;                    // seconds per output frame
const blur = opt.preview ? 1 : Math.max(1, +opt['motion-blur']);
const SHUTTER = 0.5;                              // 180° shutter
const ext = opt.preview ? 'mp4' : 'mov';

// Static server for ../pages, so module imports and images load as on the site.
const root = path.resolve(here, '../pages');
const types = {'.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.js': 'text/javascript', '.css': 'text/css'};
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}`;

// Virtual clock: the page only advances when we tick it, so every frame is exact however slow it renders.
const clock = seed => {
  let s = seed >>> 0;
  Math.random = () => {s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296};
  const raf = requestAnimationFrame.bind(window), q = [];
  let now = 0;
  performance.now = () => now;
  window.requestAnimationFrame = cb => q.push(cb);
  window.cancelAnimationFrame = () => {};
  window.__tick = ms => {now += ms; for (const cb of q.splice(0)) cb(now)};
  window.__present = () => new Promise(r => raf(() => raf(r)));
};

const css = `
html,body,#view{background:#000!important}
header,#steps,dialog,#facts,#tl{display:none!important}
#view{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;grid-column:auto!important}
*{transition:none!important;animation:none!important}
.lb{font-size:${+opt['label-size']}px!important}
${opt.hud ? '' : '.hud{display:none!important}'}
${opt['no-labels'] ? '#labels{display:none!important}' : ''}`;

const browser = await chromium.launch({headless: !!opt.headless, args: [
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
]});
const W = 1920, H = 1080, DSF = opt.preview ? 1 : 2;                 // 4K output: 1080p layout at 2x
const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: DSF, colorScheme: 'dark'});
await ctx.addInitScript(clock, cfg.seed ?? 1);

const ease = q => q * q * (3 - 2 * q);
const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
let gpuChecked = false;

for (const [name, shots] of Object.entries(cfg.pages)) {
  if (opt.page && !opt.page.includes(name)) continue;
  for (const [n, shot] of shots.entries()) {
    if (opt.stage && !opt.stage.includes(shot.stage)) continue;
    const file = path.join(opt.out, name, `${String(n + 1).padStart(2, '0')}-${shot.stage}.${ext}`);
    if (fs.existsSync(file) && !opt.force) {console.log(`skip ${file} (exists)`); continue}
    fs.mkdirSync(path.dirname(file), {recursive: true});
    await renderShot(name, shot, file);
  }
}
await browser.close();
server.close();

async function renderShot(name, shot, file) {
  const page = await ctx.newPage();
  await page.goto(`${base}/${name}.html?render`);
  await page.addStyleTag({content: css});
  await page.waitForFunction(() => window.render && document.fonts.status === 'loaded');
  await page.evaluate(() => new Promise(r => setTimeout(r, 300)));   // let ResizeObserver size the canvas

  if (!gpuChecked) {
    gpuChecked = true;
    const gpu = await page.evaluate(() => {const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)});
    console.log(`WebGL: ${gpu}`);
    if (/swiftshader|llvmpipe|lavapipe/i.test(gpu)) console.warn('warning: software rendering, this will be slow (try without --headless)');
  }

  const idx = await page.evaluate(id => render.stages.indexOf(id), shot.stage);
  if (idx < 0) throw new Error(`${name}: no stage "${shot.stage}"`);

  // Settle the camera on the stage, then restart it so each clip starts at the top of its cycle.
  await page.evaluate(([i, ms]) => {render.stage(i); for (let k = 0; k < 150; k++) __tick(ms); render.stage(i)}, [idx, FD * 1000]);

  const frames = Math.round((shot.seconds ?? cfg.seconds) / FD);
  const [y0, y1] = shot.yaw ?? cfg.yaw;
  const clicks = (shot.click ?? []).map(([at, sel]) => ({at, sel}));
  const sub = FD * SHUTTER / blur;

  const enc = opt.preview
    ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']
    : ['-c:v', 'prores_ks', '-profile:v', '3', '-vendor', 'apl0', '-pix_fmt', 'yuv422p10le'];
  const vf = [
    ...(blur > 1 ? [`tmix=frames=${blur}`, `trim=start_frame=${blur - 1}`, `framestep=${blur}`] : []),
    'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int',
  ].join(',');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', `${fpsN * blur}/${fpsD || 1}`, '-i', '-',
    '-vf', vf, '-r', cfg.fps, ...enc, '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', file], {stdio: ['pipe', 'inherit', 'inherit']});
  const done = once(ff, 'close');

  const cdp = await ctx.newCDPSession(page);
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    for (const c of clicks) if (!c.fired && c.at <= f * FD) {c.fired = true; await page.evaluate(s => document.querySelector(s).click(), c.sel)}
    for (let j = 0; j < blur; j++) {
      const t = f * FD + j * sub;
      const yaw = y0 + (y1 - y0) * ease(Math.min(1, t / (frames * FD)));
      await page.evaluate(([y, ms]) => {render.yaw(y); __tick(ms); return __present()}, [yaw, (j ? sub : f ? FD - (blur - 1) * sub : 0) * 1000]);
      const {data} = await cdp.send('Page.captureScreenshot', {format: 'png', optimizeForSpeed: true, clip: {x: 0, y: 0, width: W, height: H, scale: DSF}});
      if (!ff.stdin.write(Buffer.from(data, 'base64'))) await once(ff.stdin, 'drain');
    }
    const el = (Date.now() - t0) / 1000;
    process.stdout.write(`\r${path.relative(process.cwd(), file)}  frame ${f + 1}/${frames}  ${fmt(el)} elapsed, ${fmt(el / (f + 1) * (frames - f - 1))} left `);
  }
  ff.stdin.end();
  const [code] = await done;
  process.stdout.write('\n');
  await page.close();
  if (code) throw new Error(`ffmpeg exited ${code} for ${file}`);
}
