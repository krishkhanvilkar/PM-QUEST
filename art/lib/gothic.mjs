// Masonry kit: pointed arches, stained glass, torches, banners, armour on plinths, ivy.
import { L, hash2, rng, fbm, noise2, smooth, clamp, brick } from './scene.mjs';
import { cell2 } from './noise.mjs';
import { letters } from './letters.mjs';

export const vary = (c, t) => [c[0] * t, c[1] * t, c[2] * t];
export const FIRE = '#ff9a3a';
const IRON = '#23262c';

/** Inside test for a pointed arch in a w by h opening. */
export const arch = (w, h, k = 1) => (a, b) => { if (a < 0 || a >= w || b < 0 || b >= h) return false; const sp = w * 0.866 * k; if (b >= sp) return true; const y = (sp - b) / k; return Math.hypot(a, y) < w && Math.hypot(w - a, y) < w; };

export const stone = (c, { bw = 34, bh = 17, seed = 1, moss = 0.6 } = {}) => {
  const b = brick(c, { bw, bh, seed, mortar: 0.3 });
  const g = L('#4a6a3a');
  return (x, y) => { const k = b(x, y); const m = smooth(moss, moss + 0.16, fbm(x / 30, y / 22, seed + 3, 5)); const chip = hash2(x, y, seed) > 0.985 ? 0.5 : 1; return [0, 1, 2].map((i) => (k[i] * (1 - m * 0.7) + g[i] * m * 0.5 * (0.5 + hash2(x, y >> 1, seed + 2))) * chip); };
};

/** Punch a hole right through the layer. */
export function hole(s, x, y, w, h, f = () => true) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) { const q = s.i(x + i, y + j); if (q >= 0) s.m[q] = 0; } }

/** Moulding round an arch, wider than the opening by t. */
export function surround(s, x, y, w, h, c, t = 7) {
  const out = arch(w + t * 2, h + t);
  const mid = arch(w + t, h + t / 2);
  const inn = arch(w, h);
  s.dim(x - t - 2, y - t, w + t * 2 + 6, h + t, 0.6);
  s.box(x - t, y - t, w + t * 2, h + t, (X, Y, a, b) => { if (!out(a, b) || inn(a - t, b - t)) return null; const m = mid(a - t / 2, b - t / 2); const joint = (Math.floor(b / 13) !== Math.floor((b - 1) / 13)) ? 0.45 : 1; return vary(L(c), (m ? 0.62 : a > w + t || b < w * 0.5 ? 1.5 : 1.05) * joint * (0.8 + 0.35 * hash2(X, Y, 3))); });
}

const GLASS = ['#c8321e', '#e8942a', '#2a62c0', '#2f9a6a', '#7a3ab0', '#f0c84a', '#38b0d0'];
/** Leaded glass with a lit nave behind it. motif(u, v) may return a colour. */
export function glass(s, x, y, w, h, { seed = 1, size = 9, set = GLASS, motif = null, e = 0.95, glow = '#ffb060', i = 0.7, frame = '#5a6468' } = {}) {
  surround(s, x, y, w, h, frame);
  const inn = arch(w, h);
  s.box(x, y, w, h, (X, Y, a, b) => {
    if (!inn(a, b)) return null;
    const m = motif?.(a / w, b / h, a, b);
    if (m === 0) return [0.006, 0.006, 0.01];
    const c = cell2(a / size, b / size, seed);
    if (c.d2 - c.d1 < 0.13) return [0.008, 0.008, 0.012];
    const k = L(m ?? set[Math.floor(c.id * set.length)]);
    return vary(k, (0.55 + 0.6 * hash2(Math.floor(c.id * 999), 1, 3)) * (0.7 + 0.5 * (b / h)) * (0.9 + 0.2 * noise2(X / 3, Y / 3, 5)));
  }, e);
  for (let q = 1; q < Math.round(w / 26); q++) s.box(x + (q * w) / Math.round(w / 26) - 1, y + w * 0.5, 2, h - w * 0.5, frame, 0.05);
  s.slab(x - 9, y + h, w + 18, 6, frame, { cast: 12 });
  s.light(x + w / 2, y + h * 0.55, Math.max(w, h) * 1.2, glow, i, { glow: Math.max(w, h) * 0.5 });
}

export function torch(s, x, y, { r = 130, i = 1.15, c = FIRE } = {}) {
  s.box(x - 2, y, 4, 20, IRON).box(x - 5, y - 2, 11, 4, '#4a4038').box(x - 8, y + 8, 17, 3, IRON);
  flame(s, x, y - 2, 7, 21);
  s.light(x, y - 8, r, c, i, { glow: r * 0.5 });
}
export function flame(s, x, y, w, h) { s.box(x - w, y - h, w * 2 + 1, h, (X, Y, a, b) => { const u = 1 - b / h; const wob = Math.sin(b * 0.55 + x) * 2.2 * u; const d = Math.abs(a - w - wob) / (w * Math.sin(Math.min(1, (1 - u) * 1.15 + 0.08) * 2.2) + 0.01); if (d > 1) return null; return L(d < 0.4 && u < 0.6 ? '#fff4c8' : d < 0.72 ? '#ffc04a' : '#ff6a1e'); }, 2.2); }

export function brazier(s, x, y, { r = 170 } = {}) {
  for (const d of [-13, 0, 13]) s.line(x + d * 0.5, y - 34, x + d, y, IRON, { w: 3 });
  s.box(x - 17, y - 44, 35, 12, (X, Y, a, b) => (a < b * 0.6 || a > 34 - b * 0.6 ? null : vary(L('#4a423c'), b < 2 ? 1.8 : 0.7)));
  flame(s, x - 7, y - 43, 6, 20); flame(s, x + 7, y - 43, 6, 24); flame(s, x, y - 43, 9, 36);
  s.light(x, y - 58, r, FIRE, 1.3, { glow: r * 0.5 });
}

/** Cloth that has hung in weather for a century. */
export function banner(s, x, y, w, h, { c = '#8a1f1c', trim = '#d8a83a', text = null, k = 3, seed = 1, sigil = null } = {}) {
  s.dim(x + 4, y + 6, w + 5, h, 0.45);
  s.box(x - 5, y - 4, w + 10, 4, '#6a4a2c').box(x - 8, y - 6, 4, 8, trim).box(x + w + 4, y - 6, 4, 8, trim);
  const kc = L(c); const kt = L(trim);
  const cut = (a) => h - 12 + 12 * Math.abs(((a / w) * 2) % 1 - 0.5) * 2 - 6 * noise2(a / 3, 2, seed);
  s.box(x, y, w, h, (X, Y, a, b) => { if (b > cut(a)) return null; const fold = 0.62 + 0.5 * Math.sin((a / w) * 13 + Math.sin(b / 40 + seed) * 1.6) ** 2; const worn = fbm(X / 9, Y / 13, seed, 4) > 0.67 ? 0.6 : 1; const t = a < 5 || a > w - 6; return vary(t && a > 1 && a < w - 2 ? kt : kc, fold * worn * (1.1 - (b / h) * 0.45)); });
  if (sigil) sigil(x + w / 2, y + h * 0.36);
  if (text) { let ty = y + h * (sigil ? 0.6 : 0.2); for (const line of text) { const lw = line.length * 6 * k; letters(s, x + (w - lw) / 2 + k, ty, line, k, trim, 0.12); ty += 10 * k; } }
}

export function crenels(s, x, y, w, mat, { m = 30, gap = 22, h = 34 } = {}) {
  for (let q = 0; q < w; q += m + gap) { s.box(x + q, y - h, Math.min(m, w - q), h, mat); s.slab(x + q - 3, y - h - 6, Math.min(m, w - q) + 6, 7, '#6a7678', { cast: 6 }); s.dim(x + q, y - h, 3, h, 0.55); }
  s.slab(x - 4, y - 3, w + 8, 8, '#5a6668', { cast: 14 });
}

export function ivy(s, x, y, w, h, seed = 1) {
  const R = rng(seed);
  for (let v = 0; v < w / 7; v++) {
    let px = x + R() * w; const len = h * (0.3 + R() * 0.7);
    for (let t = 0; t < len; t += 1.5) { px += (R() - 0.5) * 2.4; if (R() < 0.75) { const k = L(['#2c5232', '#3c6a34', '#20422c', '#547a38'][Math.floor(R() * 4)]); const q = 0.55 + R(); const lx = px + (R() - 0.5) * 9; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1]]) if (R() < 0.8) s.px(lx + a, y + t + b, vary(k, q * (b ? 0.6 : 1.1))); } }
  }
}

/** Empty armour on a plinth, holding whatever it was told to hold. */
export function armour(s, x, y, { h = 150, c = '#7a868e', item = 'sword' } = {}) {
  s.slab(x - 34, y - 26, 68, 26, '#4a5658', { cast: 0 }); s.slab(x - 28, y - 36, 56, 11, '#5c686a', { cast: 5 });
  const Y = y - 36;
  const k = h / 150;
  const steel = (cx, ry) => (X, YY, a, b) => vary(L(c), Math.max(0.1, 0.42 + 0.8 * a - 0.45 * b) * (0.85 + 0.25 * noise2(X / 4, YY / 4, 6)));
  for (const d of [-1, 1]) { s.disc(x + d * 10 * k, Y - 16 * k, 8 * k, 18 * k, steel()); s.disc(x + d * 11 * k, Y - 46 * k, 9.5 * k, 20 * k, steel()); s.disc(x + d * 11 * k, Y - 31 * k, 7 * k, 5 * k, steel()); s.box(x + d * 12 * k - 9 * k, Y - 5, 19 * k, 5, '#59646a'); }
  s.disc(x, Y - 90 * k, 25 * k, 31 * k, steel()); s.disc(x, Y - 66 * k, 20 * k, 11 * k, steel()); s.box(x - 1, Y - 118 * k, 2, 48 * k, '#c0ccd2', 0.1);
  for (const d of [-1, 1]) { s.disc(x + d * 27 * k, Y - 107 * k, 13 * k, 13 * k, steel()); s.disc(x + d * 31 * k, Y - 86 * k, 7.5 * k, 16 * k, steel()); s.disc(x + d * 20 * k, Y - 70 * k, 13 * k, 6.5 * k, steel()); }
  s.disc(x, Y - 134 * k, 13 * k, 17 * k, steel()); s.box(x - 9 * k, Y - 137 * k, 20 * k, 3, '#05070a').box(x + 3 * k, Y - 136 * k, 4, 1, '#ffb040', 2); s.box(x + 1, Y - 133 * k, 2, 14 * k, '#05070a');
  for (let i = 0; i < 18; i++) s.box(x - 4 - i * 0.9, Y - 152 * k + i * i * 0.07, 5, 5, '#a8281e');
  if (item === 'sword') { s.box(x - 2, Y - 72 * k, 5, 72 * k, (X, YY, a) => L(a > 2 ? '#dfe8f0' : '#7a8894')); s.box(x - 13, Y - 76 * k, 27, 4, '#c8963a').box(x - 1, Y - 90 * k, 4, 15, '#5a3a24').disc(x + 1, Y - 92 * k, 4, 4, '#c8963a'); } else { s.box(x - 27, Y - 84 * k, 54, 46, '#e8dcc0'); letters(s, x - 21, Y - 77 * k, item, 1, '#5a1a14'); for (let i = 0; i < 4; i++) s.box(x - 21, Y - 64 * k + i * 6, 42 - (i % 2) * 12, 1, '#8a7a64'); }
}

/** Fluted column with a capital, from y0 down to y1. */
export function column(s, x, y0, y1, w = 26, c = '#6a7678') {
  s.box(x, y0, w, y1 - y0, (X, Y, a) => { const t = a / w; const v = (0.35 + 1.0 * Math.sin((t * 0.85 + 0.12) * Math.PI) ** 1.2 * (0.55 + 0.6 * t)) * (a % 5 < 1 ? 0.6 : 1); return vary(L(c), v * (0.8 + 0.35 * fbm(X / 8, Y / 26, 5, 3)) * ((Y - y0) % 64 < 1 ? 0.4 : 1)); });
  for (const [o, k] of [[0, 9], [9, 5], [16, 2]]) s.slab(x - k, y0 + o, w + k * 2, 7, c, { cast: 4 });
  for (const [o, k] of [[-8, 10], [-16, 5]]) s.slab(x - k, y1 + o, w + k * 2, 8, c, { cast: 0 });
}

export function chain(s, x, y0, y1) { for (let y = y0; y < y1; y += 5) { s.box(x, y, 1, 4, '#6a747a').box(x + 2, y, 1, 4, '#2c3236').box(x + 1, y + 3, 1, 3, '#8a969c'); } }

export function candles(s, x, y, n = 5) { for (let i = 0; i < n; i++) { const h = 5 + (i * 7) % 11; s.box(x + i * 6, y - h, 4, h, (X, Y, a, b) => vary(L('#e8dcb8'), b < 2 ? 1.2 : 0.7)); s.box(x + i * 6 + 1, y - h - 4, 2, 4, '#ffd070', 2.6); } s.light(x + n * 3, y - 14, 46 + n * 5, '#ffb050', 0.7, { glow: 26 }); }
