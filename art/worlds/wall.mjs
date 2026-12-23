// Universe: the Wall. A border kingdom run entirely by its own rulebook, in permanent bad weather.
import { Scene, L, fbm, noise2, hash2, rng, smooth, clamp, ridged, lerp } from '../lib/scene.mjs';
import { stormSky } from '../lib/skies.mjs';
import { stone, arch, hole, surround, glass, torch, brazier, banner, crenels, ivy, armour, column, chain, candles, flame, vary, FIRE } from '../lib/gothic.mjs';
import { openA, openB, splice } from './wall-open.mjs';
import { letters } from '../lib/letters.mjs';
import { person } from '../lib/street.mjs';

export const H = 620;
export const G = 500;
const ST = '#5c6b70';
const ST2 = '#48575e';

const sky = () => stormSky(1280, H, {
  stops: [[0, '#0a1720'], [0.3, '#12303a'], [0.55, '#2a5254'], [0.76, '#a06a3a'], [0.9, '#e89a46'], [1, '#f0b050']],
  sun: { x: 760, y: 372, r: 0, c: '#ffb860', reach: 300 },
  cloud: { dark: '#0d1c26', lit: '#5a7a78', rim: '#ffcf8a', cover: 0.45, sx: 210, sy: 66 }, seed: 12,
});

const wrapH = (w, f) => (x) => { const u = smooth(0.8, 1, x / w); return f(x) * (1 - u) + f(x - w) * u; };

/** A tower with a lid. Returns its top. */
function tower(s, x, y, w, base, c, { roof = 60, lit = 0.3, seed = 1, k = 1, flag = false } = {}) {
  const m = L(c);
  const R = rng(seed);
  s.box(x, y, w, base - y, (X, Y, a, b) => vary(m, (0.5 + 0.9 * smooth(0, 1, a / w) ** 1.5) * (0.78 + 0.4 * fbm(X / 12, Y / 16, seed, 3)) * ((b % (7 * k + 3)) < 1 ? 0.75 : 1)));
  s.box(x - 3 * k, y, w + 6 * k, 6 * k, (X, Y, a, b) => vary(m, b < 2 ? 1.7 : 0.6));
  if (roof) s.box(x - 6 * k, y - roof, w + 12 * k, roof, (X, Y, a, b) => { const half = ((b / roof) ** 1.25 * (w + 12 * k)) / 2; const d = a - (w + 12 * k) / 2; return Math.abs(d) > half ? null : vary(L('#2c3e4c'), (0.55 + 0.75 * clamp(0.5 + d / (half * 2 + 1))) * (b % (4 * k) < 1 ? 0.6 : 1)); });
  else for (let q = 0; q < w; q += 9 * k) s.box(x + q - 2, y - 7 * k, 5 * k, 7 * k, vary(m, 1) && c);
  if (roof) s.box(x + w / 2, y - roof - 12 * k, 1, 14 * k, '#1a2830');
  if (flag) s.box(x + w / 2 + 1, y - roof - 12 * k, 16 * k, 7 * k, (X, Y, a, b) => (a > 16 * k - Math.abs(b - 3.5 * k) - 1 + Math.sin(a) ? null : vary(L('#b0302a'), 0.7 + 0.4 * Math.sin(a / 2.4))));
  const stepX = 9 * k + 2; const stepY = 20 * k;
  for (let j = 14 * k; j < base - y - 10; j += stepY) for (let i = 6 * k; i < w - 5 * k; i += stepX) { if (R() > lit) continue; const g = L(R() < 0.8 ? '#ffb455' : '#ffe0a0'); s.box(x + i, y + j, 2 * k + 1, 5 * k, (X, Y, a, b) => (b < k && (a < 1 || a > 2 * k - 1) ? null : g), 1.1 * (0.5 + R() * 0.6)); }
}

function far() {
  const w = 1500;
  const s = new Scene(w, H); s.loop = true;
  // Mountains in two ranges, snow on the storm side
  for (const [amp, base, sd, c, sn] of [[210, 250, 3, '#3a5a64', '#a8c0c0'], [150, 330, 8, '#2c4650', '#7a9698']]) {
    const f = wrapH(w, (x) => base + 120 - amp * ridged(x / 330, 1.7, sd, 5));
    const tops = Array.from({ length: w + 4 }, (_, x) => f(x % w));
    for (let x = 0; x < w; x++) { const sl = tops[x + 3] - tops[x]; for (let y = Math.floor(tops[x]); y < H; y++) { const d = y - tops[x]; const face = fbm(x / 22 + d / 40, d / 34, sd + 2, 4) + sl * 0.05; const snow = d < 46 * noise2(x / 14, d / 30, sd) + 8 && face > 0.42; s.px(x, y, vary(L(snow ? sn : c), 0.55 + 0.9 * face)); } }
  }
  // The capital: far too many towers on one rock
  const rock = wrapH(w, (x) => 440 - 90 * Math.exp(-(((x - 420) / 170) ** 2)) - 60 * Math.exp(-(((x - 1120) / 120) ** 2)) + 16 * noise2(x / 13, 3, 5));
  for (let x = 0; x < w; x++) for (let y = Math.floor(rock(x)); y < H; y++) s.px(x, y, vary(L('#24383f'), 0.6 + 0.7 * fbm(x / 16, y / 26, 9, 4)));
  const R = rng(6);
  for (const [cx, n, sp, big] of [[420, 19, 250, 1], [1120, 11, 160, 0.7]]) for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1; const x = cx + u * sp * (0.8 + R() * 0.2); const th = (70 + 150 * (1 - Math.abs(u)) ** 1.3 * (0.6 + R() * 0.5)) * big; tower(s, Math.round(x), Math.round(rock(x) - th + 30), Math.round(13 + R() * 17), Math.round(rock(x) + 34), i % 2 ? '#34505a' : '#3e5c64', { roof: R() < 0.8 ? 22 + R() * 36 : 0, seed: i + 3, lit: 0.34, flag: i % 5 === 2 }); }
  s.box(290, 392, 260, 30, (X, Y, a, b) => vary(L('#3a565e'), b < 3 ? 1.6 : 0.8)); for (let q = 0; q < 26; q++) s.box(290 + q * 10, 386, 5, 7, '#3a565e');
  const haze = L('#c08a52');
  return { img: s.bake({ ambient: [0.72, 0.66, 0.6], top: [0.7, 0.86, 0.9], steps: 24, fog: { c: haze, t: (X, Y) => 0.5 * smooth(200, G, Y) } }), glows: [] };
}

/** The curtain wall itself, running off in both directions, with the garrison on it. */
function near() {
  const w = 1700;
  const s = new Scene(w, H); s.loop = true;
  const wallY = 306;
  const m = stone('#3c5259', { bw: 26, bh: 12, seed: 4, moss: 0.58 });
  s.box(0, wallY, w, H - wallY, (X, Y, a, b) => vary(m(X, Y), 0.72 + 0.35 * Math.exp(-b / 60)));
  for (let q = 0; q < w; q += 34) { s.box(q, wallY - 20, 20, 21, m); s.slab(q - 1, wallY - 23, 22, 4, '#6a8288', { cast: 3 }); }
  s.slab(0, wallY + 14, w, 5, '#5a7078', { cast: 12 });
  for (let q = 0; q < w; q += 34) s.box(q + 6, wallY + 19, 9, 9, (X, Y, a, b) => (a < b * 0.7 ? null : vary(L('#4a6068'), 0.8)));
  for (let q = 40; q < w; q += 212) { s.box(q, wallY + 40, 5, 34, '#04070a'); s.box(q - 5, wallY + 54, 15, 5, '#04070a'); s.light(q + 2, wallY + 58, 26, FIRE, 0.4); }
  // Towers that interrupt it
  tower(s, 110, 170, 108, H, '#435a62', { roof: 0, k: 1.8, seed: 5, lit: 0.22 }); s.box(136, 118, 56, 60, m); tower(s, 134, 128, 60, 180, '#435a62', { roof: 74, k: 1.5, seed: 9, lit: 0.5, flag: true });
  tower(s, 610, 96, 84, H, '#3e545c', { roof: 116, k: 1.8, seed: 12, lit: 0.26, flag: true });
  tower(s, 1010, 210, 150, H, '#435a62', { roof: 0, k: 1.8, seed: 15, lit: 0.2 });
  tower(s, 1390, 128, 74, H, '#3e545c', { roof: 98, k: 1.7, seed: 19, lit: 0.3 });
  // A bridge between the tall ones, unsupported by either physics or budget
  s.box(694, 236, 330, 26, (X, Y, a, b) => vary(m(X, Y), b < 3 ? 1.8 : 0.9)); for (let q = 0; q < 5; q++) { const f = arch(54, 60); s.box(700 + q * 64, 262, 64, 50, (X, Y, a, b) => (f(a - 5, b - 2) ? null : m(X, Y))); }
  for (let q = 0; q < 22; q++) s.box(696 + q * 15, 228, 8, 9, m);
  banner(s, 634, 220, 36, 120, { c: '#9a2a22', seed: 3 }); banner(s, 1060, 262, 48, 128, { c: '#2a4a7a', seed: 6 }); banner(s, 146, 226, 36, 108, { c: '#9a2a22', seed: 8 }); banner(s, 1410, 260, 32, 110, { c: '#c0882a', trim: '#2a1a10', seed: 9 });
  for (const q of [80, 240, 380, 540, 730, 880, 1190, 1310, 1490, 1620]) torch(s, q, wallY - 8, { r: 74, i: 0.9 });
  ivy(s, 300, wallY + 20, 200, 130, 3); ivy(s, 1200, wallY + 20, 170, 150, 5);
  return { img: s.bake({ ambient: [0.34, 0.42, 0.5], top: [0.42, 0.58, 0.66], steps: 26, fog: { c: L('#7a6a58'), t: (X, Y) => 0.3 * smooth(300, G, Y) } }), glows: s.glows };
}

// The patron saint of shipping it: halo, wet hair, yellow henley
const SAINT = (u, v) => {
  const x = (u - 0.5) * 88; const y = v * 272;
  const d = Math.hypot(x, y - 82);
  if (Math.abs(d - 31) < 1.6) return 0;
  if (Math.hypot(x / 10.5, (y - 84) / 14) < 1) return y < 78 || x < -7 ? '#2a1c26' : '#e8a878';
  if (d < 31) return '#ffd84a';
  const sh = 14 + 20 * smooth(98, 112, y) - 14 * smooth(124, 160, y);
  if (y > 97 && y < 168 && Math.abs(x) < sh) return Math.abs(Math.abs(x) - sh) < 1.6 || (Math.abs(x) < 0.9 && y < 130) ? 0 : '#ffb818';
  if (y > 100 && y < 178 && Math.abs(Math.abs(x) - 30) < 6) return '#e89a10';
  if (y >= 168 && y < 252 && Math.abs(Math.abs(x) - 8.5) < 7.5) return '#20222e';
  return y > 246 ? '#2f7a4a' : ['#2a4ab0', '#3a62c8', '#223a8a'][Math.floor(u * 7 + v * 13) % 3];
};

function books(s, x, y, w, h, seed) {
  const R = rng(seed);
  s.box(x, y, w, h, '#1c120c');
  for (let j = 0; j < h - 12; j += 24) {
    for (let i = 2; i < w - 6;) { const scroll = R() < 0.25; const bw = scroll ? 8 : 3 + R() * 6; const bh = scroll ? 7 : 13 + R() * 7; const k = L(['#8a2a20', '#2f5a6a', '#a8803a', '#4a6a3a', '#5a3a6a', '#c8b48a'][Math.floor(R() * 6)]); if (scroll) s.disc(x + i + 4, y + j + 16, 4, 3.5, (X, Y, a, b) => vary(L('#e0cfa0'), 0.9 - 0.4 * Math.hypot(a, b))); else s.box(x + i, y + j + 20 - bh, bw, bh, (X, Y, a, b) => vary(k, (a < 1 ? 1.5 : a > bw - 2 ? 0.5 : 0.9) * (b === 3 || b === Math.floor(bh) - 4 ? 1.8 : 1))); i += bw + 0.6; }
    s.slab(x, y + j + 20, w, 4, '#5a3a22', { cast: 5 });
  }
}

function rampart() {
  const W = 2400;
  const s = new Scene(W, H);
  const A = stone(ST, { bw: 40, bh: 20, seed: 3 });
  const B = stone(ST2, { bw: 34, bh: 17, seed: 9, moss: 0.56 });
  const wall = (x, y, w, mat) => { s.box(x, y, w, G - y, mat); s.dim(x, y, w, 30, 0.6, 'd'); s.dim(x + w, y, 12, G - y, 0.4, 'r'); };
  const quoin = (x, y, n = 1) => { for (let q = y; q < G; q += 24) s.slab(x - (n < 0 ? (q / 24) % 2 * 8 : 0), q, 16 + (Math.floor(q / 24) % 2) * 8, 23, '#74848a', { cast: 0 }); };

  // --- 1. Gatehouse ------------------------------------------------------ 0..420
  wall(0, 60, 420, A); crenels(s, 0, 60, 420, A); quoin(0, 74); quoin(396, 74, -1);
  const gx = 118; const gw = 184; const ga = arch(gw, 262, 0.7);
  surround(s, gx, 238, gw, 262, '#7a8a90', 14);
  s.box(gx, 238, gw, 262, (X, Y, a, b) => (ga(a, b) ? vary(L('#1a1410'), 1 + 1.6 * smooth(60, 262, b)) : null));
  s.light(gx + gw / 2, 470, 150, FIRE, 1.1);
  for (let q = 10; q < gw; q += 21) s.box(gx + q, 238, 5, 176, (X, Y, a, b) => (ga(q + a, b) ? vary(L('#6a6458'), a > 3 ? 1.6 : 0.7) : null));
  for (let j = 24; j < 176; j += 26) s.box(gx, 238 + j, gw, 5, (X, Y, a, b) => (ga(a, j) ? vary(L('#6a6458'), b < 1 ? 1.7 : 0.7) : null));
  for (let q = 10; q < gw; q += 21) s.box(gx + q, 414, 5, 10, (X, Y, a, b) => (Math.abs(a - 2) > 3 - b / 3 ? null : L('#8a8478')));
  person(s, gx + 126, 498, { h: 140, c: '#3a2a26', skin: '#8a5a3c' });
  s.slab(gx - 20, 190, gw + 40, 32, '#3a464a', { cast: 14 }); letters(s, gx - 5, 199, 'EVERYTHING ELSE IS PROHIBITED', 1, '#e8c87a', 0.7); letters(s, gx - 5, 209, 'SO IS THIS SIGN', 1, '#a89868', 0.4);
  for (const x of [gx - 34, gx + gw + 34]) torch(s, x, 306, { r: 170, i: 1.3 });
  banner(s, 22, 96, 56, 190, { text: ['RULE', '9'], k: 2, seed: 3 }); banner(s, 344, 96, 52, 176, { text: ['RULE', '10'], k: 2, seed: 5 });
  glass(s, 176, 92, 26, 66, { seed: 6, size: 7, i: 0.4 }); glass(s, 222, 92, 26, 66, { seed: 8, size: 7, i: 0.4 });
  armour(s, 56, G, { item: 'WAIT' });
  ivy(s, 300, 60, 110, 210, 4);

  // --- 2. Open parapet: this is what the wall is for --------------------- 420..700
  s.box(420, 398, 280, 102, B); crenels(s, 420, 398, 280, B, { m: 38, gap: 30, h: 30 });
  brazier(s, 470, 392, { r: 150 });
  s.slab(560, 352, 8, 44, '#4a3626', { cast: 0 }); s.box(522, 326, 88, 40, '#6a4c30'); s.slab(520, 324, 92, 4, '#a07a4a', { cast: 0 }); letters(s, 529, 334, 'QUEUE FROM HERE', 1, '#f4e4b8', 0.3); letters(s, 529, 348, '40 YEARS', 1, '#f0a040', 0.6);
  chain(s, 652, 240, 366);

  // --- 3. The great hall, all glass --------------------------------------- 700..1200
  wall(700, 20, 500, A); quoin(700, 30); quoin(1176, 30, -1);
  for (const x of [724, 866, 1008, 1150]) { s.slab(x, 70, 26, 430, '#66767c', { cast: 0 }); s.dim(x + 26, 70, 12, 430, 0.45, 'r'); s.slab(x - 5, 250, 36, 9, '#7a8a90', { cast: 10 }); s.slab(x - 5, 66, 36, 9, '#7a8a90', { cast: 10 }); s.slab(x - 8, 470, 42, 30, '#5a6a70', { cast: 0 }); }
  glass(s, 764, 112, 88, 240, { seed: 3, i: 0.9 });
  glass(s, 906, 88, 88, 272, { seed: 5, motif: SAINT, glow: '#ffd070', i: 1.1, size: 8 });
  glass(s, 1048, 112, 88, 240, { seed: 11, i: 0.9, set: ['#2a62c0', '#38b0d0', '#7a3ab0', '#dfe8f0', '#2f9a6a'], glow: '#7ab0ff' });
  s.slab(760, 392, 96, 40, '#2c363a'); letters(s, 768, 400, 'MINUTES OF THE', 1, '#e8d8a8', 0.5); letters(s, 768, 412, 'LAST MEETING', 1, '#e8d8a8', 0.5); for (let i = 0; i < 6; i++) s.box(768, 424 + i, 70, 1, i % 2 ? '#8a8060' : '#2c363a');
  s.slab(1046, 392, 92, 40, '#2c363a'); letters(s, 1054, 400, 'NEXT MEETING:', 1, '#e8d8a8', 0.5); letters(s, 1054, 413, 'SAME MEETING', 1, '#f0a040', 0.7);
  candles(s, 880, 498, 9); candles(s, 960, 498, 6); torch(s, 879, 384, { r: 110 }); torch(s, 1021, 384, { r: 110 });

  // --- 4. Cloister: arches straight through to the weather ---------------- 1200..1560
  s.box(1200, 176, 372, 324, B); crenels(s, 1200, 176, 372, B, { m: 30, gap: 22, h: 26 });
  for (let q = 0; q < 3; q++) { const x = 1218 + q * 118; const f = arch(94, 262, 0.8); surround(s, x, 214, 94, 262, '#74848a', 8); hole(s, x, 214, 94, 206, f); s.box(x, 420, 94, 80, B); s.slab(x - 4, 414, 102, 9, '#7a8a90', { cast: 9 }); chain(s, x + 46, 214, 262); s.disc(x + 47, 272, 11, 12, '#3a2c20'); s.disc(x + 47, 272, 7, 8, '#ffd078', 2.2); s.light(x + 47, 272, 110, '#ffb050', 1, { glow: 58 }); }
  ivy(s, 1200, 176, 372, 150, 9);
  s.slab(1250, 392, 30, 22, '#8a4a2a', { cast: 0 }); for (let i = 0; i < 40; i++) { const a = hash2(i, 1, 4) * 26 - 13; const b = hash2(i, 2, 4) * 26; s.disc(1265 + a, 390 - b, 2.4, 2, i % 5 ? '#4a7a3a' : '#e04a5a'); }

  // --- 5. The Last Draft: tavern and forge ------------------------------- 1560..1950
  wall(1572, 120, 380, stone('#5a5048', { bw: 30, bh: 15, seed: 14, moss: 0.66 }));
  for (const [x0, y0, x1, y1] of [[1572, 126, 1952, 126], [1572, 226, 1952, 226], [1590, 126, 1590, 226], [1700, 126, 1700, 226], [1822, 126, 1822, 226], [1938, 126, 1938, 226], [1700, 226, 1762, 126], [1822, 126, 1762, 226]]) s.line(x0, y0, x1, y1, '#3c281a', { w: 9 });
  for (const x of [1614, 1850]) { s.box(x, 150, 58, 58, (X, Y, a, b) => { const d = ((a + b) % 12 < 1 || (a - b + 240) % 12 < 1); return d ? [0.01, 0.008, 0.006] : vary(L('#ffb84a'), 0.5 + 0.4 * noise2(a / 9, b / 9, x)); }, 1.4); s.slab(x - 5, 208, 68, 6, '#4a3222', { cast: 8 }); s.light(x + 29, 180, 90, '#ffb050', 0.8, { glow: 44 }); }
  s.slab(1560, 108, 404, 14, '#3c281a', { cast: 14 }); for (let q = 0; q < 50; q++) s.box(1562 + q * 8, 74 + (q % 3), 7, 36, (X, Y, a, b) => vary(L(['#3a4a50', '#445860', '#32424a'][q % 3]), a > 5 ? 1.5 : b % 12 < 1 ? 0.4 : 0.9));
  // Bar, open to the street
  s.box(1600, 262, 190, 238, (X, Y, a, b) => vary(L('#4a2c1a'), (a % 20 < 1 ? 0.35 : 0.8 + 0.4 * noise2(X / 4, Y / 40, 5)) * (0.5 + 0.5 * (1 - b / 238))));
  for (let j = 0; j < 3; j++) { s.slab(1610, 300 + j * 30, 170, 4, '#7a5030', { cast: 6 }); for (let i = 0; i < 17; i++) { const c = ['#d8a13a', '#6aa86a', '#b23a2c', '#d8d0b8', '#5a8ac0'][(i * 3 + j) % 5]; const h = 10 + ((i * 5 + j * 3) % 9); s.box(1613 + i * 10, 300 + j * 30 - h, 6, h, (X, Y, a, b) => vary(L(c), a > 4 ? 1.7 : b < 4 ? 0.5 : 0.85), 0.2); } }
  person(s, 1720, 500, { h: 150, c: '#7a2a24', skin: '#9a6a48' });
  s.slab(1592, 430, 206, 8, '#8a5c36', { cast: 8 }); s.box(1598, 438, 194, 62, (X, Y, a, b) => vary(L('#5c3820'), (a % 24 < 1 ? 0.3 : 0.85) * (1 - b / 140)));
  for (const x of [1624, 1652, 1752]) { s.box(x, 414, 12, 16, (X, Y, a, b) => vary(L('#c88a3a'), a > 9 ? 1.7 : 0.8)); s.box(x - 1, 410, 14, 5, '#fff4dc'); }
  s.light(1695, 290, 190, '#ffa848', 1.4, { glow: 100 });
  s.slab(1604, 236, 182, 22, '#1c120c', { cast: 12 }); letters(s, 1614, 240, 'THE LAST DRAFT', 2, '#ffc860', 1.5); s.light(1695, 246, 110, '#ffb050', 0.8);
  // The forge
  s.box(1812, 262, 122, 238, '#1a100c'); s.box(1830, 330, 86, 90, (X, Y, a, b) => { const d = Math.hypot((a - 43) / 43, (b - 60) / 50); return d > 1 ? vary(L('#4a4240'), 0.8 + 0.4 * hash2(a >> 3, b >> 3, 2)) : null; }); s.box(1840, 344, 66, 70, (X, Y, a, b) => (Math.hypot((a - 33) / 33, (b - 46) / 44) > 1 ? null : vary(L(b > 44 ? '#ff7a1e' : '#ffb84a'), 0.4 + 0.9 * noise2(a / 5, b / 5, 4) * (b / 70))), 1.6);
  s.light(1873, 390, 190, '#ff7a2a', 1.6, { glow: 92 });
  s.slab(1846, 452, 54, 11, '#8a929a', { cast: 0 }); s.box(1862, 463, 22, 37, '#4a4e54'); s.box(1890, 446, 24, 4, '#ffb04a', 1.8);
  for (let i = 0; i < 6; i++) { s.box(1820 + i * 19, 272, 3, 40 + (i % 3) * 8, (X, Y, a) => L(a > 1 ? '#e8f0f4' : '#7a8890')); s.box(1816 + i * 19, 270, 11, 3, '#c8963a'); }

  // --- 6. Archive tower: form stores -------------------------------------- 1952..2230
  wall(1952, 0, 280, A); quoin(1952, 0); quoin(2208, 0, -1);
  const af = arch(168, 292, 0.8);
  surround(s, 2008, 208, 168, 292, '#7a8a90', 12); s.box(2008, 208, 168, 292, (X, Y, a, b) => (af(a, b) ? L('#140c08') : null));
  const keep = s.a.slice(); books(s, 2008, 226, 168, 270, 5); for (let j = 0; j < 292; j++) for (let i = 0; i < 168; i++) if (!af(i, j)) { const q = (208 + j) * W + 2008 + i; for (let k = 0; k < 3; k++) s.a[q * 3 + k] = keep[q * 3 + k]; }
  s.line(2050, 498, 2074, 262, '#8a6238', { w: 4 }); s.line(2072, 498, 2096, 262, '#8a6238', { w: 4 }); for (let q = 0; q < 14; q++) s.box(2053 + q * 1.7, 484 - q * 16, 22, 3, '#a87a4a');
  person(s, 2140, 498, { h: 138, c: '#4a3a5a', skin: '#c89a74' });
  s.light(2092, 330, 170, '#ffb458', 1.3, { glow: 90 }); candles(s, 2016, 498, 5);
  s.slab(1996, 164, 192, 26, '#2c363a', { cast: 12 }); letters(s, 2008, 170, 'FORMS ABOUT FORMS', 2, '#e8c87a', 0.8);
  for (const x of [1984, 2196]) torch(s, x, 306, { r: 150 });
  glass(s, 2070, 52, 44, 92, { seed: 21, size: 8, i: 0.6 });
  // Red tape, holding the whole thing up
  for (const [x0, y0, x1, y1, sg] of [[1940, 40, 2250, 120, 14], [1940, 150, 2250, 30, 10]]) { s.line(x0, y0, x1, y1, '#c8281e', { w: 6, sag: sg }); s.line(x0, y0 + 1, x1, y1 + 1, '#ff6a50', { w: 1, sag: sg }); }

  // --- 7. Breach: something has already been through here ------------------ 2232..2400
  const br = (x) => 330 + 90 * Math.sin((x - 2232) / 46) ** 2 + 26 * noise2(x / 7, 2, 6);
  for (let x = 2232; x < 2400; x++) for (let y = Math.floor(br(x)); y < G; y++) s.px(x, y, vary(B(x, y), y - br(x) < 3 ? 1.7 : 1));
  for (let i = 0; i < 26; i++) { const x = 2236 + hash2(i, 1, 7) * 156; const z = 7 + hash2(i, 2, 7) * 17; s.slab(x, G - z * 0.8, z * 1.3, z * 0.8, i % 3 ? ST : '#7a8a8c', { cast: 0 }); }
  s.line(2300, 498, 2322, 300, '#5a3c26', { w: 6 }); s.box(2322, 300, 46, 60, (X, Y, a, b) => (a > 46 - b * 0.3 - 4 * Math.sin(b / 5) ? null : vary(L('#9a2a22'), 0.6 + 0.5 * Math.sin(a / 5) ** 2)));
  brazier(s, 2262, G, { r: 130 });

  s.dim(0, G - 50, W, 50, 0.45, 'u');
  const lit = (q, at) => ({ at, img: q.bake({ ambient: [0.16, 0.22, 0.27], top: [0.3, 0.42, 0.5], steps: 26 }), glows: q.glows });
  return splice(lit(s), [lit(openA(), 1200), lit(openB(), 1572)]);
}

/** Flagstones, a gutter, and a century of puddles. */
function ground(w = 1600) {
  const s = new Scene(w, 120); s.loop = true;
  const k = L('#5e6c6e');
  const wrap = (f) => (x, y) => { const u = smooth(0.85, 1, x / w); return f(x, y) * (1 - u) + f(x - w, y) * u; };
  const n = wrap((x, y) => fbm(x / 36, y / 9, 4, 4)); const moss = wrap((x, y) => fbm(x / 26, y / 7, 14, 4));
  const rows = [0, 8, 19, 34, 54, 80, 120];
  s.box(0, 0, w, 120, (x, y) => { let r = 0; while (y >= rows[r + 1]) r++; const pw = [50, 64, 80, 100, 100, 160][r]; const o = [0, 21, 47, 13, 60, 90][r]; const fx = (x + o) % pw; const h = hash2(Math.floor((x + o) / pw), r, 6); const seam = fx < 2 || y - rows[r] < 1; const v = (seam ? 0.28 : (0.5 + 0.55 * n(x, y)) * (0.68 + 0.5 * h) * (y - rows[r] < 2 ? 1.4 : 1)) * (1 - y / 260); const g = moss(x, y) > 0.66 && (seam || hash2(x, y, 3) > 0.4); return g ? vary(L('#4a6a34'), v * 1.1) : vary(k, v); });
  return s.bake({ ambient: [0.42, 0.46, 0.5], steps: 26 });
}

export const LAYERS = { sky: () => ({ img: sky() }), far, near, street: rampart, ground: () => ({ img: ground() }) };
