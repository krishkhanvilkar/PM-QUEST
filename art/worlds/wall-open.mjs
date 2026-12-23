// The open stretches of the Wall: low parapet, siege engines, flags, and all that sky.
import { Scene, L, noise2, fbm, hash2, Img } from '../lib/scene.mjs';
import { stone, crenels, brazier, chain, torch, ivy, vary, arch, flame } from '../lib/gothic.mjs';
import { letters } from '../lib/letters.mjs';

const H = 620;
const G = 500;
const wood = (c = '#7a5232') => { const k = L(c); return (X, Y, a, b) => vary(k, (0.7 + 0.5 * noise2(X / 11, Y / 3, 4)) * (b < 2 ? 1.7 : 1)); };

function parapet(s, w, seed) {
  const m = stone('#4e5e64', { bw: 38, bh: 19, seed });
  s.box(0, 414, w, 86, m);
  crenels(s, 0, 414, w, m, { m: 40, gap: 32, h: 26 });
  s.dim(0, 450, w, 50, 0.5, 'u');
}
const pole = (s, x, y0, c, seed, h = 60) => { s.box(x, y0, 4, G - y0, (X, Y, a) => vary(L('#6a4a30'), a > 2 ? 1.6 : 0.7)); s.disc(x + 2, y0 - 3, 4, 4, '#d8a83a'); s.box(x + 4, y0 + 4, 92, h, (X, Y, a, b) => { const wv = 7 * Math.sin(a / 13 + seed) * (a / 92); const y = b - wv - 6; const end = 92 - 16 * Math.abs(((b / h) * 2) % 1 - 0.5) * 2 - 6 * noise2(b / 4, 1, seed); if (y < 0 || y > h - 16 || a > end) return null; return vary(L(c), 0.55 + 0.65 * Math.sin(a / 13 + seed + 1) ** 2); }); };

/** A throwing arm the height of a house, crewed by nobody who has read the manual. */
function engine(s, x) {
  const w = wood('#8a5c36');
  const beam = (x0, y0, x1, y1, t) => { s.line(x0, y0, x1, y1, '#8a5c36', { w: t }); s.line(x0, y0, x1, y1, '#c89058', { w: 1 }); s.line(x0, y0 + t - 1, x1, y1 + t - 1, '#3a2616', { w: 1 }); };
  beam(x + 40, 470, x + 128, 210, 11); beam(x + 216, 470, x + 134, 210, 11); beam(x + 68, 392, x + 190, 392, 8);
  beam(x - 30, 330, x + 262, 106, 10); s.disc(x + 131, 208, 13, 13, '#3a3e44'); s.disc(x + 131, 208, 6, 6, '#a8b0b8');
  s.box(x - 62, 330, 66, 60, (X, Y, a, b) => vary(L('#4a5258'), (b < 4 || a > 61 ? 1.8 : 0.8) * (0.7 + 0.5 * hash2(a >> 3, b >> 3, 2)))); letters(s, x - 55, 352, 'AGENDA', 1, '#e8dcb0', 0.4);
  s.line(x + 262, 108, x + 236, 236, '#c8b48a', { w: 2 }); s.line(x + 262, 108, x + 262, 240, '#c8b48a', { w: 2 }); s.disc(x + 249, 246, 20, 18, (X, Y, a, b) => vary(L('#6a6e74'), 0.4 + 0.7 * (0.5 + a * 0.5 - b * 0.4))); flame(s, x + 249, 234, 12, 34); s.light(x + 249, 226, 120, '#ff9a3a', 1.1, { glow: 60 });
  s.box(x - 10, 466, 270, 12, w);
  for (const q of [30, 214]) s.disc(x + q, 484, 22, 22, (X, Y, a, b) => { const r = Math.hypot(a, b); const t = Math.abs(Math.sin(Math.atan2(b, a) * 3)); return vary(L('#7a5232'), r > 0.76 ? 1.1 : r < 0.2 ? 1.6 : t < 0.24 ? 0.8 : 0.16); });
}

export function openA() {
  const w = 620; const s = new Scene(w, H);
  engine(s, 170);
  parapet(s, w, 21);
  pole(s, 40, 150, '#a02a22', 1); pole(s, 520, 120, '#a02a22', 4);
  brazier(s, 140, G, { r: 150 }); brazier(s, 486, G, { r: 150 });
  // You must be this compliant
  s.slab(556, 262, 10, 238, '#6a4a30', { cast: 0 }); for (let i = 0; i < 20; i++) s.box(566, 280 + i * 11, i % 5 ? 5 : 11, 1, '#e8dcb0', 0.3);
  s.slab(470, 214, 128, 48, '#6a4c30', { cast: 6 }); letters(s, 479, 221, 'YOU MUST BE THIS', 1, '#f4e4b8', 0.4); letters(s, 479, 233, 'COMPLIANT', 1, '#ffb040', 0.7); letters(s, 479, 245, 'TO PASS', 1, '#f4e4b8', 0.4); s.box(500, 262, 58, 5, '#c8281e');
  return s;
}

export function openB() {
  const w = 600; const s = new Scene(w, H);
  parapet(s, w, 33);
  pole(s, 70, 170, '#2a4a7a', 2); pole(s, 318, 110, '#c0882a', 6, 74); pole(s, 500, 180, '#2a4a7a', 5);
  // Watch bell, rung hourly to announce the bell
  for (const x of [168, 262]) s.box(x, 236, 9, 264, wood());
  s.box(154, 226, 132, 12, wood('#8a5c36')); for (let i = 0; i < 44; i++) s.box(148 + i * 0.4 * 0 + i * 3.2, 226 - Math.min(i, 43 - i) * 1.1, 4, Math.min(i, 43 - i) * 1.1 + 1, (X, Y, a, b) => vary(L('#3c505a'), b < 2 ? 1.7 : 0.8));
  s.box(192, 250, 56, 62, (X, Y, a, b) => { const h = 13 + 15 * (b / 62) ** 2.4; return Math.abs(a - 28) > h ? null : vary(L('#c08a3a'), 0.3 + 1.1 * Math.sin(((a - 28 + h) / (2 * h)) * 2.4 + 0.5) ** 2 * (b % 20 < 1 ? 0.5 : 1)); }); s.disc(220, 316, 6, 6, '#6a4a20'); chain(s, 219, 238, 250);
  // Coin telescope: the view is extra
  s.slab(392, 432, 22, 68, '#3c464a', { cast: 0 }); for (let i = 0; i < 70; i++) s.box(366 + i, 412 - i * 0.34, 1, 20 - i * 0.07, (X, Y, a, b) => vary(L('#a8763a'), 0.5 + 1.1 * Math.sin(((b + 1) / 20) * 2.6) ** 2 * (i % 22 < 2 ? 1.7 : 1))); s.box(396, 446, 14, 9, '#e8dcb0'); letters(s, 398, 447, '5P', 1, '#7a1a14');
  brazier(s, 128, G, { r: 140 }); brazier(s, 456, G, { r: 150 });
  s.slab(516, 330, 74, 86, '#5a402a', { cast: 0 }); s.box(522, 336, 62, 74, '#d8c89a'); letters(s, 528, 342, 'WANTED', 1, '#6a1a12'); s.disc(553, 370, 12, 14, '#b07a54'); s.disc(551, 361, 13, 8, '#1a1218'); s.box(540, 384, 27, 8, '#e0a820'); letters(s, 529, 397, 'FOR IDEAS', 1, '#6a1a12');
  return s;
}

/** Cut a baked street at given columns and drop open stretches into the gaps. */
export function splice(base, cuts) {
  const total = base.img.w + cuts.reduce((n, c) => n + c.img.w, 0);
  const out = new Img(total, H);
  const glows = [];
  let src = 0; let dst = 0;
  const copy = (img, x0, x1, list) => { for (let y = 0; y < H; y++) { const a = (y * img.w + x0) * 4; out.px.set(img.px.subarray(a, a + (x1 - x0) * 4), (y * total + dst) * 4); } for (const [x, y, r, c] of list) if (x >= x0 && x < x1) glows.push([x - x0 + dst, y, r, c]); dst += x1 - x0; };
  for (const c of [...cuts].sort((a, b) => a.at - b.at)) { copy(base.img, src, c.at, base.glows); src = c.at; copy(c.img, 0, c.img.w, c.glows); }
  copy(base.img, src, base.img.w, base.glows);
  return { img: out, glows };
}
