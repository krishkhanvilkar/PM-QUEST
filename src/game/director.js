// The background never holds still. The director keeps several unrelated things happening at once,
// each at its own depth, and never repeats one until the others have had a turn.
import { cam, view, VH, glow } from '../core/view.js';
import { rand, clamp, TAU, ease, lerp } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { options } from '../core/options.js';
import { WALL } from './cameos-wall.js';
import { DUNES } from './cameos-dunes.js';
import { GRAND } from './cameos-grand.js';
import { NICHE } from './cameos-niche.js';

const GLYPHS = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789';

// The shows that deserve an open view. They wait for a gap between the buildings and then take it
const SHOWS = new Set(['hover', 'errand', 'exit', 'slab', 'regent', 'barrel', 'prophet', 'wormriders', 'colossus', 'forest', 'kaiju', 'giant', 'leviathan', 'knight', 'code', 'watcher', 'portal']);
const SHOW_DEPTH = 0.56;

// Sky flashes stay behind the street, so the fight in front is never washed out
const sky = { a: 0, c: '#fff' };
export const flash = (a, c) => { sky.a = options.calm ? a * 0.3 : a; sky.c = c; };

export class Director {
  constructor(world, names, art) {
    this.world = world;
    this.art = art.cameo;
    this.own = art.own;
    this.grand = art.grand;
    this.shared = art;
    this.names = names;
    this.vistas = world.def?.vistas ?? null;
    this.shows = names.filter((n) => SHOWS.has(n));
    this.queue = [];
    this.showWait = 0.6;
    this.bag = [];
    this.live = [];
    this.wait = 0.4;
  }

  update(dt) {
    this.wait -= dt;
    this.showWait -= dt;
    if (this.showWait <= 0 && this.shows.length && !this.live.some((c) => c.show) && this.gap().w > Math.min(430, view.w * 0.46)) { this.queue.length || (this.queue = [...this.shows]); this.start(this.queue.shift()); this.showWait = 1.2; }
    if (this.wait <= 0 && this.live.filter((c) => !c.small).length < 4) { this.start(this.next()); this.wait = rand(1.4, 2.8); }
    sky.a *= Math.exp(-7 * dt);
    for (const c of this.live) { c.t += dt; c.step?.(dt, c); }
    this.live = this.live.filter((c) => c.t < c.life);
  }

  /** The widest stretch of open sky between the shop fronts right now, in screen pixels. */
  gap() {
    if (!this.vistas) return { x: 0, w: view.w };
    const { period, p, list } = this.vistas;
    const off = cam.x * p;
    let best = { x: 0, w: 0 };
    for (let k = Math.floor(off / period); k <= Math.floor((off + view.w) / period); k++) for (const [a, b] of list) {
      const x = Math.max(0, a + k * period - off);
      const w = Math.min(view.w, b + k * period - off) - x;
      if (w > best.w) best = { x, w };
    }
    return best;
  }

  /** Somewhere the audience can see. */
  spot() { const q = this.gap(); return q.w < 160 ? rand(0.3, 0.7) * view.w : q.x + q.w * rand(0.42, 0.58); }

  next() {
    if (!this.bag.length) this.bag = this.names.filter((n) => !SHOWS.has(n)).sort(() => Math.random() - 0.5);
    return this.bag.pop();
  }

  start(name) {
    const make = CAMEOS[name];
    if (!make || this.live.some((c) => c.name === name)) return;
    const show = SHOWS.has(name);
    const c = make(this);
    this.live.push({ t: 0, name, x0: cam.x, ...c, show, p: show && this.vistas ? SHOW_DEPTH : c.p });
  }

  draw(g, layer) {
    if (layer === 2 && sky.a > 0.01) { g.globalAlpha = sky.a; g.fillStyle = sky.c; g.fillRect(0, 0, view.w, VH); g.globalAlpha = 1; }
    for (const c of this.live) if (c.layer === layer) { const dx = (c.x0 - cam.x) * c.p; c.draw(g, c.t, dx, c); g.globalAlpha = 1; }
  }
}

const horizon = () => 500 - cam.y;
const W = () => view.w;

export const CAMEOS = {
  ...WALL,
  ...DUNES,
  ...GRAND,
  ...NICHE,
  // Something very large out past the harbour, with a spine full of light
  kaiju: (d) => {
    const from = d.spot() + 60;
    return { layer: 1, p: 0.12, life: 17, draw(g, t, dx, c) {
      const rise = ease(t / 3) * (1 - ease((t - 14) / 3));
      const x = from + dx - t * 9;
      const y = horizon() - 44 + (1 - rise) * 420 + Math.sin(t * 2.1) * 5;
      const charge = clamp((t - 5) / 2.4) * clamp((9.4 - t) * 2);
      d.art.draw(g, 'kaiju', x, y);
      if (charge > 0) { g.globalAlpha = charge; d.art.draw(g, 'kaijulit', x, y); g.globalAlpha = 1; for (let i = 0; i < 5; i++) glow(g, x - 10 + i * 18, y - 300 + i * 38, 66, '#ff5ad0', charge * 0.5); }
      if (t > 7.4 && t < 9.4) {
        const [mx, my] = [x - 106, y - 254];
        const a = 2.9 - (t - 7.4) * 0.22;
        const ex = mx + Math.cos(a) * 900;
        const ey = my + Math.sin(a) * 900;
        for (const [w, col] of [[22, 'rgba(255,70,200,.35)'], [11, 'rgba(255,150,230,.85)'], [4, '#fff']]) { g.strokeStyle = col; g.lineWidth = w + Math.sin(t * 50) * 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(ex, ey); g.stroke(); }
        glow(g, mx, my, 90, '#ff8ae0', 0.9);
      }
      if (t > 4.6 && !c.r) { c.r = 1; sfx('roar'); }
      if (t > 7.4 && !c.z) { c.z = 1; flash(0.3, '#ff9ae4'); }
    } };
  },
  saucer: (d) => {
    const x0 = rand(0.2, 0.75) * W();
    return { layer: 2, p: 0.24, life: 12, draw(g, t, dx) {
      const come = ease(t / 2);
      const go = ease((t - 9.6) / 1.4);
      const x = lerp(-120, x0, come) + dx + go * go * 1400;
      const y = lerp(60, 110, come) - go * 200 + Math.sin(t * 3) * 6;
      if (t > 2.3 && t < 9.4) {
        const a = clamp((t - 2.3) * 2) * clamp((9.4 - t) * 3);
        const b = g.createLinearGradient(0, y, 0, horizon());
        b.addColorStop(0, `rgba(150,255,190,${0.5 * a})`); b.addColorStop(1, `rgba(150,255,190,${0.05 * a})`);
        g.fillStyle = b; g.beginPath(); g.moveTo(x - 14, y + 8); g.lineTo(x + 14, y + 8); g.lineTo(x + 64, horizon()); g.lineTo(x - 64, horizon()); g.fill();
        const u = ease((t - 3) / 6);
        g.save(); g.translate(Math.round(x + Math.sin(t * 2) * 12 * (1 - u)), Math.round(lerp(horizon() - 20, y + 22, u))); g.rotate(t * 1.4); d.art.draw(g, 'cow', 0, 0); g.restore();
      }
      d.art.draw(g, 'saucer', x, y);
      for (let i = -2; i < 3; i++) glow(g, x + i * 17, y + 5, 11, ['#ff6a8a', '#8affc0', '#ffd24a'][(i + 6 + Math.floor(t * 7)) % 3], 0.9);
    } };
  },
  // Someone keeps watch from the corner of a roof
  watcher: (d) => {
    const x0 = d.spot();
    return { layer: 2, p: 0.24, life: 13, draw(g, t, dx) {
      const a = clamp(t) * clamp(13 - t);
      const x = x0 + dx;
      const sky = [x + 190 + Math.sin(t * 0.5) * 60, 90];
      g.globalAlpha = 0.16 * a; g.fillStyle = '#ffeec0'; g.beginPath(); g.moveTo(x + 90, horizon()); g.lineTo(sky[0] - 46, sky[1]); g.lineTo(sky[0] + 46, sky[1]); g.fill(); g.globalAlpha = 1;
      glow(g, sky[0], sky[1], 78, '#ffeec0', 0.5 * a);
      d.art.draw(g, 'signal', sky[0], sky[1], { alpha: a * 0.8 });
      const jump = clamp((t - 10.6) / 1.6);
      if (jump <= 0) { d.art.draw(g, 'perch', x, horizon() - 178, { alpha: a }); d.art.draw(g, `cape${Math.floor(t * 5) % 3}`, x, horizon() - 206, { alpha: a }); } else d.art.draw(g, 'glide', x + jump * 420, horizon() - 226 + Math.sin(jump * 3) * 70 + jump * 60, { alpha: 1 - jump * 0.6 });
    } };
  },
  // An old scientist and a very worried boy, late for another dimension
  portal: (d) => {
    const x0 = d.spot() - 140;
    const x1 = x0 + rand(200, 330);
    const y0 = horizon() - rand(170, 230);
    const swirl = (g, x, y, r, t) => { if (r <= 1) return; glow(g, x, y, r * 2, '#5aff6a', 0.7); for (let i = 0; i < 5; i++) { g.strokeStyle = ['#d8ffb0', '#8aff6a', '#3ad84a', '#8aff6a', '#eaffd0'][i]; g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 26; k++) { const q = (k / 26) * TAU * 1.3 + i * 1.26 - t * 6; const s = (r * k) / 26; const X = x + Math.cos(q) * s * 0.62; const Y = y + Math.sin(q) * s; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); } };
    return { layer: 2, p: 0.26, life: 7.4, draw(g, t, dx, c) {
      if (!c.z) { c.z = 1; sfx('zap'); }
      swirl(g, x0 + dx, y0, 38 * ease(t * 2.4) * clamp((3 - t) * 2), t);
      swirl(g, x1 + dx, y0 + 8, 38 * ease((t - 2.4) * 2.4) * clamp((7 - t) * 2), t);
      g.fillStyle = '#12142a'; g.fillRect(Math.round(x0 + dx - 40), Math.round(y0 + 37), x1 - x0 + 90, 5);
      const u = clamp((t - 0.6) / 4.6);
      if (u > 0 && u < 1) { const f = Math.floor(t * 9) % 2; d.art.draw(g, `doc${f}`, lerp(x0, x1, u) + dx, y0 + 38); const v = clamp((t - 1.3) / 4.4); if (v > 0) d.art.draw(g, `kid${1 - f}`, lerp(x0, x1, v) + dx, y0 + 38); }
    } };
  },
  // The 11:52 to somewhere
  train: (d) => ({ layer: 2, p: 0.3, life: 9, draw(g, t, dx, c) {
    const y = horizon() - 116;
    g.fillStyle = '#141832'; g.fillRect(0, y + 25, W(), 9);
    for (let x = ((dx % 170) + 170) % 170 - 170; x < W(); x += 170) { g.fillRect(Math.round(x), y + 34, 14, 90); g.fillRect(Math.round(x) - 12, y + 34, 38, 7); }
    const x = W() + 80 - t * 330;
    for (let i = 0; i < 5; i++) d.art.draw(g, i ? 'coach' : 'engine', x + i * 196, y + 25);
    glow(g, x - 4, y + 12, 70, '#fff0c0', 0.8);
    if (!c.r) { c.r = 1; sfx('train'); }
  } }),
  // Black and yellow, meter running, no regard for lanes
  taxis: (d) => {
    const list = Array.from({ length: 6 }, (_, i) => ({ y: 120 + rand(130), v: (i % 2 ? 1 : -1) * rand(150, 270), o: rand(W() + 300) }));
    return { small: true, layer: 2, p: 0.34, life: 22, draw(g, t, dx) { for (const q of list) { const L = W() + 300; const x = ((((q.o + q.v * t + dx) % L) + L) % L) - 150; const y = q.y + Math.sin(t * 2 + q.o) * 4; d.art.draw(g, 'taxi', x, y, { flip: q.v < 0 }); glow(g, x + Math.sign(q.v) * 30, y - 6, 26, '#ffeab0', 0.7); glow(g, x - Math.sign(q.v) * 28, y - 7, 12, '#ff3a3a', 0.8); } } };
  },
  // Three jets, a string of lights falling, the skyline jumping
  bombers: (d) => {
    const hits = Array.from({ length: 9 }, (_, i) => ({ x: 0.95 - i * 0.1 + rand(-0.03, 0.03), t: 2 + i * 0.32, h: rand(20, 120) }));
    return { layer: 1, p: 0.14, life: 7, draw(g, t, dx, c) {
      const x = W() + 100 - t * 330;
      for (const [a, b] of [[0, 0], [54, -20], [54, 22]]) { d.art.draw(g, 'jet', x + a, 92 + b, { flip: true }); glow(g, x + a + 30, 90 + b, 18, '#ffb36a', 0.9); }
      hits.forEach((h, i) => {
        const X = h.x * W() + dx;
        const y1 = horizon() - h.h - 40;
        if (t > h.t - 0.9 && t < h.t) { const u = (t - h.t + 0.9) / 0.9; g.fillStyle = '#ffd9a0'; g.fillRect(Math.round(X + 40 * (1 - u)), Math.round(lerp(100, y1, u * u)), 2, 6); }
        const q = (t - h.t) / 0.8;
        if (q >= 0 && q < 1) { d.shared.fx.draw(g, `boom${Math.min(11, Math.floor(q * 12))}`, X, y1, { sx: 0.8, sy: 0.8 }); glow(g, X, y1, 150, '#ff8a3a', (1 - q) * 0.9); if (!c[i]) { c[i] = 1; sfx('far'); cam.shake = Math.max(cam.shake, 1.6 * options.shake); } }
      });
    } };
  },
  // A car doing a very specific speed
  timecar: (d) => {
    const y = rand(120, 230);
    return { layer: 2, p: 0.3, life: 4.2, draw(g, t, dx, c) {
      const u = t / 1.5;
      const x = -120 + u * u * 1.1 * W() * 0.75;
      if (t < 1.5) { d.art.draw(g, 'timecar', x + dx, y); glow(g, x + dx, y - 8, 70, '#8ad8ff', u); for (let i = 0; i < 4; i++) { g.strokeStyle = '#cfeaff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + dx, y - 8); g.lineTo(x + dx + rand(-60, 60) * u, y - 8 + rand(-40, 40) * u); g.stroke(); } return; }
      if (!c.z) { c.z = 1; flash(0.35, '#dff2ff'); sfx('zap'); }
      const fade = clamp(1 - (t - 1.5) / 2.6);
      const end = -120 + 1.1 * W() * 0.75;
      for (const o of [0, 7]) for (let q = 0; q < end; q += 3) { const n = Math.abs(Math.sin(q * 0.37 + t * 15) * Math.sin(q * 0.081 - t * 7 + o)); const h = (2 + 15 * n) * fade; g.fillStyle = n > 0.62 ? '#e8501c' : n > 0.3 ? '#ff9a2a' : '#ffe08a'; g.fillRect(Math.round(q + dx), Math.round(y + o - h), 3, Math.ceil(h)); }
      glow(g, end * 0.7 + dx, y, 180, '#ff7a2a', 0.35 * fade);
    } };
  },
  // The sky remembers it is only code, and a man in a long coat takes his time about it
  code: (d) => {
    const x0 = d.spot() - 156;
    const cols = Array.from({ length: 26 }, () => ({ s: rand(90, 230), o: rand(500), n: 7 + Math.floor(rand(13)) }));
    return { layer: 1, p: 0.18, life: 11, draw(g, t, dx) {
      const a = clamp(t) * clamp((11 - t) * 1.4);
      const x = x0 + dx;
      g.fillStyle = `rgba(0,14,6,${0.62 * a})`; g.fillRect(Math.round(x), 0, 26 * 12, horizon());
      g.font = '10px monospace';
      cols.forEach((c, i) => { const y = ((c.o + t * c.s) % (horizon() + 180)) - 20; for (let k = 0; k < c.n; k++) { const Y = y - k * 12; if (Y > horizon()) continue; g.globalAlpha = a * (1 - k / c.n); g.fillStyle = k ? '#2fe06a' : '#e0ffe8'; g.fillText(GLYPHS[(i * 7 + k * 3 + Math.floor(t * 9 + k)) % GLYPHS.length], Math.round(x + i * 12), Math.round(Y)); } });
      g.globalAlpha = 1;
      const px = x + 150;
      const py = horizon() - 128;
      g.fillStyle = `rgba(4,22,12,${a})`; g.fillRect(Math.round(px - 70), py, 140, 5);
      const lean = t > 3 && t < 8.4 ? 1 + Math.floor(clamp((t - 3) * 3, 0, 1.99)) * (t < 7.8 ? 1 : 0) : 0;
      d.art.draw(g, `coat${lean}`, px, py, { alpha: a });
      if (t > 3 && t < 8.6) for (let i = 0; i < 5; i++) { const bx = px + 210 - ((t - 3 - i * 0.55) * 110); if (bx > px + 200 || bx < px - 190) continue; const by = py - 62 + i * 7; g.strokeStyle = 'rgba(200,255,220,.5)'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.ellipse(bx + k * 13, by, 3, 4 + k * 2, 0, 0, TAU); g.stroke(); } g.fillStyle = '#eafff0'; g.fillRect(Math.round(bx), by - 1, 7, 3); }
    } };
  },
  // Two worlds in the same place at once
  incursion: (d) => {
    const x0 = rand(0.3, 0.72) * W();
    const pts = Array.from({ length: 15 }, (_, i) => [rand(0.5, 1), rand(-0.3, 0.3), i / 15]);
    return { layer: 0, p: 0.05, life: 14, draw(g, t, dx, c) {
      const o = ease(t / 1.6) * ease((14 - t) / 1.2);
      const x = x0 + dx;
      const y = 150;
      const R = 172;
      g.save();
      g.beginPath();
      pts.forEach(([r, j, u], i) => { const a = u * TAU + j; const q = R * (r + 0.05 * Math.sin(t * 3 + i)); const X = x + Math.cos(a) * q * 0.62 * o; const Y = y + Math.sin(a) * q * 1.02; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
      g.closePath();
      g.clip();
      g.fillStyle = '#5a0f1c'; g.fillRect(x - 200, y - 200, 400, 420);
      const im = d.art;
      g.fillStyle = '#8a1c24'; g.fillRect(x - 200, y - 40, 400, 300);
      im.draw(g, 'earth', x + 24 - t * 4, y + 34, { sx: 1.2, sy: 1.2 });
      for (let i = 0; i < 9; i++) { const q = (i * 53 + t * 26) % 260; g.fillStyle = '#ffb8a0'; g.fillRect(Math.round(x - 120 + ((i * 71) % 240)), Math.round(y - 170 + q), 2, 5); }
      g.restore();
      g.globalAlpha = o; g.strokeStyle = '#ff6a7a'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); g.globalAlpha = 1;
      glow(g, x, y, 260, '#ff3a4a', 0.3 * o + 0.05 * Math.sin(t * 9));
      if (!c.z) { c.z = 1; sfx('thunder'); flash(0.18, '#ff8a9a'); }
    } };
  },
  lightning: () => {
    const x0 = rand(0.1, 0.9) * W();
    const path = []; let x = 0; for (let y = 0; y < 330; y += 18) { path.push([x, y]); x += rand(-17, 17); }
    return { small: true, layer: 0, p: 0.03, life: 0.7, draw(g, t, dx, c) {
      if (!c.z) { c.z = 1; flash(0.24, '#cfd8ff'); sfx('thunder'); }
      if (Math.floor(t * 26) % 3 === 1) return;
      const a = 1 - t / 0.7;
      for (const [w, col] of [[7, `rgba(150,160,255,${0.3 * a})`], [2, `rgba(255,255,255,${a})`]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); path.forEach(([X, Y], i) => (i ? g.lineTo(x0 + dx + X, Y) : g.moveTo(x0 + dx + X, Y))); g.stroke(); }
      glow(g, x0 + dx, 120, 300, '#aab4ff', 0.4 * a);
    } };
  },
};
export { VH };
