// Universe three: the Dunes. You may cross once the download finishes. It has been years.
import { cam, glow, view, shake, flash, VH } from '../core/view.js';
import { boom, ring, dust, chunk, sparks, word } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { text } from '../core/text.js';
import { clamp, damp, rand, ease, lerp, overlap } from '../core/util.js';
import { foeShot } from '../game/weapons.js';
import { Boss } from '../game/boss.js';

const LENGTH = 6500;
const FLOOR = 514;
const SAND = '214,150,90';
const SEGMENTS = 11;

/** A swell under the sand, with intent. */
function hump(g, x, y, k, t) {
  if (k <= 0) return;
  for (const [w, h, c] of [[92, 30, '#a8663a'], [78, 25, '#c8803f'], [50, 17, '#e8a45c']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + (92 - w) * 0.16, y + 4, w * k, h * k, 0, Math.PI, 0); g.fill(); }
  g.fillStyle = '#ffd89a';
  for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 1.7) % 1; g.globalAlpha = 1 - u; g.fillRect(Math.round(x - 70 + i * 17), Math.round(y - 20 * k - u * 34), 3, 3); }
  g.globalAlpha = 1;
}

function mark(g, x, y, t, w = 62) { g.strokeStyle = Math.floor(t * 12) % 2 ? '#ff6a3a' : '#fff0c8'; g.lineWidth = 2; g.strokeRect(Math.round(x - w), Math.round(y - 5), w * 2, 7); }

/** The Install. It only wants to be on your phone. All of it. */
class Install extends Boss {
  constructor(world, end) {
    super(world, { name: 'THE INSTALL', hp: 60, segments: 10, x: end - 130, barC: '#5af0b0', soft: true });
    this.head = 0;
    this.open = 0;
    this.sway = { x: 0, y: 0 };
    this.curve = (u) => this.perch(u);
    this.gap = 0.115;
    this.moves = ['spit', 'leap', 'spit', 'under', 'inhale', 'leap', 'under'];
  }

  // Three shapes a worm can be: watching, crossing, arriving
  perch(u) {
    const b = this.x; const v = 1 - u;
    const p = [[b, FLOOR + 110], [b + 60, FLOOR - 190], [b - 10, FLOOR - 400], [b - 180 + this.sway.x, FLOOR - 200 + this.sway.y]];
    return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]);
  }
  static arc(x0, x1, h) { return (u) => [lerp(x0, x1, u), FLOOR + 90 - Math.sin(clamp(u, -0.2, 1.2) * Math.PI) * h]; }
  static rise(x, h) { return (u) => [x + Math.sin(u * 5) * 6, FLOOR + 110 - u * h]; }

  spine() { const out = []; for (let i = 0; i <= SEGMENTS; i++) { const u = this.head - i * this.gap; if (u < 0 || u > 1.02) continue; const [x, y] = this.curve(u); const [xa, ya] = this.curve(u + 0.012); out.push({ i, x, y, a: Math.atan2(ya - y, xa - x) }); } return out; }

  hurtboxes() { if (this.entering) return []; return this.spine().filter((s) => s.y < FLOOR + 10 && s.i < 6).map((s) => (s.i ? { x: s.x - 40, y: s.y - 58, w: 80, h: 116 } : { x: s.x - 72, y: s.y - 78, w: 144, h: 156 })); }
  body() { const [x, y] = this.curve(clamp(this.head)); return { x: x - 60, y: y - 60, w: 120, h: 120 }; }

  enter(t) {
    if (t < 1.3) { shake(4); if (Math.random() < 0.6) dust(this.x + rand(-60, 60), FLOOR, 2, { v: 120, r: 14, c: SAND }); if (!this.a) { this.a = 1; sfx('far'); } }
    this.head = ease((t - 1.2) / 1.6);
    if (t > 1.2 && !this.b) { this.b = 1; sfx('boom'); shake(12); this.spray(this.x); }
    if (t > 2.8 && !this.c) { this.c = 1; sfx('roar'); shake(14); }
    this.open = t > 2.7 ? 1 : 0;
    return t > 3.8;
  }

  spray(x) { dust(x, FLOOR, 20, { v: 320, r: 16, c: SAND }); for (let i = 0; i < 10; i++) chunk(x + rand(-50, 50), FLOOR - 14, '#c8803f', 420); }

  *dive() { this.open = 0; while (this.head > 0) this.head -= (yield) * 1.7; this.head = 0; }
  *surface() { this.curve = (u) => this.perch(u); this.gap = 0.115; this.spray(this.x); sfx('boom'); shake(6); while (this.head < 1) this.head = Math.min(1, this.head + (yield) * 1.6); }

  /** Permission requests, thrown. */
  *spit() {
    const n = this.rage ? 5 : 3;
    for (let k = 0; k < n; k++) {
      this.open = 1; sfx('warn');
      yield* this.wait(0.42);
      const [x, y] = this.curve(1);
      const p = this.world.player;
      const spread = this.rage ? [-120, 30, 180] : [-60, 110];
      for (const [i, o] of spread.entries()) { const T = 1.15; const dx = p.x + o - x; const dy = p.y - 40 - y; const vx = dx / T; const vy = dy / T - 0.5 * 620 * T; foeShot(this.world, x - 40, y, Math.atan2(vy, vx), { v: Math.hypot(vx, vy), r: 17, c: ['#ff5a4a', '#5aa0ff', '#5af0a0'][(k + i) % 3], kind: `tile${(k + i) % 3}`, grav: 620 }); }
      sfx('foe'); this.kick = 1;
      yield* this.wait(0.3);
      this.open = 0;
      yield* this.wait(this.rage ? 0.45 : 0.75);
    }
    yield* this.wait(0.5);
  }

  /** Out of one dune and into another. The space underneath is the safest in the desert. */
  *leap() {
    yield* this.dive();
    const { minX, maxX } = this.world;
    for (let k = 0; k < (this.rage ? 3 : 2); k++) {
      const right = k % 2 === 0;
      const a = right ? maxX - 110 : minX + 110; const b = right ? minX + 130 : maxX - 130;
      this.pits = [a, b]; this.pt = 0;
      sfx('warn');
      while (this.pt < 0.85) { this.pt += yield; shake(2.5); if (Math.random() < 0.5) dust(a + rand(-40, 40), FLOOR, 1, { v: 90, r: 12, c: SAND }); }
      this.curve = Install.arc(a, b, 390);
      this.gap = 46 / (Math.abs(b - a) * 1.35 + 300);
      this.head = 0; this.open = 1; this.spray(a); sfx('roar'); shake(9);
      let hit = false;
      while (this.head < 1 + this.gap * SEGMENTS) { this.head += (yield) * (this.rage ? 0.78 : 0.66); if (this.head > 0.95 && !hit) { hit = true; this.spray(b); sfx('boom'); shake(13); } }
      this.pits = null;
      yield* this.wait(0.25);
    }
    this.head = 0;
    yield* this.surface();
    yield* this.wait(0.9);
  }

  /** It follows footsteps, then it answers them. */
  *under() {
    yield* this.dive();
    let x = this.x;
    for (let k = 0; k < (this.rage ? 4 : 3); k++) {
      let t = 0; sfx('far');
      while (t < 1.15) { const dt = yield; t += dt; x += clamp(this.world.player.x - x, -1, 1) * Math.min(Math.abs(this.world.player.x - x), 560 * dt); this.swell = { x, k: clamp(t * 4) }; }
      this.swell = { x, k: 1.25, hot: 0 }; sfx('warn');
      while (this.swell.hot < 0.52) { this.swell.hot += yield; shake(2); }
      this.swell = null;
      this.curve = Install.rise(x, 420); this.gap = 0.115; this.open = 1; this.spray(x); sfx('boom'); shake(12);
      let q = 0; while (q < 1) { q += (yield) * 1.15; this.head = Math.sin(q * Math.PI) * 0.94; }
      this.head = 0; this.open = 0;
      yield* this.wait(0.2);
    }
    yield* this.surface();
    yield* this.wait(1);
  }

  /** Clearing space. Yours. */
  *inhale() {
    this.open = 1; sfx('warn');
    yield* this.wait(0.5);
    sfx('train');
    let t = 0; let n = 0;
    while (t < 2.6) {
      const dt = yield; t += dt;
      const p = this.world.player;
      this.wind = clamp(t * 3) * clamp((2.6 - t) * 3);
      if (!p.dead && !(p.slide > 0)) p.x = clamp(p.x + (this.rage ? 225 : 185) * this.wind * dt, this.world.minX + 20, this.world.maxX - 20);
      shake(2);
      if (t > n * 0.85 + 0.3) { n++; foeShot(this.world, this.world.minX - 20, FLOOR - (n % 2 ? 26 : 128), 0, { v: 285, r: 15, c: '#5aa0ff', kind: `tile${n % 3}` }); }
    }
    this.wind = 0; this.open = 0;
    yield* this.wait(1.2);
  }

  think(dt) {
    const p = this.world.player;
    this.kick = damp(this.kick ?? 0, 0, 6, dt);
    this.sway.x = Math.sin(this.t * 1.3) * 12 + this.kick * 26 - (this.wind ?? 0) * 34;
    this.sway.y = damp(this.sway.y, clamp((p.y - 120 - (FLOOR - 200)) * 0.3, -60, 30) + Math.sin(this.t * 2.1) * 9, 4, dt);
    if (this.entering || this.dying) return;
    for (const s of this.spine()) if (s.i < 8 && s.y < FLOOR + 20 && overlap({ x: s.x - 32, y: s.y - 38, w: 64, h: 76 }, p.box())) { p.hurt(this.world, s.x); break; }
  }

  tell(p) {
    const o = {};
    if (this.swell) { const d = p.x - this.swell.x; if (this.swell.hot !== undefined && Math.abs(d) < 130) { o.mx = p.x < this.world.minX + 150 ? 1 : p.x > this.world.maxX - 150 ? -1 : d < 0 ? -1 : 1; o.dash = this.swell.hot > 0.2; } }
    if (this.pits) { const mid = (this.world.minX + this.world.maxX) / 2; o.mx = Math.abs(p.x - mid) > 50 ? Math.sign(mid - p.x) : 0; o.up = true; }
    if (this.wind > 0) o.mx = -1;
    return o;
  }
  get stand() { return this.x - 520; }

  hurt(n, s, world) { super.hurt(n, s, world); if (this.dying) { this.swell = null; this.pits = null; this.wind = 0; this.open = 1; if (this.head < 0.5 || this.head > 1) { this.curve = (u) => this.perch(u); this.gap = 0.115; } this.head = clamp(Math.max(this.head, 0.6)); } }

  perish(dt) { if (this.dying > 1.2) this.head = Math.max(0.35, this.head - dt * 0.4); super.perish(dt); }

  draw(g) {
    const A = this.atlas;
    const fy = FLOOR - cam.y;
    if (this.pits) for (const x of this.pits) mark(g, x - cam.x, fy, this.pt, 74);
    if (this.swell) { hump(g, this.swell.x - cam.x, fy, this.swell.k * 0.9, this.t); if (this.swell.hot !== undefined) mark(g, this.swell.x - cam.x, fy, this.swell.hot, 70); }
    const list = this.spine().reverse();
    g.save(); g.beginPath(); g.rect(0, -400, view.w, fy + 402); g.clip();
    for (const s of list) {
      const j = this.dying ? rand(-4, 4) : 0;
      const k = 1 - Math.max(0, s.i - 2) * 0.042;
      g.save(); g.translate(Math.round(s.x - cam.x + j), Math.round(s.y - cam.y));
      g.rotate(s.a); if (Math.abs(s.a) > Math.PI / 2) g.scale(1, -1);
      const w = this.white * 0.35;
      if (s.i === 0) A.draw(g, this.open ? 'maw' : 'jaw', 0, 0, { white: w });
      else if (s.i === SEGMENTS) A.draw(g, 'tail', 20, 0, { white: w, sx: 0.7, sy: 0.7 });
      else A.draw(g, `seg${s.i % 3}`, 0, 0, { white: w, sx: k, sy: k });
      g.restore();
      if (s.i === 0 && this.open) glow(g, s.x - cam.x + Math.cos(s.a) * 34, s.y - cam.y + Math.sin(s.a) * 34, 110, '#5af0b0', 0.4 + 0.15 * Math.sin(this.t * 9));
    }
    g.restore();
    const [hx, hy] = this.curve(clamp(this.head));
    if (this.head > 0.4 && this.head < 1.05 && !this.entering && hy < FLOOR - 60) text(g, this.dying ? 'CANCELLED' : `INSTALLING ${Math.max(1, Math.round((99 * this.hp) / this.max))}%`, hx - cam.x, Math.max(74, hy - cam.y - 128), { k: 2, align: 'center', c: this.dying ? '#ff8a6a' : '#b8ffe0', shadow: '#1a0c18' });
    if (this.wind > 0) { const [mx, my] = [hx - cam.x, hy - cam.y]; g.strokeStyle = '#ffe0b0'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const u = (i * 0.137 + this.t * 1.5) % 1; const x0 = mx - 760 + (i % 5) * 40; const y0 = fy - 10 - (i * 53) % 330; const e = u * u; const x = lerp(x0, mx, e); const y = lerp(y0, my, e); g.globalAlpha = this.wind * 0.6 * Math.sin(u * Math.PI); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 + 40 * u, y + (my - y0) * 0.05); g.stroke(); } g.globalAlpha = 1; }
  }

  burst() { const s = this.spine(); const q = s[Math.floor(rand(s.length))] ?? { x: this.x, y: FLOOR - 100 }; boom(q.x + rand(-30, 30), q.y + rand(-30, 30), { big: rand(0.8, 1.5), quake: 7, debris: '#a86a48' }); for (let i = 0; i < 5; i++) chunk(q.x, q.y, ['#2a78e0', '#2ab070', '#e8403a'][i % 3], 460); }

  finale() {
    const [x, y] = this.curve(this.head);
    boom(x, y, { big: 2.8, quake: 22, debris: '#a86a48' });
    for (let i = 0; i < 34; i++) chunk(x, y, ['#2a78e0', '#2ab070', '#e8403a', '#c8803f'][i % 4], 640);
    sparks(x, y, 40, { v: 700, life: 1, c: '#5af0b0' });
    ring(x, y, 320, '#ffffff', 0.8);
    word('OPENS IN THE BROWSER', this.world.player.x, FLOOR - 230, '#b8ffe0', 2);
    this.head = 0;
    flash(0.9, '#fff4d8');
    this.world.dawn = 0.01;
  }
}

/** Under the open sand, something counts steps. Keep moving, and move when it stops. */
function stalker(w, from, to) {
  let s = null; let wait = 1; const pops = [];
  w.script = (dt) => {
    const p = w.player;
    const live = p.x > from && p.x < to && !w.gate && !p.dead && !w.bossOn;
    wait -= dt;
    if (!s && live && wait <= 0) { s = { x: p.x - 480, t: 0 }; sfx('far'); }
    if (s) {
      s.t += dt;
      if (s.hot === undefined) { s.x += Math.sign(p.x + 40 - s.x) * Math.min(Math.abs(p.x + 40 - s.x), 520 * dt); if (Math.abs(p.x + 40 - s.x) < 14 || s.t > 3) { s.hot = 0; sfx('warn'); } if (!live && s.t > 1) s = null; }
      else { s.hot += dt; if (s.hot > 0.62) { pops.push({ x: s.x, t: 0 }); dust(s.x, w.floor, 16, { v: 300, r: 14, c: SAND }); sfx('boom'); shake(8); s = null; wait = rand(1.6, 2.6); } }
    }
    for (const q of pops) { q.t += dt; if (q.t < 0.6 && overlap({ x: q.x - 36, y: w.floor - 190, w: 72, h: 190 }, p.box())) p.hurt(w, q.x); for (const f of w.foes) if (!f.dead && q.t < 0.3 && Math.abs(f.x - q.x) < 50 && f.y > w.floor - 80) f.hurt(6, { vx: 0 }, w); }
    while (pops.length && pops[0].t > 1.1) pops.shift();
  };
  w.extra = (g) => {
    const y = w.floor - cam.y;
    if (s) { hump(g, s.x - cam.x, y, 0.62 * clamp(s.t * 3), w.t); if (s.hot !== undefined) mark(g, s.x - cam.x, y, s.hot, 46); }
    for (const q of pops) {
      const h = Math.sin(clamp(q.t / 1.1) * Math.PI) * 215;
      g.save(); g.beginPath(); g.rect(0, -100, view.w, y + 102); g.clip();
      for (let i = 5; i >= 0; i--) { g.save(); g.translate(Math.round(q.x - cam.x + Math.sin(i + q.t * 5) * 4), Math.round(y + 40 - h + i * 36)); g.rotate(-Math.PI / 2); w.art.own.draw(g, i ? 'wormlet' : 'wormaw', 0, 0, { sx: 1.25, sy: 1.25 }); g.restore(); }
      g.restore();
    }
  };
}

export default {
  id: 'dunes',
  title: 'THE DUNES',
  line: 'Everyone stops at the same place. The download.',
  song: 'dunes',
  own: true,
  length: LENGTH,
  floor: FLOOR,
  groundY: 500,
  arena: LENGTH - 850,
  checkpoints: [170, 1450, 2750, 4050, 5150],
  layers: [{ src: 'sky', p: 0.03 }, { src: 'far', p: 0.1 }, { src: 'near', p: 0.26, glows: true }, { src: 'street', p: 0.82, glows: true }],
  vistas: { period: 3400, p: 0.82, list: [[340, 1100], [1740, 2060], [2660, 3140]] },
  cameos: ['prophet', 'slab', 'wormriders', 'errand', 'kaiju', 'forest', 'exit', 'uphill', 'van', 'riders', 'cycle', 'leviathan', 'knight', 'dogfight', 'convoy', 'moths', 'camels', 'booth', 'meteors', 'portal', 'incursion', 'saucer', 'timecar', 'code'],
  crowd: { layer: 3, y: 503, list: [
    [290, 'noor', 2, 0.6], [400, 'stranger', 2, 0.5], [560, 'straw', 2, 2], [690, 'astro', 2, 0.7, true], [790, 'maya', 2, 0.6], [890, 'uncle', 2, 0.5], [1060, 'cat', 2, 0.8, true], [1180, 'chemist', 2, 0.6], [1310, 'bag', 2, 3, true], [1430, 'rhea', 2, 0.6], [1540, 'twin3', 2, 1.1], [1620, 'twin1', 2, 1.1, true], [1750, 'turban', 4, 6],
    [1870, 'tux', 2, 0.4], [1990, 'rocker', 4, 7], [2110, 'pink', 2, 1, true], [2180, 'guest', 4, 4.2, true], [2250, 'zara', 4, 1], [2320, 'sword', 2, 0.5], [2420, 'marine', 2, 0.8], [2530, 'tara', 2, 0.5, true], [2640, 'sleuth', 2, 0.6, true], [2730, 'chef', 2, 1.4], [2830, 'rider', 2, 2], [2950, 'noor', 2, 0.5, true], [3060, 'sheet', 2, 2, true], [3180, 'sweet', 2, 0.5], [3290, 'guest', 4, 4], [3400, 'leela', 4, 0.9, true]] },
  skins: { gunner: 'raider', flyer: 'badge', roller: 'tumble', turret: 'cactus' },
  plain: ['flyer'],
  Boss: Install,
  hints: [{ x: 2860, keys: 'SOMETHING UNDER THE SAND COUNTS STEPS', touch: 'SOMETHING UNDER THE SAND COUNTS STEPS', pad: 'SOMETHING UNDER THE SAND COUNTS STEPS' }],
  build(w) {
    const ledge = (x, y, n) => w.solids.push({ x, y: FLOOR - y, w: n, h: 8, oneway: true });
    const buggy = (x) => { w.prop('buggy', x); ledge(x + 112, 116, 108); ledge(x + 30, 82, 264); };
    const deck = (x) => { w.prop('deck', x); ledge(x, 162, 276); };
    const tower = (x) => { w.prop('tower', x); ledge(x, 312, 276); ledge(x, 162, 276); };
    const crates = (x, n = 2, o = {}) => w.prop(n > 1 ? 'stack' : 'crate', x, { solid: true, hp: n > 1 ? 5 : 3, paper: 3, c: '#4a8a90', ...o });
    const cell = (x) => w.prop('cell', x, { hp: 2, blows: true });
    w.dawn = 0;
    stalker(w, 2880, 3900);

    // The phone field
    w.spawn(880, 'flyer'); w.spawn(980, 'gunner'); w.spawn(1180, 'roller');
    buggy(1010); w.page(1176, 210); w.spawn(1330, 'gunner', { burst: 2 });
    crates(1480, 2, { gift: 'pivot' });
    w.spawn(1650, 'turret'); w.spawn(1700, 'flyer'); w.spawn(1840, 'gunner');
    tower(1880); w.page(2020, 420); w.page(2090, 60); w.spawn(1980, 'gunner', { post: true, up: 162 }); w.spawn(2080, 'gunner', { post: true, up: 312 });
    w.prop('bin', 2230); cell(2370); w.spawn(2420, 'gunner', { post: true }); w.spawn(2480, 'gunner', { post: true });
    // Notifications, all of them
    w.gateAt(2590, [[['flyer', 1], ['flyer', -1], ['flyer', 1, { fan: true }]], [['roller', 1], ['roller', -1], ['gunner', 1, { burst: 2 }]], [['gunner', 1, { burst: 2 }], ['gunner', -1, { burst: 2 }], ['flyer', 1, { gift: 'chai' }], ['roller', 1]]]);
    // Open sand
    crates(2830, 1, { gift: 'shirt' });
    w.page(3080, 60); w.spawn(3180, 'flyer'); w.spawn(3320, 'gunner'); w.page(3500, 150); w.spawn(3560, 'roller'); w.spawn(3700, 'flyer', { gift: 'first' }); w.spawn(3820, 'gunner', { behind: true });
    w.prop('hulk', 3990); ledge(4064, 256, 330); w.page(4230, 330); w.page(4300, 60);
    w.spawn(4160, 'gunner', { post: true, up: 256, burst: 2 }); w.spawn(4330, 'gunner', { post: true, up: 256 }); w.spawn(4540, 'turret'); w.spawn(4600, 'roller');
    deck(4650); w.page(4790, 270); w.spawn(4760, 'gunner', { post: true, up: 162, burst: 2 }); w.spawn(4900, 'flyer', { fan: true });
    cell(4990); crates(5080, 2, { gift: 'ship' });
    w.gateAt(5230, [[['roller', 1], ['roller', -1], ['flyer', 1, { fan: true }]], [['gunner', 1, { burst: 3 }], ['gunner', -1, { burst: 2 }], ['flyer', -1]], [['gunner', 1, { burst: 2 }], ['gunner', -1], ['flyer', 1, { fan: true }], ['roller', 1], ['roller', -1]]]);
    w.page(5400, 60); crates(5520, 1, { gift: 'pivot' });
    w.drop('chai', 5610, FLOOR - 40); w.pickups.at(-1).still = true; w.pickups.at(-1).life = 1e9;
  },
  // The eclipse ends when the download does
  after(g, w, i) {
    if (i || !w.dawn) return;
    const x = 690 - cam.x * 0.03; const y = 134 + Math.round((80 - cam.y) * 0.03);
    const u = ease(w.dawn);
    g.save(); g.beginPath(); g.arc(x, y, 70, 0, 7); g.clip();
    g.fillStyle = '#fff4d0'; g.fillRect(x - 72, y - 72, 144, 144);
    g.fillStyle = '#10060f'; g.beginPath(); g.arc(x + u * 150, y - u * 60, 71, 0, 7); g.fill();
    g.restore();
    glow(g, x - 40 * (1 - u), y + 16 * (1 - u), 160 + 200 * u, '#ffe6a8', 0.5 + 0.2 * u);
  },
  front(g, w) {
    // Wind with things in it
    for (let i = 0; i < 34; i++) {
      const v = 260 + (i % 7) * 90; const y = ((i * 97) % (VH - 120)) + 90 + Math.sin(w.t * 1.4 + i) * 14;
      const x = (((i * 211 - w.t * v - cam.x * (0.9 + (i % 4) * 0.12)) % (view.w + 200)) + view.w + 200) % (view.w + 200) - 100;
      g.globalAlpha = 0.16 + (i % 5) * 0.06; g.fillStyle = i % 3 ? '#ffd09a' : '#ffe8c4'; g.fillRect(Math.round(x), Math.round(y), 8 + (i % 6) * 6, 1 + (i % 9 === 0));
    }
    g.globalAlpha = 1;
    if (!w.dawn) return;
    w.dawn = Math.min(1, w.dawn + 0.01);
    const k = g.createLinearGradient(0, 40, 0, VH);
    k.addColorStop(0, `rgba(255,220,150,${0.3 * w.dawn})`); k.addColorStop(1, `rgba(255,150,80,${0.08 * w.dawn})`);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = k; g.fillRect(0, 0, view.w, VH); g.globalCompositeOperation = 'source-over';
  },
  card: {
    kicker: 'NOVEMBER 2026  /  THE LAST STEP',
    title: 'Seven months of Android. Then one link.',
    text: 'Seedr was an Android app first. People wanted it, and stopped at the download. Distribution is a product decision, so I rebuilt it for the web.',
    was: ['Download', 'Install', 'Sign up', 'Your card'],
    now: ['Open the link', 'Your card, seconds later'],
    proof: 'Interest was never the constraint. The install was.',
    link: ['The decision', 'https://krishkhanvilkar.vercel.app/decisions/android-to-web'],
  },
};
