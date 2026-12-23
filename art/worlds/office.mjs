// The ending: morning. A lift nobody ordered, a glass ride, and a room full of people who used to be
// in the way.
import { Scene, L, fbm, noise2, hash2, rng, smooth, clamp, brick, tiles, Img } from '../lib/scene.mjs';
import { stormSky } from '../lib/skies.mjs';
import { vary } from '../lib/gothic.mjs';
import { neon, bulbs } from '../lib/street.mjs';
import { letters } from '../lib/letters.mjs';
import { packAtlas } from '../lib/atlas.mjs';
import { carve, relief } from '../lib/sculpt.mjs';
import { sprite } from '../lib/paintbox.mjs';
import { mark, sign } from '../lib/seedr.mjs';

const H = 620; const G = 500;

const sky = () => stormSky(1280, H, {
  stops: [[0, '#4a7ab8'], [0.3, '#86aed0'], [0.55, '#f0c8a0'], [0.78, '#ffd890'], [1, '#fff0c0']],
  sun: { x: 860, y: 300, r: 30, c: '#fff2c8', reach: 330 }, cloud: { dark: '#a898b0', lit: '#ffdcb8', rim: '#fff4d8', cover: 0.6, sx: 330, sy: 36 }, seed: 52,
});

function far() {
  const w = 1400; const s = new Scene(w, H); s.loop = true;
  for (const [layer, base, col, litc] of [[0, 250, '#b89aa8', '#ffe0b0'], [1, 190, '#7a7090', '#ffce90']]) {
    let x = -10; let i = 0;
    while (x < w - 8) {
      const bw = Math.min(w - x, 38 + Math.floor(hash2(i, layer, 3) * 62)); const h = base * (0.45 + 0.75 * hash2(i, layer, 7)); const top = 470 - h; const c = L(col); const kind = Math.floor(hash2(i, layer, 9) * 4);
      s.box(x, top, bw, H - top, (X, Y, a, b) => { const side = a > bw * 0.72 ? 1.5 : 0.9; const wy = b % 9; const wx = a % 7; const pane = wy > 2 && wy < 7 && wx > 1 && wx < 5 && b > 8; if (pane) return a > bw * 0.6 && hash2(Math.floor(X / 7), Math.floor(Y / 9), 4) > 0.45 ? vary(L(litc), 1.05) : vary(c, side * 0.66); return vary(c, side * (0.9 + 0.2 * noise2(X / 13, Y / 9, 3)) * (b < 2 ? 1.5 : 1)); });
      if (kind === 0) { s.box(x + bw / 2, top - 34, 2, 34, col); s.box(x + bw / 2 - 3, top - 20, 8, 2, col); }
      if (kind === 1) { s.box(x + 6, top - 13, 17, 13, col); s.box(x + 8, top - 16, 13, 3, vary(L(col), 1.3)); }
      x += bw + (layer ? 1 : 0); i++;
    }
  }
  // The sea link, because Mumbai
  for (const x of [380, 620]) { for (let j = 0; j < 190; j++) { const sp = 24 * (1 - j / 190) + 2; for (const d of [-1, 1]) s.box(x + d * sp, 280 + j, 4, 1, d > 0 ? '#fff0d0' : '#a08a9a'); } for (let k = 1; k < 13; k++) for (const d of [-1, 1]) s.line(x, 288 + k * 6, x + d * k * 10, 440, '#d8c0b8', { w: 1 }); }
  s.box(210, 440, 590, 7, '#e8ccb0'); s.box(210, 447, 590, 3, '#7a6a80');
  for (let y = 470; y < H; y++) for (let x = 0; x < w; x++) s.px(x, y, vary(L('#e0b898'), 0.7 + 0.5 * noise2(x / 22, y / 2, 5)));
  return { img: s.bake({ ambient: [0.96, 0.92, 0.94], steps: 28, fog: { c: L('#ffe0b8'), t: (X, Y) => 0.36 * smooth(220, 470, Y) } }) };
}

/** A pot, a few stems, big leaves that catch the window. */
function plant(s, x, y, { r = 30, h = 90, seed = 1, pot = '#c8603a', c = '#3a7a48' } = {}) {
  const R = rng(seed); const pw = Math.max(7, r * 0.5); const ph = Math.max(8, h * 0.26);
  for (let i = 0; i < 9 + r / 4; i++) {
    const a = -Math.PI * (0.12 + R() * 0.76); const len = h * (0.5 + R() * 0.5); const ex = x + Math.cos(a) * r; const ey = y - ph - len * (0.55 + 0.45 * Math.abs(Math.sin(a)));
    s.line(x, y - ph, ex, ey, '#2a5230', { w: 1, sag: -len * 0.1 });
    const lw = r * (0.3 + 0.2 * R()); const lh = lw * 0.62; const tilt = Math.cos(a) * 0.7; const k = 0.75 + R() * 0.5;
    s.box(ex - lw * 1.3, ey - lw * 1.3, lw * 2.6, lw * 2.6, (X, Y) => { const dx = X - ex; const dy = Y - ey; const u = (dx * Math.cos(tilt) + dy * Math.sin(tilt)) / lw; const v = (-dx * Math.sin(tilt) + dy * Math.cos(tilt)) / lh; if (Math.abs(v) > (1 - u * u) * 0.95 || Math.abs(u) > 1) return null; return vary(L(c), k * (Math.abs(v) < 0.09 ? 1.6 : v < 0 ? 1.15 : 0.7) * (Math.abs((u * 9 + Math.abs(v) * 3) % 2) < 0.3 ? 0.82 : 1)); });
  }
  s.box(x - pw, y - ph, pw * 2, ph + 4, (X, Y, a, b) => { const e = b * 0.2; return a < e || a > pw * 2 - e ? null : vary(L(pot), (b < 4 ? 1.25 : 0.85) * (0.45 + 0.95 * Math.sin((a / (pw * 2)) * 2.6 + 0.3) ** 2)); });
}

const W = 3200;
const WOOD = '#9a6238';
const wood = (c = WOOD, sd = 2) => { const k = L(c); return (x, y, a, b) => vary(k, 0.72 + 0.4 * fbm(x / 60, y / 3, sd, 4) + (b < 2 ? 0.7 : 0)); };

function room() {
  const s = new Scene(W, H);
  const wall = (x, y) => vary(L('#f0e2cc'), 0.86 + 0.12 * fbm(x / 70, y / 50, 5, 4) + 0.03 * hash2(x, y, 2));
  const br = brick('#b86a48', { seed: 4 });
  const slate = (x, y) => vary(L('#17383c'), (0.8 + 0.16 * fbm(x / 60, y / 40, 5, 4)) * (x % 78 < 2 ? 0.55 : 1));
  const holes = [];
  for (let x = 782; x < 1250; x += 236) holes.push([x, 128, 212, 268]);
  for (let x = 1840; x < 2180; x += 236) holes.push([x, 128, 212, 268]);
  holes.push([2400, 96, 760, 350]);
  const glass = (X, Y) => holes.find(([x, y, w, h]) => X >= x && X < x + w && Y >= y && Y < y + h);
  s.box(0, 40, W, G - 40, (X, Y) => { if (glass(X, Y)) return null; const b = (X > 1250 && X < 1840) || X < 290 ? br : X < 760 ? slate : wall; const q = b(X, Y); return Y > 456 ? vary(L('#6a4a38'), (Y < 459 ? 1.8 : 0.9) * (X % 90 < 2 ? 0.5 : 1)) : vary(q, 0.94 - 0.24 * smooth(150, 44, Y)); });
  // Frames, with the light catching their right-hand edges
  for (const [x, y, w, h] of holes) {
    const f = '#2e3440'; s.box(x - 5, y - 5, w + 10, 5, f).box(x - 5, y, 5, h, f).box(x + w, y, 5, h, f); s.slab(x - 10, y + h, w + 20, 9, '#d8c4a4', { cast: 8 });
    const n = Math.round(w / 74); for (let i = 1; i < n; i++) { s.box(x + (i * w) / n - 1, y, 4, h, f); s.box(x + (i * w) / n + 3, y, 1, h, '#ffe0a8', 0.6); } s.box(x, y + 74, w, 4, f); s.box(x, y + 78, w, 1, '#8a96a8');
  }
  // Ceiling: beams, ducts, lamps, a disco ball nobody admits to
  s.box(0, 0, W, 42, (X, Y) => vary(L('#3a3640'), 0.6 + 0.4 * noise2(X / 40, Y / 6, 3))); for (let x = 40; x < W; x += 236) s.slab(x, 18, 26, 40, wood('#7a4a2c', 5), { cast: 10 });
  s.box(0, 24, W, 16, (X, Y, a, b) => vary(L('#a8b0b8'), 0.35 + 1.1 * Math.sin((b / 16) * 2.6 + 0.3) ** 2 * (a % 60 < 2 ? 0.6 : 1)));
  for (let x = 180; x < W; x += 236) { s.box(x, 40, 2, 62, '#1c1c24'); s.box(x - 20, 100, 42, 17, (X, Y, a, b) => { const e = 13 - b * 0.8; return a < e || a > 42 - e ? null : vary(L(['#d8a03a', '#2a7a7a', '#c8503a'][Math.floor(x / 236) % 3]), a > 26 ? 1.4 : 0.8); }); s.box(x - 12, 117, 26, 3, '#fff4d0', 2.4); s.light(x + 1, 122, 120, '#ffd890', 0.35, { down: true, glow: 34 }); }
  s.box(1548, 40, 2, 44, '#2a2a30'); s.disc(1549, 98, 15, 15, (X, Y, a, b) => ((Math.floor(X / 4) + Math.floor(Y / 4)) % 2 ? vary(L('#e8f0ff'), 0.6 + hash2(Math.floor(X / 4), Math.floor(Y / 4), 2)) : L('#6a7488')));

  // 1. The lift
  s.slab(70, 206, 188, 294, '#8a929e', { cast: 8 }); s.box(92, 236, 144, 264, (X, Y, a, b) => vary(L('#c8a070'), (0.5 + 0.5 * Math.sin((a / 144) * 3.1)) * (1.1 - b / 700) * (a % 36 < 1 ? 0.6 : 1)));
  s.box(98, 250, 132, 120, (X, Y, a, b) => vary(L('#9ab0c0'), 0.7 + 0.3 * Math.sin((a + b) / 26))); s.box(96, 384, 136, 5, '#f0d8a8'); s.light(164, 262, 180, '#ffe8b8', 1, { glow: 90 });
  s.box(118, 214, 92, 15, '#14161c'); letters(s, 136, 218, 'FLOOR 25', 1, '#ffb040', 2);
  s.slab(268, 340, 15, 38, '#c8ccd4'); s.disc(275, 351, 4, 4, '#ffd060', 1.5); s.disc(275, 366, 4, 4, '#8a909a');
  letters(s, 34, 130, 'GOOD MORNING', 3, '#fff2dc', 0.15);
  // The first thing anybody sees
  letters(s, 330, 186, 'SO FAR', 6, '#f6f8f4', 0.3);
  for (const [i, t] of ['14 DAYS, PROBLEM TO LIVE', 'ONE HOSPITAL PILOT. HUMBLING', '25 PAGES OF ASKING WHY', 'TWO PIVOTS, SAME REASON'].entries()) letters(s, 330, 244 + i * 20, t, 2, i % 2 ? '#8ac8b8' : '#d8f4e8', 0.4);
  plant(s, 34, 494, { r: 36, h: 92, seed: 3, pot: '#c8603a', c: '#3a7a48' });

  // 2. Coffee, the actual infrastructure
  s.slab(440, 398, 300, 102, wood('#7a4a30', 4), { cast: 0 }); s.slab(430, 388, 320, 13, '#f0e8d8', { cast: 9 }); for (let i = 0; i < 9; i++) s.box(448 + i * 33, 412, 27, 80, (X, Y, a, b) => vary(L('#2a6a68'), (b % 12 < 1 ? 0.6 : 1) * (a > 24 ? 1.5 : 0.85)));
  s.slab(470, 328, 92, 60, '#c8ccd4', { cast: 0 }); s.box(478, 336, 76, 18, '#2a2e38'); letters(s, 486, 341, 'UPTIME 100', 1, '#7cf5c8', 1.5); for (const x of [490, 526]) { s.box(x, 360, 9, 10, '#3a3e48'); s.box(x - 1, 376, 11, 11, '#f4f0e4'); }
  for (let i = 0; i < 6; i++) s.box(590 + i * 15, 375, 11, 13, ['#f4f0e4', '#e8a03a', '#c8503a', '#2a7a7a'][i % 4]); s.box(690, 352, 34, 36, (X, Y, a, b) => (b < 8 ? L('#7a4a30') : vary(L('#d8eaf0'), 0.8))); for (let i = 0; i < 9; i++) s.disc(697 + (i % 3) * 10, 366 + Math.floor(i / 3) * 8, 4, 4, '#c8843a');
  s.slab(560, 58, 170, 44, '#241a1e', { cast: 0 }); neon(s, 574, 70, 'CHAI FIRST', '#ffb040', { k: 2, r: 70, i: 0.8 });

  // 3. The board (brick wall): what the pages were for
  s.slab(1290, 150, 300, 178, '#f6f4ec', { cast: 8 }); s.box(1284, 144, 312, 6, '#8a929e').box(1284, 328, 312, 7, '#8a929e');
  letters(s, 1306, 162, 'TODAY', 2, '#c8402a'); for (const [i, t] of ['TALK TO USERS', 'WRITE IT DOWN', 'SHIP IT', 'TALK TO USERS'].entries()) { s.box(1308, 188 + i * 17, 8, 8, '#2a3a4a').box(1310, 190 + i * 17, 4, 4, i < 3 ? '#2ab070' : '#f6f4ec'); letters(s, 1324, 189 + i * 17, t, 1, '#2a3a4a'); }
  for (let i = 0; i < 15; i++) { const x = 1436 + (i % 5) * 29; const y = 164 + Math.floor(i / 5) * 32; s.box(x, y, 23, 22, (X, Y, a, b) => vary(L(['#ffe06a', '#ff9a7a', '#8ae0c0', '#9ac8ff'][(i * 3) % 4]), b > 19 ? 0.7 : 1)); for (let k = 0; k < 3; k++) s.box(x + 3, y + 5 + k * 5, 10 + (i * k) % 7, 1, '#4a4a4a'); }
  s.line(1440, 280, 1575, 252, '#c8402a', { w: 2 }); s.line(1440, 300, 1480, 294, '#2a6ac8', { w: 2 }); s.line(1480, 294, 1575, 262, '#2a6ac8', { w: 2 }); letters(s, 1306, 268, 'WHAT WOULD MAKE', 1, '#5a6a7a'); letters(s, 1306, 280, 'THIS OBVIOUS?', 1, '#5a6a7a'); letters(s, 1306, 304, 'PAGE 1 OF 25', 1, '#c8402a');

  // Books, mostly read
  s.slab(1640, 130, 176, 370, wood('#6a4028', 7), { cast: 8 }); for (let r = 0; r < 6; r++) { s.box(1648, 138 + r * 60, 160, 53, '#2a1a14'); let x = 1650; let i = 0; while (x < 1800) { const w = 6 + Math.floor(hash2(i, r, 3) * 8); const h = 32 + Math.floor(hash2(i, r, 5) * 17); if (hash2(i, r, 8) > 0.13) s.box(x, 191 + r * 60 - h, w, h, (X, Y, a, b) => vary(L(['#c8402a', '#2a6a78', '#e0b050', '#5a3a6a', '#e8dcc0', '#3a7a48', '#22304a'][Math.floor(hash2(i, r, 9) * 7)]), (a > w - 2 ? 1.6 : a < 1 ? 0.5 : 0.95) * (b === 6 || b === h - 7 ? 1.7 : 1))); x += w + 1; i++; } }
  plant(s, 1700, 128, { r: 20, h: 26, seed: 6 });

  // 4. The glass box where the clever thing happens
  s.slab(1900, 408, 240, 92, wood('#8a5a38', 9), { cast: 0 }); s.slab(1890, 400, 260, 10, '#f0e8d8', { cast: 8 });
  s.box(1920, 318, 86, 80, (X, Y, a, b) => { const e = b > 60 ? 0 : 3; return a < e || a > 86 - e ? null : b < 4 || b > 72 ? vary(L('#7a5a3a'), 1.3) : vary(L(b > 56 ? '#d8a058' : '#cfe8f0'), b > 56 ? 0.8 + 0.4 * noise2(a / 4, b / 3, 3) : 0.85 + (a - b * 0.7 > 20 && a - b * 0.7 < 30 ? 0.4 : 0)); }); for (let i = 0; i < 9; i++) s.disc(1938 + i * 5, 366 - 15 * Math.sin((i / 8) * 3.1), 6 - i * 0.25, 6, (X, Y, a, b) => vary(L(i === 8 ? '#e0a878' : '#a86a48'), 0.6 + 0.7 * clamp(0.5 - b))); s.box(1936, 384, 54, 9, '#f6f4ec'); letters(s, 1941, 386, 'DO NOT TAP', 1, '#8a2a1a');
  s.slab(2032, 326, 96, 66, '#1c2230', { cast: 0 }); s.box(2037, 331, 86, 56, '#14324a', 0.5); letters(s, 2045, 338, 'PROBLEM', 1, '#8ac8d8', 1.2); letters(s, 2045, 350, 'TO LIVE:', 1, '#8ac8d8', 1.2); letters(s, 2045, 364, '14 DAYS', 2, '#7cf5c8', 1.4); s.box(2074, 392, 12, 9, '#3a4250');
  // 5. Between here and the corner
  plant(s, 2250, 494, { r: 40, h: 120, seed: 9, pot: '#e8dcc8', c: '#2f7044' }); s.slab(2216, 170, 128, 96, '#2a1c18', { cast: 6 }); s.box(2224, 178, 112, 80, (X, Y, a, b) => { const d = Math.hypot(a - 56, b - 66); return b > 62 ? vary(L('#8a4a2c'), 0.7 + 0.5 * noise2(a / 9, b / 3, 3)) : d < 32 && b < 62 ? L('#fff0c0') : vary(L(b < 24 ? '#c84a3a' : b < 44 ? '#e8804a' : '#ffb860'), 1); }); s.box(2278, 214, 4, 28, '#1a0c10').disc(2280, 212, 3, 3, '#1a0c10');

  // 6. The corner, with somebody working late outside
  s.slab(2700, 420, 270, 12, wood('#b0744a', 12), { cast: 10 }); for (const x of [2712, 2948]) s.box(x, 432, 9, 68, (X, Y, a) => vary(L('#2e3440'), a > 6 ? 1.7 : 0.8)); s.slab(2856, 432, 88, 60, wood('#8a5a38', 13), { cast: 0 }); for (const y of [450, 470]) s.box(2892, y, 16, 3, '#f0d8a0');
  s.slab(2764, 350, 104, 62, '#1c2230', { cast: 0 }); s.box(2768, 354, 96, 54, '#f4f0e4', 0.4); sign(s, 2774, 358, 34, 2, { c: '#17383c', glow: 0.6, halo: 0 }); letters(s, 2776, 396, 'ONE LINK.', 1, '#5a6a7a'); s.box(2808, 412, 14, 8, '#3a4250');
  s.box(2888, 398, 50, 22, '#f4f0e4'); for (let i = 0; i < 7; i++) s.box(2888, 399 + i * 3, 50, 1, '#b8b0a0'); s.box(2726, 402, 16, 18, '#c8503a'); s.box(2742, 406, 4, 8, '#c8503a'); plant(s, 2958, 418, { r: 14, h: 22, seed: 14 });
  plant(s, 3090, 494, { r: 44, h: 130, seed: 17, pot: '#c8603a', c: '#3a7a48' }); plant(s, 2440, 494, { r: 30, h: 70, seed: 21, pot: '#2a6a68', c: '#3a7a48' });
  bulbs(s, 300, 96, 1240, 96, { n: 26, sag: 18 });
  for (const x of [420, 900, 1380, 1990, 2600]) for (let j = 0; j < 5; j++) { const X = x + j * 13; const l = 26 + hash2(j, x, 3) * 50; for (let q = 0; q < l; q += 3) s.disc(X + 3 * Math.sin(q / 7 + j), 58 + q, 3.6 - (q / l) * 1.6, 2.4, (a, b, c) => vary(L('#3f8a50'), c > 0 ? 1.5 : 0.7)); }
  // Morning, coming in from the right and staying
  for (const [x, , w] of holes) s.light(x + w / 2, 500, w * 0.9, '#ffd08a', 0.35);
  return { img: s.bake({ ambient: [0.72, 0.64, 0.62], top: [0.6, 0.54, 0.58], steps: 30 }), glows: s.glows.filter((q) => q[3] !== undefined) };
}

function floor() {
  const w = 1600; const s = new Scene(w, 120); s.loop = true;
  s.box(0, 0, w, 120, (x, y) => { const row = Math.floor(Math.sqrt(y * 9)); const top = (row * row) / 9; const off = (row * 137) % 200; const pl = Math.floor((x + off) / 200); const k = 0.7 + 0.32 * hash2(pl % 8, row, 4); return vary(L('#c08a58'), k * (y - top < 1 || (x + off) % 200 < 1 ? 0.6 : 1) * (0.86 + 0.24 * fbm(x / 50, y * 1.6, 5, 4)) * (y < 2 ? 0.5 : 1)); });
  return { img: s.bake({ ambient: [0.84, 0.74, 0.7], steps: 28 }) };
}

/** The glass lift: everything that is not glass. */
function cabin() {
  const w = 1280; const s = new Scene(w, 560);
  const steel = (X, Y, a) => vary(L('#7a8494'), 0.6 + 0.5 * fbm(X / 90, Y / 3, 4, 3) + (a < 2 ? 0.6 : 0));
  s.box(0, 0, w, 58, (X, Y, a, b) => vary(steel(X, Y, 9), b > 53 ? 0.4 : 0.55)); for (let x = 80; x < w; x += 160) { s.box(x - 34, 50, 68, 5, '#fff4dc', 2.2); s.light(x, 56, 190, '#ffe8c0', 0.7, { down: true, glow: 60 }); }
  for (let x = 0; x < w; x += 320) { s.box(x + 2, 58, 15, 442, (X, Y, a) => vary(L('#5a6474'), [0.4, 0.7, 0.9, 1, 1, 0.9, 0.8, 0.7, 0.6, 0.6, 0.7, 1.1, 1.9, 2.4, 0.5][a])); }
  s.box(0, 404, w, 9, (X, Y, a, b) => vary(L('#d8a860'), [1.8, 1.5, 1.2, 1, 0.9, 0.7, 0.6, 0.5, 0.4][b])); for (let x = 90; x < w; x += 160) s.box(x, 413, 5, 87, (X, Y, a) => vary(L('#a88050'), a > 3 ? 1.6 : 0.8));
  s.box(0, 470, w, 30, (X, Y, a, b) => vary(steel(X, Y, 9), b < 2 ? 1.8 : 0.6));
  s.box(0, 500, w, 60, (X, Y, a, b) => vary(L('#3a3444'), (((Math.floor(X / 40) + Math.floor(Math.sqrt(b * 9) / 6)) % 2) ? 1.25 : 0.85) * (0.9 + 0.2 * noise2(X / 30, Y / 4, 3)) * (b < 2 ? 0.4 : 1)));
  return { img: s.bake({ ambient: [0.62, 0.62, 0.68], steps: 26 }) };
}

function props() {
  const F = [];
  const put = (name, w, h, ox, oy, fn, o = {}) => { const s = new Scene(w, h); fn(s); F.push({ name, ox, oy, img: s.bake({ ambient: [0.78, 0.68, 0.66], top: [0.9, 0.82, 0.78], steps: 28, ...o }) }); };
  // A lift, freestanding, in a desert
  put('lift', 200, 316, 100, 314, (s) => {
    s.box(4, 16, 192, 300, (X, Y, a, b) => vary(L('#a8703c'), (0.62 + 0.4 * fbm(X / 40, Y / 5, 3, 4)) * (a > 186 ? 1.7 : a < 4 ? 0.5 : 1) * (b < 3 ? 1.8 : 1))); s.slab(0, 8, 200, 12, '#e0b060', { cast: 6 });
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + i * 0.1); s.line(100, 46, 100 + Math.cos(a) * 32, 46 + Math.sin(a) * 24, '#ffe0a0', { w: 1 }); } s.box(66, 47, 68, 3, '#e0b060'); s.line(100, 46, 118, 28, '#c8281e', { w: 2 });
    s.box(28, 60, 144, 256, (X, Y, a, b) => vary(L('#e8c890'), (0.6 + 0.5 * Math.sin((a / 144) * 3.1)) * (a % 36 < 1 ? 0.6 : 1) * (1.1 - b / 600)), 0.35); s.box(28, 200, 144, 5, '#fff0c8', 0.5); s.box(50, 60, 100, 5, '#fffbe8', 2); s.box(180, 180, 9, 26, '#e0b060').disc(184, 188, 2, 2, '#ff5a3a', 2).disc(184, 197, 2, 2, '#5a4a3a'); s.box(24, 56, 4, 260, '#f0d090').box(172, 56, 4, 260, '#6a4424');
  });
  put('door', 72, 256, 0, 256, (s) => { s.box(0, 0, 72, 256, (X, Y, a, b) => vary(L('#c8984e'), (0.6 + 0.35 * fbm(X / 3, Y / 60, 5, 3)) * (a > 69 ? 1.6 : a < 2 ? 0.5 : 1))); for (let r = 0; r < 5; r++) for (const d of [0, 1]) { const cy = 34 + r * 50; s.line(8 + d * 56, cy - 18, 36, cy, '#7a5224', { w: 2 }); s.line(8 + d * 56, cy + 18, 36, cy, '#ffe0a0', { w: 1 }); } s.box(5, 5, 62, 2, '#ffe0a0').box(5, 249, 62, 2, '#7a5224'); });
  // Somebody left a suit out here. Pressed
  for (const full of [1, 0]) put(full ? 'stand1' : 'stand0', 90, 210, 45, 208, (s) => {
    s.box(43, 6, 4, 196, (X, Y, a) => vary(L('#c89a50'), a > 2 ? 1.7 : 0.7)); s.disc(45, 6, 5, 5, '#ffe0a0', 0.4); s.box(24, 200, 42, 6, '#8a6428'); s.line(20, 34, 45, 22, '#d8aa5a', { w: 3 }); s.line(70, 34, 45, 22, '#d8aa5a', { w: 3 });
    if (!full) return;
    s.box(14, 28, 62, 112, (X, Y, a, b) => { const hw = b < 12 ? 12 + b * 1.5 : 30 - 5 * Math.sin((b / 112) * 3.1); const d = a - 31; if (Math.abs(d) > hw) return null; const v = 26 - b * 0.42; if (b < 60 && Math.abs(d) < v * 0.5) return Math.abs(d) < 2.4 && b > 5 ? L('#14151e') : vary(L('#f0f0f6'), 0.9 - b / 200); if (b < 62 && Math.abs(d) < v * 0.5 + 6) return vary(L('#3a3e54'), d > 0 ? 1.4 : 0.8); return vary(L('#1c1e2c'), 0.7 + 0.8 * Math.max(0, d / 30) + (Math.abs(Math.abs(d) - 20) < 1 ? -0.3 : 0)); });
    s.box(24, 140, 40, 34, (X, Y, a) => (a > 18 && a < 21 ? null : vary(L('#181a26'), 0.7 + a / 60)));
  });
  put('steel', 72, 264, 0, 264, (s) => { s.box(0, 0, 72, 264, (X, Y, a, b) => vary(L('#b8c0cc'), (0.62 + 0.4 * fbm(X / 2, Y / 90, 5, 3)) * (a > 69 ? 1.6 : a < 2 ? 0.5 : 1) * (1.05 - b / 900))); s.box(12, 0, 2, 264, '#8a94a4').box(58, 0, 2, 264, '#e8eef8'); });
  put('desk', 240, 100, 120, 98, (s) => { s.slab(0, 28, 240, 11, wood('#b8804e', 3), { cast: 8 }); for (const x of [10, 220]) s.box(x, 39, 8, 60, (X, Y, a) => vary(L('#2e3440'), a > 5 ? 1.8 : 0.8)); s.box(24, 39, 192, 34, (X, Y, a, b) => vary(L('#e0d4bc'), 0.8 - b / 120)); for (const x of [40, 130]) { s.box(x, 0, 64, 25, (X, Y, a, b) => vary(L('#3a4250'), b < 2 || a > 61 ? 1.8 : 0.8)); s.box(x + 28, 9, 8, 8, '#7cf5c8', 0.8); } s.box(206, 17, 9, 11, '#c8503a'); s.box(112, 21, 12, 7, '#ffe06a'); });
  put('printer', 90, 100, 45, 98, (s) => { s.box(4, 26, 82, 74, (X, Y, a, b) => vary(L('#d8dce4'), (a > 76 ? 1.3 : a < 3 ? 0.5 : 0.85) * (b < 2 ? 1.4 : b % 24 < 2 ? 0.55 : 1))); s.box(12, 8, 66, 20, '#b8bec8'); s.box(18, 34, 28, 10, '#1c2a34'); letters(s, 20, 36, 'OK', 1, '#7cf5c8', 1.5); s.box(24, 0, 42, 10, '#fffdf4'); });
  put('fern', 260, 240, 130, 238, (s) => { const R = rng(5); for (let i = 0; i < 22; i++) { const a = -Math.PI * (0.06 + R() * 0.88); const len = 110 + R() * 110; for (let t = 0; t < len; t++) { const u = t / len; const X = 130 + Math.cos(a) * t; const Y = 238 + Math.sin(a) * t + u * u * 46; const w = 15 * Math.sin(Math.min(1, u + 0.06) * 3); for (let q = -w; q < w; q++) if ((t + Math.abs(q)) % 7 < 5) s.px(X - Math.sin(a) * q * 0.5, Y + q * 0.8, vary(L('#1c3a34'), q > 0 ? 0.6 : 1.1)); } } }, { ambient: [0.5, 0.42, 0.42], top: [0.5, 0.4, 0.4] });
  packAtlas('assets/office/props', F, { width: 1024 });
}

/** Close on the wrist: skin, strap, dial. The sleeve is its own sprite so it can be pulled straight. */
function wrist() {
  const F = [];
  const skinH = relief([[330, 170, 78, 560, 180, 88], [560, 180, 88, 700, 190, 104, 6], [700, 190, 104, 960, 178, 112, 10], [700, 150, 30, 960, 116, 34, 52], [700, 200, 30, 970, 196, 34, 58], [700, 244, 28, 960, 268, 34, 44], [950, 116, 46, 1190, 96, 40, 30], [960, 190, 48, 1190, 196, 42, 36], [950, 262, 44, 1190, 286, 40, 22]], { blend: 26 });
  { const s = new Scene(1200, 400); carve(s, 0, 0, 1200, 400, skinH, { c: '#c08458', seed: 3, moss: 2, crack: 2, tones: 9, rough: 0.4, amb: 0.2, light: [0.35, -0.75, 0.55] });
    const cx = 470; const cy = 170;
    s.box(cx - 40, 74, 80, 206, (X, Y, a, b) => { const u = (b - 103) / 103; const hw = 40 - 5 * u * u; if (Math.abs(a - 40) > hw) return null; const st = Math.abs(Math.abs(a - 40) - hw + 5) < 1 && b % 7 < 4; return st ? vary(L('#b89068'), 1) : vary(L('#3a2018'), (0.5 + 1.3 * Math.max(0, 1 - Math.abs(u + 0.35) * 1.3)) * (0.85 + 0.25 * noise2(X / 5, Y / 4, 3))); });
    s.disc(cx, cy, 84, 84, (X, Y, a, b) => { const r = Math.hypot(a, b); const lit = 0.5 - a * 0.35 - b * 0.6; return r > 0.86 ? vary(L('#d8dce8'), 0.25 + 1.3 * clamp(0.35 + lit)) : r > 0.8 ? vary(L('#d8dce8'), 0.25 + 1.2 * clamp(0.4 - lit)) : null; });
    s.box(cx + 82, cy - 9, 12, 18, (X, Y, a, b) => vary(L('#d8dce8'), b % 4 < 2 ? 1.2 : 0.4));
    s.disc(cx, cy, 68, 68, (X, Y, a, b) => vary(L('#16243e'), 0.7 + 0.8 * clamp(0.4 - a * 0.4 - b * 0.5) + 0.12 * Math.sin(Math.atan2(b, a) * 60)));
    for (let i = 0; i < 60; i++) { const t = (i / 60) * 6.283; const big = i % 5 === 0; for (let r = big ? 50 : 60; r < 64; r++) s.box(cx + Math.sin(t) * r - (big ? 1.5 : 0.5), cy - Math.cos(t) * r - (big ? 1.5 : 0.5), big ? 3 : 1, big ? 3 : 1, big ? '#f4ecd8' : '#8a98b0', 0.2); }
    letters(s, cx - 20, cy - 30, 'NOW', 2, '#e8dcc0', 0.2); s.box(cx + 30, cy - 6, 15, 12, '#f4ecd8', 0.2); letters(s, cx + 32, cy - 3, '23', 1, '#1a1a24');
    F.push({ name: 'wrist', ox: 470, oy: 170, img: s.bake({ ambient: [0.72, 0.62, 0.62], top: [0.85, 0.74, 0.7], steps: 34 }) }); }
  { const s = new Scene(470, 380);
    s.box(330, 66, 110, 236, (X, Y, a, b) => { const e = 5 * ((a - 55) / 55) ** 2; if (b < e || b > 236 - e) return null; const u = b / 236; return vary(L('#f4f4f8'), (0.5 + 0.75 * Math.sin((u * 0.9 + 0.06) * 3.1) ** 1.4 * (1.15 - u * 0.5)) * (a > 104 ? 1.15 : a === 98 ? 0.7 : 1) * (0.94 + 0.1 * noise2(X / 26, Y / 9, 4))); });
    s.disc(396, 252, 8, 8, (X, Y, a, b) => vary(L('#e0b050'), 0.5 + 1.1 * clamp(0.5 - a * 0.4 - b * 0.6)));
    s.box(0, 40, 386, 290, (X, Y, a, b) => { const w = 9 * noise2(a / 60, 1, 3) + (386 - a) * 0.05; if (b < 14 - w || b > 276 + w) return null; const u = b / 290; const fold = 0.12 * Math.sin((a + b * 0.7) / 38 + 3 * noise2(a / 70, b / 50, 5)) + 0.08 * noise2(a / 18, b / 26, 7); const weave = (X + Y) % 4 === 0 ? 0.06 : 0; const stripe = b % 24 < 1 ? 0.35 : 0; return vary(L('#1c2438'), 0.45 + 1.1 * Math.sin((u * 0.92 + 0.05) * 3.1) ** 1.5 * (1.2 - u * 0.6) + fold + weave + stripe + (a > 381 ? 0.7 : 0)); });
    for (let i = 0; i < 4; i++) s.disc(362, 232 + i * 20, 8, 8, (X, Y, a, b) => vary(L('#3a4460'), Math.hypot(a, b) > 0.75 ? 1.7 : Math.hypot(a, b) < 0.25 ? 0.3 : 0.9));
    F.push({ name: 'sleeve', ox: 440, oy: 170, img: s.bake({ ambient: [0.75, 0.68, 0.7], top: [0.85, 0.76, 0.74], steps: 34 }) }); }
  packAtlas('assets/office/wrist', F, { width: 1700 });
}

export const LAYERS = { sky: () => ({ img: sky() }), far, room, ground: floor, cabin, props, wrist };
export { sprite, tiles, Img };
