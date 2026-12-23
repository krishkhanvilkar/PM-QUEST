// The opening. An elevated station in the rain, a train that is having a bad night, and a hand.
import { Scene, L, fbm, noise2, hash2, rng, clamp, corrugated, tiles } from '../lib/scene.mjs';
import { neon, bulbs, plant, cables } from '../lib/street.mjs';
import { packAtlas } from '../lib/atlas.mjs';
import { portrait } from '../models/portrait.mjs';
import { letters } from '../lib/letters.mjs';
import { Ink, hex } from '../lib/ink.mjs';
import { bayer } from '../lib/image.mjs';

const H = 620;
const vary = (c, t) => c.map((v) => v * t);

function station() {
  const W = 2000;
  const s = new Scene(W, H);
  s.loop = true;
  // Low wall at the back edge, so the train runs behind it
  s.slab(0, 474, W, 26, tiles('#4a4a5c', { s: 13, seed: 3 }), { cast: 0 });
  s.slab(0, 468, W, 6, '#c8a83a', { cast: 4 });
  // Canopy: tin roof with a cut edge, on iron pillars
  s.box(0, 60, W, 42, (x, y, a, b) => (b > 30 + 8 * Math.abs(((x % 40) / 20) - 1) ? null : vary(corrugated('#3a4a58', { p: 10, seed: 4 })(x, y), 1.1 - b / 60)));
  s.slab(0, 54, W, 9, '#4a5a68', { cast: 8 });
  for (let k = 0; k < 5; k++) {
    const x = 120 + k * 400;
    s.box(x, 96, 18, 404, (X, Y, a) => vary(L('#3e5064'), [0.35, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.6, 1.8, 1.4, 1, 0.8, 0.7, 0.6, 0.5][a] * (0.75 + 0.4 * fbm(X / 6, Y / 30, 4, 3))));
    for (const y of [110, 300, 470]) s.slab(x - 5, y, 28, 9, '#5a6e84', { cast: 5 });
    for (const d of [-1, 1]) for (let i = 0; i < 56; i++) { const y = 100 + 56 * (1 - Math.sqrt(Math.max(0, 1 - ((56 - i) / 56) ** 2))) ** 0 * (1 - i / 56) ** 2; s.box(x + 9 + d * (9 + i) - 2, y, 4, 4, '#4a6078'); }
    s.slab(x - 26, 452, 70, 8, '#8a5a34', { cast: 6 });
    for (const q of [-22, 38]) s.box(x + q, 460, 5, 40, '#23262f');
  }
  for (let x = 220; x < W; x += 200) { s.box(x, 92, 2, 50, '#14161e'); s.box(x - 17, 142, 36, 6, (X, Y, a, b) => (a < 10 - b * 2 || a > 25 + b * 2 ? null : L('#2c4a44'))); s.box(x - 9, 148, 20, 3, '#fff0c8', 2.6); s.light(x + 1, 150, 330, '#ffc878', 1.2, { down: true, glow: 40 }); }
  // Boards
  s.slab(560, 158, 230, 58, '#0c0f16', { cast: 0 });
  s.box(590, 100, 3, 58, '#14161e').box(756, 100, 3, 58, '#14161e');
  letters(s, 576, 168, 'NEXT TRAIN', 2, '#ffb030', 1.7);
  letters(s, 722, 168, 'LATE', 2, '#ff5a3a', 1.8);
  letters(s, 576, 194, 'MIND THE FUNDING', 1, '#ffb030', 1.2);
  s.light(676, 186, 130, '#ffb030', 0.7, { glow: 90 });
  s.slab(1180, 164, 250, 50, '#1c3a78', { cast: 0 });
  s.box(1186, 170, 238, 38, '#e8e4d8');
  letters(s, 1212, 182, 'KHALI PET ROAD', 2, '#1c2a58');
  s.box(1210, 100, 3, 64, '#14161e').box(1396, 100, 3, 64, '#14161e');
  // Tea trolley, and a weighing machine that also tells your fortune
  s.slab(1640, 392, 96, 82, '#a8322c', { cast: 0 });
  s.box(1648, 400, 80, 32, '#f0e0b8');
  letters(s, 1662, 409, 'CHAI', 2, '#7a1812');
  s.disc(1672, 380, 14, 12, (X, Y, a, b) => vary(L('#c8ccd4'), 0.35 + 0.7 * clamp(a * 0.5 - b + 0.3)));
  for (let i = 0; i < 4; i++) s.box(1696 + i * 9, 383, 6, 9, '#c87a3a');
  for (const x of [1658, 1718]) s.disc(x, 486, 12, 12, '#14161c');
  s.light(1688, 380, 90, '#ffb060', 0.8);
  s.slab(330, 330, 62, 170, '#8a2a5a', { cast: 0 });
  s.disc(361, 366, 24, 24, '#f0e8d8', 0.8).line(361, 366, 374, 352, '#c8281e', { w: 2 }).box(338, 402, 46, 26, '#1a0c14');
  letters(s, 346, 411, 'HEAVY', 1, '#ff9ad0', 1.6);
  neon(s, 338, 312, 'FORTUNE', '#ff5ab0', { k: 1, r: 50, i: 0.6 });
  s.light(361, 366, 90, '#ff9ad0', 0.7, { glow: 40 });
  bulbs(s, 0, 110, W, 110, { n: 50, sag: 14, r: 34, i: 0.35 });
  cables(s, 0, 36, W, 30, 5, 8);
  for (let k = 0; k < 4; k++) plant(s, 250 + k * 470, 470, { seed: k + 4, h: 26, r: 14 });
  return { img: s.bake({ ambient: [0.13, 0.16, 0.3], top: [0.12, 0.15, 0.3], steps: 26 }), glows: s.glows };
}

function coach(torn) {
  const w = 640;
  const s = new Scene(w, 268);
  const cut = (y) => (torn ? 470 + 44 * noise2(y / 9, 3, 5) + 30 * Math.sin(y / 21) - (y < 75 ? 120 - y * 1.6 : 0) : w - 5);
  const steel = L('#8a90a4');
  s.box(4, 6, w - 8, 236, (x, y, a, b) => { if (x > cut(y) || (a < 10 && b < 10 - a)) return null; const v = b < 3 ? 1.9 : b < 26 ? 1 - b / 60 : b % 14 < 2 && b > 140 ? 0.55 : 0.82; return vary(b > 138 && b < 176 ? L('#7a2432') : steel, v * (0.72 + 0.45 * fbm(x / 60, y / 13, 4, 4)) * (Math.abs(x - cut(y)) < 5 ? 0.3 : 1)); });
  // The open end: seats, light, nobody
  if (torn) s.box(330, 34, 230, 196, (x, y, a, b) => { if (x < cut(y) - 70 || x > cut(y) + 6) return null; const seat = b > 128 && b < 150; return vary(L(seat ? '#c87a2a' : b > 186 ? '#4a4450' : '#ffdf9a'), (0.7 - b / 660) * (x > cut(y) - 2 ? 0.2 : 1)); }, 0.8);
  const R = rng(torn ? 4 : 9);
  for (let i = 0; i < 9; i++) {
    const x = 24 + i * 68;
    if (torn && x + 52 > cut(80) - 60) continue;
    if (i % 4 === 2) { s.slab(x - 2, 34, 56, 200, '#6a7088', { cast: 0 }); s.box(x + 25, 34, 2, 200, '#20222e'); for (const q of [4, 32]) s.box(x + q, 46, 18, 66, '#ffdf9a', 0.95); continue; }
    s.dim(x - 4, 42, 60, 78, 0.5);
    const who = R();
    s.box(x, 46, 52, 70, (X, Y, a, b) => { if (b < 13 && a % 13 < 2) return [0.03, 0.02, 0.02]; const cx = 18 + who * 16; if (who > 0.3 && (Math.hypot((a - cx) / 8, (b - 30) / 10) < 1 || (b > 42 && Math.abs(a - cx) < 15))) return [0.025, 0.018, 0.03]; return vary(L('#ffdf9a'), 0.5 + 0.35 * (b / 70)); }, 1.15);
    s.box(x, 80, 52, 2, '#4a4e60');
  }
  s.box(4, 236, torn ? 440 : w - 8, 12, '#1a1c26');
  for (const x of torn ? [70, 130, 360, 420] : [70, 130, 500, 560]) s.disc(x, 250, 16, 15, (X, Y, a, b) => L(Math.hypot(a, b) > 0.7 ? '#4a4e5c' : '#1c1e28'));
  letters(s, 262, 151, 'THE LAST LOCAL', 2, '#f0d8a0', 0.2);
  return s.bake({ ambient: [0.34, 0.36, 0.55], top: [0.5, 0.5, 0.75], steps: 26 });
}

const tipOf = ([, , c, d, e, q]) => [c * 0.4 + e * 0.6, d * 0.45 + q * 0.55];
function finger(F) {
  const [a, b, c, d] = F;
  const [tx, ty] = tipOf(F);
  const A = [];
  const B = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20; const x = (1 - t) ** 2 * a + 2 * t * (1 - t) * (c + (c - a) * 0.3) + t * t * tx; const y = (1 - t) ** 2 * b + 2 * t * (1 - t) * d + t * t * ty; const w = 27 - 10 * t + 4 * Math.sin(t * 9); A.push([x - w, y]); B.push([x + w, y]); }
  return [...A, ...B.reverse()];
}

/** A hand the size of a bus. */
function claw() {
  const f = new Ink(420, 420, 210, 60);
  const K = ['#0b0d1e', '#151a34', '#222848', '#343b64', '#565e90'].map(hex);
  const masks = [f.form([[-60, 60, 1], [-66, 0], [-74, -60], [-96, -110], [-90, -160], [-40, -186], [30, -190], [84, -164], [94, -110], [70, -56], [66, 0], [64, 60, 1]], K[1])];
  for (const F of [[-78, -120, -132, -220, -96, -318], [-34, -170, -58, -262, -22, -346], [26, -176, 34, -268, 56, -344], [78, -126, 122, -214, 118, -306]]) {
    const [tx, ty] = tipOf(F);
    f.flat([[tx - 13, ty + 8], [tx + 13, ty + 8], [F[4] + 3, F[5]], [F[4] - 2, F[5] - 2]], hex('#b8b0b8'));
    f.brush([tx + 4, ty], [F[4], F[5]], hex('#f4ece4'), { w: 4, w1: 1 });
    masks.push(f.flat(finger(F), K[1]));
  }
  for (const m of masks) for (let i = 0; i < m.length; i++) if (m[i]) {
    const x = i % f.w;
    const y = Math.floor(i / f.w);
    const wavy = y + 4 * Math.sin(x / 13);
    const row = Math.floor(wavy / 8);
    const u = x + (row & 1) * 6;
    const sy = ((wavy % 8) + 8) % 8;
    const sx = u % 12;
    let v = 1.2 + (fbm(x / 40, y / 50, 4, 4) - 0.5) * 3 + (sy < 1.3 || sx < 1.3 ? -0.9 : sy < 3 && sx > 6 ? 0.8 : 0.1) * (0.6 + 0.7 * hash2(Math.floor(u / 12), row, 3));
    for (const d of [3, 8]) if (!m[i + d]) v += 0.9;
    if (!m[i - 3]) v -= 0.8;
    f.set(x, y, K[clamp(Math.round(v + (bayer(x, y) - 0.5) * 0.7), 0, 4)]);
  }
  return f;
}

const one = (name, img, ox, oy) => ({ name, img, ox, oy });
export const LAYERS = {
  station,
  train: () => { packAtlas('assets/night/train', [one('coach', coach(false), 0, 262), one('wreck', coach(true), 0, 262), one('claw', claw(), 210, 60)], { width: 1300 }); },
  face: () => {
    const o = { w: 560, h: 470, hx: 262, hy: 262 };
    const looks = { suit: { outfit: 'suit', lid: 0.25 }, blink: { outfit: 'suit', lid: 1 }, smirk: { outfit: 'suit', lid: 0.35, smirk: 1 }, henley: { outfit: 'henley', lid: 0.3, smirk: 1 }, aside0: { outfit: 'henley', lid: 0.18, look: -3 }, asideblink: { outfit: 'henley', lid: 1 }, aside: { outfit: 'henley', lid: 0.24, look: -3, smirk: 1.4 } };
    packAtlas('assets/night/face', Object.entries(looks).map(([n, p]) => one(n, portrait(2.05, { ...o, ...p }), 280, 470)), { width: 1130 });
  },
};
