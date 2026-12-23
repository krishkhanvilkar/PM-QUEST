// Dunes people and machines: raiders who still wear a tie, badge drones, cable tumbleweed, an armed
// cactus, and the worm that eats storage.
import { L, fbm, noise2, hash2, clamp, smooth, Scene, Img } from '../lib/scene.mjs';
import { packAtlas } from '../lib/atlas.mjs';
import { sprite, round } from '../lib/paintbox.mjs';
import { gunnerFrames } from '../models/cast.mjs';
import { letters } from '../lib/letters.mjs';
import { Ink, hex } from '../lib/ink.mjs';
import { corrugated, plaster } from '../lib/scene.mjs';
import { vary, arch } from '../lib/gothic.mjs';
import { carve, relief } from '../lib/sculpt.mjs';

const WRAP = ['#4a1e1c', '#7a3228', '#b05238', '#d88054', '#f4b684'].map(hex);

/** Scarf, goggles, no patience. */
function wrapHead(f, n, P, face) {
  const p = (x, y, q) => [n[0] + x + P.headX, n[1] + y, q];
  f.form([p(-9, 4), p(-22, 0), p(-40, 6), p(-52, -4, 1), p(-42, -8), p(-24, -10), p(-8, -8)], WRAP[1]); f.brush(p(-10, 0), p(-46, -3), WRAP[3], { w: 1.4, bend: 4 });
  const m = f.form([p(-11, -4), p(-12, 12), p(-10, 25), p(0, 31), p(10, 26), p(12, 13), p(11, 2), p(5, -7), p(-6, -9)], WRAP[2]);
  f.form([p(-13, 28), p(-4, 30), p(-4, 8), p(-2, -10), p(-13, -8)], WRAP[1], m);
  for (let i = 0; i < 7; i++) f.brush(p(-12, 25 - i * 5), p(13, 28 - i * 5.4), WRAP[i % 2 ? 0 : 4], { w: 1.3, bend: -3 - (i % 3), clip: m });
  f.flat([p(-12, 19), p(13, 20), p(13, 11), p(-12, 11)], '#1a1216', m);
  const c = { calm: ['#5a7a2a', '#a8d05a'], warn: ['#c86a1a', '#ffd060'], fire: ['#e83a1a', '#fff0c0'], dead: ['#1a1a1e', '#3a3a42'] }[face];
  for (const x of [1, 9.4]) { f.form([p(x - 4, 15), p(x - 3, 19), p(x + 3, 19), p(x + 3.6, 15), p(x + 2, 11), p(x - 3, 11)], c[0]); f.brush(p(x - 1, 17.4), p(x + 2, 17.4), c[1], { w: 1.8 }); }
  f.brush(p(-2, 20), p(13, 20), '#8a8078', { w: 1.2 });
}

function foes() {
  const F = gunnerFrames('raider', { SUIT: ['#2a1e22', '#4a3630', '#6e5444', '#98785c', '#c8a47c'], SUITF: ['#1c1418', '#32241f', '#4c3a30', '#6a5240', '#927256'], SHIRT: ['#6a5a50', '#94847a', '#bcae9c', '#dcd0b8', '#f6eed8'], SLACK: ['#1c1a24', '#2c2a36', '#40404e', '#5a5a68', '#80808c'], SLACKF: ['#121018', '#1e1c26', '#2c2c38', '#3e3e4a', '#565662'], SKIN: ['#3a1c14', '#5c2f20', '#844a30', '#b06c48', '#dc9c70'] }, wrapHead, {}, (f, k, pts) => { void pts; void k; });
  // A drone in the shape of the thing you were trying to ignore
  const badge = (n) => ({ name: `badge${n}`, ox: 50, oy: 44, img: sprite(100, 66, (s) => {
    for (const [a, l] of n ? [[-0.5, 40], [0.25, 38]] : [[-0.15, 42], [0.5, 36]]) for (const d of [-1, 1]) for (let i = 0; i < l; i++) { const w = 7 * Math.sin((i / l) * 2.8 + 0.2); s.box(50 + d * (10 + Math.cos(a) * i), 24 + Math.sin(a) * i - w / 2, 1, w, (x, y, q, b) => (b < 1 || i % 9 === 0 ? L('#e8f4ff') : vary(L('#8ab8d8'), 0.4))); }
    s.box(28, 18, 44, 40, (x, y, a, b) => { const e = Math.max(10 - a, a - 33, 0); const q = Math.max(10 - b, b - 29, 0); return Math.hypot(e, q) > 10 ? null : vary(L('#2a78e0'), 0.55 + 0.7 * clamp(0.6 + a / 90 - b / 60)); });
    s.box(42, 28, 16, 3, '#eaf6ff', 0.8).box(42, 35, 16, 3, '#eaf6ff', 0.8).box(42, 42, 10, 3, '#eaf6ff', 0.8);
    s.disc(71, 19, 12, 12, (x, y, a, b) => vary(L('#e82a24'), 0.8 + 0.5 * (a * 0.4 - b * 0.6)), 0.4); letters(s, 64, 16, '99', 1, '#ffffff', 1);
    for (const x of [36, 60]) s.line(x, 58, x + (x < 50 ? -4 : 4), 65, '#1a2a44', { w: 3 });
  }) });
  F.push(badge(0), badge(1));
  // Tumbleweed, if cables were weeds
  F.push({ name: 'tumble', ox: 32, oy: 32, img: sprite(64, 64, (s) => { const C = ['#f0ece0', '#2a2a34', '#e04a3a', '#3ab0d0', '#e8c03a', '#8a8a98', '#1c1c26', '#5a5a68']; for (let i = 0; i < 24; i++) { const r = 28 - hash2(i, 1, 3) * 12; const a0 = hash2(i, 2, 3) * 6.28; const k = 0.35 + hash2(i, 3, 3) * 0.65; const th = hash2(i, 4, 3) * 3.14; for (let t = 0; t < 6.28; t += 0.025) { const x = Math.cos(t + a0) * r; const y = Math.sin(t + a0) * r * k; const X = 32 + x * Math.cos(th) - y * Math.sin(th); const Y = 32 + x * Math.sin(th) + y * Math.cos(th); s.box(X, Y, 2, 2, C[i % 8]); } } for (const [x, y] of [[10, 18], [48, 40], [30, 54], [44, 10]]) { s.box(x, y, 9, 7, '#e8e4d8').box(x + 9, y + 1, 5, 5, '#b8c0c8'); } }) });
  // Cactus. Hat. Grievance
  F.push({ name: 'cactus_base', ox: 40, oy: 100, img: sprite(80, 102, (s) => {
    const g = (c) => (x, y, a, b) => vary(L(c), 0); void g;
    const pad = (x, y, w, h) => s.box(x, y, w, h, (X, Y, a, b) => { const r = w / 2; const q = b < r ? Math.hypot(a - r + 0.5, b - r) > r : false; if (q) return null; const u = a / w; return vary(L('#3f8a4e'), (0.35 + 1.1 * Math.sin((u * 0.85 + 0.12) * Math.PI) ** 1.3 * (0.6 + 0.6 * u)) * (a % 5 < 1 ? 0.6 : 1)); });
    pad(26, 24, 28, 78); pad(6, 44, 13, 30); s.box(12, 66, 18, 11, (X, Y, a, b) => vary(L('#3f8a4e'), 1.1 - b * 0.07)); 
    for (let i = 0; i < 34; i++) { const x = 28 + hash2(i, 1, 4) * 24; const y = 34 + hash2(i, 2, 4) * 64; s.box(x, y, 1, 3, '#f0f0c8'); }
    s.box(31, 40, 5, 6, '#0c1410').box(43, 40, 5, 6, '#0c1410').box(33, 40, 2, 2, '#ffffff').box(45, 40, 2, 2, '#ffffff'); s.line(28, 35, 37, 39, '#0c1410', { w: 2 }); s.line(51, 35, 42, 39, '#0c1410', { w: 2 }); s.box(36, 53, 10, 2, '#0c1410');
    s.disc(40, 25, 32, 6, (X, Y, a, b) => vary(L('#c8883a'), 1 - b * 0.4)); s.box(27, 6, 27, 18, (X, Y, a, b) => (b < 4 && (a < 4 - b || a > 22 + b) ? null : vary(L('#d89848'), (b > 13 ? 0.4 : 1) * (0.6 + a / 40)))); s.box(27, 19, 27, 3, '#a8241c'); s.disc(14, 42, 4, 3, '#ff6a9a');
  }) });
  F.push({ name: 'cactus_head', ox: 6, oy: 13, img: sprite(66, 28, (s) => { s.box(0, 7, 28, 12, round('#3f8a4e', 28, 12)); s.box(24, 5, 34, 9, round('#5a6472', 34, 9)); s.box(24, 13, 11, 12, '#6a4028'); s.box(56, 4, 6, 11, '#2a303a'); s.box(32, 3, 14, 3, '#8a94a4'); }) });
  packAtlas('assets/dunes/foes', F, { width: 1024 });
}

const lit = (w, h, paint, lights = [], o = {}) => { const s = new Scene(w, h); paint(s); for (const l of lights) s.light(...l); return s.bake({ ambient: [0.66, 0.5, 0.5], top: [0.95, 0.72, 0.66], steps: 26, ...o }); };
const metal = (c, sd = 1) => { const k = L(c); return (X, Y, a, b) => { const r = smooth(0.52, 0.66, fbm(X / 13, Y / 11, sd, 4)); const q = L('#8a4a28'); return [0, 1, 2].map((i) => (k[i] * (1 - r) + q[i] * r) * (0.7 + 0.35 * fbm(X / 24, Y / 5, sd + 3, 3)) * (b < 2 ? 1.8 : 1)); }; };

function buggy() {
  return lit(312, 124, (s) => {
    s.line(92, 44, 120, 8, '#5a6068', { w: 6 }); s.line(120, 8, 214, 8, '#5a6068', { w: 6 }); s.line(214, 8, 238, 44, '#5a6068', { w: 6 }); s.line(166, 8, 160, 44, '#5a6068', { w: 5 }); s.box(116, 6, 102, 3, '#b8c0c8');
    s.box(126, 24, 22, 28, (X, Y, a, b) => (a > 6 + b * 0.2 && b < 18 ? null : vary(L('#3a2a2a'), 1))); 
    s.box(14, 42, 286, 34, (X, Y, a, b) => { const nose = a < 70 ? (70 - a) * 0.22 : 0; if (b < nose || (b > 26 && (a < 8 || a > 270))) return null; return metal('#d8a23a', 4)(X, Y, a, b - nose); });
    s.box(14, 70, 286, 8, '#3a3038'); letters(s, 96, 54, 'NO REFUNDS', 2, '#7a1c14', 0.1);
    for (const x of [226, 246, 266]) { s.box(x, 20, 9, 26, (X, Y, a, b) => vary(L('#8a9098'), a > 6 ? 1.6 : 0.8)); s.box(x - 1, 14, 11, 8, '#3a3a44'); }
    for (const x of [18, 32]) s.disc(x + 4, 56, 7, 7, (X, Y, a, b) => L(Math.hypot(a, b) > 0.75 ? '#4a4a54' : '#fff0c0'), 1);
    for (const x of [66, 244]) { s.disc(x, 90, 33, 33, (X, Y, a, b) => { const r = Math.hypot(a, b); const t = Math.atan2(b, a); if (r > 0.93 && Math.sin(t * 16) < 0) return null; return L(r > 0.62 ? (Math.sin(t * 16) > 0.4 && r > 0.8 ? '#3a3a44' : '#1c1c24') : r > 0.52 ? '#c8a85a' : r > 0.18 ? (Math.abs(Math.sin(t * 2.5)) > 0.55 ? '#8a7a4a' : '#2a2a30') : '#e8d8a0'); }); }
    s.line(286, 44, 300, 2, '#3a3a44', { w: 2 }); s.box(286, 2, 16, 10, '#e03a2a');
  }, [[24, 56, 90, '#ffe0a0', 0.7]]);
}

/** Old stone, put to new use. */
function ruin(w, h, levels) {
  return lit(w, h, (s) => {
    const st = plaster('#b87a50', { seed: 5 });
    for (const x of [8, 126, 240]) for (let y = 12; y < h; y += 26) { const o = Math.round(2 * hash2(x, y, 3)); s.box(x + o, y, 28, 25, (X, Y, a, b) => vary(st(X, Y), (b < 2 ? 1.8 : b > 22 ? 0.45 : 0.85) * (a > 24 ? 1.5 : a < 3 ? 0.55 : 1))); }
    for (const y of levels) { s.box(0, y, w, 14, (X, Y, a, b) => vary(st(X + 90, Y), (a % 69 < 1 ? 0.35 : 1) * (b < 2 ? 2 : b > 11 ? 0.45 : 0.95))); s.dim(0, y + 14, w, 10, 0.5, 'd'); for (let x = 6; x < w - 8; x += 14) s.box(x, y + 5, 7, 4, (X, Y, a, b) => (b === 0 || a === 0 ? vary(L('#5a3020'), 1) : null)); }
    const y = levels[0] + 14; s.box(38, y, 86, 74, (X, Y, a, b) => { const cut = 60 + 8 * Math.sin(a / 11) - 9 * noise2(a / 4, 1, 3); return b > cut ? null : vary(L(Math.floor(b / 12) % 2 ? '#2a7a80' : '#e0b060'), 0.5 + 0.6 * Math.sin(a / 8 + b / 40) ** 2); });
    s.box(164, y + 14, 62, 44, '#2a1a1c'); s.box(166, y + 16, 58, 40, '#e8d8b0'); letters(s, 172, y + 22, 'SHADE', 1, '#7a2a18'); letters(s, 172, y + 34, '2 COINS', 1, '#7a2a18');
  });
}

function hulk() {
  return lit(470, 268, (s) => {
    s.box(4, 10, 460, 250, (X, Y, a, b) => { const top = 6 + 40 * (Math.abs(a - 210) / 230) ** 3 + (a > 400 ? (a - 400) * 1.4 : 0); if (b < top) return null; const pan = a % 58 < 1 || (b - 20) % 46 < 1; return vary(metal('#8a8490', 8)(X, Y, a, b - top), pan ? 0.35 : 0.95); });
    for (let i = 0; i < 6; i++) { const x = 34 + i * 58; s.disc(x + 14, 72, 19, 19, '#4a4450'); s.disc(x + 14, 72, 14, 14, (X, Y, a, b) => (i === 3 ? vary(L('#ffc060'), 0.6 + 0.5 * noise2(a * 4, b * 4, 3)) : vary(L('#2a4a5a'), 0.5 + 0.6 * clamp(0.5 - a * 0.5 - b * 0.5))), i === 3 ? 1.2 : 0.2); }
    letters(s, 46, 122, 'CLOUD STORAGE', 4, '#3a3038', 0); letters(s, 44, 120, 'CLOUD STORAGE', 4, '#e8dcc8', 0.08);
    s.box(120, 172, 92, 88, (X, Y, a, b) => (Math.hypot((a - 46) / 46, (b - 60) / 58) > 1 + 0.12 * noise2(a / 5, b / 5, 4) ? null : [0.02, 0.012, 0.02])); for (let i = 0; i < 6; i++) s.line(150 + i * 7, 176, 142 + i * 12, 226 + (i % 3) * 14, ['#e04a3a', '#3ab0d0', '#e8c03a'][i % 3], { w: 2 }); s.box(236, 176, 60, 84, '#4a4450'); for (let j = 0; j < 7; j++) s.box(240, 182 + j * 11, 52, 4, '#6a6470'); 
    for (let x = 0; x < 470; x++) { const top = 246 - 16 * noise2(x / 34, 1, 5); for (let y = Math.floor(top); y < 266; y++) s.px(x, y, vary(L('#d08848'), y - top < 2 ? 1.5 : 0.8)); }
  }, [[224, 72, 80, '#ffc060', 0.7]]);
}

function props() {
  const P = (name, img) => ({ name, img, ox: 0, oy: 0 });
  const list = [P('buggy', buggy()), P('hulk', hulk()), P('deck', ruin(276, 162, [0])), P('tower', ruin(276, 312, [0, 150]))];
  const crate = lit(66, 66, (s) => { s.box(0, 0, 66, 66, (x, y, a, b) => vary(metal('#4a8a90', 3)(x, y, a, b), (a < 5 || a > 60 || b < 5 || b > 60 ? 1.25 : a % 11 < 2 ? 0.5 : 0.8) * (a > 63 ? 1.5 : a < 2 || b > 63 ? 0.5 : 1))); s.box(9, 21, 48, 25, '#f0e8d0'); letters(s, 15, 25, '48 MB', 1, '#1a4a50'); letters(s, 12, 36, 'UPDATE', 1, '#a8281c'); });
  list.push(P('crate', crate)); { const two = new Img(66, 131); two.draw(crate, 0, 0); two.draw(crate, 0, 65); list.push(P('stack', two)); }
  list.push(P('cell', lit(72, 132, (s) => { for (const [x, y] of [[0, 68], [37, 68], [18, 4]]) { s.box(x + 11, y - 4, 12, 6, '#c8ccd4'); s.box(x + 1, y, 33, 62, (X, Y, a, b) => vary(L(b < 16 ? '#c8883a' : '#1c1c26'), 0.3 + 1.3 * Math.sin((a / 33) * 2.5 + 0.35) ** 3)); s.box(x + 9, y + 26, 16, 24, '#e8e0c8'); letters(s, x + 11, y + 29, '1%', 1, '#c8281c'); s.box(x + 11, y + 42, 12, 4, '#4a1a14').box(x + 11, y + 42, 2, 4, '#ff3a2a', 2); } })));
  list.push(P('bin', lit(118, 96, (s) => { s.box(6, 26, 106, 68, (x, y, a, b) => { const e = 6 * Math.sin((b / 68) * 3.1); return a < 7 - e || a > 99 + e ? null : vary(L('#b85a34'), (0.35 + 0.95 * Math.sin((a / 106) * 2.5 + 0.35) ** 2) * (b % 23 < 2 ? 0.5 : 1)); }); s.disc(59, 27, 52, 8, '#3a1a12'); for (let i = 0; i < 12; i++) { const x = 16 + i * 7.4; s.box(x, 6 + (i % 4) * 4, 11, 22, (X, Y, a, b) => (a < 1 || a > 9 || b < 1 ? L('#5a5e6c') : b > 3 ? vary(L('#1a2432'), 1) : null)); } letters(s, 26, 54, 'OLD PHONES', 1, '#ffe0b0', 0.1); })));
  packAtlas('assets/dunes/props', list, { width: 1024 });
}

/** The Install. A mouth made of a progress ring, and forty metres of things it wants to add. */
function boss() {
  const F = [];
  const put = (name, w, h, ox, oy, fn, o = {}) => { const s = new Scene(w, h); fn(s); F.push({ name, img: s.bake({ ambient: [0.62, 0.48, 0.52], top: [0.95, 0.74, 0.7], steps: 28, ...o }), ox, oy }); };
  const hide = (a, b, X, Y, sd = 2) => vary(L('#a86a48'), (0.6 + 0.5 * fbm(X / 13, Y / 7, sd, 4)) * (0.35 + 0.95 * clamp(0.62 - b * 0.75)));
  // Head faces right. The mouth is a disc seen three-quarters on
  const mouth = (s, open) => {
    // Neck plates behind
    for (let i = 5; i >= 0; i--) s.disc(62 + i * 7, 110, 56 + i * 1.5, 74 + i * 5, (X, Y, a, b) => { const r = Math.hypot(a, b); const t = Math.atan2(b, a); if (r > 0.94 + 0.06 * Math.sin(t * 11 + i)) return null; return r > 0.86 ? vary(L('#e0a878'), 0.4 + 0.9 * clamp(0.6 - b * 0.7)) : hide(a, b, X, Y, i); });
    // Three jaw plates, folded back or closed
    if (open) for (const t0 of [-1.22, 0.02, 1.26]) { const ux = Math.cos(t0); const uy = Math.sin(t0); const bx = 126 + ux * 40; const by = 110 + uy * 66; s.box(40, 0, 160, 220, (X, Y) => { const u = ((X - bx) * ux + (Y - by) * uy) / 56; const v = -(X - bx) * uy + (Y - by) * ux; const hw = 33 * Math.sqrt(Math.max(0, 1 - u)) * (1 - 0.25 * u); if (u < 0 || u > 1 || Math.abs(v) > hw) return null; const inner = u < 0.72 && Math.abs(v) < hw - 6; return inner ? vary(L('#a83a3c'), 0.5 + 0.5 * Math.sin(v / 3) ** 2 + (1 - u) * 0.2) : vary(L('#e0a878'), 0.4 + 0.9 * clamp(0.6 - uy * u * 0.6 + v * -0.008)); }); }
    s.disc(126, 110, 50, 80, (X, Y, a, b) => {
      const r = Math.hypot(a, b); const t = Math.atan2(b, a);
      if (r > 0.9) return vary(L('#e8b484'), 0.5 + 0.8 * clamp(0.6 - b * 0.7));
      if (!open) { const seam = [0.52, 2.62, -1.57].some((q) => Math.abs(Math.atan2(Math.sin(t - q), Math.cos(t - q))) * r < 0.045); return seam ? [0.02, 0.008, 0.01] : vary(hide(a, b, X, Y, 5), 1.15 - r * 0.3); }
      // Teeth in rings, each ring a little further down
      for (const [r0, r1, n] of [[0.9, 0.62, 26], [0.66, 0.42, 19], [0.46, 0.26, 13]]) { const w = Math.abs((((t / 6.283 + 1 + r0) * n) % 1) - 0.5) * 2; const reach = r0 - (r0 - r1) * (1 - w); if (r > reach && r < r0) return vary(L('#fff0d0'), (r - r1) / (r0 - r1) * 0.9 + 0.2); }
      return r > 0.5 ? L('#8a2030') : r > 0.24 ? L('#4a0c1c') : L('#120208');
    });
    if (open) for (let q = 0; q < 330; q++) { const t = (q / 330) * 6.283 - 1.57; for (let k = 0; k < 4; k++) s.px(126 + Math.cos(t) * (46 + k), 110 + Math.sin(t) * (74 + k), L('#1c4a4a'), 0.8); }
  };
  put('maw', 200, 220, 92, 110, (s) => mouth(s, true)); put('jaw', 200, 220, 92, 110, (s) => mouth(s, false));
  for (const n of [0, 1, 2]) put(`seg${n}`, 124, 168, 62, 84, (s) => {
    s.disc(62, 84, 44, 78, (X, Y, a, b) => { const e = Math.hypot(a, b); if (e > 0.97) return null; const plate = Math.abs(a) > 0.74; return plate ? vary(L('#e0a878'), 0.3 + 0.95 * clamp(0.62 - b * 0.75)) : hide(a, b, X, Y, n + 12); });
    for (let i = 0; i < 5; i++) s.disc(62, 14 + i * 3, 13 - i * 0.6, 8, (X, Y, a, b) => vary(L('#6a3a30'), 0.5 + 0.8 * clamp(0.5 - b * 0.6)));
    if (n) { const [c, d] = n === 1 ? ['#2a78e0', '#eaf6ff'] : ['#2ab070', '#f0fff4']; s.box(40, 62, 44, 44, (X, Y, a, b) => { const q = Math.hypot(Math.max(10 - a, a - 33, 0), Math.max(10 - b, b - 33, 0)); return q > 10 ? null : vary(L(c), 0.7 + 0.5 * clamp(0.6 - b / 60 + a / 90)); }, 0.35); if (n === 1) { s.box(59, 70, 6, 14, d, 0.8); for (let i = 0; i < 9; i++) s.box(53 + i, 84 + i, 18 - i * 2, 1, d, 0.8); s.box(50, 98, 24, 3, d, 0.8); } else for (const x of [50, 59, 68]) s.box(x, 81, 6, 6, d, 0.8); }
  });
  put('tail', 124, 120, 100, 60, (s) => { s.box(4, 6, 116, 108, (X, Y, a, b) => { const hw = 6 + 44 * (a / 116) ** 0.8; const d = (b - 54) / hw; return Math.abs(d) > 1 ? null : vary(hide(0, d, X, Y, 4), a % 19 < 2 ? 0.5 : 1); }); });
  // What it throws: tiles, all of them asking for something
  for (const [i, [c, t]] of [['#e8403a', '!'], ['#2a78e0', '?'], ['#2ab070', '+']].entries()) put(`tile${i}`, 40, 40, 20, 20, (s) => { s.box(2, 2, 36, 36, (X, Y, a, b) => { const q = Math.hypot(Math.max(9 - a, a - 26, 0), Math.max(9 - b, b - 26, 0)); return q > 9 ? null : vary(L(c), 0.8 + 0.5 * clamp(0.6 - b / 50 + a / 80)); }, 0.5); if (t === '+') s.box(10, 18, 20, 4, '#ffffff', 1).box(18, 10, 4, 20, '#ffffff', 1); else if (t === '!') s.box(18, 9, 4, 14, '#ffffff', 1).box(18, 27, 4, 4, '#ffffff', 1); else s.box(12, 10, 16, 4, '#ffffff', 1).box(24, 10, 4, 10, '#ffffff', 1).box(18, 18, 8, 4, '#ffffff', 1).box(18, 18, 4, 7, '#ffffff', 1).box(18, 28, 4, 4, '#ffffff', 1); });
  packAtlas('assets/dunes/boss', F, { width: 1024 });
}

function cameo() {
  const F = [];
  const D = ['#1a0a18', '#34142a', '#5a2438', '#8a3c40', '#ff9a50'].map(hex);
  const ink = (name, w, h, ox, oy, fn) => { const f = new Ink(w, h, ox, oy); fn(f); F.push({ name, img: f, ox, oy }); };
  // A lone swordsman the size of weather, carved out of the dusk
  for (let i = 0; i < 3; i++) {
    const s = new Scene(460, 430); const c = 200; const g = 424;
    const [hx, hy] = [[178, 176], [252, 150], [286, 250]][i]; const [tx, ty] = [[92, 6], [330, 4], [452, 300]][i];
    s.box(40, 150, 240, 274, (X, Y, a, b) => { const u = b / 274; const l = c - 40 - 34 - u * (74 + [0, 14, 34][i]) - 9 * noise2(b / 17, 1, i); const r = c + 14 - u * 40; if (X < l || X > r) return null; const hem = 250 + 24 * noise2(a / 9, 3, i); if (b > hem) return null; return vary(L('#5a1c2c'), 0.3 + 0.6 * Math.sin((X - l) / (12 + u * 9)) ** 2); });
    const dx = tx - hx; const dy = ty - hy; const len = Math.hypot(dx, dy); const [ux, uy] = [dx / len, dy / len];
    s.box(0, 0, 460, 430, (X, Y) => { const u = (X - hx) * ux + (Y - hy) * uy; const v = -(X - hx) * uy + (Y - hy) * ux; if (u < -34 || u > len) return null; if (u < 12) return Math.abs(v) < 4 ? vary(L('#4a2a2a'), Math.floor(u / 5) % 2 ? 1.2 : 0.7) : null; if (u < 18) return Math.abs(v) < 24 ? L('#8a7a88') : null; if (Math.abs(v) > 17 - Math.max(0, u - len + 26) * 0.6) return null; const notch = hash2(Math.floor(u / 9), 1, 3) > 0.82 && Math.abs(v) > 14; return notch ? null : vary(L('#7a7288'), (Math.abs(v) < 1.5 ? 0.4 : v * (ux > 0 ? -1 : 1) > 12 ? 2.6 : v > 0 ? 0.8 : 1.15) * (0.75 + 0.45 * fbm(X / 9, Y / 9, 4, 3))); });
    const el = [(c + 34 + hx) / 2 + 22, (150 + hy) / 2 + 16];
    carve(s, 0, 0, 460, 430, relief([
      [c - 18, 250, 25, c - 26, 330, 19], [c - 26, 330, 18, c - 34, 404, 13], [c - 40, 414, 11, c - 20, 415, 9, 4],
      [c + 18, 250, 26, c + 30, 330, 20, 4], [c + 30, 330, 19, c + 38, 404, 14, 4], [c + 34, 414, 12, c + 58, 415, 9, 6], [c + 30, 326, 15, c + 30, 334, 15, 10],
      [c - 4, 244, 28, c, 214, 27, 4], [c - 18, 176, 34, c + 16, 176, 34, 8], [c, 168, 30, c, 206, 27, 10],
      [c - 48, 152, 24, c - 40, 160, 22, 16], [c + 44, 148, 25, c + 40, 158, 23, 20],
      [c - 50, 170, 14, c - 58, 214, 13, 8], [c - 58, 214, 12, c - 44, 254, 10, 10],
      [c + 44, 160, 14, el[0], el[1], 13, 18], [el[0], el[1], 13, hx, hy, 10, 22], [hx - 3, hy, 11, hx + 3, hy, 11, 26],
      [c + 2, 116, 16, c + 4, 128, 15, 12], [c + 2, 106, 15, c + 2, 110, 15, 10]], { blend: 5 }), { c: '#6a5870', seed: 40 + i, moss: 2, tones: 7, amb: 0.08, crack: 0.94, rough: 1.4, light: [0.7, -0.6, 0.35] });
    for (const d of [-1, 1]) for (let j = 0; j < 30; j++) s.box(c + 2 + d * (12 + j * 0.42), 104 - j, 5 - j * 0.14, 1, '#8a7a88');
    s.box(c + 4, 116, 15, 3, '#ff6a30', 2.4); s.box(c + 11, 119, 2, 15, '#1a0e18'); s.light(c + 12, 118, 40, '#ff6a30', 0.8); s.box(c - 30, 226, 62, 7, '#c88a4a'); s.box(c - 4, 224, 12, 11, '#e8b060');
    F.push({ name: `knight${i}`, ox: c, oy: g, img: s.bake({ ambient: [0.62, 0.36, 0.4], top: [0.8, 0.46, 0.44], steps: 18 }) });
  }
  // Four-winged courier craft
  for (let i = 0; i < 2; i++) ink(`moth${i}`, 90, 50, 45, 26, (f) => { for (const [x, a] of [[4, 1], [-10, 0.8]]) for (const d of [0, 1]) { const y = (i ? 15 : -10) * a * (d ? 1 : -0.7) + 6; f.flat([[x - 2, 4], [x - 16 - d * 6, y + 5], [x - 30, y], [x + 2, 2]], d ? '#e8c0a0' : '#a8707a'); } f.form([[26, 0], [18, 7], [4, 7], [-14, 2], [-38, 0, 1], [-14, -4], [10, -6], [22, -5]], '#4a2436'); f.form([[25, 0], [19, 5], [12, 4], [14, -1]], '#ffd890'); f.brush([-34, 1], [10, 5], '#c86a50'); });
  ink('dart', 60, 24, 30, 12, (f) => { f.flat([[28, 0], [4, 5], [-20, 5], [-26, 0], [-20, -5], [4, -4]], '#c8b8b8'); f.flat([[4, 3], [-18, 11], [-24, 11], [-14, 2]], '#8a4a50'); f.flat([[4, -2], [-18, -10], [-24, -10], [-14, -2]], '#6a3440'); f.flat([[14, 3], [6, 5], [0, 4], [8, 1]], '#4ac8e0'); f.brush([-28, 0], [-24, 0], '#ffb060', { w: 4 }); });
// Scorpion skiff: two forward claws, a long tail, one bad mood
  ink('wedge', 60, 34, 30, 17, (f) => { f.flat([[-6, -3], [-2, -11], [12, -14], [26, -8], [12, -9], [4, -4]], '#5a4460'); f.flat([[-6, 3], [-2, 11], [12, 14], [26, 8], [12, 9], [4, 4]], '#46344e'); f.form([[12, 0], [6, 5], [-8, 4], [-14, 0], [-8, -4], [6, -5]], '#3a2a40'); f.brush([-12, 0], [-26, -3], '#5a4460', { w: 3 }); f.flat([[-24, -5], [-29, -10], [-27, -1]], '#ff5a4a'); f.flat([[9, -1], [3, -3], [3, 2], [9, 1]], '#ffb060'); });
  // The road crew: a truck that is mostly speakers, and a man with a flaming veena
  spr2(F, 'rig', 250, 112, 125, 108, (s) => {
    s.box(20, 58, 190, 30, (X, Y, a, b) => metal('#6a4438', 4)(X, Y, a, b)); s.box(190, 34, 46, 54, (X, Y, a, b) => (b < 20 && a > 30 + b * 0.5 ? null : metal('#7a4a3a', 6)(X, Y, a, b))); s.box(214, 42, 14, 14, '#8ad0e0', 0.4); s.box(232, 70, 10, 10, '#fff0c0', 2);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { s.box(24 + i * 27, 4 + j * 27, 26, 26, '#1c1420'); s.disc(37 + i * 27, 17 + j * 27, 10, 10, (X, Y, a, b) => vary(L('#5a4a60'), Math.hypot(a, b) > 0.8 ? 1.8 : Math.hypot(a, b) < 0.3 ? 1.6 : 0.5)); }
    for (const x of [40, 74, 176, 214]) { s.disc(x, 92, 16, 16, '#14101a'); s.disc(x, 92, 7, 7, '#a88858'); } for (const x of [6, 14]) { s.box(x, 24, 5, 40, '#8a8a94'); }
    s.box(236, 80, 12, 16, (X, Y, a, b) => (a > b ? null : L('#c8ccd4')));
  });
  for (let i = 0; i < 2; i++) ink(`veena${i}`, 90, 70, 34, 62, (f) => { f.brush([-4, 24], [-9, 0], '#2a1a24', { w: 6 }); f.brush([4, 24], [11, 0], '#2a1a24', { w: 6 }); f.form([[-8, 22], [-9, 38], [-4, 46], [6, 45], [9, 36], [7, 22]], '#c8321e'); f.form([[-4, 47], [-5, 55], [1, 59], [6, 54], [5, 47]], '#8a5638'); f.form([[-6, 54], [-8 - i * 3, 62], [2, 62], [8, 57], [3, 57]], '#140c12'); f.disc?.(1); f.form([[-20, 22], [-12, 30], [-4, 24], [-12, 14]], '#c87a2a'); f.brush([-10, 23], [44, 34 + i * 4], '#8a4a20', { w: 4, w1: 3 }); f.form([[44, 40 + i * 4], [52, 38 + i * 4], [48, 28 + i * 4], [42, 30 + i * 4]], '#e0a040'); f.brush([-6, 40], [-10 + i * 5, 26], '#8a5638', { w: 4 }); f.brush([6, 40], [22, 33], '#8a5638', { w: 4 }); });
  ink('bike', 60, 44, 30, 40, (f) => { for (const x of [-16, 17]) { f.form([[x - 9, 9], [x, 18], [x + 9, 9], [x, 0]], '#140e18'); f.form([[x - 4, 9], [x, 13], [x + 4, 9], [x, 5]], '#8a7060'); } f.flat([[-18, 12], [-8, 22], [8, 22], [16, 12], [4, 10]], '#8a3a2a'); f.form([[-10, 20], [-12, 32], [-2, 36], [4, 28], [0, 20]], '#4a3040'); f.brush([-2, 32], [12, 24], '#4a3040', { w: 4 }); f.form([[-4, 35], [-3, 42], [4, 42], [5, 36]], '#c89060'); });
  // Freight camels, forty metres tall, extremely slow delivery
  for (let i = 0; i < 4; i++) ink(`camel${i}`, 260, 250, 120, 244, (f) => { const a = (i / 4) * 6.283; for (const [x, o, c] of [[-60, 0.6, 0], [44, 3.6, 0], [-48, 3.1, 1], [58, 0.2, 1]]) { const s1 = Math.sin(a + o); const lift = Math.max(0, Math.cos(a + o)) * 12; f.brush([x, 128], [x + s1 * 10, 66 + lift * 0.4], D[c], { w: 13, w1: 9 }); f.brush([x + s1 * 10, 66 + lift * 0.4], [x + s1 * 24, lift], D[c], { w: 9, w1: 7 }); f.flat([[x + s1 * 24 - 11, lift + 7], [x + s1 * 24 + 13, lift + 7], [x + s1 * 24 + 15, lift], [x + s1 * 24 - 13, lift]], D[c]); if (c) f.brush([x + 5, 126], [x + s1 * 10 + 4, 70], D[3], { w: 2 }); }
    const m = f.form([[-78, 126], [-80, 150], [-46, 160], [-28, 182], [-8, 164], [12, 164], [30, 184], [50, 160], [72, 150], [74, 128], [40, 118], [-40, 118]], D[1]); f.brush([-20, 182], [72, 152], D[4], { w: 2, bend: -4, clip: m }); for (let k = 0; k < 6; k++) f.brush([-66 + k * 25, 120], [-66 + k * 25, 158], D[0], { w: 1.6, clip: m }); for (let k = 0; k < 7; k++) f.flat([[-58 + k * 17, 142], [-50 + k * 17, 142], [-50 + k * 17, 136], [-58 + k * 17, 136]], D[4]);
    f.brush([66, 138], [92, 128], D[1], { w: 18, w1: 13 }); f.brush([92, 128], [100, 176], D[1], { w: 13, w1: 10, bend: -8 }); f.form([[94, 172], [94, 188], [106, 192], [126, 184], [130, 176], [118, 172]], D[1]); f.brush([110, 184], [116, 184], D[4], { w: 4 }); f.brush([-78, 140], [-94, 104], D[0], { w: 4, bend: 6 }); f.flat([[-30, 118], [28, 118], [22, 100 + Math.sin(a) * 2], [-24, 100 + Math.sin(a) * 2]], D[2]); });
  spr2(F, 'booth', 44, 84, 22, 42, (s) => { s.box(3, 6, 38, 76, (X, Y, a, b) => vary(L('#d0281e'), a > 33 ? 1.6 : a < 3 ? 0.5 : 0.9)); s.box(1, 0, 42, 8, '#e8402e'); s.box(8, 3, 28, 4, '#fff4d8', 1); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) s.box(8 + i * 10, 14 + j * 12, 8, 10, '#ffe0a0', 1); s.box(18, 40, 8, 22, '#2a1a14'); s.disc(22, 36, 4, 5, '#2a1a14'); });
  // Worm, as seen by people who should be further away
  spr2(F, 'wormlet', 60, 60, 30, 30, (s) => s.disc(30, 30, 28, 28, (X, Y, a, b) => vary(L('#7a4038'), (0.4 + 0.9 * clamp(0.6 - b * 0.6 + a * 0.2)) * (Math.abs(a) > 0.7 ? 1.4 : 1))));
  spr2(F, 'wormaw', 70, 84, 30, 42, (s) => { s.disc(34, 42, 30, 38, '#8a4a3c'); s.disc(42, 42, 22, 33, (X, Y, a, b) => { const r = Math.hypot(a, b); const w = Math.abs(((Math.atan2(b, a) / 6.283 + 1) * 17) % 1 - 0.5) * 2; return r > 0.92 ? L('#d89868') : r > 0.55 + 0.35 * w ? L('#ffe8c8') : L('#2a0610'); }); });
  packAtlas('assets/dunes/cameo', F, { width: 1024 });
}
function spr2(F, name, w, h, ox, oy, fn) { F.push({ name, ox, oy, img: sprite(w, h, fn, { ambient: [0.4, 0.26, 0.3], key: [0.62, 0.42, 0.34] }) }); }

const jobs = { foes, props, boss, cameo };
if (process.argv[2]) jobs[process.argv[2]]();
export { corrugated, arch };
