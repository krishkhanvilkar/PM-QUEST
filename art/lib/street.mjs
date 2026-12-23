// Street furniture for lit scenes: windows with someone living behind them, shops, signs, cables.
// Every piece takes a Scene and leaves its own light behind.
import { L, hash2, rng, fbm, noise2, smooth, clamp, flat, corrugated } from './scene.mjs';
import { GLYPHS } from './typeface.mjs';

const WARM = '#ffb35a';
const IRON = '#2c313c';

/** Text as neon tube: bright core, coloured halo, light on the wall. */
export function neon(s, x, y, text, c, { k = 2, r = 60, i = 0.9, vertical = false, off = false, core = 2.2 } = {}) {
  let cx = x;
  let cy = y;
  let w = 0;
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (!g) { if (vertical) cy += 5 * k; else cx += 4 * k; continue; }
    g.forEach((row, j) => [...row].forEach((b, q) => { if (b === '1') { s.box(cx + q * k, cy + j * k, k, k, c, off ? 0.1 : core); } }));
    if (vertical) cy += 9 * k; else cx += (g[0].length + 1) * k;
    w = Math.max(w, g[0].length * k);
  }
  const W = vertical ? w : cx - x;
  const H = vertical ? cy - y : 7 * k;
  if (!off) s.light(x + W / 2, y + H / 2, Math.max(W, H) * 0.5 + r, c, i, { sx: 1, sy: 1, glow: Math.max(W, H) * 0.7 });
  return [W, H];
}

/** Lit or dark window. kind: curtain, blind, person, plant, tv, dark, shelf. */
export function win(s, x, y, w, h, { kind = 'curtain', c = WARM, bars = false, sill = true, frame = '#3a2c28', mull = [2, 2], i = 0.55, seed = 1 } = {}) {
  const lit = kind !== 'dark';
  s.dim(x - 4, y - 3, w + 10, h + 9, 0.55);
  s.slab(x - 3, y - 3, w + 6, h + 6, frame, { cast: 5 });
  const k = L(c);
  const ink = [0.012, 0.008, 0.014];
  s.box(x, y, w, h, (X, Y, a, b) => {
    if (!lit) { const g = 0.05 + 0.1 * smooth(0.52, 0.6, fbm((a + b) / 14, seed, seed, 2)) + 0.05 * (1 - b / h); return [0.35 * g, 0.5 * g, 0.75 * g]; }
    let v = 0.34 + 0.5 * (b / h) ** 1.3 + 0.12 * noise2(a / 9, b / 9, seed);
    if (kind === 'blind') v *= b % 4 < 1 ? 0.35 : 1;
    if (kind === 'curtain') { const e = w * (0.24 + 0.09 * Math.sin(b / h * 3)); if (a < e || a > w - e) v *= 0.34 + 0.24 * Math.sin(a * 1.5) ** 2; }
    if (kind === 'tv') { const n = 0.5 + 0.5 * noise2(a / 12, b / 12, seed); v *= n; }
    if (kind === 'shelf' && b > h * 0.3) { const row = Math.floor(b / 11); if (b % 11 < 2) return ink; if (hash2(Math.floor(a / 3), row, seed) > 0.35 && b % 11 > 11 - 9 * hash2(Math.floor(a / 3), row, seed + 2)) return [k[0] * 0.16, k[1] * 0.1 * hash2(a >> 1, row, 3), k[2] * 0.2]; }
    if (kind === 'person') { const dx = a - w * 0.58; if ((dx / 5.2) ** 2 + ((b - h * 0.4) / 6.6) ** 2 < 1 || (b > h * 0.5 && Math.abs(dx) < 4 + 8 * smooth(h * 0.5, h * 0.68, b))) return ink; }
    if (kind === 'plant') { const dx = a - w * 0.34; if (b > h - 9 && Math.abs(dx) < 5) return ink; if (b > h * 0.34 && b <= h - 9 && Math.abs(Math.sin(a * 0.9 + b * 0.35)) > 0.72 && Math.abs(dx) < 11) return ink; }
    return [k[0] * v, k[1] * v, k[2] * v];
  }, lit ? 1.5 : 0.25);
  for (let q = 1; q < mull[0]; q++) s.box(x + (w * q) / mull[0] - 1, y, 2, h, frame, 0.05);
  for (let q = 1; q < mull[1]; q++) s.box(x, y + (h * q) / mull[1] - 1, w, 2, frame, 0.05);
  if (bars) for (let q = 5; q < w; q += 6) s.box(x + q, y - 1, 1, h + 2, '#14161c');
  if (sill) s.slab(x - 6, y + h + 3, w + 12, 4, frame, { cast: 9 });
  if (lit) s.light(x + w / 2, y + h / 2, Math.max(w, h) * 1.5, c, i, { glow: Math.max(w, h) * 0.55 });
}

export function ac(s, x, y, { w = 38, h = 26, seed = 1 } = {}) {
  s.slab(x, y, w, h, '#8f939a', { cast: 14 });
  s.box(x + 2, y + 3, w - 14, h - 6, (X, Y, a, b) => { const d = Math.hypot(a - (w - 14) / 2, b - (h - 6) / 2); const v = d > (h - 6) / 2 ? 0.2 : d < 2.5 ? 0.24 : (Math.floor(d) & 1 ? 0.1 : 0.035) + 0.05 * (Math.sin(Math.atan2(b - 10, a - 12) * 3 + seed) > 0.3); return [v, v, v * 1.1]; });
  for (let j = 5; j < h - 4; j += 3) s.box(x + w - 10, y + j, 7, 1, '#3c4048');
  s.box(x + 5, y + h, 2, 6, IRON).box(x + w - 7, y + h, 2, 6, IRON);
  const R = rng(seed);
  for (let q = 0; q < 3; q++) { const a = x + 4 + R() * (w - 8); s.dim(a, y + h, 2, 26 + R() * 40, 0.55, 'd'); }
}

export function pipe(s, x, y0, y1, { w = 5, c = '#5c6068', seed = 1 } = {}) {
  s.box(x, y0, w, y1 - y0, (X, Y, a) => { const v = [0.3, 0.8, 1.5, 0.9, 0.45, 0.3, 0.25][Math.min(6, Math.floor((a * 5) / w))] * (fbm(X / 5, Y / 18, seed, 3) > 0.62 ? 0.5 : 1); const k = L(c); return [k[0] * v, k[1] * v, k[2] * v]; });
  s.dim(x + w, y0, 3, y1 - y0, 0.5);
  for (let y = y0 + 18; y < y1; y += 58) s.slab(x - 2, y, w + 4, 5, c, { cast: 3 });
}

export function plant(s, x, y, { r = 12, h = 18, seed = 1, pot = '#7a3f28', c = '#2f5a34' } = {}) {
  const R = rng(seed);
  s.box(x - 6, y - 9, 12, 9, (X, Y, a, b) => (a < b / 4 || a > 11 - b / 4 ? null : L(pot).map((v) => v * (b < 2 ? 1.6 : 0.6 + a / 14))));
  const k = L(c);
  for (let q = 0; q < 26; q++) {
    const a = -Math.PI / 2 + (R() - 0.5) * 2.7;
    const l = h * (0.45 + R() * 0.75);
    for (let t = 0; t < l; t++) { const u = t / l; const X = x + Math.cos(a) * t * (r / 12); const Y = y - 8 + Math.sin(a) * t + u * u * l * 0.55; const v = 0.4 + 1.3 * u * R(); s.px(X, Y, k.map((n) => n * v)); if (u > 0.3 && R() < 0.75) s.px(X + 1, Y, k.map((n) => n * v * 0.7)); }
  }
}

/** Iron balcony with whatever the family keeps on it. */
export function balcony(s, x, y, w, { h = 34, seed = 1, plants = 4, cloth = true, c = IRON } = {}) {
  const R = rng(seed);
  if (cloth) {
    const ly = y - h - 58;
    s.line(x, ly, x + w, ly, '#6a7080', { sag: 3 });
    let q = x + 6;
    while (q < x + w - 20) { const cw = 12 + R() * 14; const ch = 22 + R() * 22; const k = L(['#a63a3a', '#3a6f8a', '#c9b27a', '#d8d4c8', '#4a7a58', '#c26a2e'][Math.floor(R() * 6)]); s.box(q, ly + 3, cw, ch, (X, Y, a, b) => k.map((v) => v * (0.55 + 0.5 * Math.sin(a * 0.8 + b * 0.09) ** 2) * (b < 2 ? 1.4 : 1))); s.box(q + 1, ly + 1, 2, 4, '#d9b46a').box(q + cw - 3, ly + 1, 2, 4, '#d9b46a'); q += cw + 3 + R() * 10; }
  }
  for (let q = 0; q < plants; q++) plant(s, x + 10 + ((w - 20) * (q + R() * 0.5)) / plants, y, { seed: seed + q, h: 14 + R() * 22, r: 10 + R() * 8, c: ['#2f5a34', '#3d6a2c', '#24503c'][q % 3] });
  for (let q = x; q <= x + w; q += 6) s.box(q, y - h, 1, h, c);
  for (let q = x + 3; q < x + w - 8; q += 24) { s.disc(q + 9, y - h / 2, 5, 5, (X, Y, a, b) => (a * a + b * b > 0.45 ? L('#454c5a') : null)); }
  s.slab(x - 3, y - h - 2, w + 6, 3, '#4d5462', { cast: 0 });
  s.slab(x - 8, y, w + 16, 8, '#4a4648', { cast: 26 });
  for (const q of [x + 4, x + w - 10]) for (let j = 0; j < 16; j++) s.box(q + (q < x + w / 2 ? 0 : 6 - j * 0.4), y + 8 + j, 3, 1, '#23252c');
}

export function awning(s, x, y, w, { d = 26, a = '#a8322c', b = '#d8c9a4', stripe = 12, tin = false, seed = 1 } = {}) {
  s.dim(x - 4, y + d, w + 8, 44, 0.25, 'd');
  const t = corrugated('#7a7f86', { p: 6, seed });
  for (let j = 0; j < d; j++) {
    const o = Math.round((1 - j / d) * 7);
    s.box(x - 8 + o, y + j, w + 16 - o * 2, 1, (X, Y) => { const k = tin ? t(X, Y) : L(Math.floor((X - x + 400) / stripe) & 1 ? a : b); const v = 0.5 + 0.8 * (1 - j / d) + (j > d - 3 ? 0.4 : 0); return k.map((n) => n * v * (0.8 + 0.4 * fbm(X / 16, Y / 9, seed, 3))); });
  }
  if (!tin) for (let q = -8; q < w + 8; q += stripe) s.box(x + q, y + d, stripe - 1, 5, Math.floor((q + 400) / stripe) & 1 ? a : b);
}

export function shutter(s, x, y, w, h, { c = '#4a5560', seed = 1, tag = null, tagC = '#58d0c8' } = {}) {
  s.dim(x - 3, y - 4, w + 6, h + 4, 0.4);
  const k = L(c);
  s.box(x, y, w, h, (X, Y, a, b) => k.map((v) => v * [1.5, 1, 0.8, 0.6, 0.3][b % 5] * (0.6 + 0.7 * fbm(X / 26, Y / 40, seed, 4)) * (b < 10 ? 0.45 : 1)));
  if (tag) { let cx = x + 10; const kk = Math.max(2, Math.floor((w - 20) / (tag.length * 6))); for (const ch of tag) { const g = GLYPHS[ch]; if (g) g.forEach((r, j) => [...r].forEach((b, q) => { if (b === '1') s.box(cx + q * kk + Math.round((6 - j) * 0.5 * kk * 0.4), y + h * 0.35 + j * kk + Math.round(Math.sin(cx) * 3), kk + 1, kk, tagC); })); cx += 6 * kk; } }
  s.slab(x - 2, y + h - 5, w + 4, 5, '#2c3038', { cast: 0 });
}

export function bulbs(s, x0, y0, x1, y1, { n = 9, sag = 16, c = '#ffc46a', r = 46, i = 0.5 } = {}) {
  s.line(x0, y0, x1, y1, '#15161c', { sag });
  for (let q = 1; q < n; q++) {
    const t = q / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
    s.box(x - 1, y + 1, 2, 2, '#1c1c22');
    s.disc(x, y + 5, 2.4, 2.8, '#fff0c4', 2.6);
    s.light(x, y + 5, r, c, i, { glow: 13 });
  }
}

export function lantern(s, x, y, { c = '#ff5a30', r = 11, i = 1 } = {}) {
  s.line(x, y - r - 12, x, y - r, '#14141a');
  const k = L(c);
  s.disc(x, y, r, r * 1.1, (X, Y, a, b) => k.map((v, n) => (v + (n === 1 ? 0.12 : 0.02)) * (1.5 - a * a - Math.abs(b) * 0.5) * (Math.floor((b + 1) * 5) & 1 ? 0.72 : 1)), 1.5);
  s.box(x - 5, y - r * 1.1 - 2, 10, 3, '#241a14').box(x - 5, y + r * 1.1 - 1, 10, 3, '#241a14').box(x - 1, y + r * 1.1 + 2, 2, 7, '#c23a26');
  s.light(x, y, r * 8, c, i, { glow: r * 2.6 });
}

export function dish(s, x, y, r = 13) {
  s.disc(x, y, r, r, (X, Y, a, b) => (a + b > 0.9 ? null : L('#9aa0a8').map((v) => v * (0.3 + 0.55 * (a - b * 0.6 + 0.8)))));
  s.line(x, y, x + r * 0.9, y - r * 0.5, '#c0c4cc');
  s.box(x - 2, y + r - 3, 4, 14, IRON);
}

/** Bundles of cable no one dares to touch. */
export function cables(s, x0, y0, x1, y1, n = 5, seed = 1) {
  const R = rng(seed);
  for (let q = 0; q < n; q++) s.line(x0, y0 + R() * 14, x1, y1 + R() * 14, R() < 0.7 ? '#0c0d12' : '#20232c', { sag: 10 + R() * 34, w: R() < 0.25 ? 2 : 1 });
}

export function person(s, x, y, { h = 150, c = '#1a1620', skin = '#6a4430', pose = 0 } = {}) {
  const k = h / 150;
  const b = (a, t, w, q, col) => s.box(x + a * k, y - t * k, Math.max(1, w * k), q * k, flat(col, 0.2));
  s.disc(x, y - 138 * k, 9 * k, 11 * k, flat(skin));
  s.disc(x - 2 * k, y - 144 * k, 10 * k, 8 * k, flat('#0c0a0e'));
  b(-14, 126, 28, 58, c); b(-18, 122, 7, 44, c); b(11 + pose * 2, 122, 7, 40, c);
  b(-11, 70, 10, 70, '#15151c'); b(2, 70, 10, 70, '#101017');
}
