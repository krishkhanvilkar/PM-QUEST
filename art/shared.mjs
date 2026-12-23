// Sprites every universe uses: explosions, pickups and the background guests.
import { Img } from './lib/image.mjs';
import { fbm, noise2, hash2, clamp, smooth, rng, L, hex, bayer } from './lib/scene.mjs';
import { sprite, round } from './lib/paintbox.mjs';
import { Ink, reach, spline } from './lib/ink.mjs';
import { packAtlas } from './lib/atlas.mjs';
import { kaiju } from './models/kaiju.mjs';

const FIRE = ['#1c1218', '#3a2024', '#6e2c22', '#b8441e', '#ee7a22', '#ffb43c', '#ffe48a', '#fffbe6'].map(hex);
const SMOKE = ['#17161e', '#25232e', '#383542', '#514c58', '#6e6672'].map(hex);

export function fx() {
  const out = [];
  for (let n = 0; n < 12; n++) {
    const s = 190;
    const im = new Img(s, s);
    const u = n / 11;
    const R = 26 + 62 * Math.sqrt(u);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const dx = x - s / 2;
      const dy = y - s / 2 + u * u * 22;
      const a = Math.atan2(dy, dx);
      const d = Math.hypot(dx, dy) / R;
      const q = fbm(dx / 21 + 7, dy / 21 + n * 0.35, 4, 5);
      const edge = 0.62 + 0.62 * fbm(Math.cos(a) * 2.1 + 5, Math.sin(a) * 2.1 + n * 0.12, 9, 4);
      const v = edge - d + (q - 0.5) * 0.9;
      if (v < 0) continue;
      const hole = u > 0.42 ? smooth(0.42, 1, u) * 1.15 - q * 0.75 - v * 0.2 : 0;
      if (hole > 0.12) continue;
      const heat = clamp((1.16 - u * 1.55) + v * 0.65 + (q - 0.5) * 0.8);
      const t = heat * 8 + (bayer(x, y) - 0.5) * 0.8;
      const c = heat > 0.28 ? FIRE[clamp(Math.floor(t), 0, 7)] : SMOKE[clamp(Math.floor((q * 1.3 - dy / 300) * 5), 0, 4)];
      im.set(x, y, c);
    }
    out.push({ name: `boom${n}`, img: im, ox: s / 2, oy: s / 2 });
  }
  packAtlas('assets/fx', out, { width: 1024 });
}

export function items() {
  const P = (w, h, f) => ({ img: sprite(w, h, f), ox: w / 2, oy: h / 2 });
  const crate = (c, icon) => P(46, 38, (s) => { s.box(2, 6, 42, 28, round('#39424f', 42, 28)); s.box(2, 6, 42, 3, '#8b97a8').box(2, 31, 42, 3, '#1c222b').box(6, 10, 34, 20, '#10151c'); icon(s, L(c)); s.box(0, 10, 3, 20, c, 1.4).box(43, 10, 3, 20, c, 1.4); });
  const E = 1.7;
  const list = [
    ['page', P(24, 28, (s) => { s.box(3, 2, 18, 24, '#efe6d0'); s.box(15, 2, 6, 6, '#b8a884'); for (const [y, w] of [[8, 9], [12, 12], [15, 11], [18, 12], [21, 7]]) s.box(6, y, w, 1, '#5a5a78'); })],
    ['chai', P(30, 34, (s) => { s.box(7, 9, 16, 21, (X, Y, a, b) => (a < b * 0.12 || a > 15 - b * 0.12 ? null : L(b < 4 ? '#cfe0e8' : b < 6 ? '#e8c89a' : '#b8682c').map((v) => v * (a % 4 === 0 ? 1.5 : 0.95)))); s.box(8, 30, 14, 2, '#8a98a4'); for (const x of [11, 16]) for (let j = 0; j < 7; j++) s.box(x + Math.round(Math.sin(j)), 1 + j, 1, 1, '#f0f0f0', 0.5); })],
    ['shirt', P(44, 40, (s) => { const k = L('#eab53c'); const f = (X, Y, a, b) => k.map((v) => v * (0.75 + 0.35 * noise2(X / 5, Y / 7, 3))); s.box(12, 6, 20, 30, f); s.box(4, 7, 9, 13, f); s.box(31, 7, 9, 13, f); s.box(18, 6, 8, 4, '#5a3a14'); s.box(21, 9, 2, 9, '#7a5018'); s.box(21, 11, 2, 1, '#fff').box(21, 14, 2, 1, '#fff'); })],
    ['pivot', crate('#ffd24a', (s) => { for (const [d, e] of [[-6, 0], [0, 0], [6, 0]]) s.line(14, 20, 32, 20 + d, '#ffd24a', { w: 2, e: E }); })],
    ['first', crate('#ff7ad0', (s) => { s.box(11, 18, 24, 4, '#ff7ad0', E).box(11, 19, 24, 2, '#ffffff', E); })],
    ['ship', crate('#ff8a3a', (s) => { s.box(14, 17, 14, 7, '#ff8a3a', E).box(28, 18, 3, 5, '#fff0c8', E).box(31, 19, 2, 3, '#fff0c8', E).box(12, 14, 4, 13, '#c8501c', E); })],
  ];
  packAtlas('assets/items', list.map(([name, q]) => ({ name, ...q })), { width: 256 });
}

// ------------------------------------------------------------------ background guests, as silhouettes
const pal = (...c) => c.map(hex);
const FAR = pal('#1a1c38', '#262a4c', '#343a62', '#5a5c88');
const NEAR = pal('#0b0d1c', '#151930', '#262c4a', '#565c84');

function person(f, x, y, h, { lean = 0, stride = 0, k = NEAR, coat = 0, arms = [0.3, -0.3], hair = 0, back = 0 } = {}) {
  const u = h / 50;
  const c = Math.cos(lean);
  const s = Math.sin(lean);
  const hip = [x, y + 24 * u];
  const T = (a, b) => [hip[0] + (a * c + b * s) * u, hip[1] + (b * c - a * s) * u];
  for (const q of [-1, 1]) f.brush(hip, [x + q * stride * 9 * u + back * u, y], k[q < 0 ? 0 : 1], { w: 5 * u, w1: 3 * u });
  if (coat) f.flat([T(-5, 16), T(5, 16), [hip[0] + (6 + coat * 2) * u, y + 6 * u], [hip[0] - (6 + coat * 7) * u, y + 5 * u]], k[1]);
  f.flat([T(-6, 18), T(6, 18), T(4, 0), T(-4, 0)], k[1]);
  arms.forEach((a, i) => f.brush(T(i ? 5 : -5, 17), [T(i ? 5 : -5, 17)[0] + Math.sin(a) * 15 * u, T(0, 17)[1] - Math.cos(a) * 15 * u], k[i ? 2 : 0], { w: 3 * u, w1: 2 * u }));
  const q = T(0.6, 23.5);
  f.form([[q[0] - 3 * u, q[1]], [q[0], q[1] + 4 * u], [q[0] + 3 * u, q[1]], [q[0], q[1] - 4 * u]], k[2]);
  if (hair) for (let i = 0; i < 7; i++) { const a = -0.4 + (i / 6) * 3.9; f.brush([q[0] - u, q[1] + u], [q[0] - u + Math.cos(a) * hair * u, q[1] + u + Math.sin(a) * hair * u], pal('#7a90c0')[0], { w: 2.4 * u, w1: 1 }); }
  f.brush(T(5, 17), T(4, 2), k[3], { w: 1 });
}

export function cameo() {
  const F = [];
  const ink = (name, w, h, ox, oy, fn) => { const f = new Ink(w, h, ox, oy); fn(f); F.push({ name, img: f, ox, oy }); };
  const spr = (name, w, h, ox, oy, fn, o) => F.push({ name, img: sprite(w, h, fn, o), ox, oy });
  F.push({ name: 'kaiju', ...kaiju(false) }, { name: 'kaijulit', ...kaiju(true) });
  spr('saucer', 104, 40, 52, 22, (s) => { s.disc(52, 14, 21, 13, (X, Y, a, b) => L('#8ae0c8').map((v) => v * (0.4 + 0.5 * (a - b)))); s.disc(52, 23, 50, 9, (X, Y, a, b) => L('#9aa4c0').map((v) => v * (0.75 - b * 0.7 + a * 0.2))); s.disc(52, 28, 26, 6, '#2c3350'); });
  spr('cow', 34, 26, 17, 13, (s) => { s.box(6, 8, 19, 10, '#e8e4da').box(9, 9, 5, 4, '#1a1620').box(17, 12, 6, 5, '#1a1620').box(24, 5, 7, 7, '#e8e4da').box(29, 9, 3, 3, '#e8a8a0').box(24, 3, 2, 2, '#c8b89a').box(26, 6, 1, 1, '#000'); for (const x of [7, 11, 19, 22]) s.box(x, 18, 2, 6, '#d8d0c0'); s.box(3, 8, 3, 1, '#e8e4da').box(16, 18, 4, 2, '#e8a8a0'); });
  spr('taxi', 74, 32, 37, 26, (s) => { s.box(17, 2, 38, 13, (X, Y, a, b) => (a < 7 - b || a > 31 + b * 0.5 ? null : L('#f0b820'))); s.box(24, 5, 12, 9, '#9ad8f0', 0.35).box(38, 5, 12, 9, '#9ad8f0', 0.35); s.box(3, 14, 68, 10, '#15151c'); s.box(3, 14, 68, 2, '#4a4a58'); s.box(3, 22, 68, 2, '#f0b820'); s.box(32, 0, 9, 3, '#fff0b0', 1.4); s.box(68, 16, 4, 4, '#fff6d8', 2).box(2, 16, 3, 4, '#ff3a3a', 1.6); s.box(12, 24, 14, 3, '#58c8ff', 1.6).box(46, 24, 14, 3, '#58c8ff', 1.6); });
  spr('jet', 46, 18, 23, 9, (s) => { for (let i = 0; i < 44; i++) s.box(1 + i, 8 - Math.min(3, (44 - i) / 6), 1, Math.max(1, Math.min(6, (44 - i) / 3)), '#454c6a'); s.box(5, 1, 7, 7, '#3a4060').box(14, 10, 13, 3, '#2c3150').box(32, 5, 7, 2, '#9ad8f0', 0.6); }, { ambient: [0.4, 0.4, 0.6] });
  spr('timecar', 78, 26, 39, 20, (s) => { s.box(2, 9, 74, 8, (X, Y, a, b) => (a < 4 - b / 2 || a > 73 - (8 - b) * 0.9 ? null : L('#a8b0bc').map((v) => v * (1.3 - b * 0.1)))); s.box(22, 2, 34, 8, (X, Y, a, b) => (a < 11 - b * 1.4 || a > 20 + b * 1.7 ? null : L('#26304a'))); s.box(4, 3, 14, 6, '#5a6070').box(2, 13, 74, 1, '#4ac8ff', 2); for (const x of [15, 60]) { s.disc(x, 18, 6, 5, '#14141a'); s.disc(x, 18, 2, 2, '#4ac8ff', 1.8); } });
  const body = (name, len, end) => spr(name, len, 42, 0, 38, (s) => { s.box(0, 4, len, 30, (X, Y, a, b) => (end && a < 9 - b * 0.3 ? null : L(b < 9 ? '#8a7f9a' : b < 21 ? '#c8bcae' : '#7a3a4a').map((v) => v * (0.55 + 0.3 * (1 - b / 30))))); s.box(0, 2, len, 3, '#3a3d58'); for (let x = end ? 18 : 8; x < len - 14; x += 19) s.box(x, 10, 13, 10, '#ffdf9a', 1); s.box(len - 3, 4, 3, 32, '#1a1c30'); for (let x = 14; x < len - 20; x += 44) s.box(x, 34, 26, 4, '#14162a'); if (end) s.box(2, 24, 3, 4, '#fff6d0', 2.4); }, { ambient: [0.36, 0.36, 0.52], key: [0.5, 0.46, 0.5] });
  body('coach', 194, false); body('engine', 194, true);
  ink('perch', 74, 80, 37, 78, (f) => { f.flat([[-37, 0], [37, 0], [37, 24], [-37, 24]], NEAR[1]); f.brush([-36, 24], [36, 24], NEAR[3], { w: 2 }); f.form([[24, 24], [44, 34], [54, 44], [42, 48], [28, 40], [16, 36]], NEAR[2]); });
  for (let i = 0; i < 3; i++) ink(`cape${i}`, 100, 86, 50, 78, (f) => { const w = Math.sin(i * 2.1) * 4; f.form([[-2, 42], [-13, 36], [-24, 16], [-38 - w, 2, 1], [-28 - w, 4], [-22, -4, 1], [-12, 2], [-2, -3, 1], [8, 6], [14, 22], [10, 37]], NEAR[0]); f.form([[-6, 44], [-7, 54], [-6, 62, 1], [-2, 56], [3, 56], [6, 62, 1], [7, 54], [6, 44]], NEAR[0]); f.brush([10, 36], [13, 20], NEAR[3], { w: 1.4 }); f.brush([12, 4], [30 + w, 20], NEAR[0], { w: 3.4, w1: 2, bend: -9 }); f.dot(3, 51, hex('#fff6d8')); f.dot(5, 51, hex('#fff6d8')); });
  ink('glide', 130, 62, 65, 31, (f) => { f.form([[0, 12], [-28, 20], [-62, 6, 1], [-44, 0], [-34, -12, 1], [-20, -4], [-8, -16, 1], [2, -4], [16, -14, 1], [24, -2], [42, -8, 1], [46, 4], [62, 10, 1], [30, 20], [12, 14]], NEAR[0]); f.form([[4, 8], [8, 20], [14, 18], [14, 8]], NEAR[0]); f.brush([-58, 7], [-6, 15], NEAR[3], { w: 1.2, bend: 5 }); });
  ink('signal', 90, 56, 45, 28, (f) => { f.flat([[-34, 2], [36, 20], [6, -20], [0, -4]], hex('#3a3028')); f.flat([[0, -4], [36, 20], [-6, 0], [-10, -16]], hex('#5a4a38')); });
  for (let i = 0; i < 2; i++) { ink(`doc${i}`, 70, 80, 35, 74, (f) => { person(f, 0, 0, 62, { stride: i ? 1 : -0.4, lean: 0.24, coat: 0.8, arms: [-0.9, 1.5], hair: 9, k: pal('#28304a', '#93a6c4', '#b8c8dc', '#dcecf4') }); f.brush([20, 42], [28, 44], hex('#8aff6a'), { w: 3 }); }); ink(`kid${i}`, 56, 66, 28, 60, (f) => { person(f, 0, 0, 47, { stride: i ? 1.1 : -0.4, lean: 0.3, arms: [2.4, 2], k: pal('#2a3a6a', '#d0a828', '#e8c89a', '#ffe88a') }); f.form([[-3, 45], [1, 50], [7, 47], [6, 42], [-2, 41]], hex('#4a2c1c')); }); }
  const lean = [0, -0.7, -1.18];
  for (let i = 0; i < 3; i++) ink(`coat${i}`, 170, 110, 90, 102, (f) => { person(f, 0, 0, 92, { lean: lean[i], stride: i ? 1.2 : 0.35, back: i * 5, coat: 0.6 + i * 0.9, arms: i ? [-1.9 - i * 0.2, 2.2] : [0.15, -0.1], k: pal('#030805', '#07120b', '#1a2c20', '#7af0a0') }); });
  spr('earth', 120, 120, 60, 60, (s) => s.disc(60, 60, 57, 57, (X, Y, a, b) => { const z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); const n = fbm(a / (0.5 + z) * 2.4 + 4, b / (0.5 + z) * 2.4, 6, 5); const c = fbm(a * 3 + 9, b * 6, 12, 5); const q = c > 0.56 ? '#eef4fa' : n > 0.52 ? '#4f9a58' : '#2a66b4'; const v = 0.12 + 1.1 * clamp(a * 0.55 - b * 0.4 + z * 0.62); return L(q).map((k, i) => k * v + (z < 0.32 ? [0.03, 0.09, 0.2][i] : 0)); }));
  packAtlas('assets/cameo', F, { width: 1024 });
}
export { reach, spline, rng, hash2 };

const jobs = { fx, items, cameo };
if (process.argv[2]) jobs[process.argv[2]]();
