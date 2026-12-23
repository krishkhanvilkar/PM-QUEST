// The large things in the distance. Each is an original figure that shares a mood with something
// worth loving, and nothing else: no names, no emblems, no faces.
import { OX, OY } from './models/krish.mjs';
import { dressed } from './models/cast.mjs';
import { Ink, Img, hex } from './lib/ink-extra.mjs';
import { fbm, noise2, hash2, rng, clamp } from './lib/scene.mjs';
import { packAtlas } from './lib/atlas.mjs';

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const dark = [14, 13, 32];
const five = (c, d = 0) => { const k = hex(c); return [mix(k, dark, 0.78), mix(k, dark, 0.52), mix(k, dark, 0.2), mix(k, [255, 240, 215], 0.14), mix(k, [255, 240, 215], 0.44)].map((v) => `#${mix(v, dark, d).map((n) => n.toString(16).padStart(2, '0')).join('')}`); };
const top = (c) => ({ HENLEY: five(c), FAR: five(c, 0.3) });
const legs = (c) => ({ SLACK: five(c), SLACKF: five(c, 0.4) });
const suit = (c) => ({ SUIT: five(c), SUITF: five(c, 0.35) });
const skin = (c) => ({ SKIN: five(c) });

/** Dusk falls on everything out there; a rim of coloured light picks out one edge. */
function distance(im, { t = 0.35, haze = [30, 28, 64], rim = null, from = 1 } = {}) {
  const a = (x, y) => (x < 0 || y < 0 || x >= im.w || y >= im.h ? 0 : im.px[(y * im.w + x) * 4 + 3]);
  const edge = [];
  if (rim) for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (a(x, y) && (!a(x + from, y) || !a(x + from * 2, y) || !a(x, y - 1))) edge.push((y * im.w + x) * 4);
  for (let i = 0; i < im.px.length; i += 4) if (im.px[i + 3]) im.px.set(mix([im.px[i], im.px[i + 1], im.px[i + 2]], haze, t), i);
  for (const i of edge) im.px.set(mix([im.px[i], im.px[i + 1], im.px[i + 2]], hex(rim), 0.7), i);
  return im;
}
const F = [];
const put = (name, im, ox, oy) => F.push({ name, img: im, ox: Math.round(ox), oy: Math.round(oy) });
/** Draw something behind a figure. */
function behind(im, paint) { const u = new Ink(im.w / im.k, im.h / im.k, im.ox / im.k, im.oy / im.k, im.k); paint(u); u.draw(im, 0, 0); return u; }

/** The same figure with more sky over it. */
const headroom = (im, n) => { const u = new Ink(im.w, im.h + n, im.ox, im.oy + n); u.draw(im, 0, n); return u; };

// ------------------------------------------------------------------ a monarch with a grievance
const iron = (f, n) => { const P = (x, y, q) => [n[0] + x, n[1] + y, q]; const m = f.form([P(-9, 0), P(-10, 18), P(-4, 27), P(6, 27), P(11, 18), P(10, 6), P(6, -2), P(-4, -3)], '#8a94a0'); f.form([P(-10, -3), P(-10, 24), P(-3, 27), P(-3, -3)], '#4a5260', m); f.form([P(4, 24), P(10, 20), P(10, 10), P(6, 12)], '#dfe8f0', m); for (const x of [0.6, 6.6]) f.flat([P(x - 1, 17), P(x + 3, 16.4), P(x + 3, 13.6), P(x - 0.4, 13.8)], '#0a120c', m); f.dot(...P(2, 15), '#aaff8a'); f.dot(...P(8, 15), '#aaff8a'); f.flat([P(1, 7), P(9, 7), P(8.6, 4), P(1.6, 4)], '#0a120c', m); for (let i = 0; i < 3; i++) f.brush(P(3 + i * 2, 7), P(3 + i * 2, 4), '#8a94a0'); f.brush(P(4.6, 14), P(5.6, 9), '#4a5260', { w: 1.4 }); for (const [x, y] of [[-1, 22], [8, 22], [-1, 3], [8, 2]]) f.dot(...P(x, y), '#dfe8f0'); const h = f.form([P(-8, -4), P(-15, 6), P(-15, 22), P(-7, 33), P(5, 35), P(13, 28), P(13.4, 18), P(8, 26), P(1, 27.4), P(-6, 22), P(-8, 8)], '#2a6a3c'); f.form([P(-16, 0), P(-15, 24), P(-7, 33), P(-9, 14)], '#143a22', h); f.brush(P(-4, 32), P(11, 26), '#7ac87a', { w: 1.8, bend: 2, clip: h }); };
for (const [i, w] of [0, 1, 2].entries()) {
  let r = dressed({ ...top('#2f7042'), ...legs('#7a848e'), ...skin('#8a94a0'), SHOE: five('#7a848e') }, { build: 1.06, hip: [0, 96], footN: [-9, 6], toeN: -0.6, footF: [6, 10], toeF: -0.5, handF: [[34, 14], [36, 18], [35, 16]][i], bendF: -1, handN: [[-32, -20], [-33, -16], [-32, -18]][i], bendN: 1, headFn: iron }).img;
  for (const y of [98, 92]) r.brush([-13, y], [13, y], y > 95 ? '#d8b45a' : '#1a4a2a', { w: 2.4 });
  r.brush([-13, 146], [13, 146], '#d8b45a', { w: 3, bend: -2 }); for (const x of [-10, 11]) { r.flat([[x - 3, 149], [x + 3, 149], [x + 3, 143], [x - 3, 143]], '#f0d07a'); }
  r = behind(r, (u) => { const s = [0, 9, 4][w]; const m = u.form([[-16, 146], [18, 146], [26, 100], [22 + s * 0.4, 50], [30 - s, 16], [10, 26 + s], [-8, 8 + s * 0.6], [-26 - s, 22], [-46 - s, 12 + s], [-40 - s * 0.6, 60], [-28, 110]], '#245a34'); u.form([[-16, 146], [-6, 100], [-10, 40], [-26 - s, 20], [-48 - s, 10], [-42, 70]], '#12331e', m); u.brush([-20, 130], [-36 - s, 24], '#3f8a50', { w: 2.4, bend: 4, clip: m }); u.brush([4, 100], [0, 22], '#0c2414', { w: 3, bend: 3, clip: m }); u.brush([18, 120], [20, 30], '#3f8a50', { w: 2, clip: m }); });
  put(`regent${i}`, distance(r, { t: 0.12, rim: '#9aff9a', from: 1 }), OX, OY);
}

// ------------------------------------------------------------------ the man at the end of the barrel
for (const [n, p] of [['spy0', { footN: [-20, 2], toeN: -0.4, footF: [20, 0], handN: 'pocket', handF: [-6, -48] }], ['spy1', { footN: [-6, 0], footF: [6, 0], handN: 'pocket', handF: [4, -50] }], ['spy2', { footN: [-20, 0], footF: [16, 0], hip: [-2, 86], lean: -0.04, gun: 0, pistol: true, handF: [42, -2], handN: [34, -8], bendN: -1 }], ['spy3', { footN: [-5, 0], footF: [7, 0], handF: [9, -25], bendF: 1, handN: [24, -28], bendN: -1, nod: -0.1 }]]) {
  const head = (f, q) => { const P = (x, y) => [q[0] + x, q[1] + y]; f.form([P(-7, 4), P(-8, 18), P(-3, 27), P(5, 26), P(9, 18), P(8, 6), P(4, 0), P(-2, 0)], '#c89a7c'); f.form([P(-8, 4), P(-8, 20), P(-3, 26), P(-2, 8), P(1, 0)], '#7a543e'); f.form([P(-9, 10), P(-10, 20), P(-5, 29), P(4, 29), P(9, 23), P(3, 23), P(-4, 20), P(-5, 11)], '#8a8478'); f.brush(P(2, 14.6), P(8, 14.8), '#1a1018', { w: 1.4 }); f.brush(P(4, 6), P(8, 6), '#7a443a', { w: 1 }); };
  put(n, dressed(suit('#1a1b26'), { outfit: 'suit', build: 0.94, ...p, headFn: head }).img, OX, OY);
}

// ------------------------------------------------------------------ the prophet
const curls = (f, n) => { const P = (x, y) => [n[0] + x, n[1] + y]; f.form([P(-6, 4), P(-7, 16), P(-3, 25), P(5, 25), P(8.6, 17), P(8, 7), P(4, 0), P(-1, 1)], '#c89070'); f.form([P(-8, 4), P(-7, 20), P(-2, 24), P(-1, 10), P(2, 0)], '#7a4c3a'); f.form([P(4, 7), P(8, 8), P(7, 2), P(4, 2)], '#3a1216'); for (const [x, y, r] of [[-8, 14, 5], [-9, 20, 5], [-6, 26, 5.4], [0, 29, 5.4], [6, 27, 4.8], [9, 22, 3.4], [-7, 9, 3.6]]) f.form([P(x - r, y), P(x, y + r), P(x + r, y), P(x, y - r)], '#1a1218'); f.brush(P(-4, 30), P(6, 29), '#5a4448', { w: 1.8, bend: 2 }); for (const x of [3, 7]) { f.dot(...P(x, 15), '#6ac8ff'); f.dot(...P(x + 1, 15), '#c8f0ff'); } };
for (const [n, p, k, w] of [['prophet0', { handF: [12, -30], bendF: 1, handN: [-8, -48], nod: -0.05 }, [16, 116, -1.2], 0], ['prophet1', { handF: [16, 48], bendF: -1, handN: [-22, -36], bendN: 1, nod: 0.18, lean: -0.05, footN: [-14, 0], footF: [13, 0] }, [31, 192, 1.35], 1], ['prophet2', { handF: [15, 49], bendF: -1, handN: [-24, -33], bendN: 1, nod: 0.24, lean: -0.08, footN: [-14, 0], footF: [13, 0] }, [28, 193, 1.5], 2]]) {
  let r = dressed({ ...top('#5a4a44'), ...legs('#463a38'), ...skin('#c89070'), SHOE: five('#3a2e2c') }, { build: 0.9, ...p, headFn: curls }).img;
  r = headroom(r, 50);
  for (const [a, b] of [[[-12, 140], [10, 104]], [[12, 140], [-9, 104]], [[-11, 120], [12, 121]], [[-10, 98], [11, 98]]]) r.brush(a, b, '#8a7464', { w: 1.8 });
  r.form([[8, 132], [12, 124], [6, 118], [2, 126]], '#a89480');
  const [x, y, a] = k; const E = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; r.brush(E(-6, 0), E(5, 0), '#3a2a20', { w: 4 }); const m = r.form([E(4, 3), E(16, 5), E(30, 1.4), E(36, -4), E(26, -3), E(14, -2.6), E(4, -3)], '#e8e0d0'); r.brush(E(5, 2), E(33, -2), '#ffffff', { w: 1.4, bend: 2, clip: m });
  r = behind(r, (u) => { const s = w * 5; const m2 = u.form([[-14, 144], [14, 144], [18, 90], [22 + s, 30], [4, 6], [-24 - s, 4], [-44 - s * 1.6, 14 + s], [-26, 90]], '#4a3c34'); u.form([[-14, 144], [-4, 80], [-20, 6], [-48 - s, 14], [-28, 90]], '#251c1c', m2); u.brush([-18, 120], [-34 - s, 18], '#8a6e58', { w: 2, bend: 3, clip: m2 }); });
  put(n, distance(r, { t: 0.1, haze: [90, 44, 40], rim: '#ffd08a', from: 1 }), OX, OY + 50);
}
// The people who came to hear him, thousands deep
for (let q = 0; q < 2; q++) {
  const W = 420; const f = new Ink(W, 96, 0, 96); const R = rng(8);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 34; i++) {
    const x = i * 12.6 + (row % 2) * 6 + R() * 5 - 4; const y = 44 - row * 14; const h = 12 + R() * 3; const c = ['#7a4a3c', '#5e3630', '#442626', '#2a171b'][row]; const up = R() < 0.62; const j = up && (i + q + row) % 2 ? 3 : 0;
    f.form([[x - 6, y - 20], [x - 5, y + 2], [x, y + 6], [x + 5, y + 2], [x + 6, y - 20]], c); f.form([[x - 4, y + 3], [x - 4, y + h], [x + 1, y + h + 2], [x + 4, y + h - 3], [x + 4, y + 3]], c);
    if (up) { f.brush([x + 4, y], [x + 7, y + 20 + j], c, { w: 3, w1: 2.4 }); f.dot(x + 7, y + 22 + j, c); f.dot(x + 6, y + 22 + j, c); if (R() < 0.3) f.brush([x + 7, y + 21 + j], [x + 10, y + 31 + j], '#e8d8b8', { w: 1.4 }); }
    if (row < 2) f.brush([x + 3, y + h], [x + 4, y + 4], '#e89a5a', { w: 1 });
  }
  put(`throng${q}`, f, 0, 96);
}
// A back like a mountain range, and the people who learned to ride it
{ const f = new Ink(520, 170, 260, 160); const m = f.form([[-258, 0, 1], [-220, 60], [-120, 104], [0, 116], [120, 104], [220, 60], [258, 0, 1]], '#8a4c38'); f.form([[-258, 0], [-200, 50], [-60, 70], [120, 62], [258, 0], [0, -10]], '#4a2424', m); for (let i = -15; i < 16; i++) { const x = i * 17; f.brush([x, 118 - (x * x) / 560], [x * 1.05 - 5, 0], i % 2 ? '#5a2c28' : '#a8644a', { w: i % 2 ? 4 : 2, bend: 3, clip: m }); } f.brush([-190, 74], [150, 96], '#f0b080', { w: 3, bend: 20, clip: m });
  for (const [x, s] of [[-60, 1], [-30, 1], [4, 1.1], [44, 0.9]]) { const y = 112 - (x * x) / 560; f.form([[x - 6 * s, y], [x - 5 * s, y + 22 * s], [x, y + 27 * s], [x + 5 * s, y + 21 * s], [x + 5 * s, y]], '#1c1218'); f.form([[x - 3 * s, y + 25 * s], [x - 3 * s, y + 33 * s], [x + 3 * s, y + 33 * s], [x + 4 * s, y + 25 * s]], '#1c1218'); f.form([[x - 5 * s, y + 24 * s], [x - 22 * s, y + 17 * s], [x - 26 * s, y + 5 * s], [x - 6 * s, y + 8 * s]], '#2a1a20'); f.brush([x + 4 * s, y + 20 * s], [x + 18 * s, y - 2], '#d8b890', { w: 1.4 }); }
  put('rider_worm', f, 260, 160); }

// ------------------------------------------------------------------ something looks over the wall
for (let q = 0; q < 2; q++) {
  const f = new Ink(430, 400, 215, 390); const K = five('#b8483a').map(hex); const S = ['#e8a08a', '#d87860', '#8a2c28', '#5a1a1e'];
  const drop = q * 22;
  f.form([[-150, 0, 1], [-140, 70], [-92, 112], [92, 112], [146, 66], [160, 0, 1]], K[1]); // the shoulders
  for (let i = 0; i < 13; i++) { const x = -132 + i * 22; f.brush([x * 0.5, 116], [x * 1.05, 0], S[i % 4], { w: 4, w1: 8, bend: x * 0.06 }); }
  const jaw = f.form([[-74, 176], [-70, 112 - drop], [-44, 78 - drop], [0, 66 - drop], [48, 76 - drop], [76, 110 - drop], [82, 176]], K[2]);
  for (let i = 0; i < 9; i++) f.brush([-62 + i * 16, 170], [-40 + i * 11, 74 - drop], S[(i + 1) % 4], { w: 3.4, bend: (i - 4) * 2, clip: jaw });
  const m = f.form([[-84, 214], [-88, 262], [-76, 318], [-40, 352], [8, 360], [56, 348], [88, 310], [96, 256], [90, 210], [80, 172], [54, 158], [-52, 158], [-76, 176]], K[2]);
  // Fibre: brow to crown, cheek to jaw, round the eyes. No skin anywhere
  for (let i = 0; i < 15; i++) f.brush([-70 + i * 11, 268], [-50 + i * 8.4, 352], S[i % 4], { w: 4, w1: 2.4, bend: (i - 7) * 1.6, clip: m });
  for (let i = 0; i < 8; i++) { f.brush([-86 + i * 5, 250 - i * 3], [-54 + i * 2, 160], S[(i + 2) % 4], { w: 4, bend: -7, clip: m }); f.brush([94 - i * 5, 248 - i * 3], [60 - i * 2, 160], S[i % 4], { w: 4, bend: 7, clip: m }); }
  f.form([[-90, 300], [-60, 330], [-66, 200], [-60, 156], [-96, 170]], K[1], m);
  for (const [x, w] of [[-38, 1], [42, 1.06]]) { const e = f.form([[x - 27 * w, 244], [x - 18, 262], [x + 6, 266], [x + 26 * w, 254], [x + 22, 232], [x, 222], [x - 20, 228]], '#1c0a10'); f.form([[x - 8, 244], [x, 251], [x + 9, 244], [x, 237]], '#f0e8d0', e); f.dot(x + 1, 245, '#101010'); f.dot(x + 2, 245, '#101010'); f.dot(x + 1, 244, '#101010'); f.brush([x - 28, 262], [x + 26, 268], S[0], { w: 6, bend: 6, clip: m }); }
  f.form([[-8, 228], [4, 236], [16, 226], [14, 204], [4, 198], [-7, 206]], '#3a1016', m); f.brush([4, 234], [4, 200], S[1], { w: 3, clip: m });
  // Teeth, and nothing covering them
  const mouth = f.form([[-62, 186], [-30, 192], [4, 194], [40, 192], [70, 184], [66, 150 - drop], [36, 130 - drop], [2, 126 - drop], [-34, 130 - drop], [-60, 152 - drop]], '#1a070c');
  for (let i = 0; i < 12; i++) { const x = -58 + i * 10.6; const c = Math.abs(i - 5.5); f.form([[x, 194 - c], [x + 9.6, 194 - c], [x + 9, 170 + c * 0.6], [x + 1, 170 + c * 0.6]], i % 3 ? '#e8dcc0' : '#d0c0a0', mouth); f.form([[x + 1, 156 - drop - (6 - c) * 0.8], [x + 9, 156 - drop - (6 - c) * 0.8], [x + 9.6, 128 - drop], [x, 128 - drop]], i % 3 ? '#d8c8a8' : '#c0ae8c', mouth); }
  for (const y of [190, 132 - drop]) f.brush([-60, y], [68, y], '#8a2c28', { w: 6, bend: y > 180 ? 6 : -6, clip: mouth });
  for (const d of [-1, 1]) f.brush([d * 74 + 4, 180], [d * 64 + 4, 120 - drop], S[2], { w: 7, bend: d * -4 });
  f.brush([28, 352], [92, 280], '#f4b8a0', { w: 4, bend: 8, clip: m });
  put(`colossus${q}`, distance(f, { t: 0.24, haze: [52, 62, 78], rim: '#ffb880', from: 1 }), 215, 390);
}
{ const f = new Ink(150, 90, 75, 80); for (let i = 0; i < 4; i++) { const x = -52 + i * 34; const m = f.form([[x - 14, 60], [x - 15, 20], [x - 9, -4], [x + 8, -4], [x + 15, 20], [x + 14, 62]], '#a83e34'); f.form([[x - 16, 60], [x - 15, 10], [x - 8, -5], [x - 5, 30], [x - 4, 62]], '#4a161c', m); for (const o of [-4, 2, 7]) f.brush([x + o, 60], [x + o * 0.8, 6], o > 4 ? '#f0a890' : '#7a2826', { w: 2.4, clip: m }); f.brush([x - 13, 32], [x + 13, 33], '#4a161c', { w: 3, clip: m }); f.form([[x - 6, 8], [x - 5, -6], [x + 6, -6], [x + 7, 8]], '#d8c0a8'); } put('fingers', distance(f, { t: 0.22, haze: [52, 62, 78], rim: '#ffb880' }), 75, 80); }

// ------------------------------------------------------------------ the tall people of a brighter forest
const cat = (f, n) => { const P = (x, y) => [n[0] + x, n[1] + y]; const k = five('#3a88c8'); f.form([P(-9, 12), P(-20, 20), P(-22, 15), P(-10, 6)], k[1]); const m = f.form([P(-7, 4), P(-8, 18), P(-3, 28), P(5, 28), P(9, 18), P(9, 8), P(5, -1), P(-1, 0)], k[2]); f.form([P(-8, 4), P(-8, 20), P(-2, 28), P(-1, 8), P(2, 0)], k[1], m); f.form([P(1, 17), P(5, 19), P(5, 14), P(2, 14)], '#ffe06a'); f.form([P(6, 19), P(9.4, 17), P(8.6, 14), P(6.4, 14.6)], '#ffe06a'); f.dot(...P(3.4, 16), '#101010'); f.dot(...P(7.6, 16), '#101010'); f.brush(P(4.4, 14), P(6.6, 9), k[3], { w: 2.4 }); f.form([P(-9, 14), P(-10, 24), P(-4, 32), P(4, 31), P(8, 26), P(-2, 24), P(-6, 12)], '#120e1a'); for (const [x, y] of [[0, 22], [4, 23], [2, 10], [7, 10]]) f.dot(...P(x, y), '#bfffff'); };
for (let q = 0; q < 2; q++) {
  let r = dressed({ ...top('#3a88c8'), ...legs('#357cb8'), ...skin('#3f90d0'), SHOE: five('#3a88c8') }, { build: 0.68, scale: 1.14, handN: [-10, -46], handF: [20, -6 + q], bendF: -1, footN: [-8, 0], footF: [9, 0], nod: 0.04 * q, headFn: cat }).img;
  r.brush([-9, 138], [8, 104], '#7a4a2c', { w: 2.4 }); r.brush([-10, 98], [10, 98], '#8a5a34', { w: 3 }); r.flat([[-4, 98], [5, 98], [3, 76], [-1, 78]], '#7a4a2c'); r.brush([30, 176], [30, 88], '#5a3a2a', { w: 2.6, bend: -9 }); r.brush([30, 176], [30, 88], '#d8e8f0', { w: 0.8 });
  for (const [x, y] of [[-8, 126], [2, 130], [6, 118], [-3, 112], [-6, 70], [-7, 50], [6, 66], [7, 40]]) { r.dot(x, y, '#c8ffff'); }
  r = behind(r, (u) => { u.brush([-4, 94], [-34, 40 + q * 8], '#2a6a9c', { w: 4, w1: 2, bend: 12 }); u.brush([-34, 40 + q * 8], [-46, 58 + q * 10], '#2a6a9c', { w: 2.4, w1: 5, bend: -4 }); u.brush([-7, 164], [-14, 104], '#120e1a', { w: 4, w1: 2.4, bend: 3 }); });
  put(`tall${q}`, distance(r, { t: 0.1, rim: '#8affff', from: 1 }), OX * 1.14, OY * 1.14);
}
for (let q = 0; q < 3; q++) {
  const f = new Ink(230, 150, 110, 80); const w = [46, 6, -34][q]; const k = five('#2a8a92'); const o = five('#e0702c');
  for (const [d, s] of [[-1, 0.8], [1, 1]]) for (const [bx, len] of [[8, 1], [-16, 0.62]]) { const c = d < 0 ? k[1] : k[2]; const tip = [bx - 20 * s, w * len * s + (d < 0 ? 6 : 0)]; const m = f.form([[bx + 16, 4], [bx + 26 * s, w * 0.6 * len + 8], [tip[0] + 22, tip[1] * 1.5 + 6], [tip[0] - 18, tip[1] * 1.55], [tip[0] - 10, tip[1] * 0.9], [bx - 22, w * 0.3 * len - 2], [bx - 10, 0]], c); f.brush([bx + 18, 5], [tip[0], tip[1] * 1.5], o[3], { w: 2.4, bend: 5, clip: m }); for (let i = 0; i < 4; i++) f.brush([bx + 6 - i * 6, 2], [tip[0] + 14 - i * 9, tip[1] * 1.45], d < 0 ? k[0] : k[3], { w: 1.2, bend: 3, clip: m }); }
  const b = f.form([[-60, 2], [-30, 9], [10, 10], [34, 8], [52, 14], [66, 10], [80, 4], [64, 2], [48, 0], [30, -5], [0, -6], [-34, -3]], k[2]); f.form([[-60, 2], [0, 0], [60, 2], [40, -8], [-20, -8]], k[1], b); f.brush([-50, 5], [40, 9], o[3], { w: 2, clip: b }); f.dot(62, 9, '#fff0a0'); f.dot(61, 9, '#fff0a0'); f.brush([-58, 2], [-96, -8], k[1], { w: 4, w1: 1, bend: 6 });
  f.brush([4, 10], [2, 30], '#2f78b0', { w: 7, w1: 6 }); f.brush([2, 12], [16, 6], '#2a6a9c', { w: 4 }); f.form([[-2, 30], [-3, 39], [3, 42], [7, 36], [5, 29]], '#3a88c8'); f.brush([-1, 40], [-16, 28], '#120e1a', { w: 3 }); f.brush([4, 26], [22, 16], '#3a88c8', { w: 3 }); f.dot(5, 36, '#ffe06a'); for (let i = 0; i < 5; i++) f.dot(1 + (i % 2) * 2, 14 + i * 3, '#c8ffff');
  put(`glider${q}`, distance(f, { t: 0.12, rim: '#8affff' }), 110, 80);
}
// Rock that never came down
[[250, 150, 3], [170, 110, 9], [120, 70, 14]].forEach(([w, h, sd], i) => {
  const H = h + 90; const im = new Img(w, H); const glowers = rng(sd);
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const u = (x - w / 2) / (w / 2); const topY = 26 + 12 * fbm(x / 30, sd, 3, sd); const bot = topY + h * (1 - Math.abs(u) ** 1.7) * (0.72 + 0.5 * fbm(x / 13, 2, 4, sd));
    if (y >= topY - 8 && y < topY + 7 && Math.abs(u) < 0.96) { const g = hash2(x >> 1, y >> 1, sd); if (y > topY - 8 * noise2(x / 6, 1, sd)) im.set(x, y, mix(hex(g > 0.6 ? '#3f8a6a' : '#235648'), [30, 40, 70], 0.2)); }
    if (y >= topY + 5 && y < bot) { const v = fbm(x / 16, y / 34, 4, sd); const t = clamp(0.25 + v * 0.9 + u * 0.28 - (y - topY) / (h * 2.2)); im.set(x, y, mix(hex('#2a2c44'), hex('#9a90a4'), Math.round(t * 7) / 7)); }
    if (y >= bot && y < bot + 34 * noise2(x / 3, 5, sd) && x % 5 === sd % 5 && Math.abs(u) < 0.8) im.set(x, y, hex('#2f6a5a'));
  }
  for (let n = 0; n < 26; n++) { const x = Math.floor(w * (0.12 + glowers() * 0.76)); const y = Math.floor(22 + glowers() * h * 0.5); if (im.px[(y * im.w + x) * 4 + 3]) { im.set(x, y, hex(['#8affff', '#d08aff', '#8affc0'][n % 3])); im.set(x + 1, y, hex('#e8ffff')); } }
  const fx = Math.floor(w * 0.62); for (let y = 34; y < H; y++) for (let x = 0; x < 5; x++) if (hash2(x, y >> 2, sd) > 0.2 + (y / H) * 0.6) im.set(fx + x, y, mix(hex('#cfeaff'), [60, 80, 120], y / H));
  put(`isle${i}`, im, w / 2, H / 2);
});

// ------------------------------------------------------------------ small ones, for people who look
{ const f = new Ink(70, 50, 35, 40); const k = '#0a0c1c'; const ring = (x, y, r) => { for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; f.dot(x + Math.cos(a) * r, y + Math.sin(a) * r, k); f.dot(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), k); } }; ring(-13, 0, 9); ring(14, 0, 9); f.brush([-13, 0], [0, 1], k, { w: 1.6 }); f.brush([-6, 13], [0, 1], k, { w: 1.6 }); f.brush([-6, 12], [10, 13], k, { w: 1.6 }); f.brush([0, 1], [10, 13], k, { w: 1.6 }); f.brush([10, 16], [14, 0], k, { w: 1.6 }); f.brush([-6, 15], [-1, 28], k, { w: 6 }); f.brush([-5, 14], [3, 5], k, { w: 3.4 }); f.brush([-1, 26], [10, 18], k, { w: 2.6 }); f.form([[-3, 28], [-3, 35], [3, 35], [4, 28]], k); f.flat([[11, 14], [22, 14], [21, 21], [12, 21]], k); f.form([[13, 21], [13, 27], [20, 27], [21, 21]], '#e8e4f0'); put('cycle', f, 35, 40); }
{ const f = new Ink(150, 220, 75, 210); const R = rng(4); const C = ['#e85a5a', '#f0b83c', '#5ab8e8', '#8ad86a', '#d87ae0', '#f08a3c', '#f4f0e0']; for (let i = 0; i < 80; i++) { const a = R() * 6.283; const r = Math.sqrt(R()); const x = Math.cos(a) * 54 * r; const y = 146 + Math.sin(a) * 46 * r; f.brush([x * 0.7, y - 6], [0, 62], '#8a88a0', { w: 0.6 }); } for (let i = 0; i < 90; i++) { const a = R() * 6.283; const r = Math.sqrt(R()); const x = Math.cos(a) * 58 * r; const y = 150 + Math.sin(a) * 48 * r; const c = C[i % 7]; f.form([[x - 6, y], [x, y + 7], [x + 6, y], [x, y - 7]], c); f.dot(x + 2, y + 3, '#ffffff'); f.form([[x - 6, y], [x - 3, y - 5], [x, y - 6], [x - 3, y + 2]], mix(hex(c), dark, 0.4)); } f.flat([[-24, 6], [24, 6], [24, 40], [-24, 40]], '#c8d8d0'); f.flat([[-24, 6], [-14, 6], [-14, 40], [-24, 40]], '#7a8a90'); f.flat([[-29, 38], [29, 38], [14, 62], [-16, 62]], '#8a4a5a'); f.flat([[-29, 38], [-16, 62], [-10, 62], [-18, 38]], '#5a2c40'); f.flat([[8, 62], [15, 62], [15, 72], [8, 72]], '#a86a5a'); for (const x of [-9, 11]) { f.flat([[x - 5, 18], [x + 5, 18], [x + 5, 32], [x - 5, 32]], '#ffe0a0'); f.brush([x, 18], [x, 32], '#6a5a4a'); } f.flat([[-26, 2], [26, 2], [26, 7], [-26, 7]], '#6a5a50'); f.brush([-10, 2], [-14, -8], '#5a8aa0', { w: 1.6 }); put('home', distance(f, { t: 0.24, rim: '#ffd0a0' }), 75, 210); }
{ const f = new Ink(120, 60, 60, 52); const w = (x) => { const E = (r) => Array.from({ length: 18 }, (_, i) => [x + Math.cos((i / 18) * 6.283) * r, 11 + Math.sin((i / 18) * 6.283) * r]); f.flat(E(12), '#120c14'); f.flat(E(8.6), '#c8281e'); f.flat(E(5.6), '#2a1c24'); }; w(-32); w(36); const m = f.form([[-46, 14], [-30, 30], [-6, 26], [14, 34], [32, 28], [48, 12], [30, 12], [22, 8], [-18, 8]], '#d8281e'); f.form([[-46, 14], [-18, 8], [24, 8], [30, 14], [-10, 18]], '#6a1016', m); f.brush([-28, 28], [28, 28], '#ff9a7a', { w: 2, bend: 3, clip: m }); f.form([[-14, 26], [-20, 40], [-8, 46], [4, 38], [8, 28]], '#b81e1a'); f.form([[-6, 44], [-5, 53], [3, 53], [4, 45]], '#1a1420'); f.brush([-4, 42], [18, 32], '#b81e1a', { w: 4 }); f.flat([[46, 16], [52, 14], [52, 18], [46, 20]], '#fff0c0'); put('bolt', distance(f, { t: 0.08 }), 60, 52); }
for (let q = 0; q < 2; q++) { const f = new Ink(80, 80, 40, 70); const k = '#1a1e3a'; const s = q ? 1 : -1; f.brush([0, 34], [4, 52], '#a82a34', { w: 10, w1: 11 }); f.form([[0, 54], [0, 63], [8, 64], [10, 56], [6, 52]], '#a82a34'); f.brush([3, 60], [9, 59], '#f0f4f8', { w: 2 }); f.brush([4, 50], [2, 69], '#a82a34', { w: 4 }); f.brush([4, 50], [18 * s, 44], k, { w: 4 }); f.brush([0, 34], [16, 28 + q * 6], k, { w: 6, w1: 4 }); f.brush([16, 28 + q * 6], [6, 16 + q * 8], '#a82a34', { w: 4.6, w1: 4 }); f.brush([-1, 34], [-14, 24], k, { w: 6, w1: 4 }); f.brush([-14, 24], [-22, 12 + q * 6], '#a82a34', { w: 4.6, w1: 4 }); put(`swing${q}`, distance(f, { t: 0.14, rim: '#ffd0a0' }), 42, 1); }
// ------------------------------------------------------------------ people who do not need the stairs
// The father: a wall with a moustache. The son: all elbows, goggles, and good intentions.
// Same family mark on both chests, and it is ours: a stone on a slope.
const mark = (f, x, y, k, c, back) => { if (back) f.flat(Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * 0.3142) * 7.4 * k, y + Math.sin(i * 0.3142) * 7.4 * k]), back); f.flat([[x - 5.4 * k, y - 4.4 * k], [x + 5.6 * k, y - 4.4 * k], [x + 5.6 * k, y + 1 * k]], c); f.flat(Array.from({ length: 14 }, (_, i) => [x - 0.6 * k + Math.cos(i * 0.4488) * 2.7 * k, y + 2 * k + Math.sin(i * 0.4488) * 2.7 * k]), c); };
const sire = (f, n) => {
  const P = (x, y, q) => [n[0] + x * 1.12, n[1] + y * 1.06, q]; const B = (a, b, c, w = 1, bend = 0, clip) => f.brush(P(...a), P(...b), c, { w, bend, clip });
  f.form([P(-9, -5), P(-8, 8), P(8, 6), P(10, -5)], '#a8745a'); f.form([P(-9, -5), P(-8, 8), P(1, 6), P(0, -5)], '#74443a');
  const m = f.form([P(-8, 6), P(-8.4, 18), P(-3, 26), P(5, 26), P(9.8, 19), P(9.6, 10), P(9.4, 3.4, 1), P(7, -0.6), P(0, -0.6), P(-6, 3)], '#d8a684');
  f.form([P(-9, 4), P(-9, 24), P(-3.4, 25), P(-3.2, 12), P(-1, 4), P(1, -1), P(-5, 0)], '#a06a54', m); f.form([P(-6, 4), P(0, 1.6), P(9, 1.8), P(8, -2), P(-4, -1)], '#a06a54', m); B([5.6, 24], [8.6, 20.6], '#f2ccaa', 2, 0, m); B([7.4, 13.4], [9.4, 11.4], '#f2ccaa', 1.6, 0, m);
  // Hair: black, side-parted, silver where it has seen things
  const h = f.form([P(-7.6, 9), P(-10, 14), P(-10.4, 23), P(-6, 29.4), P(2, 31.4), P(8.6, 29.4), P(11, 24), P(9.4, 20.6), P(5.6, 23.4), P(-1, 23), P(-4.6, 19), P(-5.4, 12)], '#16141e'); B([-6, 27], [7, 28.6], '#4a4a64', 1.6, 1.4, h); B([-3, 25], [8, 25.6], '#34344a', 1.4, 1, h);
  f.form([P(-9.4, 11), P(-10, 19), P(-6.6, 20), P(-5.6, 11)], '#b4b4c4', h); B([-8.4, 18], [-7.4, 12], '#e4e4ee', 1, 0, h);
  f.form([P(-7, 15), P(-4.6, 15.6), P(-4.6, 10.6), P(-6.8, 10.4)], '#c08a6c');
  // Brows that have already decided
  B([-1.6, 18.2], [3.8, 16.6], '#16141e', 2.4); B([5.8, 16.6], [10, 18], '#16141e', 2.4); for (const x of [1, 6.8]) { f.dot(...P(x, 14.2), '#fff'); f.dot(...P(x + 1, 14.2), '#101018'); f.dot(...P(x + 1, 13.3), '#101018'); } B([4.6, 14.6], [5.6, 10.8], '#a06a54', 1.2);
  // And the moustache, which outranks him
  f.form([P(-1.6, 5.4), P(-0.6, 8.6), P(4, 10.4), P(5.2, 9.8), P(6.4, 10.4), P(10, 8.6), P(10.8, 5.4), P(8.4, 6), P(5.2, 7), P(1.6, 6)], '#16141e'); B([0.6, 8], [4, 9.2], '#4a4a64', 1); B([3, 4], [7.4, 4], '#7a4438', 1);
};
const heir = (f, n) => {
  const P = (x, y, q) => [n[0] + x, n[1] + y, q]; const B = (a, b, c, w = 1, bend = 0, clip) => f.brush(P(...a), P(...b), c, { w, bend, clip });
  const m = f.form([P(-7, 6), P(-7.6, 18), P(-3, 26), P(5, 26), P(9, 18), P(8.8, 9), P(6.6, 1.6), P(4, 0), P(-2, 2.6)], '#e4b490'); f.form([P(-8, 4), P(-8, 24), P(-3, 25), P(-2, 8), P(3, 0)], '#a87458', m);
  // The cowl: gold over the cheeks and ears, navy goggles, his hair left out because of course it is
  f.form([P(-8, 1), P(-8.6, 19), P(-3, 25.6), P(5, 25.6), P(9.6, 19), P(9.4, 9.6), P(4.4, 9), P(1, 6), P(0, 0)], '#f0b83a'); f.form([P(-9, 1), P(-9, 21), P(-4.4, 24), P(-3.6, 10), P(-2.4, 1)], '#a8701e'); B([7, 21], [8.6, 18], '#ffe49a', 1.4);
  f.form([P(-9, 12.2), P(-9, 16.4), P(-3, 17.4), P(-2, 19.4), P(3.4, 19), P(4.8, 17.6), P(6.2, 19), P(10.6, 19), P(11, 12.4), P(6.4, 10.4), P(4.6, 12), P(2, 10.2), P(-3, 11)], '#16223f');
  for (const [x, w] of [[1, 3], [7.6, 2.4]]) { f.form([P(x - w, 13), P(x - w, 17.2), P(x + w - 0.4, 17.4), P(x + w - 0.4, 13.2), P(x, 11.8)], '#f4fbff'); f.form([P(x - w, 13.6), P(x + w, 14), P(x + w - 0.6, 12), P(x, 11)], '#a8d4f4'); }
  const h = f.form([P(-7, 12), P(-11, 18), P(-10, 27), P(-13, 31), P(-6, 32.6), P(-4, 37), P(1, 33), P(6, 36.4), P(7.4, 31.4), P(12, 29.6), P(10.4, 24), P(8, 22), P(4, 24), P(0, 21.6), P(-4, 21), P(-5.6, 16)], '#12121c'); B([-8, 28], [2, 32], '#40425e', 1.6, 1.6, h); B([1, 28], [9, 27.4], '#2c2e46', 1.6, 1, h); B([-9, 22], [-7, 15], '#2c2e46', 1.4, 0, h);
  B([4, 4.4], [7.4, 5.2], '#8a4038', 1); f.dot(...P(8, 6), '#8a4038'); f.dot(...P(6.4, 8), '#c48a6a');
};
const NAVY = five('#24468c').map(hex); const NAVYF = five('#24468c', 0.35).map(hex); const PALE = five('#e6e8f0').map(hex); const PALEF = five('#c0c4d4', 0.16).map(hex);
for (let q = 0; q < 3; q++) {
  const s = [0, 7, 3][q];
  let r = dressed({ ...top('#dcdfe8'), ...legs('#d4d7e2'), ...skin('#c02a34'), SHOE: five('#b02430') }, { build: 1.34, bulk: 1.36, sleeves: [PALE, PALEF], hip: [0, 95], footN: [-9, 4], toeN: -0.9, footF: [8, 8], toeF: -0.8, handN: [-12, -44], bendN: 1, handF: [12, -44], bendF: -1, fist: true, nod: -0.06, headFn: sire }).img;
  // Grey down the flanks and over the hips, one hard line across the chest
  const over = (pts, c) => { const m = r.mask(pts); for (let i = 0; i < m.length; i++) if (m[i] && r.px[i * 4 + 3] && r.px[i * 4] > 110 && Math.abs(r.px[i * 4] - r.px[i * 4 + 2]) < 40) { const l = (r.px[i * 4] + r.px[i * 4 + 1] + r.px[i * 4 + 2]) / 660; r.px.set(hex(c).map((v) => Math.min(255, Math.round(v * l))), i * 4); } };
  over([[-17, 124], [-12, 112], [-12, 88], [-18, 88], [-22, 112]], '#6c7284'); over([[20, 122], [15, 112], [14, 88], [20, 88], [24, 112]], '#6c7284'); over([[-19, 92], [19, 92], [15, 78], [2, 70], [-14, 78]], '#5e6476');
  r.brush([-16, 93], [16, 93], '#343848', { w: 4 }); r.flat([[-3, 96], [6, 96], [6, 90], [-3, 90]], '#c02a34'); r.brush([-2, 95], [5, 95], '#ff8a84', { w: 1 });
  mark(r, 3, 126, 1.24, '#c02a34', '#f6f7fb');
  r.brush([-22, 145], [22, 144], '#c8283a', { w: 5, bend: -4 }); r.brush([-20, 146], [20, 145], '#ff7a7a', { w: 1.2, bend: -4 });
  r = behind(r, (u) => { const m = u.form([[-24, 147], [22, 147], [30, 100], [26 + s * 0.6, 50], [34 - s, 8], [12, 16 + s], [-8, 2 + s * 0.6], [-26 - s, 12], [-52 - s, 2 + s], [-44, 60], [-34, 110]], '#c02436'); u.form([[-24, 147], [-14, 100], [-16, 40], [-28 - s, 8], [-56 - s, 0], [-46, 70]], '#761226', m); u.form([[2, 120], [22, 100], [22, 40], [12, 12], [2, 30]], '#5a0c1e', m); u.brush([-28, 130], [-44 - s, 14], '#ee5a5e', { w: 2.4, bend: 5, clip: m }); u.brush([-20, 90], [-20 - s, 10], '#e0404e', { w: 1.8, bend: 3, clip: m }); u.brush([26, 110], [29 - s, 16], '#e0404e', { w: 2, bend: -3, clip: m }); });
  put(`sire${q}`, distance(r, { t: 0.05, rim: '#ffd8a8', from: 1 }), OX, OY);
}
for (const [n, p] of [['heir0', { hip: [0, 94], footN: [-14, 12], toeN: -0.9, footF: [8, 4], toeF: -0.6, handN: [-24, -34], bendN: 1, handF: [22, -34], bendF: -1 }], ['heir1', { hip: [0, 94], footN: [-8, 5], toeN: -0.9, footF: [12, 13], toeF: -0.7, handN: [-34, -10], bendN: 1, handF: [32, -8], bendF: -1, lean: 0.04 }], ['heir2', { hip: [-8, 92], lean: 0.5, footN: [-44, 34], toeN: -1.2, footF: [-34, 26], toeF: -1.2, handF: [38, 26], bendF: -1, handN: [-20, -30], bendN: 1, fist: true, nod: 0.3 }]]) {
  const r = dressed({ ...top('#f0b83a'), ...legs('#f0b83a'), ...skin('#1c2c50'), SHOE: five('#24468c') }, { build: 0.98, bulk: 1.04, sleeves: [NAVY, NAVYF], ...p, headFn: heir }).img;
  const c = Math.cos(p.lean ?? 0); const s = Math.sin(p.lean ?? 0); const T = (x, y) => [p.hip[0] + x * c + y * s, p.hip[1] + y * c - x * s];
  // Navy over the shoulders and down the ribs; gold holds the middle
  const tint = (pts, col) => { const m = r.mask(pts.map(([x, y]) => T(x, y))); const k = hex(col); for (let i = 0; i < m.length; i++) { const o = i * 4; if (!m[i] || !r.px[o + 3] || r.px[o] < r.px[o + 2] * 1.5 || r.px[o] < 60) continue; const l = (r.px[o] + r.px[o + 1]) / 424; r.px.set(k.map((v) => Math.min(255, Math.round(v * l))), o); } };
  tint([[-24, 50], [-13, 54], [-10, 44], [-11, 20], [-9, -6], [-20, -6]], '#2a52a4'); tint([[24, 50], [13, 54], [10, 44], [11, 20], [9, -6], [20, -6]], '#2a52a4');
  r.brush(T(-12, 0), T(12, 0), '#14203c', { w: 3.6 }); mark(r, ...T(1, 34), 1.12, '#14203c', '#fff2c4');
  put(n, distance(r, { t: 0.05, rim: '#ffd8a8', from: 1 }), OX, OY);
}
// ------------------------------------------------------------------ groceries
const egg = (f, n) => { const P = (x, y) => [n[0] + x, n[1] + y]; const m = f.form([P(-7, 4), P(-9, 17), P(-5, 28), P(4, 29), P(10, 20), P(9, 8), P(5, 0), P(-1, 0)], '#e8bc98'); f.form([P(-9, 4), P(-9, 26), P(-3, 27), P(-2, 8), P(2, 0)], '#9a6a50', m); f.form([P(1, 27), P(6, 26), P(7, 22), P(2, 23)], '#fff4e0', m); for (const x of [2.4, 7]) f.dot(...P(x, 14), '#141018'); f.brush(P(4, 6), P(8, 6), '#8a5040'); };
for (const [n, p] of [['errand0', { footN: [-10, 0], footF: [12, 0], handF: [9, -48], handN: [-6, -49] }], ['errand1', { footN: [9, 0], footF: [-9, 3], toeF: -0.4, handF: [5, -49], handN: [2, -49] }], ['errand2', { footN: [-13, 0], footF: [13, 0], handF: [40, 16], bendF: -1, fist: true, handN: [-7, -48], twist: -3 }]]) {
  let r = dressed({ ...top('#d8b83c'), ...legs('#cfae34'), ...skin('#b83028'), SHOE: five('#b83028') }, { build: 0.84, ...p, headFn: egg }).img;
  r.brush([-11, 95], [11, 95], '#2a2028', { w: 3 }); r.dot(1, 95, '#f0d890');
  const bx = { errand0: -8, errand1: 1, errand2: -10 }[n]; const b = r.form([[bx - 9, 84], [bx + 8, 84], [bx + 10, 58], [bx - 11, 58]], '#e8e8f0'); r.form([[bx - 9, 84], [bx - 3, 84], [bx - 4, 58], [bx - 12, 58]], '#a8a8bc', b); r.brush([bx + 4, 84], [bx + 13, 104], '#4aa05a', { w: 3, w1: 5 }); r.brush([bx + 1, 84], [bx + 5, 98], '#74c878', { w: 2 });
  r = behind(r, (u) => { const m = u.form([[-14, 145], [12, 145], [8, 80], [-6, 22], [-26, 26], [-30, 90]], '#d8d8e4'); u.form([[-14, 145], [-8, 90], [-18, 26], [-32, 60]], '#8e8ea6', m); });
  put(n, distance(r, { t: 0.08, rim: '#ffd8a8', from: 1 }), OX, OY);
}
// ------------------------------------------------------------------ two chemists' worth of poor decisions
{ const f = new Ink(190, 110, 95, 100); const E = (x, y, r, c) => f.flat(Array.from({ length: 18 }, (_, i) => [x + Math.cos((i / 18) * 6.283) * r, y + Math.sin((i / 18) * 6.283) * r]), c); const m = f.form([[-82, 14, 1], [-84, 40], [-80, 74], [-66, 80], [40, 80], [62, 74], [70, 52], [80, 40], [83, 14, 1]], '#c8bca4'); f.form([[-84, 14], [-84, 34], [82, 34], [82, 12]], '#a8987c', m); f.flat([[-84, 50], [76, 50], [80, 43], [-84, 42]], '#a8703c', m); f.flat([[-84, 41], [80, 41], [81, 37], [-84, 37]], '#5a7a4a', m); f.brush([-76, 78], [50, 78], '#fff4d8', { w: 2, clip: m }); f.flat([[50, 72], [64, 70], [72, 52], [52, 52]], '#2a3a4a'); f.brush([56, 69], [66, 55], '#b8d8e8', { w: 2 }); for (const [x, w] of [[-70, 26], [-34, 20]]) { f.flat([[x, 71], [x + w, 71], [x + w, 55], [x, 55]], '#3a3a44'); f.brush([x + 3, 68], [x + w - 4, 58], '#7a8a94', { w: 1.6 }); } f.flat([[2, 74], [22, 74], [22, 18], [2, 18]], '#d8ccb4'); f.flat([[3, 73], [5, 73], [5, 19], [3, 19]], '#8a7c64'); for (const [x, y] of [[-62, 26], [-20, 24], [44, 28]]) f.dot(x, y, '#3a2a20'); f.flat([[-40, 86], [-26, 86], [-26, 80], [-40, 80]], '#8a8478'); for (const x of [-52, 52]) { E(x, 14, 13, '#1a1418'); E(x, 14, 6, '#8a8890'); } put('van', distance(f, { t: 0.1, haze: [110, 60, 44], rim: '#ffd8a0' }), 95, 100); }
packAtlas('assets/grand', F, { width: 1536 });
