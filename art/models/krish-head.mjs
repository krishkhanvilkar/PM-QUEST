// Krish's head, three-quarter, drawn once in large units (chin at 0, crown at 100, x towards the
// light) and rendered at any size. The game sprite and the close-up are the same drawing.
import { Ink } from '../lib/ink.mjs';
import { SKIN, HAIR } from './krish-tones.mjs';

const LIP = ['#5a2a20', '#8e4a38', '#b06a50'];
const EYE = ['#e9e0d4', '#a99c90', '#2a160e'];
const PALETTE = [...SKIN, ...HAIR];
const ACCENT = [...LIP.map(rgb), ...EYE.map(rgb)];
const dist = (p, r, g, b) => (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.55 + (p[2] - b) ** 2 * 0.15;
function rgb(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }

/** The master drawing. k = pixels per unit. lid 0..1 closes the eyes, smirk lifts one corner. */
export function bust(k, { nod = 0, look = 0, lid = 0.25, smirk = 0, wind = 0, w = 124, h = 132 } = {}) {
  const f = new Ink(Math.ceil(w * k), Math.ceil(h * k), 62 * k, 118 * k);
  const c = Math.cos(-nod);
  const s = Math.sin(-nod);
  const Q = ([x, y, q]) => [((x + 6) * c - (y - 20) * s - 6) * k, ((x + 6) * s + (y - 20) * c + 20) * k, q];
  const F = (pts, tone, clip) => f.form(pts.map(Q), tone, clip);
  const B = (a, b, tone, width = 2, bend = 0, clip, w1 = width * 0.35) => f.brush(Q(a), Q(b), tone, { w: Math.max(1, width * k), w1: Math.max(1, w1 * k), bend: bend * k, clip });

  // Length at the back, tucked behind the ear and resting on the collar
  F([[-14, 66], [-30, 66], [-35.6, 46], [-35, 26], [-33, 10], [-37, 2], [-29, 3], [-23, 7], [-17, 20], [-13, 36]], HAIR[1]);
  F([[-28, 60], [-35, 44], [-33.6, 22], [-30, 6], [-27, 24]], HAIR[0]);
  B([-30, 50], [-30, 8], HAIR[3], 1.8, 3);
  B([-25, 46], [-24, 12], HAIR[2], 2.2, 2);
  B([-20.6, 34], [-23, 8], HAIR[2], 1.8, 1);

  // Skull and jaw: a long flat jawline, a real corner under the ear, a squared chin
  const face = F([[-20, 70], [-10, 90], [14, 93], [27, 84], [30.5, 68], [31.4, 59], [28.8, 53], [31, 45], [28.6, 34], [25, 22], [22.6, 9], [18, 1.4, 1], [7, 0, 1], [-15.6, 15.4, 1], [-20.6, 34], [-22, 52]], SKIN[3]);
  // Side of the head turns away from the light
  F([[-26, 80], [-8, 82], [-7.6, 64], [-9, 52], [-7, 41], [-4, 31], [1, 19], [6, 8], [6, -4], [-20, 8], [-28, 40]], SKIN[2], face);
  F([[-24, 40], [-14, 36], [-8, 30], [-4, 20], [2, 9], [6, 3], [6, -4], [-20, 10]], SKIN[1], face); // hollow under the cheekbone
  F([[-19, 20], [-10, 14.6], [0, 7], [7, 2.4], [18, 3], [18, -3], [0, -4], [-20, 12]], SKIN[0], face); // jaw edge
  F([[-3, 34], [4, 31], [7, 24], [4, 17], [0, 20]], SKIN[2], face);
  F([[-10, 45], [-2, 45.6], [6, 43], [9, 39], [3, 38.6], [-6, 41]], SKIN[4], face); // near cheekbone
  F([[24, 47], [29, 48], [29.6, 43], [26, 39]], SKIN[4], face);
  F([[12, 82], [22, 82], [27, 76], [27, 69], [20, 68], [14, 73]], SKIN[4], face); // forehead
  F([[8, 13], [14, 14], [20, 11], [18, 5], [10, 4]], SKIN[4], face); // chin
  F([[8, 14.6], [21, 15], [20, 12.6], [10, 12.4]], SKIN[2], face); // under the lip

  // Eye sockets
  F([[-8, 60], [8, 61], [12, 56], [8, 49], [-4, 49], [-9, 53]], SKIN[2], face);
  F([[16, 61], [29, 61], [28, 51], [19, 49.4]], SKIN[2], face);
  F([[-6, 59], [10, 60], [11, 55], [-6, 56]], SKIN[1], face);
  F([[17, 60], [29, 60], [27.6, 56], [18, 55]], SKIN[1], face);
  eye(f, Q, F, B, [-6.4, 7.6], 53, lid, 2.4 + look);
  eye(f, Q, F, B, [18.4, 27.4], 53.4, lid, 23.6 + look * 0.7);
  // Brows: thick, straight, low; the near one tapers to the temple
  F([[-10.6, 59.4], [-6, 63.4], [4, 64], [10, 61.4], [9.8, 58.4], [2, 60.2], [-5, 60]], HAIR[0]);
  F([[16.6, 58.6], [17, 61.8], [23, 64], [29.4, 62.6], [30.4, 60], [24, 60.8]], HAIR[0]);

  // Nose: straight bridge, one shadow plane, a clean tip
  F([[11, 58], [15, 57], [16.4, 46], [15.4, 37], [11.4, 34], [10.4, 38], [12.6, 46]], SKIN[2], face);
  F([[14.4, 58], [18, 58], [21.4, 44], [22.6, 38], [18, 37.4], [16.6, 46]], SKIN[4], face);
  F([[10.8, 37], [15, 38], [20, 36.4], [22.6, 37], [21, 33.4], [15, 32.6], [11, 33.4]], SKIN[2], face);
  F([[12.4, 34.8], [15.6, 35], [15.4, 33], [12.4, 33.2]], SKIN[0], face);
  F([[19, 34.4], [21.4, 34.6], [20.8, 33]], SKIN[0], face);
  F([[15.4, 31.6], [18.4, 31.6], [18, 27.4], [15.8, 27.4]], SKIN[2], face);

  // Mouth: closed, relaxed, a little amused
  F([[5, 23], [12, 26], [16.6, 25.6], [19.6, 26.4], [24.2, 23.4], [16, 22]], LIP[1], face);
  F([[7.4, 22.4], [16, 22.8], [23, 22.8], [19.6, 18], [12, 17.6]], LIP[2], face);
  f.brush(Q([4, 22.6 + smirk * 2]), Q([24.4, 23]), LIP[0], { w: Math.max(1, 1.3 * k), bend: -0.8 * k });
  B([3.4, 23 + smirk * 2], [1.6, 20], SKIN[1], 1.6);
  stubble(f, Q, k, face);

  // Ear
  const ear = F([[-20.6, 57], [-14.6, 58], [-12.4, 51], [-14.6, 42], [-18.4, 37], [-21.6, 44]], SKIN[2]);
  F([[-19.6, 54], [-16, 54], [-15.4, 47], [-18, 42], [-20.4, 46]], SKIN[1], ear);
  B([-19, 57], [-13.4, 50], SKIN[3], 2, 1.6, ear);
  hair(f, Q, F, B, wind);
  return f;
}

function eye(f, Q, F, B, [x0, x1], y, lid, pupil) {
  const o = 3.4 * (1 - lid);
  const m = F([[x0, y - 0.6, 1], [(x0 * 2 + x1) / 3, y + o], [(x0 + 2 * x1) / 3, y + o], [x1, y, 1], [(x0 + x1) / 2, y - 2.6]], EYE[0]);
  F([[x0, y + 3], [x1, y + 3], [x1, y + 1], [x0, y + 0.6]], EYE[1], m);
  F([[pupil - 3, y + 3], [pupil + 3, y + 3], [pupil + 2.8, y - 2.8], [pupil - 2.8, y - 2.8]], EYE[2], m);
  F([[pupil + 0.4, y + 2.2], [pupil + 2, y + 2.2], [pupil + 1.8, y + 0.6], [pupil + 0.4, y + 0.6]], EYE[0], m);
  B([x0 - 1.4, y - 0.4], [x1 + 0.8, y + 0.8], HAIR[0], 2.2, o * 0.8, undefined, 2);
  B([x0 + 1, y - 2.6], [x1 - 1, y - 2.6], SKIN[1], 1.2, -0.8);
}

function hair(f, Q, F, B, wind) {
  // Faded side, then the long top lifted off the forehead and combed straight back, wet
  F([[-10, 80], [-9, 66], [-12.6, 58], [-15.4, 60], [-21, 58], [-28, 54], [-32, 72], [-20, 84]], HAIR[1]);
  F([[-12.4, 62], [-11, 54], [-13, 45], [-14.6, 56]], HAIR[1]); // sideburn
  const m = F([[-10.4, 66], [-7, 76], [2, 83], [14, 84.4], [27.4, 78, 1], [33.4, 85], [33, 94], [25, 102], [10, 107], [-8, 106], [-24, 98], [-34, 83], [-37.6, 64], [-35.4, 46], [-28, 44], [-23, 57], [-16, 62]], HAIR[1]);
  F([[-10, 64], [-6.6, 76], [3, 82.4], [14, 83.6], [27, 77.6], [30, 84], [14, 89], [-2, 86], [-14, 76], [-22, 61]], HAIR[0], m); // roots
  // Each comb line starts at the brow, rides over the crown and falls to the nape
  const comb = (pts, w, tone, w1 = w * 0.5) => {
    const n = 34;
    const at = (t) => { const [a, b, c, d] = pts; const u = 1 - t; return [0, 1].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]); };
    for (let i = 0; i < n; i++) { const t = i / n; B(at(t), at((i + 1.3) / n), tone, w + (w1 - w) * t, 0, m, w + (w1 - w) * t); }
  };
  const L = [
    [[31, 87], [20, 104], [-22, 104], [-34, 60]],
    [[29, 83], [16, 98], [-18, 98], [-31, 52]],
    [[22, 84], [8, 94], [-18, 92], [-28, 50]],
    [[12, 85], [0, 90], [-16, 86], [-25, 56]],
    [[2, 83], [-6, 84], [-16, 78], [-22, 59]],
    [[33, 92], [18, 109], [-26, 108], [-37, 68]],
  ];
  for (const p of L) comb(p, 4, HAIR[2]);
  for (const p of L) comb(p.map(([x, y]) => [x, y + 1.5]), 1.5, HAIR[3], 0.8);
  // Wet shine breaks across the crown
  const shine = (p, a, b, w) => { const [q0, q1, q2, q3] = p; const at = (t) => { const u = 1 - t; return [0, 1].map((i) => u ** 3 * q0[i] + 3 * u * u * t * q1[i] + 3 * u * t * t * q2[i] + t ** 3 * q3[i] + (i ? 1.6 : 0)); }; const n = 12; for (let i = 0; i < n; i++) B(at(a + ((b - a) * i) / n), at(a + ((b - a) * (i + 1.2)) / n), HAIR[4], w * Math.sin(Math.PI * (0.15 + (0.7 * i) / n)), 0, m, w * 0.8); };
  shine(L[5], 0.16, 0.42, 2.4);
  shine(L[0], 0.12, 0.34, 2.6);
  shine(L[1], 0.2, 0.44, 2.2);
  shine(L[2], 0.3, 0.5, 1.8);
  shine(L[0], 0.62, 0.78, 1.6);
  shine(L[3], 0.42, 0.6, 1.4);
  // Loose strands, still wet, falling where they like
  const st = (a, b, bend, w) => B(a, [b[0] - wind * 8, b[1] + wind * 4], HAIR[0], w, bend, undefined, 1);
  st([23, 83], [27.4, 57], 5.4, 2.8);
  st([19, 84], [21.6, 68], 3, 1.8);
  st([-5, 79], [-9.6, 46], 4, 2.8);
  st([-8, 74], [-12.4, 40], 1.6, 2);
}

/** Two days of it: broken tone over the jaw, the chin and the lip. */
function stubble(f, Q, k, face) {
  const n = 1.7;
  for (let y = 0; y < 34; y += n) for (let x = -20; x < 30; x += n) {
    const jaw = y < 19 - Math.max(0, x + 4) * 0.22;
    const lip = y > 26.6 && y < 31.6 && x > 5 && x < 25;
    if (!(jaw || lip) || (Math.round(x / n) + Math.round(y / n)) % 2) continue;
    const q = Q([x, y]);
    f.brush(q, [q[0] + 0.5, q[1]], x > 4 ? SKIN[2] : SKIN[1], { w: Math.max(1, 0.9 * k), clip: face });
  }
}

const SS = 5;
const cache = new Map();

/** Draw the head into a figure at sprite size, reduced to the character's own palette. */
export function head(f, n, P, unit = 0.236) {
  const key = [P.nod, P.lid, P.wind, unit].join();
  if (!cache.has(key)) cache.set(key, bust(unit * SS, { nod: P.nod, lid: P.lid ?? 0.25, wind: P.wind ?? 0 }));
  const src = cache.get(key);
  const x0 = Math.round(f.ox + n[0] + P.headX - src.ox / SS);
  const y0 = Math.round(f.oy - n[1] - P.headY - src.oy / SS);
  for (let y = 0; y * SS < src.h; y++) for (let x = 0; x * SS < src.w; x++) {
    let r = 0; let g = 0; let b = 0; let a = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const X = x * SS + i;
      const Y = y * SS + j;
      if (X >= src.w || Y >= src.h) continue;
      const q = (Y * src.w + X) * 4;
      if (!src.px[q + 3]) continue;
      r += src.px[q]; g += src.px[q + 1]; b += src.px[q + 2]; a++;
    }
    if (a < SS * SS * 0.5) continue;
    r /= a; g /= a; b /= a;
    let best = null;
    let bd = 1e9;
    for (const p of PALETTE) { const d = dist(p, r, g, b); if (d < bd) { bd = d; best = p; } }
    for (const p of ACCENT) { const d = dist(p, r, g, b) * 3 + 60; if (d < bd) { bd = d; best = p; } }
    f.set(x0 + x, y0 + y, best);
  }
  // Reduction softens what matters most, so the brows and eyes are placed by hand
  const c = Math.cos(-P.nod);
  const s = Math.sin(-P.nod);
  const at = (x, y) => [Math.floor(x0 + src.ox / SS + ((x + 6) * c - (y - 20) * s - 6) * unit), Math.floor(y0 + src.oy / SS - ((x + 6) * s + (y - 20) * c + 20) * unit)];
  const run = (xs, y, tone) => { for (const x of xs) f.set(...at(x, y), tone); };
  const u = 1 / unit;
  const row = (x, n) => Array.from({ length: n }, (_, i) => x + i * u);
  run(row(-8, 5), 60.6, HAIR[1]);
  run(row(17.6, 3), 60.6, HAIR[1]);
  run(row(-8, 5), 60.6 + u, SKIN[2]);
  run(row(17.6, 3), 60.6 + u, SKIN[3]);
  const e = 60.6 - u;
  run(row(-5, 4), e, SKIN[2]);
  run([-5 + u, -5 + 2 * u], e, SKIN[1]);
  run(row(17.6, 3), e, SKIN[2]);
  run([17.6 + u], e, SKIN[1]);
  if ((P.lid ?? 0) > 0.8) return;
  run([-5, -5 + 3 * u], e - u, SKIN[2]);
  run([-5 + u], e - u, rgb('#d8c8b8'));
  run([-5 + 2 * u, 17.6 + u], e - u, HAIR[0]);
  run([17.6], e - u, rgb('#d8c8b8'));
}
