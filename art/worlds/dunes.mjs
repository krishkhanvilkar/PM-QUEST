// Universe: the Dunes. Everyone had to download something before they could cross. Nobody finished.
import { Scene, L, fbm, noise2, hash2, rng, smooth, clamp, ridged, plaster, corrugated, brick } from '../lib/scene.mjs';
import { stormSky } from '../lib/skies.mjs';
import { arch, surround, hole, vary, candles } from '../lib/gothic.mjs';
import { neon, bulbs, person, cables, lantern } from '../lib/street.mjs';
import { letters } from '../lib/letters.mjs';
import { carve, relief, bump } from '../lib/sculpt.mjs';

export const H = 620;
export const G = 500;
const wrap1 = (w, f) => (x) => { const u = smooth(0.8, 1, x / w); return f(x) * (1 - u) + f(x - w) * u; };

const EX = 690; const EY = 214;
const sky = () => stormSky(1280, H, {
  stops: [[0, '#140a26'], [0.2, '#34123c'], [0.42, '#7a2242'], [0.62, '#d04a2c'], [0.8, '#ff9434'], [1, '#ffc860']],
  sun: { x: EX, y: EY, r: 0, c: '#ff9a4a', reach: 270 },
  cloud: { dark: '#4a1836', lit: '#d85a3a', rim: '#ffd89a', cover: 0.55, sx: 300, sy: 34 }, seed: 31,
  extra: (x, y, c, near) => {
    const d = Math.hypot(x - EX, y - EY);
    const a = Math.atan2(y - EY, x - EX);
    if (y < 260 && hash2(x, y, 9) > 0.9986) return [255, 230, 220];
    const m = Math.hypot(x - 1010, y - 120);
    if (m < 21) return Math.hypot(x - 1003, y - 115) < 20 ? c.map((v) => v + 8) : [255, 214, 180];
    const rays = 0.5 + 0.5 * noise2(a * 6 + 20, 1, 4) * noise2(a * 17 + 60, 2, 7) * 2;
    if (d < 74) return d > 70 ? [255, 236, 190] : [16, 6, 16];
    const k = Math.exp(-(d - 74) / (18 + 52 * rays)) * 1.1;
    return c.map((v, i) => v + [255, 214, 150][i] * k);
  },
});

/** A dune range: crests lit from behind on one side, blue shadow on the other. */
function ridge(s, w, f, lit, dark, { sd = 1, ripple = 0.2, h = H } = {}) {
  const t = Array.from({ length: w + 8 }, (_, x) => f((x + w) % w));
  const A = L(lit); const B = L(dark);
  for (let x = 0; x < w; x++) {
    const sl = t[x + 7] - t[x];
    for (let y = Math.max(0, Math.floor(t[x])); y < h; y++) {
      const d = y - t[x];
      const cut = 0.5 + sl * 0.16 + 0.32 * Math.sin((x + d * 1.7) / 71 + sd) * smooth(0, 50, d);
      const q = clamp(cut > 0.5 ? 1 - d / 260 : 0.22 - d / 900);
      const rp = ripple * Math.sin((y * 1.5 + 5 * Math.sin(x / 23 + sd) + x * 0.13));
      const edge = d < 2 ? 1.5 : d < 4 ? 0.5 : 0;
      s.px(x, y, [0, 1, 2].map((i) => (B[i] + (A[i] - B[i]) * q) * (1 + rp * 0.5) + A[i] * edge));
    }
  }
}

function far() {
  const w = 1500; const s = new Scene(w, H); s.loop = true;
  // Mesas
  const R = rng(8);
  for (const [x, bw, h] of [[60, 190, 120], [330, 90, 170], [640, 260, 84], [1010, 120, 150], [1270, 170, 110]]) { const top = 440 - h; s.box(x, top, bw, H - top, (X, Y, a, b) => { const e = 4 + b * 0.16 + 7 * noise2(b / 12, 3, x) + (Math.floor(b / 22) % 2) * 4; if (a < e || a > bw - e) return null; const band = [0.75, 1, 0.85, 1.1][Math.floor(b / 11 + noise2(a / 20, 1, 4)) % 4]; return vary(L('#8a3a34'), band * (0.45 + 0.75 * (a / bw)) * (0.8 + 0.4 * fbm(X / 9, Y / 5, 5, 3)) * (b < 2 ? 1.8 : 1)); }); }
  // The ship that did not make it, forty floors of it
  s.box(700, 210, 330, 250, (X, Y, a, b) => { const x = a - 40; const top = 220 - x * 0.62; const th = 66 - Math.abs(x - 130) * 0.16; const y = b - top; if (x < 0 || x > 268 || y < 0 || y > th) return null; const v = (y < 3 ? 2 : y < th * 0.4 ? 1 : 0.55) * (Math.floor(x / 17) % 2 ? 0.85 : 1) * (0.7 + 0.5 * fbm(X / 12, Y / 8, 6, 3)); if (hash2(Math.floor(a / 5), Math.floor(b / 7), 5) > 0.9 && y > 8) return vary(L('#ffcf70'), 1.1); return vary(L('#4a3448'), v); });
  ridge(s, w, wrap1(w, (x) => 402 + 30 * Math.sin(x / 119) + 34 * noise2(x / 90, 1, 3) - 30), '#ff9a44', '#7a2c3c', { sd: 1 });
  ridge(s, w, wrap1(w, (x) => 446 + 26 * Math.sin(x / 87 + 2) + 30 * noise2(x / 70, 2, 9) - 26), '#f0823a', '#5c2238', { sd: 4 });
  R();
  return { img: s.bake({ ambient: [0.95, 0.8, 0.78], steps: 26, fog: { c: L('#ff8a4a'), t: (X, Y) => 0.24 * smooth(200, 440, Y) } }), glows: [] };
}

function near() {
  const w = 1700; const s = new Scene(w, H); s.loop = true;
  const rock = (x, y, a, b) => vary(L('#6a2c30'), (0.5 + 0.7 * fbm(x / 22, y / 7, 3, 4)) * (Math.floor(y / 9 + 2 * noise2(x / 30, 1, 5)) % 3 ? 1 : 0.75));
  // Wind-cut arches
  for (const [x, bw, h, hx, hw, hh] of [[70, 250, 250, 70, 110, 150], [900, 210, 210, 54, 90, 120]]) { const top = 470 - h; s.box(x, top, bw, h + 60, (X, Y, a, b) => { const e = 10 + 16 * fbm(b / 26, 1, x, 3) + (b < 40 ? (40 - b) * 0.7 * noise2(b / 9, 4, 2) : 0) - b * 0.03; if (a < e || a > bw - e * 0.8 || b < 12 * noise2(a / 17, 3, 6)) return null; const u = (a - hx - hw / 2) / (hw / 2); const v = (b - (h - hh)) / hh; if (v > 0 && Math.abs(u) < Math.sqrt(1 - (1 - Math.min(1, v * 1.4)) ** 2)) return null; return vary(rock(X, Y), 0.6 + 0.9 * smooth(0.2, 1, a / bw)); }); }
  // A sword somebody tall forgot
  s.box(520, 70, 90, 400, (X, Y, a, b) => { const c = 44 - b * 0.09; const d = a - c; const W = 25; if (b < 92) return b > 78 ? (Math.abs(d) < 44 ? vary(L('#5a4a58'), b < 81 ? 1.8 : 0.8) : null) : Math.abs(d) < 5 ? vary(L('#4a2a2a'), (b % 9 < 2 ? 0.5 : 1) * (d > 2 ? 1.5 : 0.8)) : b < 13 && Math.abs(d) < 9 ? L('#5a4a58') : null; if (Math.abs(d) > W - (hash2(Math.floor(b / 7), 1, 6) > 0.8 ? 3 : 0)) return null; return vary(L('#6a6078'), (d > W - 4 ? 2.4 : d > 2 ? 1.05 : Math.abs(d) < 2 ? 0.4 : 0.6) * (0.75 + 0.45 * fbm(X / 8, Y / 30, 9, 4))); });
  s.box(560, 150, 120, 90, (X, Y, a, b) => { const y = b - 9 * Math.sin(a / 15) * (a / 120) - a * 0.12; if (y < 0 || y > 46 - a * 0.16 - 9 * noise2(a / 5, 1, 3) || a > 108 - 14 * noise2(b / 5, 2, 7)) return null; return vary(L('#a8201e'), 0.5 + 0.7 * Math.sin(a / 13 + 1) ** 2); });
  // Vertebrae, just going on and on
  for (let i = 0; i < 9; i++) { const x = 1210 + i * 40; const h = 120 * Math.sin(((i + 1) / 10) * Math.PI) + 26; for (let j = 0; j < h; j++) { const u = j / h; const X = x + 30 * Math.sin(u * 2.2) - 12; for (let q = 0; q < 8 - u * 5; q++) s.px(X + q, 470 - j, vary(L('#e0b890'), (q < 2 ? 1.3 : 0.7) * (0.8 + 0.3 * noise2(q, j / 6, i)))); } s.disc(x - 6, 462 - h * 0.05, 15, 13, (X, Y, a, b) => vary(L('#d8a880'), 0.45 + 0.7 * clamp(0.5 - b * 0.6 + a * 0.3))); }
  ridge(s, w, wrap1(w, (x) => 452 + 22 * Math.sin(x / 101 + 1) + 34 * noise2(x / 80, 5, 13) - 22), '#f4863a', '#5a2034', { sd: 7 });
  return { img: s.bake({ ambient: [0.85, 0.68, 0.7], top: [0.7, 0.56, 0.74], steps: 26 }), glows: s.glows };
}

const SAND = L('#d08848');
const sand = (x, y) => vary(SAND, (0.62 + 0.3 * fbm(x / 60, y / 16, 5, 4)) * (1 + 0.16 * Math.sin(y * 1.3 + 4 * Math.sin(x / 19) + x * 0.09)) * (0.94 + 0.12 * hash2(x, y, 4)));
function drift(s, x0, x1, base, amp, sd) { for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0); const top = G - (base + amp * noise2(x / 46, 1, sd)) * Math.sin(u * Math.PI) ** 0.6; for (let y = Math.floor(top); y < G + 4; y++) s.px(x, y, vary(sand(x, y), y - top < 2 ? 1.6 : 1)); } }

function palm(s, x, y, h, lean = 20, seed = 1) {
  const R = rng(seed); let px = x;
  for (let j = 0; j < h; j++) { const u = j / h; px = x + lean * u * u; const w = 10 - u * 4; for (let q = 0; q < w; q++) s.px(px + q - w / 2, y - j, vary(L('#7a4a30'), (q > w - 3 ? 1.6 : 0.7) * (j % 8 < 2 ? 0.5 : 1))); }
  for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.02 + (i / 12) * 0.96); const len = 58 + R() * 26; for (let t = 0; t < len; t++) { const u = t / len; const X = px + Math.cos(a) * t; const Y = y - h + Math.sin(a) * t * 0.75 + u * u * 52; const w = 9 * Math.sin(Math.min(1, u * 1.1 + 0.1) * 2.9); for (let q = 0; q < w; q++) if ((t + q) % 4 < 3) s.px(X - q * 0.3 * Math.sign(Math.cos(a)), Y + q, vary(L('#3a6a3c'), (q < 2 ? 1.6 : 0.6) * (0.7 + 0.5 * R()))); } }
  for (const [a, b] of [[-5, 4], [3, 6], [0, 9]]) s.disc(px + a, y - h + b, 4, 4, '#5a3420');
}

/** A phone the size of a house, planted at an angle. */
function phone(s, cx, base, w, h, tilt, screen, { crack = 1 } = {}) {
  const c = Math.cos(tilt); const sn = Math.sin(tilt);
  const R = Math.ceil(Math.hypot(w, h));
  s.box(cx - R, base - R, R * 2, R + 6, (X, Y) => {
    const x = (X - cx) * c + (Y - base) * sn + w / 2; const y = -(X - cx) * sn + (Y - base) * c + h;
    if (x < -7 || x > w || y < 0 || y > h + 70) return null;
    const r = 20; const ex = Math.max(r - x, x - (w - r), 0); const ey = Math.max(r - y, 0);
    if (x < 0) return y > 14 ? vary(L('#8a8e9a'), x > -3 ? 0.4 : 1.4) : null;
    if (Math.hypot(ex, ey) > r) return null;
    const rim = x < 6 || x > w - 6 || y < 6;
    if (rim) return vary(L('#5a5e6c'), x > w - 3 || y < 2 ? 2 : 0.7);
    if (x < 11 || x > w - 11 || y < 20 || (y < 32 && Math.abs(x - w / 2) < 24)) return [0.008, 0.008, 0.012];
    const cx1 = w - 46; const cy1 = 66; const rr = Math.hypot(x - cx1, y - cy1); const an = Math.atan2(y - cy1, x - cx1) + 0.22 * (noise2(rr / 15, 1, 6) - 0.5); const cr = crack && h > 200 && ([-2.6, -1.7, 0.3, 1.2, 1.9, 2.5, 2.9].some((q, i) => Math.abs(an - q) * rr < 0.8 && rr < 60 + i * 26) || (Math.abs(rr - 26 - 5 * Math.sin(an * 5)) < 0.7 && an > 0)) ? 1 : 0;
    const q = screen(x - 11, y - 20, w - 22);
    return cr ? [0.7, 0.75, 0.8] : q;
  }, 1.0);
}

function dunesStreet() {
  const W = 3400; const s = new Scene(W, H);
  const adobe = (c, sd) => { const p = plaster(c, { seed: sd, under: '#8a5236' }); return (x, y) => p(x, y); };
  const wall = (x, y, w, m) => { s.box(x, y, w, G - y, (X, Y, a, b) => { const e = 5 * smooth(18, 0, b); return a < e || a > w - e ? null : vary(m(X, Y), (0.72 + 0.4 * (a / w)) * (b < 3 ? 1.7 : 1)); }); s.dim(x + w, y + 6, 14, G - y, 0.45, 'r'); };
  const beams = (x, y, w) => { for (let q = 12; q < w - 8; q += 26) { s.disc(x + q, y, 4, 4, (X, Y, a, b) => vary(L('#6a3e24'), Math.hypot(a, b) > 0.7 ? 1.5 : 0.6)); s.dim(x + q - 1, y + 4, 5, 16, 0.5, 'd'); } };
  const lattice = (x, y, w, h, c = '#ffb850') => { surround(s, x, y, w, h, '#c08050', 5); const f = arch(w, h, 0.8); s.box(x, y, w, h, (X, Y, a, b) => { if (!f(a, b)) return null; const u = (a % 10) - 5; const v = (b % 10) - 5; return Math.hypot(u, v) < 3.4 ? vary(L(c), 0.7 + 0.4 * noise2(a / 9, b / 9, x)) : vary(L('#5a3020'), Math.abs(u) + Math.abs(v) > 8 ? 1.4 : 0.8); }, 0.8); s.light(x + w / 2, y + h / 2, h * 1.2, c, 0.5, { glow: h * 0.45 }); };

  // --- 1. The phone field ------------------------------------------------ 0..700
  phone(s, 260, G + 6, 224, 400, -0.16, (x, y, w) => {
    const Y = y - 120; const d = Math.hypot(x - w / 2, Y - 40);
    if (d < 52 && d > 41) { const a = (Math.atan2(Y - 40, x - w / 2) + Math.PI * 2.5) % (Math.PI * 2); return a < Math.PI * 2 * 0.43 ? L('#5af0b0') : L('#1c3a4a'); }
    if (Math.abs(x - w / 2) < 5 && Y > 14 && Y < 46) return L('#eafff4'); if (Y >= 46 && Y < 62 && Math.abs(x - w / 2) < 62 - Y) return L('#eafff4');
    if (Y > 136 && Y < 143 && x > 24 && x < w - 24) return L(x < 24 + (w - 48) * 0.43 ? '#5af0b0' : '#1c3a4a');
    return vary(L('#0e2a3c'), 0.7 + 0.5 * (1 - y / 400));
  });
  // Text on the tilted glass, set in the same tilt
  const tilt = (str, u, v, k, c) => { const T = -0.16; let q = 0; for (const ch of str) { const g = GL[ch]; if (g) g.forEach((r, j) => [...r].forEach((b, i) => { if (b !== '1') return; for (let m = 0; m < k; m++) for (let n = 0; n < k; n++) { const x = u + q + i * k + m - 112; const y = v + j * k + n - 400; s.px(260 + x * Math.cos(T) - y * Math.sin(T), G + 6 + x * Math.sin(T) + y * Math.cos(T), L(c), 1.3); } })); q += ((g?.[0].length ?? 3) + 1) * k; } };
  tilt('INSTALLING', 48, 240, 2, '#dffff0'); tilt('43%', 92, 306, 2, '#dffff0'); tilt('ABOUT 9 YEARS LEFT', 58, 332, 1, '#8ac8c0'); tilt('9:41', 34, 26, 1, '#dffff0');
  s.light(250, 330, 240, '#5ae0c0', 0.75, { glow: 150 });
  const grave = (x, t, k = 1, a = 0.1) => phone(s, x, G + 4, 56 * k, 92 * k, a, (X, Y) => vary(L('#1a2432'), 0.8), {}) || letters(s, x - t.length * 3 + a * 40, G - 52 * k, t, 1, '#8ab0b8', 0.6);
  grave(470, 'V1', 0.9, 0.12); grave(548, 'V1.1', 1.1, -0.08); grave(632, 'V2', 0.85, 0.16);
  drift(s, 90, 460, 26, 26, 3); drift(s, 420, 720, 12, 16, 5);

  // --- 2. Water, allegedly ------------------------------------------------ 700..1080
  palm(s, 780, G - 4, 230, 46, 3); palm(s, 842, G - 2, 172, -34, 5); palm(s, 1020, G - 2, 206, 30, 8);
  s.box(792, 486, 230, 14, (X, Y, a, b) => { const e = 16 * Math.abs(b - 7) / 7; return a < e || a > 230 - e ? null : vary(L('#2a8a94'), 0.6 + 0.8 * noise2(a / 13, b / 2, 4)); }, 0.5);
  s.slab(920, 330, 7, 164, '#7a4a30', { cast: 0 }); for (const [y, t, d, c] of [[336, 'SIGNAL 400 KM', 1, '#d8a868'], [366, 'APP STORE', -1, '#c88a50'], [396, 'SHORTCUT', 1, '#58d0b0']]) { const w = t.length * 6 + 18; const x = d > 0 ? 914 : 934 - w; s.box(x, y, w, 20, (X, Y, a, b) => ((d > 0 ? a - (w - 8) : 8 - a) > Math.min(b, 19 - b) * 0.8 ? null : vary(L(c), b < 2 ? 1.6 : 0.8 + 0.3 * noise2(a / 9, b / 2, 3)))); letters(s, x + (d > 0 ? 7 : 11), y + 7, t, 1, '#3a1a12'); }
  drift(s, 700, 830, 6, 10, 7); drift(s, 1010, 1110, 8, 12, 9);

  // --- 3. The cable bazaar ------------------------------------------------- 1080..1760
  wall(1096, 200, 250, adobe('#c87a48', 3)); beams(1096, 232, 250); lattice(1126, 254, 44, 78); lattice(1272, 254, 44, 78, '#ff9a5a');
  s.disc(1222, 200, 72, 66, (X, Y, a, b) => (Y > 200 ? null : vary(L('#3a9a94'), 0.35 + 0.95 * clamp(0.5 + a * 0.5 - b * 0.35) * (Math.floor((Math.atan2(b, a) * 14)) % 2 ? 0.85 : 1)))); s.box(1220, 108, 4, 28, '#e0b050'); s.disc(1222, 106, 5, 5, '#ffd880');
  wall(1346, 288, 220, adobe('#b8683c', 7)); beams(1346, 312, 220);
  wall(1566, 150, 170, adobe('#d08a54', 11)); beams(1566, 186, 170); lattice(1596, 210, 40, 84); lattice(1668, 210, 40, 84, '#ffd070'); for (let q = 0; q < 6; q++) s.slab(1566 + q * 30, 132, 20, 20, '#d08a54', { cast: 0 });
  const stall = (x, w, a, b, what) => {
    s.box(x + 6, 376, w - 12, 124, (X, Y, i, j) => vary(L('#4a2418'), 0.9 - j / 260)); 
    for (let j = 0; j < 2; j++) { s.slab(x + 12, 410 + j * 26, w - 24, 3, '#8a5230', { cast: 5 }); for (let i = 0; i < (w - 36) / 13; i++) what(x + 16 + i * 13, 410 + j * 26, i + j * 7); }
    s.box(x, 456, w, 44, (X, Y, i, j) => vary(L(['#a8402a', '#d8a040', '#2a7a7a'][Math.floor((i + (j >> 3) * 6) / 12) % 3]), 0.5 + 0.4 * (1 - j / 44))); s.slab(x - 4, 450, w + 8, 7, '#a86a3c', { cast: 7 });
    for (let j = 0; j < 40; j++) { const o = (40 - j) * 0.5; s.box(x - 12 + o, 338 + j, w + 24 - o * 2, 1, (X, Y, i) => vary(L(Math.floor((X - x + 400) / 15) & 1 ? a : b), 0.6 + 0.8 * (1 - j / 40) + 0.2 * Math.sin(X / 7))); } for (let i = -12; i < w + 10; i += 15) s.disc(x + i + 7, 378, 7, 7, (X, Y, u, v) => (v < 0 ? null : vary(L(Math.floor((i + 400) / 15) & 1 ? a : b), 0.8)));
    s.dim(x - 8, 384, w + 16, 40, 0.4, 'd'); s.box(x + w / 2 - 3, 384, 6, 7, '#fff0c0', 2.6); s.light(x + w / 2, 392, 130, '#ffb050', 1.2, { glow: 62 });
  };
  const charger = (x, y, n) => { const c = ['#f0ece0', '#e04a3a', '#3ab0d0', '#e8c03a', '#58b858'][n % 5]; s.box(x, y - 9, 6, 7, c).box(x + 1, y - 12, 1, 3, '#c8ccd4').box(x + 4, y - 12, 1, 3, '#c8ccd4'); for (let q = 0; q < 9; q++) s.px(x + 3 + 3 * Math.sin(q), y + q, L(c)); };
  const jar = (x, y, n) => s.box(x, y - 15, 9, 15, (X, Y, a, b) => (b < 3 && (a < 2 || a > 6) ? null : vary(L(['#c85a2a', '#3a9a94', '#d8a040', '#8a3a6a'][n % 4]), a > 6 ? 1.7 : a < 2 ? 0.5 : 0.9)));
  stall(1360, 178, '#c8402a', '#f0d8a0', charger); person(s, 1500, 456, { h: 100, c: '#2a6a6a', skin: '#7a4a32' });
  stall(1116, 150, '#2a7a88', '#f0d8a0', jar); person(s, 1232, 456, { h: 100, c: '#7a3a5a', skin: '#8a5638' });
  s.slab(1366, 262, 186, 24, '#2a120e', { cast: 9 }); letters(s, 1376, 267, 'CABLE BAZAAR', 2, '#ffd070', 1.2);
  s.slab(1604, 338, 90, 162, '#5a2e1c', { cast: 0 }); { const f = arch(74, 150, 0.8); s.box(1612, 350, 74, 150, (X, Y, a, b) => (f(a, b) ? vary(L('#2a6a70'), (a % 37 < 1 || b % 38 < 2 ? 0.4 : 0.8) + ((a % 37) - 18) ** 2 * 0.0008) : null)); }
  s.box(1628, 318, 60, 14, '#f0e0b0'); letters(s, 1633, 322, 'WIFI: ASK', 1, '#7a2018');
  bulbs(s, 1096, 330, 1360, 330, { n: 11, sag: 14 }); bulbs(s, 1540, 320, 1740, 210, { n: 8, sag: 24 });
  for (let i = 0; i < 7; i++) { const x0 = 1100 + i * 8; s.line(x0, 170 + i * 6, 1740 - i * 12, 140 + i * 12, ['#1a0c12', '#7a1c1c', '#1a3a5a'][i % 3], { sag: 26 + i * 7, w: 1 + (i % 2) }); }
  drift(s, 1060, 1130, 14, 20, 11); drift(s, 1720, 1800, 14, 22, 13);

  // --- 4. Under the ribs --------------------------------------------------- 1800..2300
  for (let i = 0; i < 6; i++) { const x = 1822 + i * 82; for (const f of [0, 1]) { const h = 326; for (let j = 0; j < h; j++) { const u = j / h; const X = x + (f ? 14 : 0) + 74 * Math.sin(u * 2.35) * (f ? -0.2 : 1); const w = (f ? 9 : 14) * (1 - u * 0.62); for (let q = 0; q < w; q++) s.px(X + q, G + 2 - j, vary(L(f ? '#a87a5a' : '#ecd0a8'), (q < 2 ? 0.55 : q > w - 4 ? 1.5 : 1) * (0.72 + 0.4 * fbm(X / 7, j / 16, i, 3)) * (f ? 0.6 : 1))); } } }
  s.line(1858, 180, 2330, 180, '#ecd0a8', { w: 13, sag: -14 }); s.line(1858, 191, 2330, 191, '#7a5038', { w: 4, sag: -14 }); for (let q = 0; q < 15; q++) s.slab(1862 + q * 32, 168 - 13 * Math.sin((q / 14) * Math.PI), 14, 12, '#ecd0a8', { cast: 0 });
  for (const [x, w, c] of [[1880, 150, '#a83a2a'], [2080, 140, '#2a6a78']]) { s.box(x, 380, w, 120, (X, Y, a, b) => { const half = 10 + (w / 2 - 10) * Math.min(1, (b / 90) ** 0.8); const d = a - w / 2; if (Math.abs(d) > half) return null; const flap = Math.abs(d) < 5 + b * 0.17 && b > 34; return flap ? vary(L('#ffb050'), 0.35 + 0.4 * (b / 120)) : vary(L(c), (0.5 + 0.5 * Math.sin(d / 8) ** 2) * (d > 0 ? 1.25 : 0.7) * (b % 40 < 4 ? 1.6 : 1)); }, 0.12); s.light(x + w / 2, 474, 100, '#ffa040', 1, { glow: 50 }); s.box(x + w / 2 - 1, 360, 3, 24, '#7a4a30'); }
  for (const x of [1900, 2010, 2120, 2230]) lantern(s, x, 236 + (x % 3) * 22, { r: 10, c: '#ffb04a', i: 0.8 });
  for (let i = 0; i < 5; i++) s.disc(2052 + i * 7, 497 - (i % 2) * 5, 8, 4, '#4a2a1a'); s.box(2050, 470, 34, 26, (X, Y, a, b) => (Math.abs(a - 17) > (b / 26) * 15 + 2 * Math.sin(b) ? null : L(b > 16 ? '#fff0b0' : '#ff8a2a')), 2); s.light(2067, 480, 170, '#ff9a3a', 1.2, { glow: 80 });
  drift(s, 1790, 2320, 8, 14, 17);

  // --- 5. No Signal -------------------------------------------------------- 2320..2820
  wall(2330, 214, 330, adobe('#a85a3c', 21)); s.disc(2495, 214, 150, 74, (X, Y, a, b) => (Y > 214 ? null : vary(adobe('#b86a44', 22)(X, Y), 0.5 + 0.8 * clamp(0.5 + a * 0.5 - b * 0.3)))); beams(2330, 246, 330);
  { const f = arch(96, 178, 0.7); surround(s, 2446, 322, 96, 178, '#d89a64', 10); s.box(2446, 322, 96, 178, (X, Y, a, b) => (f(a, b) ? vary(L('#3a1428'), 1.2 - b / 260) : null)); person(s, 2480, 500, { h: 136, c: '#3a2a4a', skin: '#5a8a6a' }); person(s, 2518, 500, { h: 110, c: '#6a3a2a', skin: '#c87a5a' }); s.light(2494, 400, 130, '#ff4aa0', 1.1, { glow: 70 }); s.box(2452, 372, 84, 2, '#ff6ab8', 2); }
  s.box(2378, 262, 236, 40, '#14080e'); s.slab(2374, 258, 244, 4, '#7a4a3a'); neon(s, 2396, 271, 'NO SIGNAL', '#ff5ab0', { k: 4, r: 100, i: 1.3 });
  for (const x of [2352, 2580]) { s.box(x, 340, 60, 60, (X, Y, a, b) => (Math.hypot(a - 30, b - 30) > 29 ? null : Math.hypot(a - 30, b - 30) > 24 ? vary(L('#d89a64'), 1) : vary(L('#40c8d8'), 0.35 + 0.4 * noise2(a / 9, b / 7, x) + (Math.abs(a - b) < 2 ? 0.7 : 0))), 0.7); s.light(x + 30, 370, 70, '#40c8d8', 0.7, { glow: 36 }); }
  // Dish farm. Points at everything, hears nothing
  for (const [x, y, r, d] of [[2700, 300, 46, 1], [2768, 366, 34, -1], [2742, 210, 30, 1]]) { s.box(x - 3, y, 7, G - y, (X, Y, a) => vary(L('#6a6470'), a > 4 ? 1.7 : 0.7)); for (let j = -r; j <= r; j++) { const hw = Math.sqrt(r * r - j * j) * 0.42; s.box(x + d * j * 0.3 - hw, y + j, hw * 2, 1, (X, Y, a) => vary(L('#e0d8d0'), 0.35 + 0.8 * (d > 0 ? a / (hw * 2 + 1) : 1 - a / (hw * 2 + 1)))); } s.line(x, y, x - d * 34, y - 12, '#c8c0c0', { w: 2 }); s.disc(x - d * 34, y - 12, 3, 3, '#ff4a4a', 2); }
  s.slab(2676, 452, 118, 48, '#4a3a48', { cast: 0 }); for (let i = 0; i < 9; i++) s.box(2684 + i * 12, 462 + (i % 2) * 9, 5, 3, ['#ff5a4a', '#5af0a0', '#ffd04a'][i % 3], 2);
  drift(s, 2300, 2420, 10, 22, 19); drift(s, 2600, 2840, 8, 16, 23);

  // --- 6. The one who nearly got a bar ------------------------------------- 2840..3400
  const head = (x, y) => { const X = (x - 100) / 84; const Y = (y - 120) / 122; const r = X * X + Y * Y; if (r > 1) return null; let h = 74 * Math.sqrt(1 - r); h += bump(118, 82, 44, 10, 12)(x, y) + bump(142, 116, 12, 34, 24)(x, y) + bump(144, 140, 16, 9, 12)(x, y) + bump(120, 218, 26, 16, 12)(x, y); h -= bump(108, 104, 18, 11, 16)(x, y) + bump(166, 104, 12, 11, 14)(x, y) + bump(134, 180, 26, 3, 9)(x, y); h += bump(134, 172, 22, 5, 8)(x, y) + bump(134, 189, 18, 6, 9)(x, y); h += 5 * Math.sin(x / 5 + y / 22) * smooth(66, 40, y) * 1.4 + 5 * Math.sin(y / 6) * smooth(46, 26, x); return h; };
  carve(s, 2890, 292, 200, 244, head, { c: '#c89a78', seed: 31, moss: 2, tones: 8, amb: 0.14, crack: 0.9 });
  const arm = relief([[60, 420, 46, 56, 250, 36], [56, 250, 36, 66, 128, 27], [66, 112, 30, 70, 88, 30, 4], [44, 98, 9, 46, 46, 8, 14], [58, 92, 9, 62, 38, 8, 16], [74, 92, 9, 78, 38, 8, 16], [88, 98, 9, 92, 50, 8, 14], [38, 118, 10, 28, 76, 9, 16]], { blend: 9 });
  carve(s, 3120, 96, 150, 410, (x, y) => arm(x, y), { c: '#c89a78', seed: 37, moss: 2, tones: 8, amb: 0.14, crack: 0.9 });
  s.box(3162, 66, 58, 96, (X, Y, a, b) => (a < 4 || a > 53 || b < 4 || b > 91 ? vary(L('#5a5e6c'), a > 53 || b < 2 ? 2 : 0.8) : vary(L('#0e2a3c'), 1)), 0.6); for (let i = 0; i < 4; i++) s.box(3172 + i * 10, 112 - i * 7, 7, 10 + i * 7, i ? '#2a4a58' : '#5af0b0', i ? 0.6 : 2); letters(s, 3170, 132, 'NO BARS', 1, '#ff8a7a', 1.4); s.light(3190, 110, 100, '#5ae0c0', 0.8, { glow: 50 });
  carve(s, 3126, 150, 90, 60, relief([[46, 24, 9, 40, 6, 8], [60, 24, 9, 62, 4, 8], [76, 28, 9, 80, 8, 8]]), { c: '#c89a78', seed: 5, moss: 2 });
  letters(s, 2916, 512 - 40, 'CAN YOU HEAR ME NOW', 1, '#5a3020', 0.1);
  drift(s, 2850, 3130, 24, 24, 27); drift(s, 3080, 3320, 18, 24, 29); drift(s, 3290, 3400, 6, 10, 31);

  for (let x = 0; x < W; x++) for (let y = G - 5 - Math.floor(4 * noise2(x / 24, 1, 41)); y < G + 2; y++) s.px(x, y, vary(sand(x, y), 0.95));
  return { img: s.bake({ ambient: [0.5, 0.36, 0.4], top: [0.52, 0.4, 0.56], steps: 28 }), glows: s.glows };
}
import { GLYPHS as GL } from '../lib/typeface.mjs';

function ground(w = 1600) {
  const s = new Scene(w, 120); s.loop = true;
  const W2 = (f) => (x, y) => { const u = smooth(0.85, 1, x / w); return f(x, y) * (1 - u) + f(x - w, y) * u; };
  const n = W2((x, y) => fbm(x / 70, y / 14, 6, 4)); const m = W2((x, y) => noise2(x / 60, y / 20, 3));
  const k = (Math.PI * 2 * 40) / w;
  s.box(0, 0, w, 120, (x, y) => { const d = 1 + y / 40; const r = Math.sin(y * (1.5 / d) + 2.6 * m(x, y) + 1.2 * Math.sin(x * k * 0.5)); const v = (0.58 + 0.4 * n(x, y)) * (1 + 0.24 * r) * (1 - y / 330) * (0.93 + 0.14 * hash2(x, y, 5)); return vary(SAND, hash2(x, y, 9) > 0.9975 ? 0.4 : v); });
  for (let i = 0; i < 26; i++) { const x = hash2(i, 1, 8) * w; const y = 12 + hash2(i, 2, 8) * 100; const z = 2 + hash2(i, 3, 8) * 5; s.disc(x, y, z * 1.6, z, (X, Y, a, b) => vary(L('#7a4634'), 0.6 + 0.8 * clamp(a * 0.5 - b * 0.6 + 0.4))); }
  return s.bake({ ambient: [0.66, 0.5, 0.52], steps: 28 });
}

export const LAYERS = { sky: () => ({ img: sky() }), far, near, street: dunesStreet, ground: () => ({ img: ground() }) };
export { hole, corrugated, brick, cables, candles };
