// Universe: a monsoon-night Mumbai a few decades out. Kind, crowded, wet, and never asleep.
import { Scene, L, hex, fbm, noise2, hash2, rng, smooth, clamp, lerp, brick, plaster, corrugated, concrete, tiles, flat, bayer, Img } from '../lib/scene.mjs';
import { neon, win, ac, pipe, plant, balcony, awning, shutter, bulbs, lantern, dish, cables, person } from '../lib/street.mjs';

export const H = 620;
export const G = 500; // where the street meets the buildings
const WARM = '#ffb35a';
const CYAN = '#4fe0e6';
const PINK = '#ff4f8e';
const RED = '#ff4a34';

export function sky(w = 1280, h = H) {
  const s = new Img(w, h);
  const stops = [[0, '#070a18'], [0.3, '#0e1530'], [0.55, '#1e2a4c'], [0.75, '#3b3d64'], [0.9, '#6a4a68'], [1, '#8a5a66']].map(([t, c]) => [t, hex(c)]);
  const at = (t) => { let i = 1; while (i < stops.length - 1 && t > stops[i][0]) i++; const [a, ca] = stops[i - 1]; const [b, cb] = stops[i]; const u = clamp((t - a) / (b - a)); return [0, 1, 2].map((k) => lerp(ca[k], cb[k], u)); };
  const wrap = (x, y, sx, sy, sd, o = 5) => { const u = x / w; return lerp(fbm(x / sx, y / sy, sd, o), fbm((x - w) / sx, y / sy, sd, o), smooth(0.7, 1, u)); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let c = at((y / (h * 0.86)) + (bayer(x, y) - 0.5) * 0.03);
    // Monsoon cloud, lit from below by the city and from behind by the moon
    const n = wrap(x, y, 190, 62, 4);
    const n2 = wrap(x, y - 7, 190, 62, 4);
    const d = smooth(0.43, 0.62, n);
    const under = clamp((n - n2) * 9 + 0.35);
    const moon = Math.exp(-(((x - 860) / 210) ** 2) - ((y - 150) / 130) ** 2);
    const md = Math.hypot(x - 860, y - 150);
    if (md < 47) { const v = 0.82 + 0.24 * fbm(x / 13, y / 13, 9, 4) - 0.16 * smooth(0.5, 0.62, fbm(x / 20, y / 20, 5, 3)); c = [236 * v, 226 * v, 206 * v]; }
    const cloud = [lerp(18, 74, under) + moon * 120 * (0.35 + under), lerp(20, 60, under) + moon * 104 * (0.35 + under), lerp(40, 92, under) + moon * 92 * (0.35 + under)];
    const q = d * 0.92 + 0;
    c = c.map((v, k) => lerp(v + moon * 34, cloud[k] + (y / h) * [44, 24, 24][k], q));
    const m = Math.max(...c, 1);
    const f = Math.floor((m / 255) * 26 + bayer(x, y) * 0.9) / 26 / (m / 255);
    s.px.set([...c.map((v) => Math.round((v * f) / 6) * 6), 255], (y * w + x) * 4);
  }
  return s;
}

/** Distant towers: silhouettes in haze, with a few hundred lit rooms. */
export function skyline(w, { near = 0, seed = 1 } = {}) {
  const s = new Scene(w, H);
  s.loop = true;
  const R = rng(seed);
  const base = near ? '#1b2036' : '#2f3656';
  let x = 0;
  const tops = [];
  while (x < w - 20) {
    const bw = Math.round((near ? 74 : 44) + R() * (near ? 90 : 54));
    const bh = Math.round((near ? 190 : 130) + R() ** 1.6 * (near ? 250 : 260));
    const y = G + 60 - bh;
    const k = L(base).map((v) => v * (0.7 + R() * 0.6));
    const setback = R() < 0.4 ? 10 + R() * 14 : 0;
    s.box(x, y, bw, H - y, (X, Y, a, b) => (setback && b < 46 && (a < setback || a > bw - setback) ? null : k.map((v) => v * (a > bw - 5 ? 1.8 : a < 3 ? 0.6 : 1) * (0.8 + 0.3 * fbm(X / 20, Y / 30, seed, 3)))));
    const gx = near ? 9 : 6;
    const gy = near ? 13 : 8;
    const lit = 0.22 + R() * 0.3;
    const tone = [WARM, '#ffd9a0', '#9fd8ff', '#ffb35a', CYAN][Math.floor(R() * 5)];
    for (let j = 10; j < bh - 60; j += gy) for (let i = 6; i < bw - 7; i += gx) {
      if (setback && j < 48 && (i < setback + 3 || i > bw - setback - 6)) continue;
      const r = R();
      if (r < lit) s.box(x + i, y + j, near ? 4 : 2, near ? 6 : 3, r < 0.05 ? '#9fd8ff' : tone, (near ? 0.34 : 0.3) * (0.3 + R()));
      else s.box(x + i, y + j, near ? 4 : 2, near ? 6 : 3, '#0a0d1a', 0.1);
    }
    if (R() < 0.6) { const mh = 20 + R() * 50; s.box(x + bw * 0.5, y - mh, near ? 2 : 1, mh, base); s.box(x + bw * 0.5 - 1, y - mh, 3, 3, RED, 2.4); s.light(x + bw * 0.5, y - mh, 30, RED, 0.6, { glow: 12 }); }
    if (near && R() < 0.5) { s.box(x + 8, y - 24, 30, 18, flat(base)); for (let q = 0; q < 4; q++) s.box(x + 9 + q * 9, y - 6, 2, 6, '#0c0f1c'); }
    tops.push([x, y, bw, bh]);
    x += bw + (R() < 0.3 ? 6 + R() * 26 : 0);
  }
  if (near) {
    // Hoardings on the roofs, and one very tall word
    const t = tops.filter((q) => q[2] > 96);
    const put = (n, text, c, k) => { const q = t[n % t.length]; const tw = text.length * 6 * k; s.box(q[0] + q[2] / 2 - tw / 2 - 6, q[1] - 12 - 7 * k, tw + 10, 7 * k + 10, '#0b0d18'); for (const o of [0.2, 0.8]) s.box(q[0] + q[2] * o, q[1] - 4, 3, 8, '#0b0d18'); neon(s, q[0] + q[2] / 2 - tw / 2, q[1] - 7 - 7 * k, text, c, { k, r: 80, i: 0.8, core: 1.5 }); };
    put(1, 'SHIP IT', PINK, 3);
    put(3, 'DAY 14', CYAN, 3);
    put(5, 'BOMBAY', '#ffc46a', 3);
  }
  const haze = L(near ? '#4a4468' : '#5a5078');
  return { img: s.bake({ ambient: near ? [0.5, 0.5, 0.75] : [0.75, 0.75, 1], steps: 24, fog: { c: haze, t: (X, Y) => (near ? 0.5 : 0.9) * smooth(90, G, Y) } }), glows: s.glows };
}

function shopfront(s, x, y, w, h, { seed = 1, c = '#ff9a4a', kind = 'chai' } = {}) {
  // Interior first: back wall, shelves, goods, someone at work
  const back = tiles(kind === 'cafe' ? '#2c4a5c' : '#8a3a2a', { s: 9, seed });
  s.box(x, y, w, h, (X, Y, a, b) => back(X, Y).map((v) => v * (0.55 + 0.6 * (1 - b / h))));
  const R = rng(seed);
  for (let j = 16; j < h * 0.5; j += 26) {
    s.slab(x + 6, y + j + 14, w - 12, 3, '#5a3a26', { cast: 5 });
    for (let i = 10; i < w - 16;) { const bw = 4 + R() * 7; const bh = 7 + R() * 9; const q = ['#d8a13a', '#b23a2c', '#3d7a6a', '#d8d0b8', '#7a4a9a', '#4a7ac0'][Math.floor(R() * 6)]; const k = L(q); s.box(x + i, y + j + 14 - bh, bw, bh, (X, Y, a, b) => k.map((v) => v * (a < 1 ? 1.5 : b < 2 ? 0.5 : 0.8 + 0.3 * R()))); i += bw + 1 + R() * 3; }
  }
  person(s, x + w * 0.64, y + h, { h: 152, c: kind === 'cafe' ? '#2a3a4a' : '#c8b89a', skin: '#7a4c34' });
  // Counter
  const cy = y + h - 58;
  s.slab(x, cy, w, 58, (X, Y, a, b) => corrugated('#6a4a34', { p: 9, seed })(X, Y).map((v) => v * (1 - b / 140)), { cast: 0 });
  s.slab(x - 3, cy - 5, w + 6, 6, '#9a8468', { cast: 7 });
  if (kind === 'chai') {
    // The kettle, always on
    s.disc(x + 34, cy - 16, 14, 11, (X, Y, a, b) => L('#c8ccd4').map((v) => v * (0.35 + 0.7 * clamp(a * 0.5 - b + 0.3))));
    s.box(x + 30, cy - 31, 8, 5, '#8a8e98').line(x + 47, cy - 18, x + 56, cy - 27, '#b8bcc8', { w: 2 }).box(x + 24, cy - 6, 20, 2, '#ff7a2a', 2);
    s.light(x + 34, cy - 4, 40, '#ff7a2a', 0.8);
    for (let q = 0; q < 6; q++) s.box(x + 72 + q * 8, cy - 11, 5, 6, (X, Y, a, b) => L(b < 1 ? '#e8e0d0' : '#a8622c').map((v) => v * (a === 0 ? 1.6 : 1)));
  } else for (let q = 0; q < 3; q++) { const sx = x + 12 + q * ((w - 30) / 3); s.slab(sx, cy - 32, 34, 25, '#14181f', { cast: 0 }); s.box(sx + 2, cy - 30, 30, 21, (X, Y, a, b) => { const on = hash2(Math.floor(a / 2), Math.floor(b / 3), q + 3) > 0.45 && b % 3 < 2 && a < 6 + 22 * hash2(1, Math.floor(b / 3), q); return L(on ? '#9ff5e8' : '#0e3a48'); }, 1.6); s.light(sx + 17, cy - 20, 60, CYAN, 0.35); }
  s.light(x + w * 0.5, y + 8, w * 1.05, c, 1.3, { glow: w * 0.6 });
  s.box(x + w * 0.5 - 12, y + 2, 24, 3, '#fff2d0', 3);
  // Light thrown out on to the pavement
  s.light(x + w * 0.5, y + h - 4, w * 1.1, c, 0.9, { sy: 0.4 });
}

function edge(s, x, y0, w = 10, c = '#3a3036') { s.box(x, y0, w, G - y0, (X, Y, a) => brick(c, { bw: 10, bh: 12, seed: 8 })(X, Y).map((v) => v * (a > w - 2 ? 1.9 : a < 2 ? 0.5 : 1.1))); s.dim(x + w, y0, 9, G - y0, 0.45, 'r'); }

export function street() {
  const W = 2400;
  const s = new Scene(W, H);
  const wall = (x, y, w, mat, cap = '#5a5058') => { s.box(x, y, w, G - y, mat); s.dim(x, y, w, 34, 0.55, 'd'); s.slab(x - 5, y - 8, w + 10, 10, cap, { cast: 10 }); };

  // --- 1. The chai shop ------------------------------------------------ 0..380
  wall(0, 74, 380, plaster('#8a2f2a', { seed: 3, under: '#6a4a40' }), '#6a3a34');
  edge(s, 0, 74, 9); edge(s, 366, 74, 14, '#4a2a2c');
  shopfront(s, 34, 318, 216, 182, { seed: 5 });
  awning(s, 24, 294, 236, { d: 28, seed: 4 });
  s.slab(282, 326, 66, 174, '#3a2620', { cast: 0 });
  s.box(288, 332, 54, 168, (X, Y, a, b) => L('#5a3626').map((v) => v * (a % 18 < 1 || b % 56 < 2 ? 0.35 : 0.7 + 0.5 * fbm(X / 5, Y / 30, 3, 3))));
  s.disc(334, 420, 2.5, 2.5, '#d8a84a');
  lantern(s, 268, 344, { r: 12 });
  lantern(s, 358, 344, { r: 12 });
  s.box(60, 254, 160, 34, '#180d10'); s.slab(56, 250, 168, 3, '#7a4a3a');
  neon(s, 82, 258, 'CHAI', '#ffcf6a', { k: 3, r: 70, i: 1 });
  neon(s, 160, 261, '24/7', RED, { k: 2, r: 40, i: 0.5 });
  win(s, 44, 122, 60, 76, { kind: 'person', bars: true, seed: 2 });
  win(s, 150, 122, 60, 76, { kind: 'curtain', c: '#ffa04a', seed: 3 });
  balcony(s, 30, 236, 200, { seed: 7, plants: 6 });
  win(s, 278, 128, 52, 66, { kind: 'dark', seed: 5 });
  ac(s, 286, 214, { seed: 2 });
  pipe(s, 256, 82, 300, { seed: 2 });
  dish(s, 346, 60, 14);
  bulbs(s, -4, 288, 300, 300, { n: 13, sag: 20 });

  // --- alley, looking through to the city ------------------------------- 380..470
  s.box(380, 380, 96, 120, (X, Y, a, b) => brick('#2e2a38', { seed: 5 })(X, Y).map((v) => v * 0.8));
  s.slab(380, 372, 96, 9, '#4a4650');
  for (let q = 0; q < 6; q++) s.slab(392 + q * 6, 488 - q * 14, 72 - q * 8, 14, '#4a4a58', { cast: 3 });
  lantern(s, 428, 330, { c: '#ff7a3a', r: 10, i: 0.8 });
  cables(s, 372, 120, 478, 150, 7, 4);
  bulbs(s, 372, 210, 480, 190, { n: 6, sag: 16 });

  // --- 2. Apartments ---------------------------------------------------- 476..900
  wall(476, 20, 424, concrete('#4a5a68', { seed: 6, pw: 106, ph: 104 }), '#5c6670');
  edge(s, 476, 20, 8, '#3a4450'); edge(s, 886, 20, 14, '#3a4450');
  for (const [i, x] of [500, 604, 708, 812].entries()) for (const [j, y] of [52, 158].entries()) win(s, x, y, 54, 66, { kind: ['tv', 'dark', 'curtain', 'shelf', 'blind', 'person', 'dark', 'plant'][(i * 2 + j) % 8], c: ['#6ab8ff', WARM, '#ffd08a', WARM][(i + j) % 4], seed: i * 3 + j + 2, bars: j === 1 && i % 2 === 0 });
  ac(s, 562, 234, { seed: 3 }); ac(s, 668, 132, { seed: 5 }); ac(s, 770, 238, { seed: 9 });
  balcony(s, 592, 252, 84, { seed: 21, plants: 3, h: 30 });
  pipe(s, 694, 28, 300, { seed: 5, w: 6 }); pipe(s, 702, 28, 270, { seed: 6, w: 4, c: '#6a4a3a' });
  shutter(s, 502, 338, 150, 162, { tag: 'WHY NOT', seed: 3 });
  s.slab(496, 326, 162, 12, '#3c444e');
  shutter(s, 672, 338, 92, 162, { c: '#6a3a34', seed: 8, tag: 'V2', tagC: '#ffb03a' });
  s.slab(666, 326, 104, 12, '#3c444e');
  // Vending machine
  s.slab(790, 356, 74, 144, '#a8322c', { cast: 0 });
  s.box(796, 364, 48, 92, (X, Y, a, b) => { const row = Math.floor(b / 23); const c = Math.floor(a / 8); if (b % 23 > 19) return L('#1a2230'); const k = L(['#e04a3a', '#3ab0d8', '#e8c03a', '#58b858', '#e8e8f0'][Math.floor(hash2(c, row, 4) * 5)]); return a % 8 < 6 && b % 23 > 5 ? k.map((v) => v * 0.8) : L('#bfe8f8').map((v) => v * 0.55); }, 1.3);
  s.box(849, 376, 10, 20, '#10141c').box(851, 379, 6, 4, '#6aff9a', 2).box(798, 464, 44, 14, '#0a0c12');
  s.light(822, 410, 130, '#aee4ff', 1.1, { glow: 60 });
  // Vertical sign
  s.slab(858, 62, 30, 208, '#12141f', { cast: 0 });
  neon(s, 866, 72, 'PARALLEL', CYAN, { k: 3, vertical: true, r: 110, i: 1.1 });
  bulbs(s, 480, 306, 900, 300, { n: 15, sag: 12 });

  // --- 3. Low stall under a tin roof ------------------------------------- 900..1130
  s.box(900, 352, 236, 148, (X, Y) => corrugated('#3f5a5c', { p: 8, seed: 4 })(X, Y));
  shopfront(s, 920, 372, 150, 128, { seed: 11, c: '#ffb85a' });
  s.box(1084, 384, 42, 116, (X, Y, a, b) => L('#24303a').map((v) => v * (b % 38 < 2 ? 0.4 : 1)));
  awning(s, 902, 330, 228, { d: 30, tin: true, seed: 5 });
  s.box(930, 292, 170, 36, '#141018'); s.slab(926, 288, 178, 4, '#5a4a3a');
  neon(s, 944, 299, 'VADA PAV', '#ff8a3a', { k: 3, r: 80, i: 1 });
  for (const q of [940, 1086]) s.box(q, 324, 4, 10, '#20222a');
  cables(s, 890, 90, 1140, 130, 9, 9);
  bulbs(s, 896, 220, 1140, 250, { n: 11, sag: 30 });
  // Water tank on legs, behind the stall
  for (const q of [1008, 1060]) s.box(q, 214, 5, 74, '#23262f');
  s.box(1000, 160, 74, 54, (X, Y, a) => L('#2c4a58').map((v) => v * (0.5 + 0.9 * Math.sin((a / 74) * Math.PI * 0.9 + 0.5)) * ((Y - 160) % 14 < 2 ? 0.5 : 1)));
  s.slab(996, 156, 82, 5, '#3a5a68');

  // --- 4. Night cafe, blue tile ------------------------------------------ 1130..1560
  wall(1136, 44, 424, tiles('#2c5a74', { s: 11, seed: 7 }), '#3a5a70');
  edge(s, 1136, 44, 10, '#24384a'); edge(s, 1546, 44, 14, '#24384a');
  shopfront(s, 1166, 332, 236, 168, { seed: 14, c: '#5ad8e8', kind: 'cafe' });
  s.slab(1156, 320, 256, 12, '#2a3a4c');
  s.box(1176, 268, 216, 44, '#0a0f1c'); s.slab(1172, 264, 224, 4, '#4a6a80');
  neon(s, 1192, 279, 'NIGHT SHIFT', PINK, { k: 3, r: 90, i: 1.2 });
  for (const [i, x] of [1168, 1262, 1356].entries()) win(s, x, 92, 70, 96, { kind: ['blind', 'person', 'shelf'][i], c: ['#6ad0ff', '#ffb35a', '#ffd9a0'][i], seed: 30 + i, mull: [3, 3] });
  balcony(s, 1254, 214, 88, { seed: 33, plants: 4, cloth: false });
  ac(s, 1180, 210, { seed: 14 }); ac(s, 1372, 212, { seed: 15 });
  s.slab(1432, 330, 84, 170, '#1c2430', { cast: 0 });
  s.box(1440, 338, 68, 162, (X, Y, a, b) => L('#33485a').map((v) => v * (Math.abs(a - 34) < 1 ? 0.2 : b % 40 < 2 ? 0.5 : 0.8 + 0.3 * fbm(X / 9, Y / 20, 4, 3))));
  s.box(1448, 312, 52, 14, '#0a1410'); neon(s, 1454, 315, 'EXIT', '#6aff9a', { k: 2, r: 50, i: 0.7, core: 1.6 });
  pipe(s, 1530, 52, 500, { w: 7, seed: 9 });
  // A round sign: the loop, always closing
  for (let a = 0; a < 300; a++) { const t = (a / 300) * Math.PI * 2; if (t > 0.5) for (let q = 0; q < 3; q++) s.px(1472 + Math.cos(t) * (32 + q), 130 + Math.sin(t) * (32 + q), L('#ffd45a'), 2.2); }
  s.box(1501, 104, 12, 3, '#ffd45a', 2.2).box(1510, 96, 3, 11, '#ffd45a', 2.2);
  s.light(1472, 130, 100, '#ffd45a', 0.9, { glow: 60 });
  neon(s, 1463, 120, '14', '#ffd45a', { k: 2, r: 20, i: 0.3 });

  // --- gap with stairs and washing --------------------------------------- 1560..1650
  s.box(1560, 420, 94, 80, (X, Y) => brick('#3a2c34', { seed: 12 })(X, Y));
  s.slab(1560, 412, 94, 9, '#5a4a50');
  cables(s, 1550, 80, 1660, 60, 8, 14);
  bulbs(s, 1552, 280, 1660, 300, { n: 6, sag: 22 });
  plant(s, 1586, 412, { r: 16, h: 34, seed: 3 }); plant(s, 1626, 412, { r: 14, h: 26, seed: 8 });

  // --- 5. The old cinema ------------------------------------------------- 1654..2140
  wall(1654, 34, 490, plaster('#6a4a5c', { seed: 15, under: '#5a3a3a' }), '#8a6a5a');
  edge(s, 1654, 34, 14, '#5a3a46'); edge(s, 2128, 34, 16, '#5a3a46');
  for (let q = 0; q < 5; q++) { const x = 1716 + q * 84; s.slab(x - 8, 60, 10, 190, '#9a7a62', { cast: 0 }); s.dim(x + 2, 60, 8, 190, 0.5, 'r'); }
  for (let q = 0; q < 4; q++) win(s, 1732 + q * 84, 86, 46, 104, { kind: q === 1 ? 'dark' : 'curtain', c: q === 2 ? '#ff7a5a' : WARM, seed: 40 + q, mull: [2, 4], frame: '#6a4a3a' });
  // Marquee
  s.slab(1690, 252, 416, 66, '#20121a', { cast: 30 });
  s.box(1700, 260, 396, 50, (X, Y, a, b) => L('#fff0d0').map((v) => v * (0.72 + 0.1 * noise2(a / 40, b / 20, 3))), 0.9);
  const ink = '#241018';
  let cx = 1716;
  const word = (t, x, y, k) => { for (const ch of t) { const g = GL[ch]; if (g) { g.forEach((r, j) => [...r].forEach((b, q) => { if (b === '1') s.box(x + q * k, y + j * k, k, k, ink, 0.2); })); x += (g[0].length + 1) * k; } else x += 3 * k; } return x; };
  word('NOW SHOWING', cx, 264, 2); word('PROOF OF WORK', cx, 284, 3);
  for (let q = 0; q < 35; q++) for (const y of [255, 314]) { s.disc(1696 + q * 12, y, 2.2, 2.2, '#ffe0a0', 2.4); }
  s.light(1898, 290, 320, '#ffd9a0', 1.4, { sy: 0.7, glow: 170 });
  // Foyer doors and posters
  s.box(1800, 330, 190, 170, (X, Y, a, b) => tiles('#7a3a34', { s: 12, seed: 4 })(X, Y).map((v) => v * (0.5 + 0.5 * (b / 170))));
  for (let q = 0; q < 3; q++) { const x = 1812 + q * 60; s.slab(x, 350, 48, 150, '#b8863a', { cast: 0 }); s.box(x + 5, 356, 38, 130, (X, Y, a, b) => L('#ffb86a').map((v) => v * (0.3 + 0.5 * (1 - b / 130) + 0.14 * noise2(a / 6, b / 14, q))), 0.9); s.box(x + 38, 420, 3, 26, '#ffe6b0', 0.8); }
  s.light(1894, 420, 150, '#ffb86a', 0.9, { glow: 80 });
  posters(s);
  pipe(s, 2112, 44, 500, { w: 6, seed: 21 });

  // --- 6. Shuttered lot, billboard frame, rooftop garden ------------------ 2144..2400
  s.box(2144, 300, 256, 200, (X, Y) => brick('#5a3a38', { seed: 19 })(X, Y));
  s.slab(2140, 292, 264, 10, '#6a5a58');
  for (let q = 0; q < 7; q++) plant(s, 2160 + q * 34, 292, { seed: 60 + q, h: 24 + 14 * (q % 3), r: 14 });
  shutter(s, 2166, 350, 120, 150, { c: '#3a4a58', seed: 23, tag: 'FAIL FAST', tagC: '#ff5a8a' });
  s.slab(2160, 340, 132, 10, '#3a3e48');
  s.slab(2310, 344, 60, 156, '#2a2226', { cast: 0 }); s.box(2316, 350, 48, 150, (X, Y) => L('#3a5a50').map((v) => v * (0.7 + 0.4 * fbm(X / 6, Y / 30, 6, 3))));
  lantern(s, 2340, 326, { r: 10, i: 0.9 });
  bulbs(s, 2130, 230, 2404, 250, { n: 11, sag: 34 });
  cables(s, 2130, 100, 2404, 90, 6, 30);

  s.dim(0, G - 46, W, 46, 0.42, 'u');
  const img = s.bake({ ambient: [0.115, 0.14, 0.25], top: [0.15, 0.18, 0.34], steps: 26 });
  return { img, glows: s.glows, lights: s.lights };
}

function posters(s) {
  // Coming soon: three films that do not exist
  const frame = (x) => { s.slab(x, 352, 54, 84, '#c8a05a', { cast: 6 }); };
  frame(1722);
  s.box(1726, 356, 46, 76, (X, Y, a, b) => { const d = Math.hypot(a - 23, b - 26); return L(d < 13 ? (d < 10 ? '#0c0508' : '#ffd0a0') : b > 50 ? '#2a0c10' : '#a8201c').map((v) => v * (0.8 + 0.2 * noise2(a / 5, b / 5, 3))); }, 0.25);
  frame(2020);
  s.box(2024, 356, 46, 76, (X, Y, a, b) => { const dune = 44 + 8 * Math.sin(a / 9); return L(b > dune ? (Math.abs(a - 30) < 3 && b < dune + 12 ? '#1a0e08' : '#c8762c') : b > 14 && b < 24 && a > 8 && a < 20 && Math.hypot(a - 14, b - 19) < 5 ? '#fff0c8' : '#e8a85a'); }, 0.25);
  s.light(1748, 340, 70, '#ffe0b0', 0.8, { down: true });
  s.light(2046, 340, 70, '#ffe0b0', 0.8, { down: true });
}
import { GLYPHS as GL } from '../lib/typeface.mjs';
import { ground } from './city-ground.mjs';
import { openStreet } from './city-sea.mjs';

export const LAYERS = {
  sky: () => ({ img: sky() }),
  far: () => skyline(1500, { seed: 4 }),
  near: () => skyline(1700, { near: 1, seed: 9 }),
  street: () => openStreet(street()),
  ground: () => ({ img: ground() }),
};
