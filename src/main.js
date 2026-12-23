// Boot, the fixed-step loop, and the running order.
import { view, cam, resize, present, updateCamera, g } from './core/view.js';
import { Atlas, json, progress } from './core/assets.js';
import { setFont, text } from './core/text.js';
import { readInput, hit, onFirstGesture, device, releaseAll, script, held } from './core/input.js';
import { setFxSheet, setWriter } from './core/fx.js';
import { startAudio, sfx, play, muffle, audioState } from './core/audio.js';
import { listen, settle, record, toggle, count, cheat, CHEATS } from './game/cheats.js';
import { options, strain } from './core/options.js';
import { $, showCard, showEnd, showOptions, showWork, showPad, sheetOpen, toggleMute } from './core/dom.js';
import { startApp } from './core/app.js';
import { World } from './game/world.js';
import { drawHud } from './game/hud.js';
import { Intro, loadIntro } from './scenes/intro.js';
import { Outro, loadOutro } from './scenes/outro.js';
import { Title } from './scenes/title.js';
import city from './worlds/city.js';
import wall from './worlds/wall.js';
import dunes from './worlds/dunes.js';

const STEP = 1 / 60;
const query = new URLSearchParams(location.search);
const LEVELS = [city, wall, dunes];
let shared = null;
let mode = null;
let level = 0;
let pages = 0;
let paused = false;
const totals = { kills: 0, falls: 0, time: 0 };

async function loadShared() {
  const [font, fx, items, cameo, grand, crowd, suit, face, ...hero] = await Promise.all([json('assets/font.json'), Atlas.load('assets/fx'), Atlas.load('assets/items'), Atlas.load('assets/cameo'), Atlas.load('assets/grand'), Atlas.load('assets/crowd'), Atlas.load('assets/hero/suit'), Atlas.load('assets/night/face'), ...[0, 1, 2, 3].map((n) => Atlas.load(`assets/hero/w${n}`))]);
  setFont(font);
  setFxSheet(fx);
  setWriter((c, str, x, y, p, u) => text(c, str, x, y, { c: p.c, k: p.s, align: 'center', shadow: '#05060b', alpha: Math.min(1, (1 - u) * 3) }));
  return { fx, items, cameo, grand, crowd, suit, face, hero };
}

// ------------------------------------------------------------------ playing a universe
class Play {
  constructor(world) { this.world = world; this.playing = true; this.card = 0; cam.fade = 1; cam.tbars = 0; world.fadeIn = true; play(world.def.song, 1); }

  update(dt) {
    const w = this.world;
    w.update(dt);
    this.card += dt;
    if (w.won && !this.done) { this.done = true; this.wait = 1.6; }
    if (this.done && this.wait > 0) { this.wait -= dt; if (this.wait <= 0) finish(w); }
  }

  draw() { this.world.draw(); }

  hud() {
    if (this.done && this.wait <= 0) return;
    drawHud(this.world, pages);
    if (this.card < 4.2) this.titleCard();
  }

  titleCard() {
    const t = this.card;
    const a = Math.min(1, t * 2) * Math.min(1, (4.2 - t) * 1.6);
    const { title, line } = this.world.def;
    text(OG, title, view.w / 2, 168, { k: 6, align: 'center', shadow: '#05060b', alpha: a });
    text(OG, line, view.w / 2, 226, { k: 2, align: 'center', c: '#f0d9a0', shadow: '#05060b', alpha: a });
  }
}

async function startLevel(n) {
  level = n;
  busy(true);
  const world = await World.load(LEVELS[n], shared);
  busy(false);
  setMode(new Play(world));
  LEVELS[n + 1]?.preload?.();
}

let night = null;
async function toTitle() {
  night ??= await loadIntro();
  busy(false);
  pages = 0;
  setMode(new Title(shared, night, { gate: !greeted }));
  if (greeted) greet();
}
/** The first touch opens the sound, so the first screen waits for it: hello, then music, then the menu. */
let greeted = false;
function greet() {
  greeted = true;
  startAudio();
  if (!mode?.title) return;
  mode.open();
  // A beat later, so the key that said hello does not also press START
  setTimeout(() => { if (!mode?.title) return; $('title').hidden = false; if (device.kind !== 'touch') $('play').focus({ preventScroll: true }); }, 220);
}
function toIntro() { record.used = count() > 0; Object.assign(totals, { kills: 0, falls: 0, time: 0 }); setMode(new Intro(shared, night, () => startLevel(0))); }

function finish(w) {
  pages += w.stats.pages;
  totals.kills += w.stats.kills;
  totals.falls += w.stats.falls;
  totals.time += w.time;
  showCard(w.def.card, w.stats, next);
}

function next() { if (LEVELS[level + 1]) startLevel(level + 1); else toOutro(); }

async function toOutro({ straight = false } = {}) {
  busy(true);
  const art = await loadOutro();
  busy(false);
  setMode(new Outro(shared, art, () => showEnd(straight ? null : { pages, ...totals, helped: record.used }, () => { cam.fade = 0; toTitle(); }), { straight }));
}

// ------------------------------------------------------------------ shell
function setMode(m) {
  settle();
  mode = m;
  releaseAll();
  cam.zoom = cam.tz = 1;
  if (!m.title && !m.skip) cam.fx = null;
  $('title').hidden = !m.title || m.gate;
  $('skip').hidden = !m.skip;
  $('bpause').hidden = !m.playing;
  $('bmute').hidden = !m.playing && !m.title;
  showPad(m.playing);
}

addEventListener('keydown', (e) => {
  if (!mode?.title || sheetOpen()) return;
  const d = { ArrowDown: 1, ArrowUp: -1, KeyS: 1, KeyW: -1 }[e.code];
  if (!d) return;
  const list = [...document.querySelectorAll('#title button:not([hidden])')];
  list[(list.indexOf(document.activeElement) + d + list.length) % list.length].focus();
});

function busy(on) { $('load').hidden = !on; }

function pause() {
  if (paused || sheetOpen() || !mode?.playing || mode.done) return;
  paused = true;
  muffle(true);
  const resume = () => { paused = false; muffle(false); };
  showOptions({ playing: true, close: resume, quit: () => { resume(); toTitle(); }, skip: () => { resume(); finish(mode.world); } });
}

function layout() {
  const p = innerHeight > innerWidth * 1.05;
  document.body.classList.toggle('portrait', p);
  resize();
  if (mode) showPad(mode.playing);
}

let last = 0;
let acc = 0;
const timing = { frame: 0, worst: 0, n: 0 };
function step() {
  readInput();
  listen();
  if (hit.mute) toggleMute();
  if (hit.pause) pause();
  if (mode.skip && (hit.pause || (hit.ok && !mode.asks)) && mode.t > 0.6) { mode.finish(); return; }
  if (!paused && !sheetOpen()) mode.update(STEP);
  updateCamera(STEP);
}
function render() {
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  mode.draw();
  present();
  mode.hud?.();
}
/** Two seconds below 40 fps while playing, and the drawing gets lighter for the rest of the visit. */
let slow = 0;
function watch(dt) {
  if (strain.on || paused || dt > 0.5) return; // a longer gap is a hidden tab, not a slow phone
  slow = Math.max(0, slow + (dt > 0.025 ? dt : -dt * 2));
  if (slow > 2) strain.on = true;
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!mode || manual) return;
  const gap = (now - last) / 1000;
  last = now;
  acc += Math.min(0.1, gap);
  watch(gap);
  const t0 = performance.now();
  let n = 0;
  while (acc >= STEP && n < 4) { step(); acc -= STEP; n++; }
  if (n === 4) acc = 0;
  if (n) render();
  const ms = performance.now() - t0;
  timing.frame += (ms - timing.frame) * 0.05;
  timing.n++;
  if (timing.n > 30) timing.worst = Math.max(timing.worst, ms);
}

import { og as OG } from './core/view.js';
let manual = false;

async function boot() {
  layout();
  addEventListener('resize', layout);
  addEventListener('orientationchange', () => setTimeout(layout, 200));
  screen.orientation?.addEventListener?.('change', () => setTimeout(layout, 100));
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  $('bpause').onclick = (e) => { e.currentTarget.blur(); pause(); };
  onFirstGesture(greet);
  const bar = setInterval(() => $('load').firstElementChild.style.setProperty('--p', `${(100 * progress.done) / Math.max(1, progress.total)}%`), 80);
  shared = await loadShared();
  $('play').onclick = () => { startAudio(); sfx('ui'); toIntro(); };
  $('work').onclick = () => { startAudio(); sfx('ui'); toOutro({ straight: true }); };
  $('opts').onclick = () => { sfx('ui'); showOptions({ close: () => $('opts').focus() }); };
  $('skip').onclick = () => mode.finish?.();
  if (query.has('level')) await startLevel(+query.get('level')); else if (query.get('go') === 'work') { night ??= await loadIntro(); await toOutro({ straight: true }); } else await toTitle();
  clearInterval(bar);
  requestAnimationFrame((t) => { last = t; frame(t); });
  // Last, so saving things for later never slows down the first screen
  startApp({ calm: () => !greeted && !!mode?.title, playing: () => !!mode?.playing, pause });
}

boot().catch((e) => {
  console.error(e);
  $('load').hidden = false;
  $('load').innerHTML = '<span>THE GAME COULD NOT LOAD</span><a href="https://krishkhanvilkar.vercel.app/">Go to the portfolio instead</a>';
});

// Test hooks: step the simulation by hand, look inside.
window.__game = {
  get mode() { return mode; }, get world() { return mode?.world; }, cam, view, timing, options, strain, script, held, audioState, device,
  manual(on) { manual = on; acc = 0; last = performance.now(); },
  step(n = 1) { for (let i = 0; i < n; i++) step(); render(); },
  tick: step, render, startLevel, showWork, sfx, toggle, cheat, CHEATS, toIntro, toTitle, toOutro, finish,
};
