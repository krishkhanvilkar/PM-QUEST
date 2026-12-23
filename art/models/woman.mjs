// The other half of the street. Her own figure: seven and a half heads, long legs, weight on one hip.
// Faces right; about a head shorter than Krish. Cuts: dress, gown, saree, denim, coat, suit, office.
import { Ink, Limb, reach, hex } from '../lib/ink.mjs';

export const W = 190;
export const H = 214;
export const OX = 90;
export const OY = 200;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const NIGHT = [22, 12, 34];
const DAY = [255, 240, 214];
/** Cloth: five tones, cool in the shade and warm in the light. */
const cloth = (c) => { const k = hex(c); return [mix(k, NIGHT, 0.7), mix(k, NIGHT, 0.4), k, mix(k, DAY, 0.26), mix(k, DAY, 0.58)]; };
/** Skin keeps its warmth in the shade: a red shadow, never a grey one. */
const flesh = (c) => { const k = hex(c); return [mix(k, [84, 24, 32], 0.62), mix(k, [128, 46, 44], 0.36), k, mix(k, [255, 226, 192], 0.34), mix(k, [255, 240, 220], 0.66)]; };
/** Hair: nearly black at the roots, `lit` where the light runs along it. */
const locks = (c, lit) => { const k = hex(c); const l = hex(lit); return [mix(k, NIGHT, 0.66), mix(k, NIGHT, 0.32), k, mix(k, l, 0.5), l]; };

const BASE = {
  cut: 'dress', top: '#b8283a', bottom: '#b8283a', skin: '#c98e66', hair: '#1c121a', lit: '#8a5a48', style: 'long', shoe: '#1a1018', lip: '#c23a48', eye: '#4a2a1c', eyeLit: '#a06a42',
  hip: [0, 88], lean: 0, footN: [-5, 0], footF: [6, 0], handN: [-7, -44], handF: [9, -43], bendN: -1, bendF: 1, nod: 0, sway: 0,
  smile: 0, lid: 0, glasses: null, prop: null, brow: 0, hem: -44, wide: 9.4,
};
const SLEEVES = new Set(['denim', 'coat', 'suit', 'office']);

export function woman(pose) {
  const P = { ...BASE, ...pose };
  const f = new Ink(W, H, OX, OY);
  const K = { S: flesh(P.skin), A: cloth(P.top), B: cloth(P.bottom), G: locks(P.hair, P.lit), Q: cloth(P.shoe), U: cloth(P.under ?? '#f0eaea') };
  const c = Math.cos(P.lean);
  const s = Math.sin(P.lean);
  const T = (x, y, q) => [P.hip[0] + x * c + y * s, P.hip[1] + y * c - x * s, q];
  const nk = T(1, 45.4);
  const N = (x, y, q) => { const a = -P.nod; return [nk[0] + x * Math.cos(a) - y * Math.sin(a), nk[1] + x * Math.sin(a) + y * Math.cos(a), q]; };
  const shN = T(-8.8, 36.4);
  const shF = T(8.8, 36.4);
  const sleeve = SLEEVES.has(P.cut);
  hairBack(f, N, K.G, P);
  arm(f, shF, P.handF, P.bendF, K, true, sleeve);
  for (const [foot, dx, far] of [[P.footF, 2.4, true], [P.footN, -3.4, false]]) leg(f, [P.hip[0] + dx, P.hip[1]], foot, far, P, K);
  BODY[P.cut](f, T, P, K);
  neck(f, T, N, K, P);
  face(f, N, K, P);
  hairFront(f, N, K.G, P);
  arm(f, shN, P.handN, P.bendN, K, false, sleeve);
  P.prop?.(f, { T, N, handF: [shF[0] + P.handF[0], shF[1] + P.handF[1]], handN: [shN[0] + P.handN[0], shN[1] + P.handN[1]] });
  return { img: f, pts: {} };
}

// ------------------------------------------------------------------ legs, heels, arms
const TROUSERS = new Set(['denim', 'suit']);
function leg(f, h, foot, far, P, { S, B, Q }) {
  const { mid, end } = reach(h, [foot[0], foot[1] + 9], 40.1, 39.3, 1);
  const cloth = TROUSERS.has(P.cut);
  const k = cloth ? B : S;
  const wide = P.cut === 'suit';
  const L = new Limb(h, mid, end, wide
    ? [[0, 8, 7.6], [0.2, 7.6, 7.2], [0.5, 5.8, 5.6], [0.8, 5.8, 5.6], [1, 6.4, 6.2]]
    : [[0, 8, 7.4], [0.16, 7.4, 6.9], [0.34, 5.8, 5.6], [0.49, 4, 4.1], [0.62, 4.5, 3.6], [0.74, 3.7, 3.1], [0.92, 2.2, 2.2], [1, 2.4, 2.3]]);
  heel(f, end, Q, far, P);
  const m = f.flat(L.strip(-1, 1), k[far ? 1 : 2]);
  f.flat(L.strip(-1, (t) => -0.34 + 0.1 * Math.sin(t * 9)), k[far ? 0 : 1], m);
  if (!far) { f.flat(L.strip(0.3, 0.82, 0.04, 0.46), k[3], m); f.flat(L.strip(0.24, 0.74, 0.54, 0.94), k[3], m); f.flat(L.strip(0.5, 0.72, 0.58, 0.82), k[4], m); }
  if (cloth && !far) { f.brush(L.pt(0.46, 0.9), L.pt(0.49, -0.4), k[1], { w: 1.4, bend: 0.6, clip: m }); f.brush(L.pt(0.5, 0.8), L.pt(0.52, -0.1), k[4], { w: 1, clip: m }); f.brush(L.pt(0.06, 0.9), L.pt(0.13, -0.5), k[1], { w: 1.4, bend: 0.8, clip: m }); }
  if (P.cut === 'coat') { // a tall boot
    const b = new Limb(h, mid, end, [[0, 7, 7], [0.5, 4.8, 4.8], [0.6, 5.6, 4.9], [0.74, 4.8, 4.2], [0.92, 3.3, 3.3], [1, 3.4, 3.4]]);
    const n = f.flat(b.strip(-1, 1, 0.53, 1), Q[far ? 1 : 2]); f.flat(b.strip(-1, -0.3, 0.53, 1), Q[far ? 0 : 1], n); if (!far) f.flat(b.strip(0.3, 0.62, 0.56, 0.94), Q[4], n);
  }
}

function heel(f, [x, y], q, far, P) {
  const boot = P.cut === 'coat';
  if (P.flat) { // clean white sneaker
    const m = f.form([[x - 3.4, y - 3], [x + 2.4, y - 2], [x + 6, y - 5], [x + 9.6, y - 6.4], [x + 9.4, y - 9, 1], [x - 3.6, y - 9, 1]], q[far ? 1 : 3]); f.flat([[x - 5, y - 8], [x + 12, y - 8], [x + 12, y - 9.2], [x - 5, y - 9.2]], q[far ? 2 : 4], m); f.brush([x - 4, y - 4], [x - 3, y - 2], q[1], { clip: m }); return;
  }
  f.flat([[x - 3, y - 1], [x - 1.4, y - 1], [x - 1.8, y - 9], [x - 3, y - 9]], q[far ? 0 : 1]);
  const m = f.form([[x - 3, y + (boot ? 2 : -0.4)], [x + 2.4, y + (boot ? 2 : 0)], [x + 6, y - 4.4], [x + 11.4, y - 7.6], [x + 11.4, y - 9, 1], [x + 6, y - 8.8], [x + 1, y - 4.6], [x - 1.6, y - 3.6], [x - 3.4, y - 3]], q[far ? 1 : 2]);
  if (!far) f.brush([x + 3.4, y - 2.6], [x + 9.6, y - 7], q[4], { w: 1, clip: m });
}

function arm(f, sh, hand, bend, { S, A }, far, sleeve) {
  const { mid, end } = reach(sh, [sh[0] + hand[0], sh[1] + hand[1]], 22, 21, bend);
  const k = sleeve ? A : S;
  const L = new Limb(sh, mid, end, sleeve ? [[0, 4.8, 4.6], [0.2, 4.5, 4.3], [0.5, 3.8, 3.7], [1, 3.2, 3.2]] : [[0, 3.7, 3.6], [0.2, 3.4, 3.2], [0.5, 2.5, 2.5], [0.64, 2.7, 2.5], [1, 1.7, 1.7]]);
  const m = f.flat(L.strip(-1, 1), k[far ? 1 : 2]);
  f.flat(L.strip(-1, -0.3), k[far ? 0 : 1], m);
  if (!far) f.flat(L.strip(0.2, 0.8, 0.04, 0.96), k[3], m);
  if (sleeve && !far) { f.brush(L.pt(0.46, 0.9), L.pt(0.52, -0.5), k[1], { w: 1.4, clip: m }); f.brush(L.pt(0.2, 0.7), L.pt(0.4, 0.6), k[4], { w: 1, clip: m }); }
  const v = [end[0] - mid[0], end[1] - mid[1]]; const l = Math.hypot(...v) || 1; const u = [v[0] / l, v[1] / l];
  const E = (a, b) => [end[0] + u[0] * a - u[1] * b, end[1] + u[1] * a + u[0] * b];
  const h = f.form([E(-0.6, 1.6), E(2.6, 2.1), E(5, 1.2), E(8, 0.2), E(7.8, -1), E(3, -1.9), E(-0.6, -1.6)], S[far ? 2 : 3]);
  f.brush(E(1, -1.2), E(6.6, -0.8), S[1], { w: 1, clip: h });
}

// ------------------------------------------------------------------ what she is wearing
/** Shoulder, waist, hip: the near outline then the far one, for anything that follows the figure. */
const NEAR = [[-4, 41.4], [-9.4, 39], [-10, 33], [-8.6, 26], [-5.9, 16], [-8.4, 6], [-10.8, -4]];
const FAR = [[10.4, -4], [8.4, 6], [5.9, 16], [9.4, 25], [10.8, 29.4], [9.8, 34], [9.4, 39], [5.4, 41.4]];
const on = (T, list) => list.map(([x, y, q]) => T(x, y, q));

/** The shade down her near side and the light down the far one. */
function model(f, T, m, k) {
  f.form(on(T, [[-13, 42], [-6.4, 38], [-5.4, 27], [-2.6, 16], [-5, 4], [-6.6, -8], [-15, -8], [-15, 20]]), k[1], m);
  f.brush(T(8.2, 37), T(9.4, 27), k[3], { w: 1.8, bend: 1, clip: m });
  f.brush(T(9.8, 24.6), T(2.4, 23.6), k[1], { w: 1.3, bend: -1, clip: m });
  f.brush(T(5.2, 21), T(3.8, 12), k[3], { w: 1.6, bend: -0.8, clip: m });
}

const BODY = {
  /** One line from the shoulder to the knee. */
  dress(f, T, P, { S, A }) {
    const w = P.sway; const h = Math.max(P.hem, 8 - P.hip[1]); const X = P.hip[0]; const Y = P.hip[1] + h;
    const flare = P.wide > 13;
    const m = f.form([...on(T, NEAR), T(-11.4, -14), [X - P.wide + w, Y, 1], [X + w, Y - (flare ? 2 : 0.6)], [X + P.wide + w, Y + 0.6, 1], T(11.4, -14), ...on(T, FAR)], A[2]);
    model(f, T, m, A);
    f.form([T(-12, 2), T(-6, -6), [X - P.wide * 0.46 + w, Y - 4], [X - P.wide - 4 + w, Y - 4], T(-14, -14)], A[1], m);
    f.form([T(4, 4), T(8, -2), [X + P.wide * 0.7 + w, Y + 8], [X + P.wide * 0.42 + w, Y - 2], T(3, -14)], A[3], m);
    f.brush(T(7, -2), T(7.6, -24), A[4], { w: 1.2, bend: -1, clip: m });
    if (flare) for (const [a, b, t] of [[-3, -7, 0], [2, 1, 1], [6, 11, 1]]) f.brush(T(a, 4), [X + b + w, Y], A[t], { w: 1.6, bend: 2, clip: m });
    else { f.brush(T(-9, 2), T(6, -5), A[1], { w: 1.2, bend: -1.4, clip: m }); f.brush(T(8, 8), T(0, 4), A[1], { w: 1.2, bend: 0.8, clip: m }); }
    neckline(f, T, P, S, m);
    if (P.belt) { f.brush(T(-7, 15.4), T(7, 15.4), hex(P.belt), { w: 2.2, bend: -0.8, clip: m }); f.dot(...T(4, 15.6), '#fff4c8'); }
  },
  /** To the floor, open at the near knee. */
  gown(f, T, P, { S, A }) {
    const w = P.sway * 1.6; const X = P.hip[0]; const Y = Math.max(P.hip[1] - 80, 5);
    const m = f.form([...on(T, NEAR), T(-11, -14), T(-8, -44), [X - 13 + w, Y + 4], [X - 20 + w, Y, 1], [X - 6 + w, Y + 1], T(1.6, -44), T(3.4, -30, 1), T(6, -46), [X + 13 + w * 0.5, Y, 1], T(11, -34), T(11.4, -12), ...on(T, FAR)], A[2]);
    model(f, T, m, A);
    f.form([T(-12, 2), T(-6, -8), T(-5, -44), [X - 12 + w, Y], [X - 24 + w, Y], T(-14, -14)], A[1], m);
    f.form([T(4, 3), T(8, -3), T(8.6, -24), T(5, -26), T(3, -10)], A[3], m);
    f.brush(T(7.4, -1), T(8, -28), A[4], { w: 1.2, bend: -1, clip: m }); f.brush(T(-3, -10), [X - 8 + w, Y + 2], A[3], { w: 1.2, bend: 2, clip: m }); f.brush(T(-9, 2), T(7, -5), A[1], { w: 1.2, bend: -1.6, clip: m });
    neckline(f, T, P, S, m);
    for (const [x, y] of [[3, 20], [6, 6], [-1, 10], [8, -10], [4, -20], [-3, -18], [2, -2], [-5, 24], [7, 28]]) f.dot(...T(x, y), A[4]);
  },
  saree(f, T, P, { S, A, B }) {
    const gold = hex('#f0c258'); const w = P.sway; const X = P.hip[0]; const Y = Math.max(P.hip[1] - 82, 4);
    const m = f.form([T(-6.4, 11), T(-10.8, -4), T(-9.6, -40), [X - 15 + w, Y, 1], [X + w, Y - 1.4], [X + 15 + w, Y, 1], T(10.6, -34), T(10.6, -4), T(6.4, 11)], B[2]);
    f.form([T(-7, 11), T(-14, -10), [X - 20 + w, Y - 4], [X - 5 + w, Y - 4], T(-4, -30), T(-3, 4)], B[1], m);
    for (const [a, b, t] of [[0, 0, 0], [2.6, 5, 3], [5, 9, 1], [7.4, 13, 3]]) f.brush(T(a, 8), [X + b + w, Y], B[t], { w: 1.4, bend: 1.4, clip: m });
    f.brush([X - 17 + w, Y + 4], [X + 17 + w, Y + 4], gold, { w: 2.6, clip: m }); f.brush([X - 17 + w, Y + 8], [X + 17 + w, Y + 8], gold, { w: 1, clip: m });
    const t = f.form([...on(T, NEAR.slice(0, 5)), T(-6.6, 10), T(6.6, 10), ...on(T, FAR.slice(2))], S[2]);
    f.form(on(T, [[-10, 26], [-3, 24], [-2.6, 10], [-8, 9]]), S[1], t); f.brush(T(4.4, 20), T(4.2, 12), S[3], { w: 1.8, clip: t });
    const b = f.form([...on(T, NEAR.slice(0, 4)), T(-7.4, 21.6), T(7.4, 21.6), ...on(T, FAR.slice(3))], A[2]); model(f, T, b, A); neckline(f, T, P, S, b); f.brush(T(-8, 22), T(8, 22), gold, { w: 1.2, clip: b });
    const d = f.form([T(-9.4, 39.6), T(-3, 41), T(4, 31), T(10, 24), T(9.4, 8), T(10.6, -4), T(-2, 0), T(-6.6, 6), T(-1, 20)], B[3]);
    f.form([T(-9.4, 40), T(-5.4, 40), T(-0.4, 24), T(-1, 8), T(-7, 4), T(-2, 20)], B[1], d); f.brush(T(-3.4, 40.6), T(10, 23), gold, { w: 1.8, bend: -1.4, clip: d }); for (const [p, q] of [[[-4, 34], [9, 14]], [[-1, 24], [10, 5]]]) f.brush(T(...p), T(...q), B[2], { w: 1.2, bend: -1.4, clip: d });
    // The loose end, behind her, never quite still
    const e = f.form([T(-9.6, 40), T(-5, 40.4), T(-10, 14), [X - 17 + w * 2, P.hip[1] - 32], [X - 27 + w * 2.4, P.hip[1] - 28], T(-16, 12)], B[2]); f.brush(T(-8, 36), [X - 21 + w * 2, P.hip[1] - 28], B[4], { w: 1.2, bend: -2, clip: e }); f.brush([X - 15 + w * 2, P.hip[1] - 28], [X - 28 + w * 2.4, P.hip[1] - 24], gold, { w: 3, clip: e });
  },
  /** White top, high waist, a cropped jacket. */
  denim(f, T, P, K) {
    const { S, A, B, U } = K;
    const m = f.form([...on(T, NEAR.slice(0, 5)), T(-6.6, 10, 1), T(6.6, 10, 1), ...on(T, FAR.slice(2))], U[2]); model(f, T, m, [U[0], mix(U[1], U[2], 0.4), U[2], U[4], U[4]]); neckline(f, T, P, S, m);
    const j = f.form([T(-6.4, 14.6), T(-8.6, 6), T(-11, -5, 1), T(10.8, -5, 1), T(8.6, 6), T(6.4, 14.6)], B[2]); f.form(on(T, [[-7, 15], [-12, -6], [-6, -6], [-3, 8]]), B[1], j); f.brush(T(-7, 13.4), T(7, 13.4), B[1], { w: 2.4, clip: j }); f.dot(...T(3, 13.4), '#f0c878'); f.brush(T(7.6, 9), T(4, 4), B[3], { w: 1.2, clip: j });
    lapels(f, T, A, 18, 3.4);
  },
  /** Camel wool, belted, over black. */
  coat(f, T, P, K) {
    const { A, U } = K; const w = P.sway; const X = P.hip[0]; const Y = Math.max(P.hip[1] - 52, 14);
    const v = f.form([...on(T, NEAR), T(10.4, -4), ...on(T, FAR.slice(1))], U[2]); f.form(on(T, [[-3, 42], [3, 42], [2, 20], [-3, 20]]), U[1], v); f.brush(T(-2.4, 43), T(4.4, 43), U[3], { w: 2, bend: -0.6 });
    const m = f.form([T(-6.6, 15), T(-11.6, -4), [X - 17 + w, Y, 1], [X - 2 + w * 0.6, Y - 2], T(1, -14), T(3.4, 0), T(5, -16), [X + 9 + w * 0.5, Y - 1], [X + 16 + w, Y + 1, 1], T(11.6, -6), T(6.6, 15)], A[2]);
    f.form([T(-7, 15), T(-14, -10), [X - 20 + w, Y - 4], [X - 8 + w, Y - 4], T(-4, 0)], A[1], m); f.brush(T(8.4, 6), [X + 13 + w, Y + 4], A[3], { w: 2.4, bend: -1, clip: m }); f.brush(T(9.2, 0), [X + 13.6 + w, Y + 12], A[4], { w: 1, bend: -1, clip: m }); f.brush(T(-3, 8), [X - 9 + w, Y], A[0], { w: 1.2, bend: 1, clip: m });
    lapels(f, T, A, 14, 4.4);
    f.flat(on(T, [[-6.8, 17.4], [6.8, 17.4], [7, 13.6], [-7, 13.6]]), A[1]); f.flat(on(T, [[1.4, 18], [5, 18], [5, 13], [1.4, 13]]), '#e0bc62'); f.flat(on(T, [[2.4, 16.8], [4, 16.8], [4, 14.2], [2.4, 14.2]]), A[0]); f.form([T(5, 15), T(8, 6), T(10, -4), T(7.4, -4), T(4, 8)], A[3]);
  },
  /** Ivory tailoring. She owns the building or will. */
  suit(f, T, P, K) {
    const { S, A, B, U } = K;
    const m = f.form([...on(T, NEAR), T(10.4, -4), ...on(T, FAR.slice(1))], U[2]); f.form(on(T, [[-4, 42], [1, 40], [1.4, 20], [-4, 18]]), U[1], m); neckline(f, T, P, S, m);
    const j = f.form([T(-6.8, 14), T(-8.8, 6), T(-11.2, -5, 1), T(11, -5, 1), T(8.8, 6), T(6.8, 14)], B[2]); f.form(on(T, [[-7, 14], [-13, -6], [-5, -6], [-3, 8]]), B[1], j);
    lapels(f, T, A, -9, 2.6, true);
  },
  office(f, T, P, K) {
    const { S, B, U } = K; const X = P.hip[0];
    const m = f.form([...on(T, NEAR.slice(0, 5)), T(-6.4, 11, 1), T(6.4, 11, 1), ...on(T, FAR.slice(2))], U[2]); f.form(on(T, [[-4, 42], [1, 40], [1.4, 20], [-4, 14]]), U[1], m); neckline(f, T, P, S, m);
    const Y = Math.max(P.hip[1] - 43, 14); const j = f.form([T(-6.4, 15), T(-11, -4), T(-10.6, -20), [X - 8, Y, 1], [X + 8.6, Y, 1], T(10.6, -20), T(10.6, -4), T(6.4, 15)], B[2]); f.form([T(-7, 15), T(-14, -6), [X - 12, Y - 3], [X - 3.6, Y - 3], T(-4, 0)], B[1], j); f.form([T(5, 2), T(8.4, -5), [X + 7, Y + 4], [X + 4, Y], T(4, -10)], B[3], j); f.brush(T(7.6, -2), T(7.6, -26), B[4], { w: 1, bend: -1, clip: j });
    lapels(f, T, K.A, 6, 3);
  },
};

/** A jacket worn open, down to `y0`. The front falls away from the middle by `gap`. */
function lapels(f, T, A, y0, gap, closed = false) {
  const low = y0 < 0;
  const near = f.form([T(-3, 42), T(-9.8, 39.8), T(-10.8, 33), T(-9.4, 25), T(-7, 16), ...(low ? [T(-9.4, 6), T(-12, y0, 1)] : [T(-8, y0, 1)]), T(closed ? 1.6 : -1, y0, 1), T(closed ? 2 : -1.4, 16), T(-gap, 30)], A[2]);
  f.form(on(T, [[-13, 41], [-6.6, 38], [-6, 26], [-4, 16], [-6, y0 - 2], [-14, y0 - 2]]), A[1], near); f.brush(T(-3, 41), T(closed ? 2 : -1.6, 17), A[4], { w: 1.2, bend: 1.6, clip: near }); f.brush(T(-4.6, 38), T(-3.6, 26), A[0], { w: 1, clip: near }); f.brush(T(-5, 15), T(-0.4, 12), A[1], { w: 1.2, clip: near });
  const far = f.form([T(5, 42), T(9.8, 39.6), T(10.6, 34), T(11.4, 29), T(9.8, 24.6), T(6.8, 16), ...(low ? [T(9.4, 6), T(12, y0, 1)] : [T(8, y0, 1)]), T(closed ? 2 : 4.6, y0, 1), T(closed ? 2.2 : 4.4, 16), T(gap + 2.6, 30)], A[2]);
  f.brush(T(5.2, 41), T(closed ? 2.4 : 4.6, 17), A[4], { w: 1.2, bend: -1.4, clip: far }); f.brush(T(9.4, 36), T(10, 29), A[3], { w: 2, bend: 1, clip: far }); f.brush(T(10.4, 25), T(6, 23), A[1], { w: 1.2, clip: far }); if (low) f.brush(T(8, 10), T(9.6, y0 + 2), A[3], { w: 1.6, clip: far });
  if (closed) f.dot(...T(2, 15), '#e8c468');
}

/** What the neckline leaves: collarbones, and something small on a chain. */
function neckline(f, T, P, S, m) {
  const cut = { v: [[-3.4, 42], [1.8, 32.4, 1], [6.4, 42]], square: [[-5, 42, 1], [-4.4, 35, 1], [7, 34.6, 1], [7.4, 42, 1]], halter: [[-9.6, 42], [-6.4, 37], [-3, 42]], round: [[-4.4, 42], [-2, 37.4], [2, 36], [6, 37.4], [7.6, 42]] }[P.neck ?? 'round'];
  const o = f.form(on(T, cut), S[2], m); if (P.neck === 'halter') { f.form(on(T, [[6, 42], [8.6, 37], [11.6, 42]]), S[3], m); return; }
  f.form(on(T, [[2, 42], [6.6, 41], [5.4, 36], [2.6, 35]]), S[3], o); f.brush(T(-3, 40), T(0.4, 38.8), S[1], { clip: o }); f.brush(T(6, 39.6), T(3, 38.6), S[4], { clip: o });
  if (P.chain) { const k = hex(P.chain); f.brush(T(-2.4, 41), T(5.2, 41), k, { bend: -2.6 }); f.dot(...T(1.8, 37.6), '#fffbe8'); }
}

// ------------------------------------------------------------------ the face
function neck(f, T, N, { S }) {
  const n = f.form([T(-4.6, 40), T(-2.4, 43), N(-2.4, 6), N(3.4, 5), T(4, 43), T(6, 40), T(1, 37.6)], S[2]);
  f.form([T(-4, 41), N(-2.6, 7), N(4, 5), N(2, 1.4), T(0.2, 43), T(-1, 40)], S[1], n); f.brush(N(3, 0.6), T(3.6, 42), S[3], { clip: n });
}

/** Placed by hand: at this size one pixel is the whole expression. */
const NE = { lash: [[-3, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 1]], white: [[-1, 1], [2, 0], [-1, 0]], iris: [[0, 1], [1, 1], [0, 0], [1, 0]], lit: [[1, 0]], under: [[0, -1], [1, -1]], brow: [[-3, 4], [-2, 5], [-1, 5], [0, 5], [1, 5], [2, 4]], shut: [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 1]] };
const FE = { lash: [[-1, 2], [0, 2], [1, 2], [2, 2], [3, 1]], white: [[-1, 1], [-1, 0]], iris: [[0, 1], [1, 1], [0, 0], [1, 0]], lit: [[1, 0]], under: [[0, -1]], brow: [[-1, 4], [0, 5], [1, 5], [2, 5], [3, 4]], shut: [[-1, 1], [0, 0], [1, 0], [2, 0], [3, 1]] };

function face(f, N, { S, G }, P) {
  // High cheekbones, a small chin, no lines: only the side under the hair turns away from the light
  const m = f.form([N(-5.4, 9), N(-6, 15), N(-3.4, 22), N(4, 23), N(8.6, 18), N(9, 12.6), N(8.4, 8.4), N(6.4, 3.8), N(4.2, 1.4), N(2.2, 1.8), N(-2.4, 5)], S[3]);
  f.form([N(-8, 23), N(-4.6, 21), N(-4.4, 12), N(-3, 6.4), N(1.4, 2.2), N(-5, 1)], S[2], m);
  const ink = hex('#160a12');
  const brow = mix(G[1], S[2], 0.22);
  const lift = Math.round(P.brow * 0.6);
  for (const [e, x] of [[NE, -0.6], [FE, 6]]) {
    const [ex, ey] = N(x, 10.6).map(Math.round);
    const put = (list, c, up = 0) => { for (const [a, b] of list) f.dot(ex + a, ey + b + up, c, m); };
    if (P.lid > 0.6) put(e.shut, ink);
    else { put(e.white, hex('#fffaf4')); put(e.iris, ink); put(e.lit, hex(P.eyeLit)); put(e.under, mix(S[2], S[3], 0.4)); put(e.lash, ink); }
    put(e.brow, brow, lift);
  }
  const rose = mix(S[3], hex('#f0605c'), 0.2);
  { const [x, y] = N(-2.4, 7.4).map(Math.round); for (const a of [0, 1, 2]) f.dot(x + a, y, rose, m); }
  { const [x, y] = N(5, 7).map(Math.round); f.dot(x, y, S[2]); f.dot(x + 1, y + 1, S[4]); }
  mouth(f, N, S, P, m);
  if (P.glasses) { const k = hex(P.glasses); const y = P.peek ? 7.4 : 11.4; const solid = !P.clear; for (const [x, w] of [[-0.4, 3.6], [6.6, 2.8]]) { if (solid) f.flat([N(x - w, y + 2), N(x + w - 0.6, y + 2), N(x + w - 1.2, y - 2.2), N(x - w + 1.4, y - 2.2)], k); else for (const [a, b] of [[[-w, 2], [w - 0.4, 2]], [[-w + 0.4, -2.4], [w - 1, -2.4]], [[-w, 2], [-w + 0.4, -2.4]], [[w - 0.4, 2], [w - 1, -2.4]]]) f.brush(N(x + a[0], y + a[1]), N(x + b[0], y + b[1]), k, { w: 1 }); } f.brush(N(-5.4, y + 1.8), N(9, y + 1.8), k); if (solid) { f.dot(...N(-1.6, y + 0.6), '#c8d4ff'); f.dot(...N(-0.6, y - 0.4), '#7a86c0'); f.dot(...N(6, y + 0.6), '#c8d4ff'); } }
}

function mouth(f, N, S, P) {
  const lip = hex(P.lip); const deep = mix(lip, [60, 8, 24], 0.42); const lit = mix(lip, [255, 214, 206], 0.46);
  const [x, y] = N(3.6, 4.4).map(Math.round); const at = (list, c) => { for (const [a, b] of list) f.dot(x + a, y + b, c); };
  if (P.gasp) { at([[0, 1], [1, 1], [2, 1], [0, -1], [1, -1], [2, -1]], lip); at([[0, 0], [1, 0], [2, 0]], hex('#3a0c16')); return; }
  if (P.smile > 1) { at([[-1, 1], [4, 1]], deep); at([[0, 1], [1, 1], [2, 1], [3, 1]], hex('#fffaf4')); at([[0, 0], [1, 0], [2, 0], [3, 0]], lip); at([[1, 0], [2, 0]], lit); return; }
  at([[0, 1], [2, 1]], lip); at([[-1, P.smile ? 1 : 0], [0, 0], [1, 0], [2, 0], [3, P.smile ? 1 : 0]], deep); at([[0, -1], [2, -1]], lip); at([[1, -1]], lit); f.dot(x + 1, y + 1, lip); f.dot(x + 1, y - 2, S[2]);
}

// ------------------------------------------------------------------ hair
const gloss = (f, N, m, list) => { for (const [a, b, t, w, bend] of list) f.brush(N(...a), N(...b), t, { w, w1: Math.max(1, w * 0.6), bend, clip: m }); };

function hairBack(f, N, G, P) {
  const w = P.sway;
  if (P.style === 'long') { // a straight dark fall to the small of the back
    const m = f.form([N(0, 26), N(-9.6, 22), N(-11.6, 10), N(-12 + w * 0.3, -4), N(-13 + w * 0.8, -20), N(-13.6 + w * 1.3, -36), N(-9 + w * 1.4, -39), N(-3 + w, -36), N(-1, -18), N(0, 0), N(2, 16)], G[1]);
    gloss(f, N, m, [[[-8, 18], [-10.6 + w, -34], G[2], 2.4, 2], [[-10, 12], [-12 + w, -30], G[3], 1.2, 1.6], [[-5, 6], [-6.6 + w, -36], G[0], 1.6, 1], [[-10.4, 2], [-11.4 + w, -16], G[4], 1.2, 0.8]]);
  }
  if (P.style === 'wave' || P.style === 'side') { // volume, and curls that push the outline in and out
    const m = f.form([N(1, 27), N(-9, 25), N(-14, 14), N(-12.6, 4), N(-17 + w * 0.5, -6), N(-14 + w * 0.8, -14), N(-18 + w, -23), N(-13 + w * 1.2, -31), N(-6 + w, -28), N(-3, -14), N(0, 0), N(3, 16)], G[1]);
    gloss(f, N, m, [[[-7, 22], [-12.6, 4], G[3], 2, 3], [[-13, 2], [-15.6 + w, -9], G[4], 1.4, 1.6], [[-13 + w, -13], [-15 + w, -25], G[3], 2, 2], [[-7, 10], [-9, -8], G[2], 2.4, 2], [[-9, -8], [-8 + w, -27], G[2], 2.4, -2.4], [[-4.6, 4], [-5, -20], G[0], 1.6, 1.6]]);
  }
  if (P.style === 'tail') { const m = f.form([N(-5, 24), N(-12, 30), N(-19 + w, 22), N(-19 + w * 1.3, 6), N(-23 + w * 1.7, -8), N(-20 + w * 1.9, -22), N(-15 + w * 1.6, -14), N(-13 + w, 2), N(-8, 16)], G[2]); gloss(f, N, m, [[[-11, 27], [-20 + w * 1.6, -12], G[4], 1.4, 5], [[-10, 24], [-17 + w * 1.5, -6], G[3], 1.6, 3.4], [[-9, 18], [-18 + w * 1.6, -18], G[0], 1.6, 2.4]]); }
  if (P.style === 'lob') { const m = f.form([N(1, 27), N(-9, 25), N(-12.6, 14), N(-12.4, 2), N(-14 + w * 0.6, -8), N(-6 + w * 0.4, -8.6), N(0, 0), N(3, 16)], G[1]); gloss(f, N, m, [[[-7, 22], [-12 + w * 0.5, -5], G[3], 2, 3], [[-5, 10], [-8, -8], G[0], 1.6, 1.4]]); }
}

function hairFront(f, N, G, P) {
  const w = P.sway * 0.6;
  // Over the crown: off-centre parting, a sweep each way, the light caught along both
  const h = f.form([N(-5.6, 6), N(-8.6, 13), N(-8.4, 21), N(-3.4, 27), N(4, 28), N(9.4, 23.6), N(10.4, 16), N(9.4, 11.6), N(8, 17.4), N(3.4, 21.6), N(-1.6, 19), N(-4, 13.4), N(-4.2, 8)], G[2]);
  f.form([N(-10, 5), N(-9.4, 20), N(-5.8, 23), N(-4.8, 12), N(-4.6, 6)], G[1], h);
  gloss(f, N, h, [[[3.4, 27], [9.6, 17], G[3], 1.8, 2], [[2.6, 26], [-7, 14], G[3], 2, -3.4], [[0, 26.4], [-5.6, 19], G[4], 1.4, -1.4], [[5, 26.4], [9, 21], G[4], 1.2, 1], [[3, 27], [3.2, 22], G[0], 1, 0], [[-6, 20], [-6, 8], G[0], 1.2, 0.6]]);
  if (P.style === 'long') { const k = f.form([N(-4, 14), N(-7.4, 9), N(-7.6, -2), N(-8.4 + w, -16), N(-6.6 + w, -27), N(-2.8 + w, -22), N(-3.6, -6), N(-3, 5)], G[2]); gloss(f, N, k, [[[-5.4, 11], [-5.4 + w, -22], G[4], 1.2, 1.2], [[-6.6, 2], [-7 + w, -20], G[1], 1.2, 0.8]]); const q = f.form([N(9.4, 17), N(10.6, 10), N(10.4, 1), N(9 + w, -8), N(8.2, 1), N(8.6, 10)], G[1]); f.brush(N(9.8, 13), N(9.4, -4), G[3], { clip: q }); }
  if (P.style === 'wave' || P.style === 'side') { const d = P.style === 'side' ? 8 : 0; const k = f.form([N(-3.8, 14), N(-7.8, 9), N(-6, 1), N(-9.4 + w, -6), N(-6 + w, -13), N(-8 + w, -20 - d), N(-3 + w, -24 - d), N(0.6 + w, -17 - d), N(-2.4, -9), N(-1.4, -2), N(-3.4, 5)], G[2]); gloss(f, N, k, [[[-5, 11], [-6.4, -5], G[4], 1.4, 1.8], [[-5.6, -7], [-3.4 + w, -20 - d], G[4], 1.4, -2], [[-3, 0], [-2 + w, -17 - d], G[1], 1.4, 1.6]]); const q = f.form([N(9.4, 18), N(11.4, 10), N(10, 2), N(12 + w, -6), N(9 + w, -10), N(8.4, -2), N(8.8, 9)], G[1]); f.brush(N(10.2, 14), N(10 + w, -7), G[3], { w: 1.2, bend: -1, clip: q }); }
  if (P.style === 'lob') { const k = f.form([N(-3.8, 14), N(-8, 10), N(-8.6, 0), N(-9 + w, -9), N(-3.4 + w, -9.6), N(-2.6, -1), N(-3.4, 6)], G[2]); gloss(f, N, k, [[[-5.4, 12], [-5.4 + w, -7], G[4], 1.4, 1], [[-7, 6], [-7.6 + w, -7], G[1], 1.2, 0.6]]); const q = f.form([N(9.6, 18), N(11.6, 10), N(11.4, 1), N(9.6, -5), N(8.2, 1), N(8.8, 9)], G[1]); f.brush(N(10.4, 14), N(10, -1), G[3], { clip: q }); }
  if (P.style === 'tail') { f.brush(N(-4.4, 14), N(-4.6, 2), G[2], { w: 1.4, bend: -1.2 }); f.brush(N(9.6, 17), N(9.4, 6), G[2], { bend: -0.8 }); f.form([N(-9.6, 23), N(-6.4, 26), N(-5.4, 23), N(-8.4, 20.6)], '#e8465a'); }
  if (P.style === 'bun') { const b = f.form([N(-4, 25), N(-9, 25.6), N(-10.4, 31), N(-6, 35), N(0, 33.6), N(1.6, 28)], G[2]); gloss(f, N, b, [[[-8.6, 28], [-1, 32], G[4], 1.4, 1.6], [[-6, 26.6], [0, 29], G[1], 1.2, 1]]); f.brush(N(-4.4, 14), N(-5.2, 0), G[2], { w: 1.6, bend: -1.4 }); f.brush(N(9.6, 17), N(9.8, 4), G[2], { w: 1.2, bend: -1 }); f.brush(N(-3, 26), N(-9.4, 34.4), G[0]); }
  if (P.bangs) { const k = f.form([N(2.6, 26), N(-3, 22), N(-4.6, 15.4), N(-1, 17.6), N(2.6, 21), N(5, 17.6), N(9, 14.6), N(9.4, 20), N(6, 25)], G[2]); gloss(f, N, k, [[[2, 24.6], [-3.6, 17], G[4], 1.2, -1.4], [[4, 24.6], [8.6, 16.6], G[4], 1.2, 1.4], [[2.8, 25], [2.6, 21.4], G[0], 1, 0]]); }
  if (P.earring) { const [x, y] = N(-3.6, 6).map(Math.round); const k = hex(P.earring); for (const [a, b] of P.hoops ? [[0, 0], [-1, -1], [1, -1], [-1, -2], [1, -2], [0, -3]] : [[0, 0], [0, -1], [0, -2]]) f.dot(x + a, y + b, k); f.dot(x, y - (P.hoops ? 3 : 2), '#fffbe8'); }
  if (P.flower) for (const [x, y] of [[-7, 20], [-9, 17], [-7.6, 14]]) { f.form([N(x - 2.4, y), N(x, y + 2.4), N(x + 2.4, y), N(x, y - 2.4)], hex(P.flower)); f.dot(...N(x, y), '#ffd878'); }
}
