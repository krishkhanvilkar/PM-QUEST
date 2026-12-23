// Everybody else. Same bodies as the hero, other clothes, other heads, no idea they are in a game.
import { krish, OX, OY } from './models/krish.mjs';
import * as tones from './models/krish-tones.mjs';
import { dressed } from './models/cast.mjs';
import { Img, Ink, R as ramp, hex } from './lib/ink-extra.mjs';
import { packAtlas } from './lib/atlas.mjs';
import { GLYPHS } from './lib/typeface.mjs';
import { women } from './crowd-women.mjs';

const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
/** Five tones from one colour. */
export const five = (c) => { const k = hex(c); const d = [14, 12, 30]; const l = [255, 246, 226]; return [mixc(k, d, 0.72), mixc(k, d, 0.42), mixc(k, d, 0.12), mixc(k, l, 0.16), mixc(k, l, 0.42)].map((v) => `#${v.map((n) => n.toString(16).padStart(2, '0')).join('')}`); };
const top = (c) => ({ HENLEY: five(c), FAR: five(c).map((v) => `#${mixc(hex(v), [14, 12, 30], 0.3).map((n) => n.toString(16).padStart(2, '0')).join('')}`) });
const legs = (c) => ({ SLACK: five(c), SLACKF: five(c).map((v) => `#${mixc(hex(v), [14, 12, 30], 0.4).map((n) => n.toString(16).padStart(2, '0')).join('')}`) });
const suitc = (c) => ({ SUIT: five(c), SUITF: five(c).map((v) => `#${mixc(hex(v), [14, 12, 30], 0.35).map((n) => n.toString(16).padStart(2, '0')).join('')}`) });
const skin = (c) => ({ SKIN: five(c) });

/** Print on a chest. */
function print(f, lines, c, dy = 0) {
  const k = hex(c);
  lines.forEach((t, j) => { let w = -1; for (const ch of t) w += (GLYPHS[ch]?.[0].length ?? 2) + 1; let x = f.ox + 2 - Math.round(w / 2); const y = f.oy - 126 + j * 9 - dy; for (const ch of t) { const g = GLYPHS[ch]; if (g) g.forEach((r, q) => [...r].forEach((b, i) => { if (b === '1') f.set(x + i, y + q, k); })); x += (g?.[0].length ?? 2) + 1; } });
}

// ------------------------------------------------------------------ heads: n is the top of the neck
const face = ({ sk = '#a5673f', hair = '#1a1420', style = 'short', beard = null, glasses = null } = {}) => (f, n) => {
  const s = five(sk).map(hex);
  const h = five(hair).map(hex);
  const P = (x, y, q) => [n[0] + x, n[1] + y, q];
  if (style === 'long' || style === 'bun') f.form([P(-11, 22), P(-12, 6), P(-13, style === 'long' ? -16 : 0), P(-3, style === 'long' ? -18 : 0), P(4, 4), P(6, 24)], h[1]);
  const m = f.form([P(-7, 8), P(-8, 18), P(-4, 26), P(4, 26), P(9, 20), P(9.4, 13), P(8.4, 6), P(5, 1), P(1, 0), P(-4, 3)], s[2]);
  f.form([P(-9, 26), P(-2, 24), P(-2, 10), P(1, 0), P(-6, 0)], s[1], m);
  f.form([P(4, 12), P(8, 14), P(8, 9), P(5, 8)], s[3], m);
  if (beard) { f.form([P(-7, 10), P(-2, 9), P(3, 7.4), P(9.6, 8), P(8, -1), P(3, -4), P(-3, -1)], five(beard).map(hex)[2]); f.brush(P(4, 6), P(8, 6), s[1]); } else f.brush(P(4, 5.4), P(8, 5.8), s[0]);
  if (glasses) { f.flat([P(0, 16), P(4.4, 16), P(4.2, 12), P(0.6, 12)], hex(glasses)); f.flat([P(5.8, 16), P(9.8, 16), P(9.4, 12), P(6, 12)], hex(glasses)); f.brush(P(-6, 15), P(9, 15.4), hex('#0a0a10')); } else { for (const x of [2.4, 7]) { f.dot(...P(x, 14), hex('#0c0810')); f.dot(...P(x, 13), hex('#0c0810')); f.brush(P(x - 1.6, 17), P(x + 1.4, 17), h[1]); } }
  f.brush(P(5.6, 13), P(6.6, 9.4), s[1]);
  if (style === 'bald') return;
  if (style === 'cap') { f.form([P(-9, 17), P(-8, 27), P(0, 30), P(8, 27), P(10, 19)], h[2]); f.flat([P(2, 20), P(17, 18), P(17, 16), P(2, 17)], h[3]); return; }
  if (style === 'wrap') { f.form([P(-11, 16), P(-12, 26), P(-3, 34), P(8, 31), P(11, 20), P(3, 19)], h[2]); for (let i = 0; i < 4; i++) f.brush(P(-10 + i * 2, 18 + i * 2), P(9, 21 + i * 2.6), h[i & 1 ? 3 : 1], { w: 1.6, bend: 3 }); return; }
  if (style === 'messy') { const c = f.form([P(-9, 8), P(-13, 17), P(-15, 25), P(-9, 27), P(-9, 34), P(-2, 31), P(3, 36), P(6, 30), P(14, 31), P(11, 24), P(13, 17), P(7, 21), P(6, 16), P(1, 21), P(-2, 15), P(-5, 19), P(-6, 10)], h[1]); f.brush(P(-8, 28), P(2, 30), h[3], { w: 1.4, bend: 2, clip: c }); return; }
  const c = f.form([P(-9, 8), P(-11, 18), P(-8, 28), P(1, 31), P(9, 27), P(10.4, 19), P(4, 22), P(-3, 20), P(-5, 10)], h[2]);
  f.form([P(-2, 29), P(6, 28), P(8, 23), P(0, 25)], h[3], c);
  if (style === 'bun') f.form([P(-13, 22), P(-19, 26), P(-16, 33), P(-9, 31)], h[2]);
  if (style === 'spike') for (let i = 0; i < 6; i++) f.flat([P(-9 + i * 3, 26), P(-8 + i * 4, 38 - Math.abs(i - 3) * 2), P(-4 + i * 3, 27)], h[i & 1 ? 3 : 2]);
};
const blob = (fn) => (f, n) => fn(f, (x, y, q) => [n[0] + x, n[1] + y, q]);
const HEADS = {
  visor: blob((f, P) => { const m = f.form([P(-14, 14), P(-11, 29), P(2, 34), P(13, 28), P(15, 14), P(10, 0), P(-9, 0)], hex('#d8dce8')); f.form([P(-14, 14), P(-9, 30), P(-6, 14), P(-9, 0)], hex('#8a90a8'), m); const v = f.form([P(-4, 15), P(-1, 26), P(8, 27), P(13, 16), P(9, 5), P(-1, 5)], hex('#c8862a')); f.form([P(4, 25), P(10, 23), P(11, 16), P(6, 18)], hex('#ffe08a'), v); f.form([P(-4, 10), P(4, 8), P(10, 4), P(-2, 3)], hex('#6a3a1a'), v); }),
  bag: blob((f, P) => { const m = f.flat([P(-11, 0), P(-12, 31), P(-6, 34), P(0, 31), P(6, 35), P(12, 32), P(11, 0)], hex('#b88a5a')); f.flat([P(-11, 0), P(-12, 32), P(-5, 32), P(-5, 0)], hex('#8a6240'), m); f.flat([P(0, 21), P(4, 21), P(4, 16), P(0, 16)], hex('#1a100a')); f.flat([P(6.6, 21), P(10, 21), P(10, 16), P(6.6, 16)], hex('#1a100a')); f.brush(P(1, 9), P(9, 9), hex('#3a2010'), { w: 1.6, bend: -2 }); }),
  hood: blob((f, P) => { const m = f.form([P(-13, 0), P(-15, 18), P(-8, 32), P(3, 35), P(12, 26), P(12, 12), P(8, -2)], hex('#15151f')); f.form([P(-1, 4), P(-1, 20), P(5, 27), P(11, 20), P(9, 4)], hex('#030306'), m); f.brush(P(4, 32), P(12, 18), hex('#4a4a66'), { w: 1.6, bend: 2, clip: m }); f.dot(...P(6, 14), hex('#ff5a4a')); f.dot(...P(7, 14), hex('#ff5a4a')); }),
  antler: (f, n) => { face({ sk: '#c8a890', hair: '#c8b088' })(f, n); const k = hex('#c8b088'); for (const d of [-1, 1]) { const b = [n[0] + d * 4, n[1] + 28]; const e = [b[0] + d * 13, b[1] + 25]; f.brush(b, e, k, { w: 3, w1: 1.6, bend: d * 5 }); f.brush([b[0] + d * 7, b[1] + 9], [b[0] + d * 17, b[1] + 11], k, { w: 2 }); f.brush([b[0] + d * 10, b[1] + 16], [b[0] + d * 4, b[1] + 24], k, { w: 2 }); } f.flat([[n[0] - 1, n[1] + 17], [n[0] + 10, n[1] + 17], [n[0] + 10, n[1] + 12], [n[0] - 1, n[1] + 12]], hex('#c9a24a')); },
  cat: blob((f, P) => { const k = five('#d88a3a').map(hex); const m = f.form([P(-12, 12), P(-11, 25), P(0, 29), P(11, 25), P(13, 12), P(7, 1), P(-6, 1)], k[2]); f.flat([P(-11, 22), P(-11, 36), P(-3, 27)], k[2]); f.flat([P(3, 27), P(11, 37), P(12, 22)], k[3]); f.form([P(-12, 24), P(-5, 26), P(-5, 4), P(-10, 4)], k[1], m); for (let i = 0; i < 3; i++) f.brush(P(-1 + i * 3, 28), P(-0.5 + i * 2.6, 22), k[0], { w: 1.4 }); f.form([P(1, 8), P(6, 11), P(11, 8), P(6, 3)], hex('#f4e4d0'), m); for (const x of [2, 9]) f.flat([P(x - 1.6, 17), P(x + 1.6, 17), P(x + 1, 13), P(x - 1, 13)], hex('#d8f060')); f.dot(...P(2, 15), hex('#000')); f.dot(...P(9, 15), hex('#000')); f.dot(...P(6, 9), hex('#c85a5a')); for (const d of [-1, 1]) f.brush(P(6 + d * 3, 8), P(6 + d * 14, 9 + d), hex('#fff')); }),
  helm: blob((f, P) => { const k = five('#4a6a3a').map(hex); const m = f.form([P(-12, 6), P(-12, 24), P(-2, 32), P(9, 29), P(13, 18), P(10, 2), P(-8, 0)], k[2]); f.form([P(-13, 24), P(-6, 28), P(-6, 4), P(-10, 0)], k[0], m); f.brush(P(-2, 31), P(11, 24), k[4], { w: 2, bend: 1, clip: m }); f.flat([P(-1, 19), P(12, 20), P(11, 11), P(6, 9), P(5, 14), P(-1, 14)], hex('#e8a02a')); f.flat([P(5, 19), P(12, 20), P(11.6, 16), P(6, 16)], hex('#ffe08a')); f.brush(P(3, 7), P(9, 5), k[0], { w: 2.4 }); }),
  fedora: (f, n) => { face({ sk: '#8a5a3c', hair: '#1a1420' })(f, n); const k = five('#4a4048').map(hex); f.flat([[n[0] - 17, n[1] + 21], [n[0] + 19, n[1] + 19], [n[0] + 17, n[1] + 16], [n[0] - 15, n[1] + 18]], k[2]); f.form([[n[0] - 10, n[1] + 19, 1], [n[0] - 9, n[1] + 32], [n[0] - 1, n[1] + 31], [n[0] + 7, n[1] + 33], [n[0] + 10, n[1] + 19, 1]], k[2]); f.brush([n[0] - 10, n[1] + 21], [n[0] + 10, n[1] + 20], k[0], { w: 3 }); },
};

/**
 * Nobody on this street is taller than Krish, hat included, and no two of them are quite the same
 * height. Extra rows to lose, on top of what each entry already asks for.
 */
const HEIGHT = { sword: 16, sleuth: 13, marine: 12, guest: 11, chef: 13, stranger: 6, tux: 3, turban: 9, rider: 2, straw: 8, bag: 4, astro: 6, cat: 2, chemist: 5, uncle: 1, twin1: 4, twin3: 9, stapler: 2 };
/** Take rows out below the head. */
function shorter(im, rows) {
  if (!rows) return im;
  const f = new Ink(im.w, im.h, im.ox, im.oy);
  const drop = new Set(Array.from({ length: rows }, (_, i) => Math.round(im.oy - 8 - (i + 0.5) * (125 / rows))));
  let y = im.h - 1;
  for (let q = im.h - 1; q >= 0; q--) { if (drop.has(q)) continue; for (let x = 0; x < im.w; x++) { const i = (q * im.w + x) * 4; if (im.px[i + 3]) f.px.set(im.px.subarray(i, i + 4), (y * im.w + x) * 4); } y--; }
  return f;
}
/** They live in the background, so they take its light. */
function settle(im, t = 0.46) { for (let i = 0; i < im.px.length; i += 4) if (im.px[i + 3]) { const c = mixc([im.px[i], im.px[i + 1], im.px[i + 2]], [18, 20, 48], t); im.px.set(c, i); } return im; }

const F = [];
/** What anyone does when the shooting is nearby. `wear` is whatever stays on them while they do it. */
const REACT = {
  gasp: [{ handN: [15, 12], bendN: -1, handF: [-1, 13], bendF: 1, lean: -0.07, nod: 0.06 }, { handN: [15, 14], bendN: -1, handF: [-1, 15], bendF: 1, lean: -0.1, nod: 0.08 }],
  duck: [{ hip: [-4, 58], lean: 0.32, footF: [14, 0], footN: [-20, 2], toeN: -0.5, handN: [16, 22], bendN: 1, handF: [6, 24], bendF: -1, nod: -0.3 }, { hip: [-4, 55], lean: 0.36, footF: [14, 0], footN: [-20, 2], toeN: -0.5, handN: [15, 20], bendN: 1, handF: [5, 22], bendF: -1, nod: -0.34 }],
  cheer: [{ handN: [-14, 42], bendN: 1, handF: [16, 44], bendF: -1, fist: true, nod: 0.12 }, { handN: [-20, 36], bendN: 1, handF: [22, 38], bendF: -1, fist: true, nod: 0.12, hip: [0, 98], footN: [-7, 6], footF: [8, 6], toeN: -0.3, toeF: -0.3 }],
  film: [{ handF: [32, 12], bendF: -1 }, { handF: [32, 14], bendF: -1, nod: 0.04 }],
};
const lens = (f) => { f.flat([[46, 152], [54, 153], [55, 139], [47, 138]], '#14141c'); f.flat([[46, 151], [48, 151], [49, 139], [47, 139]], '#8ae8ff'); f.dot(53, 150, '#ff4a3a'); };
function react(name, swap, headFn, { short = 14, outfit = 'henley', wear = null, acts = ['gasp', 'duck', 'cheer', 'film'] }) {
  short += HEIGHT[name] ?? 0;
  for (const act of acts) REACT[act].forEach((p, i) => { const r = dressed(swap, { outfit, build: 0.86, ...p, headFn }); if (act !== 'duck') wear?.(r.img, act === 'cheer' ? i * 6 : 0); if (act === 'film') lens(r.img); F.push({ name: `${name}_${act}${i}`, img: settle(shorter(r.img, short)), ox: OX, oy: OY }); });
}
function add(name, swap, poses, headFn, { short = 14, after = null, before = null, outfit = 'henley', wear = null, acts, build = 0.86 } = {}) {
  react(name, swap, headFn, { short, outfit, wear, acts });
  short += HEIGHT[name] ?? 0;
  poses.forEach((p, i) => { const r = dressed(swap, { outfit, build, handF: [8, -50], handN: [-6, -51], ...p, headFn }); wear?.(r.img, 0); after?.(r.img, i, r.pts); let im = r.img; if (before) { const u = new Ink(im.w, im.h, OX, OY); before(u, i); u.draw(im, 0, 0); im = u; } F.push({ name: `${name}${i}`, img: settle(shorter(im, short)), ox: OX, oy: OY }); });
}
const sway = (a, b) => [a, { ...a, ...b }];
const cup = (f, x, y) => { f.flat([[x - 3, y + 5], [x + 3, y + 5], [x + 2, y - 3], [x - 2, y - 3]], '#c87a3a'); f.brush([x - 3, y + 5], [x + 3, y + 5], '#fff0d0'); };

// Three of the same short man from three different universes, each sure it is the others' fault
for (const [n, c, h] of [['twin1', '#3a78c8', [46, 4]], ['twin2', '#c83a3a', [46, 2]], ['twin3', '#5a9a4a', [44, 12]]]) add(n, { ...top(c), ...legs('#6a5a48'), ...skin('#c8946a') }, sway({ handF: h, handN: [-6, -40] }, { handF: [h[0], h[1] + 2], hip: [0, 93] }), face({ sk: '#c8946a', hair: '#8a3a1c', style: 'bald', beard: '#8a3a1c' }), { short: 24, build: 1.02 });
// Rocker with a silver arm, playing to nobody
add('rocker', { ...top('#2a2a34'), ...legs('#3a2a2a'), ...skin('#b07a54') }, [0, 1, 2, 3].map((i) => ({ handF: [6 + (i % 2) * 6, -27 - (i % 2) * 5], handN: [12, -34], bendN: -1, bendF: 1, hip: [0, 90 - (i % 2) * 2], footN: [-14, 0], footF: [14, 0], lean: i > 1 ? -0.1 : -0.04, nod: 0.1 })), face({ sk: '#b07a54', hair: '#18121a', style: 'long', glasses: '#c86a2a', beard: '#2a1c18' }), { after: (f, i) => { const y = 102; f.form([[-16, y - 14], [-24, y - 2], [-14, y + 8], [0, y + 4], [8, y + 8], [12, y - 2], [2, y - 12]], '#a8281e'); f.form([[-12, y - 9], [-16, y - 2], [-6, y + 2], [4, y - 2], [0, y - 9]], '#1a1014'); f.brush([8, y + 2], [62, y + 26], '#6a4a30', { w: 4 }); f.brush([-8, y - 3], [62, y + 28], '#e8e4d8'); f.brush([60, y + 24], [71, y + 31], '#14101a', { w: 7, w1: 5 }); const g = ramp('#3a4454', '#8a98ac', '#dfe8f4'); f.brush([17, 128], [20, 110], g[1], { w: 8, w1: 6 }); f.brush([20, 110], [23 + (i % 2) * 6, 104], g[1], { w: 6, w1: 5 }); f.brush([20, 128], [22, 112], g[2], { w: 1.6 }); f.brush([15, 116], [23, 118], g[0]); } });
// A long way from home, checking the time: it has been fifty-one years
add('astro', { ...top('#d8dce8'), ...legs('#c8ccd8') }, sway({ handN: [14, -14], bendN: -1, handF: [10, -46], watch: true, footN: [-10, 0], footF: [11, 0] }, { handN: [15, -10], bendN: -1 }), HEADS.visor, { after: (f) => { f.flat([[6, 116], [18, 116], [18, 104], [6, 104]], '#5a6078'); f.dot(9, 112, '#ff5a4a'); f.dot(13, 112, '#5affa0'); f.brush([-14, 96], [14, 94], '#c8662a', { w: 3 }); }, before: (f) => { f.flat([[-28, 142], [-10, 144], [-10, 96], [-27, 98]], '#6a7088'); f.brush([-27, 140], [-26, 99], '#a8b0c8', { w: 2 }); } });
// The party finished hours ago. He did not
add('guest', { ...suitc('#1a1420'), ...skin('#c8a890') }, [0, 1, 2, 3].map((i) => ({ handF: [[30, 26], [42, 12], [34, 30], [20, 36]][i], bendF: 1, handN: [[-38, 6], [-30, 24], [-40, 14], [-44, -8]][i], bendN: -1, hip: [[-5, 91], [3, 92], [6, 90], [0, 92]][i], footN: [-12, i === 2 ? 9 : 0], footF: [12, i === 0 ? 9 : 0], lean: [-0.12, 0.06, 0.13, -0.03][i] })), HEADS.antler, { outfit: 'suit', after: (f, i, p) => { const h = [[48, 160], [60, 147], [54, 164], [38, 170]][i]; f.brush([h[0], h[1] - 4], [h[0] + 1, h[1] + 7], '#d8e4f0', { w: 1 }); f.flat([[h[0] - 3, h[1] + 14], [h[0] + 4, h[1] + 14], [h[0] + 1, h[1] + 6]], '#ffe0a0'); } });
// Very tired, very large sword, small cup of tea
add('sword', { ...top('#23222c'), ...legs('#1c1b24') }, sway({ handF: [15, -10], bendF: 1, handN: [-5, -50] }, { handF: [13, 2], bendF: 1, nod: -0.1 }), HEADS.hood, { short: 4, before: (f) => { f.flat([[-54, 190], [-34, 200], [34, 38], [18, 28]], '#5a6074'); f.flat([[-54, 190], [-46, 194], [24, 32], [18, 28]], '#3a3e50'); f.brush([-36, 199], [33, 40], '#a8b0c8', { w: 2 }); f.form([[-22, 142], [-30, 96], [-38, 40], [-24, 14], [-12, 24], [0, 12], [10, 30], [8, 140]], '#12121a'); f.brush([-30, 100], [-36, 40], '#3a3a50', { w: 1.6 }); }, after: (f, i) => cup(f, i ? 34 : 35, i ? 142 : 131) });
// Heavy armour. Demons are easy; the paperwork is not
add('marine', { ...top('#4a6a3a'), ...legs('#3a5230'), SHOE: five('#4a4a50') }, sway({ handF: [22, -22], bendF: 1, handN: [-9, -49], footN: [-13, 0], footF: [13, 0] }, { handF: [22, -20], bendF: 1 }), HEADS.helm, { short: 2, after: (f, i) => { for (const x of [-19, 19]) { const m = f.form([[x - 9, 126], [x - 10, 136], [x, 144], [x + 10, 136], [x + 9, 126]], '#4e6e3e'); f.brush([x - 4, 142], [x + 9, 134], '#a8c890', { w: 1.6, clip: m }); } f.flat([[-13, 132], [16, 132], [13, 112], [-10, 112]], '#3a5230'); f.brush([-12, 131], [15, 131], '#8aa870', { w: 1.6 }); f.flat([[-2, 126], [6, 126], [4, 118], [0, 118]], '#ff9a3a'); const y = 119 + i * 2; f.form([[32, y], [34, y + 8], [40, y + 9], [44, y + 4], [52, y + 3], [50, y - 4], [36, y - 5]], '#f0c838'); f.form([[31, y + 6], [32, y + 15], [40, y + 16], [42, y + 8]], '#f0c838'); f.flat([[41, y + 11], [47, y + 10], [41, y + 8]], '#f07a2a'); f.dot(38, y + 13, '#000'); } });
// Regulars
add('pink', { ...top('#e8e4ea'), ...legs('#2c3a66'), ...skin('#c88a62') }, sway({ handF: [12, 14], bendF: 1 }, { handF: [12, 15], bendF: 1, nod: 0.06 }), face({ sk: '#c88a62', hair: '#e0589a', style: 'long' }), { short: 20, after: (f) => { print(f, ['404', 'SLEEP'], '#c8306a'); f.flat([[24, 162], [31, 163], [32, 150], [25, 149]], '#14141c'); f.flat([[25, 161], [27, 161], [28, 151], [26, 151]], '#8ae8ff'); } });
add('uncle', { ...top('#f0ece0'), ...legs('#8a8272'), ...skin('#7a4a30') }, sway({ handF: [26, -14], bendF: 1, handN: [18, -18], bendN: -1 }, { handF: [26, -13], handN: [18, -17], nod: -0.08 }), face({ sk: '#7a4a30', hair: '#b8b4b8', style: 'short', beard: '#c8c4c8', glasses: '#3a4a5a' }), { short: 24, after: (f) => { f.flat([[14, 134], [44, 138], [46, 100], [16, 97]], '#d8d2c0'); f.brush([30, 136], [31, 98], '#8a8474'); for (let i = 0; i < 6; i++) { f.brush([17, 127 - i * 5], [28, 128 - i * 5], '#6a6458'); f.brush([33, 129 - i * 5], [43, 130 - i * 5], '#6a6458'); } f.flat([[17, 133], [28, 134], [28, 130], [17, 129]], '#3a3430'); } });
add('rider', { ...top('#e04a2a'), ...legs('#23242e'), ...skin('#8a5638') }, sway({ handF: [24, -10], bendF: 1 }, { handF: [24, -8], bendF: 1, footF: [10, 2] }), face({ sk: '#8a5638', hair: '#e04a2a', style: 'cap' }), { short: 12, before: (f) => { const m = f.flat([[-58, 142], [-16, 146], [-14, 98], [-56, 94]], '#c83a22'); f.flat([[-58, 142], [-50, 143], [-49, 95], [-56, 94]], '#7a2016', m); f.flat([[-47, 132], [-23, 134], [-23, 112], [-47, 110]], '#f0e0c8'); }, after: (f) => { let x = f.ox - 46; for (const ch of 'SOON') { GLYPHS[ch].forEach((r, q) => [...r].forEach((b, i) => { if (b === '1') f.set(x + i, f.oy - 126 + q, hex('#8a1c10')); })); x += 6; } f.flat([[36, 138], [43, 139], [44, 125], [37, 124]], '#14141c'); } });
add('cat', { ...suitc('#5a5f74'), SKIN: five('#d88a3a') }, sway({ handF: [8, -50], handN: 'pocket' }, { nod: 0.05 }), HEADS.cat, { outfit: 'suit', short: 18, after: (f) => { const m = f.flat([[8, 102], [34, 100], [34, 80], [8, 82]], '#6a4428'); f.brush([8, 101], [34, 99], '#a8744a', { w: 2, clip: m }); f.brush([17, 102], [26, 101], '#2a1a10', { w: 2, bend: 3 }); } });
add('sleuth', { ...suitc('#8a7452'), ...legs('#3a3040'), ...skin('#8a5a3c') }, sway({ handF: [14, -4], bendF: 1, handN: 'pocket' }, { handF: [14, -3], bendF: 1 }), HEADS.fedora, { outfit: 'suit', short: 10, after: (f) => { f.form([[-16, 98], [-20, 50], [-12, 46], [2, 50], [8, 46], [18, 50], [14, 98]], '#7a6648'); f.brush([-6, 96], [-9, 50], '#4a3c2c', { w: 1.6 }); f.brush([-15, 98], [14, 97], '#3a2c20', { w: 3 }); f.brush([31, 136], [31, 206], '#2a2a34', { w: 2 }); const u = f.form([[-16, 196, 1], [4, 212], [32, 218], [60, 211], [80, 195, 1], [64, 200], [48, 195], [32, 200], [14, 195], [0, 201]], '#a8281e'); f.form([[32, 217], [60, 211], [80, 195], [56, 200], [38, 202]], '#d8503a', u); } });
add('bag', { ...top('#6a8a9a'), ...legs('#6a5a48') }, sway({ handF: [27, 34], bendF: 1 }, { handF: [21, 37], bendF: 1 }), HEADS.bag, { short: 14, wear: (f, d) => print(f, ['NOT', 'A BOT'], '#f4f0e0', d) });
add('turban', { ...top('#2a8a7a'), ...legs('#d8ccb0'), ...skin('#8a5636') }, [0, 1, 2, 3].map((i) => ({ handF: [[28, 32], [36, 26], [28, 32], [18, 38]][i], bendF: 1, handN: [[-30, 28], [-20, 38], [-30, 28], [-38, 20]][i], bendN: -1, hip: [[-4, 90], [0, 93], [4, 90], [0, 93]][i], footF: [12, i === 0 ? 12 : 0], footN: [-12, i === 2 ? 12 : 0] })), face({ sk: '#8a5636', hair: '#f07a2a', style: 'wrap', beard: '#1a1218' }), { short: 12, wear: (f, d) => print(f, ['SHIP', 'IT'], '#fff0c8', d) });
// Black tie, one olive, licence unclear
add('tux', { ...suitc('#23242e'), ...skin('#c89a78') }, sway({ handF: [22, -8], bendF: -1, handN: 'pocket' }, { handF: [16, 4], bendF: -1, nod: 0.06 }), face({ sk: '#c89a78', hair: '#2a1c18' }), { outfit: 'suit', short: 9, acts: ['gasp', 'film'], after: (f, i) => { const [x, y] = i ? [36, 144] : [42, 132]; f.flat([[x - 6, y + 14], [x + 6, y + 14], [x, y + 6]], '#d8f0e8'); f.brush([x, y + 7], [x, y - 2], '#e8f4f0', { w: 1 }); f.brush([x - 3, y - 2], [x + 3, y - 2], '#e8f4f0', { w: 1 }); f.dot(x, y + 11, '#5a9a3a'); f.dot(x + 1, y + 11, '#5a9a3a'); f.brush([x - 4, y + 16], [x + 3, y + 10], '#c8a06a', { w: 1 }); } });
// No shoes, no sleep, extraordinary intake of sugar
add('sweet', { ...top('#e8e8ee'), ...legs('#4a6288'), ...skin('#d8c0b4'), SHOE: five('#d8c0b4') }, sway({ hip: [-6, 84], lean: 0.2, footF: [9, 0], handN: 'pocket', handF: [16, 8], bendF: -1, nod: -0.12 }, { hip: [-6, 84], lean: 0.2, footF: [9, 0], handN: 'pocket', handF: [15, 11], bendF: -1, nod: -0.06 }), face({ sk: '#d8c0b4', hair: '#0e0c14', style: 'messy' }), { short: 14, after: (f, i) => { const [x, y] = [40, i ? 148 : 144]; f.brush([x - 2, y - 6], [x + 3, y + 6], '#f0ece0', { w: 1 }); f.form([[x, y + 6], [x + 1, y + 12], [x + 7, y + 12], [x + 8, y + 6], [x + 4, y + 3]], '#e84a6a'); } });
// The soup is excellent. Do not ask who seasoned it
add('chef', { ...top('#f0ece4'), ...legs('#3a3a48'), ...skin('#d8a888') }, sway({ handF: [24, -14], bendF: -1, handN: [18, -22], bendN: -1 }, { handF: [28, -12], bendF: -1, handN: [18, -21], bendN: -1, nod: 0.08 }), (f, n, P) => { face({ sk: '#d8a888', hair: '#c8562a' })(f, n, P); const k = five('#f4f0ea').map(hex); const m = f.form([[n[0] - 11, n[1] + 24, 1], [n[0] - 16, n[1] + 40], [n[0] - 6, n[1] + 47], [n[0] + 7, n[1] + 47], [n[0] + 16, n[1] + 40], [n[0] + 11, n[1] + 24, 1]], k[3]); f.form([[n[0] - 11, n[1] + 24], [n[0] - 17, n[1] + 40], [n[0] - 8, n[1] + 46], [n[0] - 5, n[1] + 26]], k[1], m); f.brush([n[0] - 11, n[1] + 27], [n[0] + 11, n[1] + 27], k[0], { w: 1.4 }); f.form([[n[0] + 1, n[1] + 31], [n[0] + 5, n[1] + 36], [n[0] + 9, n[1] + 31], [n[0] + 5, n[1] + 29]], '#8a90a8'); f.dot(n[0] + 6, n[1] + 33, '#101018'); f.brush([n[0] - 12, n[1] + 30], [n[0] - 24, n[1] + 20], '#c88a90', { w: 1.4, bend: -5 }); }, { short: 20, build: 0.8, after: (f, i) => { f.brush([40 + i * 3, 126], [48 + i * 3, 104], '#c8a06a', { w: 2 }); f.form([[28, 108], [30, 94], [62, 94], [64, 108]], '#8a929e'); f.brush([27, 108], [65, 108], '#dfe6ee', { w: 2 }); } });
// High school teacher. Second career going well
add('chemist', { ...top('#3f5a3c'), ...legs('#a89a7c'), ...skin('#c8a084') }, sway({ handF: [8, -50], handN: 'pocket' }, { nod: -0.05 }), (f, n, P) => { face({ sk: '#c8a084', hair: '#6a4a34', style: 'bald', beard: '#7a4a2a', glasses: '#c8d4dc' })(f, n, P); const k = five('#2a2a30').map(hex); f.flat([[n[0] - 14, n[1] + 22], [n[0] + 15, n[1] + 21], [n[0] + 14, n[1] + 18], [n[0] - 13, n[1] + 19]], k[2]); f.form([[n[0] - 9, n[1] + 21, 1], [n[0] - 9, n[1] + 30, 1], [n[0] + 9, n[1] + 30, 1], [n[0] + 9, n[1] + 21, 1]], k[1]); f.brush([n[0] - 9, n[1] + 23], [n[0] + 9, n[1] + 23], k[3], { w: 1.4 }); }, { short: 15, after: (f) => { const m = f.form([[10, 92], [6, 74], [16, 66], [40, 66], [48, 76], [44, 92]], '#e0b83a'); f.form([[10, 92], [6, 74], [14, 66], [20, 92]], '#a8801c', m); f.brush([16, 92], [38, 92], '#6a4a14', { w: 2, bend: 9 }); } });
// Going to be king of something. Currently eating
add('straw', { ...top('#c82a2a'), ...legs('#2f5aa0'), ...skin('#d89a6a') }, sway({ handF: [18, 6], bendF: -1, handN: [-14, -38], bendN: 1 }, { handF: [16, 12], bendF: -1, handN: [-14, -38], bendN: 1, nod: 0.08 }), (f, n, P) => { face({ sk: '#d89a6a', hair: '#121018', style: 'messy' })(f, n, P); const k = five('#e0b45a').map(hex); f.form([[n[0] - 20, n[1] + 20], [n[0] - 10, n[1] + 26], [n[0] + 12, n[1] + 25], [n[0] + 21, n[1] + 18], [n[0], n[1] + 18]], k[2]); const m = f.form([[n[0] - 10, n[1] + 23], [n[0] - 8, n[1] + 33], [n[0] + 2, n[1] + 36], [n[0] + 10, n[1] + 31], [n[0] + 11, n[1] + 22]], k[3]); f.brush([n[0] - 10, n[1] + 25], [n[0] + 11, n[1] + 24], '#c8281e', { w: 3, clip: m }); }, { short: 18, build: 0.8, after: (f, i) => { const [x, y] = [40, i ? 150 : 144]; f.brush([x - 5, y], [x + 16, y + 4], '#f0e8d8', { w: 2.4 }); f.form([[x, y - 5], [x - 1, y + 5], [x + 6, y + 8], [x + 12, y + 6], [x + 12, y - 3], [x + 5, y - 6]], '#a8542c'); f.brush([x + 2, y + 4], [x + 10, y + 5], '#e0905a', { w: 1.6 }); } });
// Rode in from another genre, chewing something
add('stranger', { ...top('#8a6a48'), ...legs('#5a4a3a'), ...skin('#b87e54') }, sway({ handF: [-4, -36], bendF: 1, handN: [4, -44] }, { handF: [-4, -36], bendF: 1, handN: [4, -44], nod: 0.05 }), (f, n, P) => { face({ sk: '#b87e54', hair: '#8a6040', beard: '#7a5438' })(f, n, P); const k = five('#6a4a2c').map(hex); f.form([[n[0] - 21, n[1] + 24], [n[0] - 12, n[1] + 20], [n[0] + 10, n[1] + 18], [n[0] + 21, n[1] + 20], [n[0] + 10, n[1] + 23], [n[0] - 10, n[1] + 25]], k[2]); f.form([[n[0] - 10, n[1] + 22, 1], [n[0] - 7, n[1] + 34], [n[0], n[1] + 31], [n[0] + 7, n[1] + 34], [n[0] + 9, n[1] + 21, 1]], k[2]); f.brush([n[0] - 10, n[1] + 24], [n[0] + 9, n[1] + 22], k[0], { w: 2 }); f.brush([n[0] + 8, n[1] + 6], [n[0] + 15, n[1] + 4], '#c8a06a', { w: 1.6 }); }, { short: 10, acts: ['gasp', 'film'], after: (f) => { const m = f.form([[-22, 144], [-27, 112], [-30, 84, 1], [0, 72, 1], [30, 86, 1], [25, 116], [18, 144], [0, 148]], '#5a7048'); f.form([[-24, 144], [-34, 84], [-14, 74], [-10, 120]], '#33452e', m); for (const y of [96, 104]) f.brush([-28, y], [28, y + 1], '#e8dcc0', { w: 2, bend: -5, clip: m }); f.brush([-28, 88], [28, 90], '#c88a3a', { w: 2, bend: -7, clip: m }); f.brush([0, 146], [2, 74], '#2a3826', { w: 1.4, clip: m }); } });
// He was told he could keep it
add('stapler', { ...top('#d8d0a8'), ...legs('#4a4438'), ...skin('#d8b094') }, sway({ handF: [12, -18], bendF: -1, handN: [16, -20], bendN: -1, lean: 0.05, nod: -0.1 }, { handF: [11, -17], bendF: -1, handN: [15, -19], bendN: -1, lean: 0.05, nod: -0.05 }), face({ sk: '#d8b094', hair: '#7a5a3a', glasses: '#e8f0f4', beard: '#7a5a3a' }), { short: 22, build: 1, after: (f) => { f.form([[18, 122], [18, 130], [36, 132], [42, 127], [40, 121]], '#d8201c'); f.brush([19, 129], [36, 131], '#ff7a6a', { w: 1.4 }); f.brush([18, 122], [41, 122], '#3a3a44', { w: 2 }); f.brush([4, 142], [8, 108], '#8a2a22', { w: 5, w1: 6 }); } });
/** A few people get better light than the street would normally allow: less haze, and a warm edge. */
function lit(im) {
  settle(im, 0.1);
  const solid = (x, y) => x >= 0 && y >= 0 && x < im.w && y < im.h && im.px[(y * im.w + x) * 4 + 3];
  const edge = [];
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (solid(x, y) && (!solid(x + 1, y) || !solid(x, y - 1))) edge.push((y * im.w + x) * 4);
  for (const i of edge) im.px.set(mixc([im.px[i], im.px[i + 1], im.px[i + 2]], [255, 206, 150], 0.34), i);
  return im;
}
const TALL = { rhea: 0, leela: 0, noor: 3, maya: 5, tara: 6, isha: 4, zara: 9 };
for (const w of women()) F.push({ ...w, img: lit(shorter(w.img, TALL[w.name.split(/[0-9_]/)[0]])) });
// A sheet, two holes, prescription sunglasses
for (let i = 0; i < 2; i++) { const f = new Ink(110, 190, 50, 180); const m = f.form([[-24, 0, 1], [-20, 60], [-19, 118], [-12, 146], [2, 154], [16, 146], [22, 116], [24, 60], [30, 0, 1], [22, 6 + i * 2], [12, 0], [2, 7 - i], [-8, 0], [-16, 6]], '#e4e4ee'); f.form([[-30, 0], [-22, 120], [-10, 148], [-6, 100], [-10, 0]], '#9a9cb8', m); for (const [a, b] of [[-2, 4], [9, 13], [17, 22]]) f.brush([a, 104], [b, 6], '#b4b6cc', { w: 2, bend: 2, clip: m }); f.flat([[-3, 134], [6, 134], [5, 126], [-1, 126]], '#101018'); f.flat([[9, 134], [18, 133], [16, 126], [10, 126]], '#101018'); f.brush([-14, 131], [18, 133], '#101018'); F.push({ name: `sheet${i}`, img: settle(f, 0.25), ox: 50, oy: 180 }); }

packAtlas('assets/crowd', F, { width: 1024 });
export { krish, tones, Img };
