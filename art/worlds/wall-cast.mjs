// The garrison of the Wall: compliance officers in full plate over a good suit, wax seals with
// opinions, red tape on the loose, and the thing in the fog.
import { L, fbm, noise2, hash2, rng, clamp, smooth, Scene, Img } from '../lib/scene.mjs';
import { packAtlas } from '../lib/atlas.mjs';
import { sprite, round } from '../lib/paintbox.mjs';
import { gunnerFrames } from '../models/cast.mjs';
import { letters } from '../lib/letters.mjs';
import { Ink, hex } from '../lib/ink.mjs';
import { carve, relief, bump } from '../lib/sculpt.mjs';
import { stone, vary, flame, arch } from '../lib/gothic.mjs';

const STEEL = ['#232c34', '#3c4a54', '#66767f', '#9aabb2', '#d8e6ea'].map(hex);

/** A great helm. The slit lights up when it has found something to object to. */
function helm(f, n, P, face) {
  const p = (x, y, q) => [n[0] + x + P.headX, n[1] + y, q];
  const m = f.form([p(-12, -3, 1), p(-13, 12), p(-12, 25), p(-4, 30), p(6, 30), p(13, 24), p(14, 12), p(11, -4, 1), p(0, -7)], STEEL[2]);
  f.form([p(-14, 30), p(-5, 30), p(-6, 10), p(-5, -8), p(-14, -6)], STEEL[1], m);
  f.form([p(8, 28), p(15, 24), p(15, 0), p(10, -4), p(11, 12)], STEEL[3], m);
  f.brush(p(-11, 27), p(12, 27), STEEL[4], { w: 1.6, bend: 2, clip: m });
  f.flat([p(-6, 17), p(14, 18), p(14, 13), p(-6, 13)], '#06080c', m);
  f.brush(p(4, 24), p(4, -4), STEEL[4], { w: 2, clip: m });
  const eye = { calm: '#c86a1e', warn: '#ffd060', fire: '#fff2c0' }[face];
  if (eye) { f.brush(p(-1, 15), p(3, 15), eye, { w: 2 }); f.brush(p(6, 15.4), p(11, 15.4), eye, { w: 2 }); }
  for (let i = 0; i < 4; i++) { f.dot(...p(7, 8 - i * 3), '#06080c'); f.dot(...p(10, 8 - i * 3), '#06080c'); }
  for (let i = 0; i < 7; i++) f.brush(p(2 - i * 2.4, 29 + Math.sin(i / 2) * 3), p(-6 - i * 3.4, 38 - i * 2.6), ['#6a1218', '#a8241e', '#d8402a'][i % 3], { w: 3, w1: 1.4, bend: 3 });
}
/** Shoulder plates and a sash over the jacket, hung from the neck so they follow every pose. */
function plate(f, k, pts, n) {
  for (const [d, a] of [[-1, 0], [1, 1]]) { const x = n[0] + d * 18; const y = n[1] - 12; const m = f.form([[x - 10, y - 9], [x - 11, y + 3], [x - 2, y + 10], [x + 9, y + 5], [x + 10, y - 9]], STEEL[a ? 3 : 1]); f.form([[x - 10, y - 11], [x - 2, y - 2], [x + 10, y - 11]], STEEL[a ? 2 : 0], m); f.brush([x - 6, y + 6], [x + 8, y + 4], STEEL[4], { w: 1.4, bend: 2, clip: m }); }
}

function foes() {
  let neck = null;
  const F = gunnerFrames('guard', { SUIT: ['#1c1418', '#3a1a20', '#5c2428', '#863430', '#b8584a'], SUITF: ['#140e12', '#281418', '#3e1a1e', '#582622', '#7a3a34'], SHIRT: ['#5a6068', '#8a9094', '#b4b8b4', '#d8d8ca', '#f2ecdc'], SLACK: STEEL.map((c, i) => `#${c.map((v) => Math.round(v * [0.8, 0.72, 0.66, 0.66, 0.72][i]).toString(16).padStart(2, '0')).join('')}`), SLACKF: ['#12181c', '#1c262c', '#2c383e', '#404e54', '#5a6a70'], SKIN: ['#2a3238', '#3c484e', '#5a686e', '#808e94', '#b0bcc0'] }, (f, n, P, face) => { neck = n; helm(f, n, P, face); }, {}, (f, k, pts) => plate(f, k, pts, neck));
  // A wax seal on raven wings. It has already decided
  const seal = (n) => ({ name: `seal${n}`, ox: 50, oy: 46, img: sprite(100, 72, (s) => {
    const k = L('#1c2028');
    for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const u = i / 8; const a = (n ? 0.5 : -0.75) + u * (n ? 0.5 : 0.9) * 0.8; const len = 38 - i * 2.6; const x0 = 50 + d * (12 + u * 4); const y0 = 32 + u * 9; s.line(x0, y0, x0 + d * Math.cos(a) * len, y0 + Math.sin(a) * len, i % 2 ? '#2a303c' : '#14171e', { w: 5 }); s.line(x0, y0, x0 + d * Math.cos(a) * len, y0 + Math.sin(a) * len, '#5a6880', { w: 1 }); }
    s.disc(50, 38, 21, 20, (x, y, a, b) => { const t = Math.atan2(b, a); if (Math.hypot(a, b) > 0.88 + 0.1 * Math.sin(t * 7 + 1)) return null; const r = Math.hypot(a, b); return vary(L('#b81e1c'), (r > 0.66 && r < 0.76 ? 0.45 : 1) * (0.45 + 0.8 * clamp(0.5 + a * 0.4 - b * 0.6))); });
    letters(s, 42, 32, 'NO', 2, '#5a0a0c'); letters(s, 41, 31, 'NO', 2, '#ff9a80', 0.4);
    for (const x of [44, 56]) { s.box(x - 2, 56, 7, 14, (X, Y, a, b) => (b > 11 && a === 3 ? null : vary(L('#d8b04a'), a > 4 ? 1.4 : 0.8))); }
    s.box(0, 0, 1, 1, k);
  }) });
  F.push(seal(0), seal(1));
  // Red tape, rolling
  F.push({ name: 'tape', ox: 31, oy: 31, img: sprite(62, 62, (s) => s.disc(31, 31, 29.5, 29.5, (x, y, a, b) => { const r = Math.hypot(a, b); const t = Math.atan2(b, a); if (r < 0.27) return r < 0.2 ? null : L('#c8a878'); const ring = Math.floor(r * 15 + t / 6.28); const mark = r > 0.5 && r < 0.86 && Math.abs(((t * 6) / 6.28 + 12) % 1 - 0.5) < 0.16; return vary(L(mark ? '#ffd8c0' : '#c8241c'), (ring % 2 ? 0.75 : 1.05) * (0.6 + 0.5 * clamp(0.6 + a * 0.4 - b * 0.6)) * (hash2(Math.floor(t * 9), ring, 4) > 0.9 ? 0.6 : 1)); })) });
  // A ballista with a very long pen in it
  F.push({ name: 'ballista_base', ox: 44, oy: 74, img: sprite(88, 76, (s) => { for (const b of [6, 82, 44]) s.line(44, 32, b, 73, '#7a5232', { w: 6 }); s.box(38, 22, 12, 22, round('#5a666c', 12, 22, 'x')); s.box(26, 44, 36, 7, round('#8a5c36', 36, 7)); for (const x of [6, 82]) s.disc(x, 71, 5, 4, '#3a4248'); }) });
  F.push({ name: 'ballista_head', ox: 34, oy: 26, img: sprite(92, 54, (s) => { s.box(2, 21, 62, 10, round('#8a5c36', 62, 10)); for (const d of [-1, 1]) { for (let i = 0; i < 26; i++) s.box(50 - i * i * 0.032, 26 + d * i - (d < 0 ? 1 : 0), 6, 2, (x, y, a) => vary(L('#a87444'), a > 3 ? 1.5 : 0.7)); s.line(30, 26 + d * 25, 12, 26, '#e8e0c8'); } s.box(8, 24, 72, 3, '#e8e4d4'); s.box(78, 21, 10, 9, (x, y, a, b) => (Math.abs(b - 4) > 4 - a * 0.42 ? null : L('#c8d2d8'))); s.box(4, 22, 9, 7, '#c8281e'); s.disc(34, 26, 6, 6, '#3a4248'); }) });
  packAtlas('assets/wall/foes', F, { width: 1024 });
}

const lit = (w, h, paint, lights = [], o = {}) => { const s = new Scene(w, h); paint(s); for (const l of lights) s.light(...l); return s.bake({ ambient: [0.34, 0.4, 0.46], top: [0.56, 0.66, 0.74], steps: 26, ...o }); };
const plank = (c, sd = 1) => (X, Y, a, b) => vary(L(c), (a % 31 < 1 ? 0.35 : 0.7 + 0.5 * noise2(X / 13, Y / 2.6 + Math.floor(a / 31) * 5, sd)) * (b < 1 ? 1.9 : 1));

function wheel(s, x, y, r) { s.disc(x, y, r, r, (X, Y, a, b) => { const q = Math.hypot(a, b); const t = Math.abs(Math.sin(Math.atan2(b, a) * 4)); return q > 0.93 ? L('#4a525a') : q > 0.76 ? vary(L('#7a5232'), 1.1 - b * 0.3) : q < 0.18 ? L('#a8b0b8') : t < 0.2 ? vary(L('#8a5c36'), 0.9) : null; }); }

function wagon() {
  return lit(312, 124, (s) => {
    wheel(s, 62, 92, 31); wheel(s, 250, 92, 31);
    s.box(12, 44, 288, 42, (x, y, a, b) => (b > 34 && (a < 20 || a > 268) ? null : plank('#7a4c2c', 3)(x, y, a, b % 14)));
    for (const x of [12, 110, 202, 292]) s.slab(x, 40, 8, 46, '#5a666c', { cast: 0 });
    for (let i = 0; i < 46; i++) { const q = hash2(i, 1, 4); const x = 78 + q * 144; const y = 41 - hash2(i, 2, 4) * 40 * Math.sin(((x - 78) / 144) * Math.PI) ** 0.4; s.box(x, y, 24, 7, (X, Y, a, b) => vary(L(['#e8dcc0', '#d8c49a', '#f4ecd8'][i % 3]), b < 1 ? 1.3 : a < 1 || b > 5 ? 0.45 : 0.85)); if (i % 6 === 0) s.disc(x + 12, y + 4, 4, 4, '#b8201c'); }
    s.box(108, 54, 92, 20, '#e8dcb8'); letters(s, 117, 58, 'APPENDICES', 1, '#7a1a14'); s.box(117, 68, 70, 1, '#a8987a');
    s.line(298, 74, 311, 88, '#7a5232', { w: 5 });
  });
}

function siege(w, h, levels) {
  return lit(w, h, (s) => {
    const beam = (x0, y0, x1, y1, t = 8) => { for (let q = 0; q < t; q++) s.line(x0, y0 + (Math.abs(x1 - x0) > Math.abs(y1 - y0) ? q : 0), x1, y1 + (Math.abs(x1 - x0) > Math.abs(y1 - y0) ? q : 0), ['#c08a58', '#a87444', '#8a5c36', '#7a5030', '#6a4428', '#5a3820', '#4a2e1a', '#3a2414'][q] ?? '#3a2414', {}); };
    for (const x of [16, 92, 176, 252]) s.box(x, 6, 10, h - 8, (X, Y, a) => vary(L('#7a5232'), [0.5, 0.7, 0.9, 1, 1.1, 1.2, 1.4, 1.7, 1.2, 0.6][a] * (0.8 + 0.4 * noise2(X, Y / 20, 3))));
    for (let i = 0; i < levels.length; i++) { const y0 = levels[i] + 12; const y1 = levels[i + 1] ?? h - 4; beam(20, y1, 96, y0, 6); beam(182, y0, 258, y1, 6); }
    for (const y of levels) { s.slab(0, y, w, 12, plank('#8a6238', y + 2), { cast: 10 }); for (let x = 8; x < w; x += 40) s.box(x, y + 4, 3, 3, '#c8d0d4'); }
    s.box(104, levels[0] + 24, 70, 88, (x, y, a, b) => { const cut = 80 - 8 * Math.abs(((a / 70) * 2) % 1 - 0.5) * 2; return b > cut ? null : vary(L(a < 4 || a > 65 ? '#d8a83a' : '#8a1f1c'), 0.6 + 0.5 * Math.sin(a / 5) ** 2); }); letters(s, 116, levels[0] + 40, 'BY', 2, '#e8c060', 0.2); letters(s, 112, levels[0] + 58, 'ORDER', 1, '#e8c060', 0.2);
    s.box(-2, h - 9, w, 8, plank('#5a3c24', 9)); 
  }, [], { ambient: [0.44, 0.48, 0.52] });
}

/** A hall on wheels, for people who want to be inside when it happens. */
function ram() {
  return lit(470, 268, (s) => {
    s.box(24, 70, 420, 150, (x, y, a, b) => plank('#5c3c24', 7)(x, y, a, b));
    for (let q = 0; q < 12; q++) for (let j = 0; j < 6; j++) { const x = 2 + j * 0; s.box(4 + q * 39 - (j % 2) * 18, 8 + j * 14, 41, 17, (X, Y, a, b) => { const X0 = X; if (X0 < 2 + (5 - j) * 5 || X0 > 466 - (5 - j) * 5) return null; return vary(L(['#4a5a62', '#3e4e56', '#54666e'][(q + j) % 3]), b > 14 ? 0.35 : a > 38 ? 0.5 : b < 2 ? 1.7 : 0.9); }); if (x < 0) return; }
    for (const x of [44, 140, 236, 332]) { const f = arch(66, 90, 0.7); s.box(x, 116, 66, 90, (X, Y, a, b) => (f(a, b) ? vary(L('#ffae48'), 0.3 + 0.35 * (b / 90) + 0.1 * noise2(a / 7, b / 9, x)) : null), 0.9); s.box(x + 32, 120, 3, 86, '#3a2616'); s.box(x, 160, 66, 3, '#3a2616'); if (x % 3) s.box(x + 40, 150, 14, 56, '#1a0e0a').disc(x + 47, 144, 7, 8, '#1a0e0a'); }
    s.slab(20, 100, 428, 8, '#8a5c36'); s.slab(14, 210, 440, 14, '#6a4428');
    for (const x of [80, 190, 300, 400]) wheel(s, x, 236, 30);
    s.box(440, 150, 30, 34, (x, y, a, b) => (Math.abs(b - 17) > 17 - a * 0.25 ? null : vary(L('#8a949a'), 0.4 + 1 * Math.sin((b / 34) * 2.6) ** 2)));
    s.box(150, 224, 160, 18, '#e8dcb8'); letters(s, 160, 229, 'OPEN CONSULTATION', 1, '#7a1a14');
  }, [[230, 160, 260, '#ffb050', 0.35]]);
}

function props() {
  const P = (name, img) => ({ name, img, ox: 0, oy: 0 });
  const list = [P('wagon', wagon()), P('ram', ram()), P('deck', siege(276, 162, [0])), P('tower', siege(276, 312, [0, 150]))];
  const crate = lit(66, 66, (s) => { s.box(0, 0, 66, 66, stone('#7a868a', { bw: 66, bh: 66, seed: 5, moss: 0.62 })); s.dim(0, 0, 66, 3, 1.9).dim(63, 0, 3, 66, 1.5).dim(0, 62, 66, 4, 0.4).dim(0, 0, 3, 66, 0.55); s.box(9, 9, 48, 48, (x, y, a, b) => (a < 2 || b < 2 ? [0.02, 0.025, 0.03] : a > 45 || b > 45 ? vary(L('#9aa8ac'), 1.1) : null)); letters(s, 15, 22, 'ARTICLE', 1, '#1a2226'); letters(s, 24, 33, '7(B)', 1, '#1a2226'); }, [], { ambient: [0.5, 0.54, 0.58] });
  list.push(P('crate', crate)); { const two = new Img(66, 131); two.draw(crate, 0, 0); two.draw(crate, 0, 65); list.push(P('stack', two)); }
  list.push(P('keg', lit(72, 132, (s) => { for (const [x, y] of [[0, 68], [36, 68], [18, 6]]) s.box(x + 1, y, 34, 62, (X, Y, a, b) => { const bulge = 3 * Math.sin((b / 62) * Math.PI); if (a < 3 - bulge || a > 30 + bulge) return null; const hoop = b < 4 || b > 57 || Math.abs(b - 18) < 3 || Math.abs(b - 43) < 3; return vary(L(hoop ? '#5a666c' : '#9a5a2c'), 0.25 + 1.2 * Math.sin((a / 34) * 2.5 + 0.35) ** 3 * (hoop ? 1.1 : a % 7 < 1 ? 0.5 : 0.9 + 0.2 * noise2(a, b / 9, x))); }); for (const [x, y] of [[3, 92], [39, 92], [21, 30]]) { s.box(x + 1, y, 27, 12, '#e8dcb8'); letters(s, x + 3, y + 3, 'RUSH', 1, '#a81c14'); } }, [], { ambient: [0.5, 0.5, 0.54] })));
  list.push(P('bin', lit(118, 96, (s) => { s.box(8, 20, 102, 72, plank('#6a4428', 5)); s.slab(2, 14, 114, 9, '#8a5c36'); for (const x of [8, 100]) s.slab(x, 20, 10, 72, '#5a666c', { cast: 0 }); for (let i = 0; i < 9; i++) s.disc(18 + i * 10, 10 + (i % 3) * 2, 6, 5, (x, y, a, b) => vary(L('#e0cfa0'), 1 - 0.5 * Math.hypot(a, b))); s.box(30, 44, 58, 22, '#e8dcb8'); letters(s, 36, 51, 'APPEALS', 1, '#7a1a14'); s.box(34, 34, 50, 3, '#0a0806'); })));
  packAtlas('assets/wall/props', list, { width: 1024 });
}

/** The Grey Zone: a face like a cliff, a red blindfold, one lantern that is always looking for you. */
function boss() {
  const F = [];
  const W = 420; const HH = 440;
  const s = new Scene(W, HH);
  // Cloak of weather
  s.box(0, 40, W, HH - 40, (x, y, a, b) => { const u = (x - 210) / 200; const top = 60 + 190 * Math.abs(u) ** 1.7 + 34 * fbm(x / 28, 2, 5, 4); const f = fbm(x / 40, y / 58, 8, 5); if (y < top || Math.abs(u) > 0.99 - 0.16 * fbm(y / 20, 3, 7, 3)) return null; if (b > 300 && hash2(x, y, 5) < (b - 300) / 110 - f * 0.3) return null; const fold = Math.sin(u * 13 + f * 7); return vary(L('#5c666c'), 0.22 + 0.3 * f + 0.2 * Math.max(0, fold) + (y - top < 4 ? 0.7 : 0) + (u > 0.3 ? 0.16 : 0)); });
  const face = (x, y) => {
    const X = (x - 90) / 78; const Y = (y - 122) / 118;
    const r = X * X * (1 + 0.5 * Math.max(0, Y) ** 2) + Y * Y;
    if (r > 1) return null;
    let h = 62 * Math.sqrt(1 - r);
    h += bump(90, 74, 56, 11, 13)(x, y) + bump(90, 116, 9, 34, 25)(x, y) + bump(90, 140, 15, 9, 13)(x, y);
    h -= bump(58, 98, 20, 13, 19)(x, y) + bump(122, 98, 20, 13, 19)(x, y);
    h += bump(44, 136, 17, 22, 10)(x, y) + bump(136, 136, 17, 22, 10)(x, y) + bump(90, 218, 22, 15, 14)(x, y);
    h += bump(90, 174, 24, 5, 9)(x, y) + bump(90, 188, 20, 6, 10)(x, y) - bump(90, 181, 30, 2.4, 13)(x, y);
    return h;
  };
  carve(s, 120, 40, 180, 244, face, { c: '#9aa2a4', seed: 7, crack: 0.9, tones: 9, moss: 0.74, amb: 0.1 });
  // Hood edge over the brow
  s.box(100, 20, 220, 120, (x, y, a, b) => { const d = Math.hypot((x - 210) / 104, (y - 150) / 118); const q = d + 0.09 * fbm(x / 13, y / 13, 4, 3); return q > 0.93 && q < 1.12 ? vary(L('#4a545a'), q > 1.05 ? 1.5 : 0.45) : null; });
  // Red tape across the eyes, tied in a bow behind
  for (const [y0, y1, w] of [[132, 122, 20], [146, 142, 10]]) for (let x = 126; x < 296; x++) { const u = (x - 126) / 170; const y = y0 + (y1 - y0) * u + 12 * Math.sin(u * Math.PI); for (let j = 0; j < w; j++) s.px(x, y + j, vary(L('#c4241c'), (j < 2 ? 1.7 : j > w - 3 ? 0.4 : 0.85) * (0.75 + 0.35 * Math.sin(x / 9 + j / 4)))); }
  letters(s, 160, 150, 'PENDING', 2, '#ffd8c4', 0.3);
  for (const [x1, y1, sg] of [[356, 210, 22], [372, 168, 16]]) s.line(294, 134, x1, y1, '#b8201a', { w: 8, sag: sg });
  s.disc(210, 82, 25, 21, (x, y, a, b) => vary(L('#2a2e32'), Math.hypot(a, b) > 0.8 ? 1.8 : 0.4));
  s.light(210, 84, 220, '#ffb048', 0.75); s.light(390, 40, 380, '#9ac8d8', 0.9); s.light(20, 400, 240, '#ff8a3a', 0.45);
  F.push({ name: 'body', img: s.bake({ ambient: [0.34, 0.4, 0.45], top: [0.5, 0.6, 0.66], steps: 28 }), ox: 210, oy: 434 });
  const eye = (name, fn) => { const q = new Scene(64, 56); fn(q); F.push({ name, img: q.bake({ ambient: [1, 1, 1], steps: 30 }), ox: 32, oy: 28 }); };
  eye('iris', (q) => { q.disc(32, 28, 13, 13, (x, y, a, b) => { const r = Math.hypot(a, b); return L(r > 0.86 ? '#a84a10' : r > 0.4 ? (Math.abs(Math.sin(Math.atan2(b, a) * 9)) > 0.5 ? '#ffb030' : '#ff8018') : '#1a0804'); }, 1.5); q.disc(36, 23, 3, 3, '#fff8e0', 2); });
  // Hands. Palm down, fingers toward us
  const hand = (name, parts, w, h, ox, oy, sl) => { const q = new Scene(w, h); q.box(0, 0, w, 90, (x, y, a, b) => { const c = w / 2 + 6 * Math.sin(b / 17); const hw = 30 + b * 0.12; if (Math.abs(a - c) > hw + 8 * fbm(b / 9, a / 40, 3, 3) || hash2(x, y, 8) > (b + 8) / 60) return null; return vary(L('#566068'), 0.3 + 0.5 * fbm(x / 12, y / 30, 6, 4) + (a > c + hw - 8 ? 0.4 : 0)); }); carve(q, 0, sl, w, h - sl, relief(parts, { blend: 8 }), { c: '#9aa2a4', seed: 11, tones: 8, amb: 0.12, moss: 0.74 }); q.light(w, 0, 260, '#a8d0dc', 0.7); q.light(0, h, 160, '#ff9a4a', 0.4); F.push({ name, img: q.bake({ ambient: [0.42, 0.48, 0.52], top: [0.6, 0.7, 0.76], steps: 26 }), ox, oy }); };
  hand('palm', [[80, 30, 34, 80, 62, 46], [32, 70, 15, 22, 104, 13, 8], [58, 74, 16, 52, 122, 14, 11], [86, 76, 16, 88, 128, 14, 13], [114, 74, 16, 122, 118, 14, 11], [40, 40, 18, 8, 74, 12, 4]], 160, 200, 80, 190, 50);
  hand('fist', [[82, 40, 40, 82, 76, 46], [40, 74, 21, 40, 100, 19, 12], [70, 78, 22, 70, 108, 20, 16], [100, 78, 22, 100, 108, 20, 16], [128, 72, 20, 128, 98, 18, 12], [36, 96, 14, 96, 128, 13, 18]], 164, 190, 82, 184, 46);
  // Weather of its own
  for (let i = 0; i < 3; i++) { const f = new Img(300, 110); for (let y = 0; y < 110; y++) for (let x = 0; x < 300; x++) { const d = 1 - Math.hypot((x - 150) / 150, (y - 62) / 50); const v = d * 1.5 + fbm(x / 34, y / 20, 20 + i * 3, 5) - 0.72; if (v > 0) { const t = clamp(v * 2); const c = 150 + 60 * fbm(x / 20, y / 12, 9 + i, 3) - y * 0.3; f.set(x, y, [c * 0.86, c * 0.95, c], Math.round(Math.floor(t * 6) * 26)); } } F.push({ name: `fog${i}`, img: f, ox: 150, oy: 62 }); }
  packAtlas('assets/wall/boss', F, { width: 1024 });
}

function cameo() {
  const F = [];
  // A giant with a lantern where the heart goes, out for its evening walk
  { const s = new Scene(330, 330); const c = 165;
    carve(s, 0, 0, 330, 330, relief([[c - 8, 60, 26, c - 6, 74, 24, 10], [c - 6, 92, 19, c - 2, 120, 24], [c - 62, 136, 34, c + 60, 134, 36, -4], [c - 34, 168, 44, c - 26, 250, 38, 6], [c + 34, 168, 44, c + 28, 250, 38, 6], [c, 250, 50, c, 330, 46], [c - 92, 146, 33, c - 118, 226, 25, 4], [c - 118, 226, 25, c - 138, 314, 20, 2], [c + 90, 144, 34, c + 120, 220, 26, 4], [c + 120, 220, 26, c + 112, 312, 20, 6]], { blend: 12 }), { c: '#6a7c82', seed: 21, tones: 7, amb: 0.1, crack: 0.88, moss: 0.52, rough: 4 });
    s.disc(c - 18, 58, 5, 4, '#ffd070', 2.4); s.disc(c + 2, 58, 5, 4, '#ffd070', 2.4); s.box(c - 20, 76, 24, 3, '#0a0f12');
    s.disc(c, 196, 21, 25, (x, y, a, b) => (Math.abs(a) < 0.09 || Math.abs(b) < 0.08 ? L('#1a1410') : L(Math.hypot(a, b) > 0.82 ? '#4a3a2a' : '#ffb040')), 1.7); s.light(c, 196, 150, '#ffa040', 1.1); s.light(c - 8, 60, 50, '#ffd070', 0.7);
    for (let i = 0; i < 9; i++) { const x = c - 90 + i * 22; for (let j = 0; j < 22; j++) s.box(x + Math.sin(i * 3 + j / 3) * 3 - j * 0.2, 106 + (i % 4) * 5 - j, 3, 1, '#2c4a30'); }
    F.push({ name: 'giant', img: s.bake({ ambient: [0.4, 0.5, 0.56], top: [0.5, 0.64, 0.7], steps: 20, fog: { c: L('#5a7a7c'), t: () => 0.1 } }), ox: c, oy: 330 });
    const q = new Scene(96, 60); carve(q, 0, 0, 96, 60, relief([[48, 0, 26, 48, 16, 27], [22, 20, 9, 18, 46, 8, 4], [38, 24, 10, 36, 52, 9, 6], [56, 24, 10, 57, 52, 9, 6], [74, 20, 9, 77, 46, 8, 4]], { blend: 6 }), { c: '#7a8c90', seed: 5, tones: 7, moss: 0.6 }); F.push({ name: 'grip', img: q.bake({ ambient: [0.5, 0.6, 0.66], steps: 20 }), ox: 48, oy: 26 }); }
  const D = ['#0c161c', '#16262e', '#24404a', '#3c626a', '#d86a2a'].map(hex);
  for (let i = 0; i < 4; i++) { const f = new Ink(300, 210, 150, 110); const up = [62, 26, -34, -4][i];
    const wing = (x, y, k, t) => { const tip = [x + 34 * k, y + up * 1.15]; const pts = [[x, y], [x + 8, y + up * 0.62 + 12], tip, [x + 64, y + up * 0.72 - 6, 1], [x + 58, y + up * 0.4 - 12], [x + 72, y + up * 0.24 - 16, 1], [x + 52, y + up * 0.12 - 14], [x + 54, y - 18, 1], [x + 28, y - 8]]; const m = f.form(pts, D[t]); for (const e of [[x + 64, y + up * 0.72 - 6], [x + 72, y + up * 0.24 - 16], [x + 54, y - 18]]) f.brush([x + 8, y + up * 0.62 + 12], e, D[t + 1], { w: 1.6, clip: m }); f.brush([x, y], tip, D[t + 2], { w: 3, w1: 1.4, bend: up > 0 ? 6 : -4 }); };
    wing(-18, 10, 1.1, 0);
    f.form([[-60, 14], [-40, 20], [-6, 16], [30, 10], [72, 2], [112, 14], [136, 6, 1], [126, 18], [138, 24, 1], [110, 20], [70, 10], [28, -6], [-10, -10], [-40, 2]], D[1]);
    f.form([[-58, 14], [-78, 30], [-98, 34], [-118, 26], [-134, 22, 1], [-130, 28], [-112, 40], [-96, 48], [-88, 58, 1], [-84, 46], [-66, 40], [-44, 22]], D[2]); f.brush([-132, 21], [-104, 25], D[4], { w: 2.4 }); f.dot(-106, 36, '#ffe08a'); f.dot(-107, 36, '#ffe08a'); f.brush([-98, 46], [-80, 54], D[1], { w: 2.6, w1: 1 });
    for (let j = 0; j < 9; j++) f.flat([[-50 + j * 11, 19 - j * 0.9], [-46 + j * 11, 28 - j], [-42 + j * 11, 18 - j * 0.9]], D[1]);
    f.brush([-50, 6], [40, -4], D[3], { w: 2, bend: -3 }); f.brush([-4, -8], [6, -24], D[1], { w: 6, w1: 3 }); f.brush([14, -8], [26, -22], D[0], { w: 6, w1: 3 });
    wing(-6, 12, 1.25, 1);
    F.push({ name: `drake${i}`, img: f, ox: 150, oy: 110 }); }
  // Rooftop courier: satchel, orange cape, next-day delivery
  for (let i = 0; i < 2; i++) { const f = new Ink(60, 44, 30, 22); f.form([[-20 - i * 3, 8], [-6, 12], [4, 9], [2, -2], [-10, -3 - i * 2], [-22, 0 + i * 3, 1]], '#e0702a'); f.brush([-2, 6], [-18, -8], '#d8ccb0', { w: 4, w1: 3 }); f.brush([-2, 5], [-10, -13], '#c8b898', { w: 4, w1: 3 }); f.form([[-3, 13], [3, 12], [6, 3], [0, 1]], '#7a5236'); f.form([[3, 18], [8, 18], [9, 12], [4, 10]], '#d8a078'); f.form([[2, 20], [8, 20], [6, 15], [1, 13]], '#2a5a8a'); f.brush([5, 8], [20, 18 - i * 4], '#d8a078', { w: 2.4 }); f.flat([[-8, 4], [2, 5], [3, -5], [-8, -6]], '#8a5a30'); f.brush([-8, 1], [2, 2], '#c89058'); F.push({ name: `cable${i}`, img: f, ox: 30, oy: 22 }); }
  // Rider at full charge
  for (let i = 0; i < 4; i++) { const f = new Ink(110, 90, 50, 80); const a = (i / 4) * 6.28; const K = ['#0c1216', '#1c2a30', '#33484e'].map(hex); for (const [x, o, c] of [[-14, 0, 0], [16, 2.4, 0], [-18, 1.2, 1], [20, 3.6, 1]]) { const s1 = Math.sin(a + o); f.brush([x, 22], [x + s1 * 10, 12], K[c], { w: 5, w1: 3 }); f.brush([x + s1 * 10, 12], [x + s1 * 17, 2 + Math.max(0, Math.cos(a + o)) * 9], K[c], { w: 3, w1: 2 }); } f.form([[-22, 30], [-12, 34], [10, 32], [22, 34], [24, 24], [10, 19], [-14, 20], [-24, 22]], K[1]); f.form([[16, 32], [28, 48], [38, 46], [44, 38], [36, 38], [28, 26]], K[1]); f.form([[-22, 30], [-34, 34], [-42, 24 + Math.sin(a) * 4, 1], [-30, 24]], K[0]); f.form([[-6, 32], [-5, 50], [2, 56], [8, 50], [8, 32]], K[2]); f.form([[0, 62], [6, 62], [8, 55], [1, 53]], '#8a9aa0'); f.form([[-4, 52], [-24, 44], [-30, 30 + Math.cos(a) * 3, 1], [-8, 34]], '#7a1c1a'); f.brush([4, 44], [40, 58], '#6a4a30', { w: 2 }); f.flat([[38, 60], [48, 61], [39, 55]], '#d8e4e8'); if (i >= 0) f.flat([[10, 48], [24, 53], [22, 62], [9, 58]], '#a82a22'); F.push({ name: `horse${i}`, img: f, ox: 50, oy: 80 }); }
  // First week in the job, holding back a fire the size of a house with a stop sign
  { const f = new Ink(80, 90, 34, 80); f.brush([-5, 26], [-7, 0], '#2c3440', { w: 6 }); f.brush([4, 26], [7, 0], '#232a34', { w: 6 }); f.form([[-9, 24], [-10, 42], [-6, 50], [5, 50], [10, 42], [9, 24]], '#e8e020'); f.brush([-9, 34], [9, 34], '#f4f8f8', { w: 3 }); f.brush([-4, 49], [-3, 25], '#f4f8f8', { w: 2 }); f.form([[-5, 52], [-6, 60], [0, 65], [6, 60], [5, 52]], '#a8704a'); f.form([[-7, 60], [-6, 67], [3, 69], [8, 63], [0, 61]], '#1a1418'); f.brush([-8, 44], [-20, 56], '#d8d018', { w: 5 }); f.dot(-21, 58, '#a8704a'); f.brush([-21, 50], [-22, 70], '#c8ccd0', { w: 2 }); f.form([[-32, 72], [-32, 80], [-26, 86], [-18, 86], [-12, 80], [-12, 72], [-18, 66], [-26, 66]], '#d8241c'); f.brush([-28, 76], [-16, 76], '#fff4ec', { w: 3 }); f.brush([8, 44], [15, 32], '#d8d018', { w: 5 }); f.flat([[11, 38], [22, 36], [21, 24], [10, 26]], '#e8dcc0'); F.push({ name: 'intern', img: f, ox: 34, oy: 80 }); }
  { const f = new Ink(190, 190, 95, 180); const K = ['#140604', '#3a0e06', '#8a2408', '#ff7a1c', '#ffd070'].map(hex); f.form([[-60, 0, 1], [-54, 50], [-66, 84], [-50, 118], [-14, 130], [22, 120], [50, 96], [46, 50], [58, 0, 1], [26, 0], [16, 40], [-10, 44], [-26, 0]], K[1]); f.form([[-46, 112], [-60, 130], [-58, 148], [-40, 152], [-24, 142], [-22, 122]], K[1]); for (const d of [0, 1]) f.brush([-54 + d * 26, 148], [-78 + d * 44, 170 + d * 4], K[0], { w: 7, w1: 2, bend: d ? 7 : -7 }); f.brush([-58, 100], [-84, 64], K[1], { w: 17, w1: 12 }); f.brush([36, 100], [66, 70], K[1], { w: 17, w1: 12 }); f.brush([66, 70], [84, 110], K[3], { w: 4, w1: 1.4, bend: -14 }); f.brush([-52, 138], [-38, 136], K[4], { w: 3 }); f.brush([-58, 130], [-34, 126], K[3], { w: 3, bend: -3 }); for (let i = 0; i < 26; i++) { const x = -46 + hash2(i, 1, 3) * 88; const y = 20 + hash2(i, 2, 3) * 92; f.brush([x, y], [x + hash2(i, 3, 3) * 18 - 9, y + 13], K[i % 3 ? 2 : 3], { w: 2.4, w1: 1, bend: 3 }); } for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const q = f.get(x, y); if (q[3] && q[0] === K[1][0] && q[1] === K[1][1]) { const n = fbm(x / 17, y / 21, 4, 4) + (y / 190) * 0.22 + (f.alpha(x + 3, y - 3) ? 0 : 0.3); f.set(x, y, n > 0.78 ? K[3] : n > 0.66 ? K[2] : n > 0.5 ? K[1] : K[0]); } }
    F.push({ name: 'ember', img: f, ox: 95, oy: 180 }); }
  packAtlas('assets/wall/cameo', F, { width: 1024 });
}
const five5 = (c) => { const k = hex(c); return [0.35, 0.6, 0.85, 1.1, 1.35].map((t) => k.map((v) => Math.min(255, Math.round(v * t)))); };

const jobs = { foes, props, boss, cameo };
if (process.argv[2]) jobs[process.argv[2]]();
export { smooth, rng };
