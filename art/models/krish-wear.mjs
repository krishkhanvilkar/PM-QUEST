// What the day does to a good shirt. Damage lives in body space, so it stays put as he moves.
import { hash2, fbm } from '../lib/noise.mjs';
import { SKIN, HENLEY, SLACK } from './krish-tones.mjs';

const MUD = [[58, 42, 32], [86, 64, 46], [112, 86, 62]];
const BLOOD = [[74, 14, 16], [118, 24, 24]];

/** Ragged tear: an irregular star of skin with a dark lip above and a light one below. */
function rip(f, at, x, y, rx, ry, seed, clip) {
  const pts = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const r = 0.55 + 0.75 * hash2(i, seed, 5);
    pts.push(at(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r));
  }
  const up = pts.map(([a, b]) => [a - 0.6, b + 1.2]);
  f.flat(up, HENLEY[0], clip);
  const m = f.flat(pts, SKIN[2], clip);
  f.flat(pts.map(([a, b]) => [a + 1.2, b - 1.4]), SKIN[3], m);
}

function soil(f, m, coord, amount, seed) {
  for (let i = 0; i < m.length; i++) {
    if (!m[i]) continue;
    const px = i % f.w;
    const py = (i / f.w) | 0;
    const [u, v] = coord(px - f.ox + 0.5, f.oy - py - 0.5);
    const n = fbm(u / 9, v / 7, seed, 3) + (hash2(Math.floor(u), Math.floor(v), seed) - 0.5) * 0.16;
    if (n < 0.74 - amount) continue;
    const lum = (f.px[i * 4] * 0.3 + f.px[i * 4 + 1] * 0.6 + f.px[i * 4 + 2] * 0.1) / 200;
    const c = MUD[lum > 0.66 ? 2 : lum > 0.36 ? 1 : 0];
    const t = n > 0.84 - amount ? 0.78 : 0.45;
    for (let k = 0; k < 3; k++) f.px[i * 4 + k] += (c[k] - f.px[i * 4 + k]) * t;
  }
}

export function wornCloth(f, m, P, c, s) {
  const inv = (x, y) => { const a = x - P.hip[0]; const b = y - P.hip[1]; return [a * c - b * s, a * s + b * c]; };
  const T = (w, l) => [P.hip[0] + w * c + l * s, P.hip[1] + l * c - w * s];
  soil(f, m, inv, [0, 0.13, 0.2, 0.27][P.wear], 11);
  if (P.wear >= 2) {
    rip(f, T, -9, 26, 5, 3.4, 2, m);
    rip(f, T, 13, 38, 3.4, 4.4, 5, m);
    rip(f, T, 6, 9, 4.4, 2.6, 8, m);
  }
  if (P.wear >= 3) {
    rip(f, T, 9, 22, 6.4, 5, 12, m);
    rip(f, T, -13, 41, 4, 3, 15, m);
    rip(f, T, -5, 5, 5, 6, 18, m);
    f.flat([T(4, 25), T(12, 20), T(11, 18.6), T(4, 23)], BLOOD[1], m);
  }
}

export function wornLimb(f, L, m, wear, far, kind) {
  // Limb space from the nearest point on the centre line; coarse but steady from frame to frame
  const line = Array.from({ length: 25 }, (_, i) => L.at(i / 24));
  const coord = (x, y) => { let b = 0; let bd = 1e9; line.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); return [Math.sqrt(bd) * 1.2 + (far ? 40 : 0), b * 3.6]; };
  soil(f, m, coord, ([0, 0.1, 0.17, 0.25][wear]) * (kind === 'leg' ? 1 : 0.8), kind === 'leg' ? 21 : 31);
  if (wear < 2) return;
  const at = (v, t) => L.pt(t / 100, v / 10);
  if (kind === 'leg') { if (!far) tearLeg(f, at, 1, 51, 5, 3.4, 4, m); if (wear > 2) tearLeg(f, at, 2, far ? 34 : 24, 5, 3, 9, m); } else { rip(f, at, 2, far ? 30 : 24, 6, 5, 6, m); if (wear > 2) rip(f, at, -1, 47, 7, 4, 7, m); }
}

function tearLeg(f, at, x, y, rx, ry, seed, m) {
  rip(f, at, x, y, rx, ry, seed, m);
  for (let i = 0; i < 3; i++) f.brush(at(x - 5, y - 2 + i * 1.8), at(x + 5, y - 2.4 + i * 1.8), SLACK[3], { clip: m });
}

export function bruise(f, T, P) {
  const p = T(6.2 + P.headX, 65 + P.headY);
  f.dot(p[0], p[1], BLOOD[1]);
  f.dot(p[0], p[1] - 1, BLOOD[1]);
  if (P.wear > 2) { f.dot(p[0] - 1, p[1] - 2, BLOOD[0]); f.dot(T(4, 58)[0], T(4, 58)[1], BLOOD[1]); }
}
