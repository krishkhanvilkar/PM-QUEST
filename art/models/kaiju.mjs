// A mountain that walks. Mostly shadow: hide like cooled lava, a rim of moon on one side and the
// burning city on the other, a ridge of broken plates down the spine.
import { Ink, hex } from '../lib/ink.mjs';
import { bayer } from '../lib/image.mjs';
import { fbm, hash2, clamp } from '../lib/noise.mjs';

const HIDE = ['#0b0d1e', '#141830', '#1f2444', '#2f355c', '#4a5282'].map(hex);
const WARM = ['#3a1c2c', '#6a2c34', '#a8483a'].map(hex);

const OUT = [[-112, 268, 1], [-116, 280], [-104, 292], [-84, 302], [-60, 304], [-40, 296], [-20, 290], [6, 272], [30, 242], [48, 204], [58, 160], [70, 112], [92, 74], [130, 44], [184, 24], [214, 26, 1], [190, 6], [130, 4], [96, 14], [84, -12, 1], [22, -12, 1], [20, 26], [2, 54], [-20, 30], [-22, -12, 1], [-86, -12, 1], [-80, 40], [-84, 84], [-74, 124], [-66, 160], [-70, 200], [-68, 226], [-74, 240], [-92, 244], [-108, 246, 1], [-86, 254], [-84, 260], [-98, 262]];
const SPINE = [[-46, 300, 16, 1.5], [-30, 296, 26, 1.35], [-10, 286, 44, 1.2], [14, 264, 64, 1.02], [36, 232, 76, 0.88], [52, 190, 66, 0.72], [62, 146, 50, 0.6], [78, 104, 36, 0.6], [100, 70, 25, 0.75], [130, 46, 18, 1], [160, 32, 12, 1.2]];

/** A plate like a torn maple leaf: one tall point, several lesser ones. */
function plate(x, y, h, a, seed) {
  const pts = [];
  const n = [[-0.5, 0], [-0.62, 0.34], [-0.36, 0.36], [-0.5, 0.66], [-0.22, 0.62], [-0.04, 1.06], [0.16, 0.66], [0.42, 0.74], [0.34, 0.44], [0.62, 0.36], [0.5, 0]];
  const c = Math.cos(a - Math.PI / 2);
  const s = Math.sin(a - Math.PI / 2);
  n.forEach(([u, v], i) => { const j = 1 + 0.16 * (hash2(i, seed, 3) - 0.5); const px = u * h * 0.72 * j; const py = v * h * j - 8; pts.push([x + px * c - py * s, y + px * s + py * c]); });
  return pts;
}

export function kaiju(lit) {
  const f = new Ink(440, 400, 200, 386);
  if (lit) {
    SPINE.forEach(([x, y, h, a], i) => { const m = f.flat(plate(x, y, h, a, i), '#a01c8a'); for (const [k, c] of [[0.84, '#ee3ab4'], [0.62, '#ff8ad8'], [0.36, '#fff0fa']]) f.flat(plate(x, y, h * k, a, i), c, m); });
    f.brush([-96, 276], [-88, 278], '#fff0fa', { w: 4 });
    for (let i = 0; i < 4; i++) f.brush([-62 + i * 9, 262 - i * 3], [-58 + i * 9, 238 - i * 3], '#ff6ac8', { w: 2.4, w1: 1, bend: 3 });
    return { img: f, ox: 200, oy: 386 };
  }
  // Far row of plates, then near row
  SPINE.forEach(([x, y, h, a], i) => f.flat(plate(x - 7, y + 7, h * 0.86, a + 0.16, i + 20), HIDE[0]));
  SPINE.forEach(([x, y, h, a], i) => { const m = f.flat(plate(x, y, h, a, i), HIDE[1]); f.flat(plate(x + 2, y - 2, h * 0.8, a - 0.1, i), HIDE[2], m); for (let k = -2; k < 3; k++) { const b = a + k * 0.26; f.brush([x, y], [x + Math.cos(b) * h * 0.86, y + Math.sin(b) * h * 0.86], HIDE[k > 0 ? 1 : 3], { clip: m }); } });
  const m = f.form(OUT, HIDE[1]);
  // Hide: overlapping scutes, lit from the upper right by the moon and from below left by fire
  const big = (x, y) => fbm(x / 46, y / 58, 5, 4);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (!m[y * f.w + x]) continue;
    const X = x - 200;
    const Y = 386 - y;
    const inside = (dx, dy) => { const q = (y + dy) * f.w + x + dx; return m[q] ? 1 : 0; };
    const row = Math.floor((Y + 5 * Math.sin(X / 17)) / 7);
    const u = X + (row & 1) * 5 + 3 * hash2(row, 2, 8);
    const col = Math.floor(u / 10);
    const sy = (((Y + 5 * Math.sin(X / 17)) % 7) + 7) % 7;
    const sx = ((u % 10) + 10) % 10;
    const scale = sy < 1.2 || sx < 1.2 ? -0.9 : sy > 5 && sx > 4 ? 0.9 : 0.1;
    let v = 1.1 + (big(X, Y) - 0.5) * 3 + scale * (0.5 + 0.8 * hash2(col, row, 5));
    const edge = [3, 8, 16].reduce((n, d) => n + (inside(d, -Math.round(d * 0.7)) ? 0 : 1), 0);
    v += edge * 0.75;
    const under = [3, 9].reduce((n, d) => n + (inside(-d, 2) ? 0 : 1), 0);
    const t = v + (bayer(x, y) - 0.5) * 0.7;
    let c = HIDE[clamp(Math.round(t), 0, 4)];
    if (under && Y < 300 && t > 0.4) c = WARM[clamp(under - 1 + (hash2(col, row, 9) > 0.6 ? 1 : 0), 0, 2)];
    f.set(x, y, c);
  }
  // Ribbed throat and chest
  for (let i = 0; i < 17; i++) f.brush([-72 + i * 0.6, 226 - i * 11.6], [-34 + i * 1.4, 216 - i * 11.8], HIDE[0], { w: 1.8, bend: -4, clip: m });
  // The near thigh, folded over the far one
  const th = f.form([[-26, 96], [10, 110], [46, 92], [62, 50], [58, 16], [70, -12, 1], [18, -12, 1], [22, 26], [2, 50]], HIDE[1], m);
  for (let i = 0; i < 90; i++) { const x = -20 + hash2(i, 1, 4) * 84; const y = -8 + hash2(i, 2, 4) * 112; f.brush([x, y], [x + 7, y + 2], HIDE[hash2(i, 3, 4) > 0.5 ? 2 : 0], { w: 1.4, bend: 1, clip: th }); }
  f.brush([42, 96], [60, 40], HIDE[4], { w: 2.4, w1: 1, bend: 3, clip: th });
  // Arms: short, corded, clawed
  for (const [x, y, k] of [[-52, 196, 1], [-38, 186, 2]]) {
    f.brush([x + 8, y + 6], [x - 26, y - 22], HIDE[k], { w: 22, w1: 14, bend: 4 });
    f.brush([x - 26, y - 22], [x - 58, y - 8], HIDE[k], { w: 13, w1: 9, bend: -3 });
    f.brush([x + 4, y + 12], [x - 22, y - 14], HIDE[k + 2], { w: 1.6, bend: 4 });
    for (const d of [-8, -2, 4, 9]) f.brush([x - 57, y - 8 + d * 0.5], [x - 74, y - 12 + d * 1.4], hex(k > 1 ? '#a8a4b8' : '#6a688a'), { w: 3.4, w1: 1, bend: 1.4 });
  }
  // The face: heavy brow, small bright eye, a mouth that is mostly teeth
  f.flat([[-108, 260], [-84, 258], [-66, 262], [-72, 254], [-104, 250]], hex('#2a0c14'));
  for (let i = 0; i < 9; i++) { f.brush([-108 + i * 4.4, 262], [-107 + i * 4.4, 257], hex('#d8d2c0'), { w: 2.2, w1: 1 }); if (i < 8) f.brush([-103 + i * 4.2, 250.6], [-102 + i * 4.2, 255], hex('#b8b0a8'), { w: 2, w1: 1 }); }
  f.brush([-104, 290], [-74, 284], HIDE[0], { w: 6, bend: -2 });
  f.brush([-104, 292], [-72, 296], HIDE[4], { w: 2, bend: 2, clip: m });
  f.flat([[-94, 283], [-84, 284.6], [-83, 280.6], [-90, 279.6]], hex('#ffb040'));
  f.brush([-90, 283.6], [-88, 280], hex('#1a0404'), { w: 2 });
  f.dot(-110, 280, HIDE[0]); f.dot(-109, 280, HIDE[0]);
  return { img: f, ox: 200, oy: 386 };
}
