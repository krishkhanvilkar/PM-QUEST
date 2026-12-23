// The icon, the social card, the README film and stills, all taken from the running game.
// Needs Playwright with Chromium: PLAYWRIGHT=file:///path/to/playwright/index.mjs node art/build-press.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { film } from './lib/gif.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf' };
const server = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  try { const b = await readFile(join('.', p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'text/html' }); r.end(b); } catch { r.writeHead(404); r.end(); }
});
await new Promise((ok) => server.listen(0, ok));
const url = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
mkdirSync('docs/shots', { recursive: true });

const open = async (width, height, query = '') => {
  const p = await browser.newPage({ viewport: { width, height } });
  await p.goto(url + query);
  await p.waitForFunction(() => window.__game?.mode && document.getElementById('load').hidden, null, { timeout: 20000 });
  await p.evaluate(() => __game.manual(true));
  return p;
};
const png = (path, data) => writeFileSync(path, Buffer.from(data.split(',')[1], 'base64'));
/** Copy the game's screen, optionally cropped and resized, inside the page. */
const grab = (p, w, h, crop = null) => p.evaluate(([w, h, crop]) => {
  __game.render();
  const s = document.getElementById('screen'); const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const k = c.getContext('2d');
  k.imageSmoothingEnabled = w < (crop?.[2] ?? s.width); k.imageSmoothingQuality = 'high';
  const [x, y, cw, ch] = crop ?? [0, 0, s.width, s.height];
  k.drawImage(s, x, y, cw, ch, 0, 0, w, h);
  window.__c = c; return c.toDataURL('image/png');
}, [w, h, crop]);
const raw = async (p, w, h) => { await grab(p, w, h); return { w, h, px: Buffer.from(await p.evaluate(() => { const c = window.__c; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = ''; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(s); }), 'base64') }; };
const steps = (p, n) => p.evaluate((n) => { for (let i = 0; i < n; i++) { window.__drive?.(); __game.tick(); if (window.__drive) __game.world.player.inv = 0; } }, n);

const BOSS_LEAD = 300;
const GIF_W = 480; const GIF_H = 270; const EVERY = 6; // sixty steps a second, ten frames
async function clip(query, setup, lead, frames, still) {
  const p = await open(1280, 720, query);
  await p.evaluate(setup);
  await p.waitForTimeout(query ? 50 : 3500);
  await steps(p, lead);
  const list = [];
  for (let i = 0; i < frames; i++) { await steps(p, EVERY); list.push(await raw(p, GIF_W, GIF_H)); if (still && i === still[1]) png(`docs/shots/${still[0]}.png`, await grab(p, 960, 540)); }
  await p.close();
  return list;
}
/** Drop him into a level and drive: forward and jumping, or to wherever the boss is best fought from. */
const drive = (x) => `(() => {
  for (let i = 0; i < 260; i++) __game.tick(); // let the title card pass
  const w = __game.world; const q = w.player; let f = 0;
  if (${x} < 0) { w.gate = null; w.foes.length = 0; }
  q.x = ${x} < 0 ? w.def.arena + 20 : ${x}; q.y = 500; __game.cam.x = q.x - 300;
  window.__drive = () => {
    q.inv = 9; q.hp = 12; w.hint = null;
    if (${x} < 0 && !w.bossOn) { w.gate = null; w.foes.length = 0; w.minX = 0; w.maxX = w.def.length; }
    const b = w.bossOn; const d = b ? (b.stand ?? b.x - 380) - q.x : 99; const mx = Math.abs(d) > 40 ? Math.sign(d) : 0;
    __game.script('right', mx > 0 || (b && !mx && q.dir < 0)); __game.script('left', mx < 0);
    __game.script('fire', true); __game.script('jump', f++ % 90 < 18);
  };
})()`;

const card = open(1200, 630).then(async (p) => { await steps(p, 150); png('assets/social.png', await grab(p, 1200, 630)); await p.close(); });
const icon = open(1280, 720).then(async (p) => {
  await steps(p, 150);
  await p.evaluate(() => { __game.mode.hud = null; });
  png('assets/icon.png', await grab(p, 192, 192, [560, 130, 250, 250]));
  await p.close();
});
const clips = await Promise.all([
  clip('', '__game.toIntro()', 60 * 7, 16, ['opening', 6]),
  clip('?level=0', drive(2300), 30, 16, ['city', 4]),
  clip('?level=1', drive(1500), 60, 16, ['wall', 5]),
  clip('?level=2', drive(-1), BOSS_LEAD, 18, ['dunes', 12]),
  clip('', '__game.toOutro()', 60 * 42, 16, ['office', 8]),
]);
await Promise.all([card, icon]);
film('docs/film.gif', clips, 10);
await browser.close();
server.close();
