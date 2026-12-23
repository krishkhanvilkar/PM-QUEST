// The other half of the street. Her own figure: long legs, narrow waist, weight on one hip.
// Faces right; about a head shorter than Krish. Outfits: dress, saree, jacket, coat, office.
import { Ink, Limb, reach, hex } from '../lib/ink.mjs';

export const W = 170;
export const H = 200;
export const OX = 80;
export const OY = 186;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const ramp = (c) => { const k = hex(c); return [mix(k, [14, 12, 30], 0.68), mix(k, [14, 12, 30], 0.38), k, mix(k, [255, 246, 226], 0.24), mix(k, [255, 246, 226], 0.52)]; };

const BASE = {
  outfit: 'dress', top: '#b8283a', bottom: '#b8283a', skin: '#b87a52', hair: '#1c121a', style: 'long', shoe: '#1a1018', lip: '#a8323c',
  hip: [0, 82], lean: 0, footN: [-5, 0], footF: [7, 0], handN: [-7, -45], handF: [8, -44], bendN: -1, bendF: 1, nod: 0, sway: 0,
  smile: 0, lid: 0, glasses: null, prop: null, brow: 0,
};

export function woman(pose) {
  const P = { ...BASE, ...pose };
  const f = new Ink(W, H, OX, OY);
  const S = ramp(P.skin);
  const A = ramp(P.top);
  const B = ramp(P.bottom);
  const G = ramp(P.hair);
  const c = Math.cos(P.lean);
  const s = Math.sin(P.lean);
  const T = (x, y, q) => [P.hip[0] + x * c + y * s, P.hip[1] + y * c - x * s, q];
  const nk = T(0.6, 43);
  const N = (x, y, q) => { x *= 1.1; y *= 1.1; const a = -P.nod; return [nk[0] + x * Math.cos(a) - y * Math.sin(a), nk[1] + x * Math.sin(a) + y * Math.cos(a), q]; };
  const shN = T(-9.6, 36);
  const shF = T(9.4, 36);
  const long = P.outfit === 'coat' || P.outfit === 'office' || P.outfit === 'jacket';
  hairBack(f, N, G, P);
  arm(f, shF, P.handF, P.bendF, long ? A : S, S, true, long);
  for (const [foot, dx, far] of [[P.footF, 3.6, true], [P.footN, -3.4, false]]) leg(f, [P.hip[0] + dx, P.hip[1]], foot, far, P, S, B);
  body(f, T, P, A, B, S);
  neckHead(f, T, N, P, S, G);
  arm(f, shN, P.handN, P.bendN, long ? A : S, S, false, long);
  P.prop?.(f, { T, N, handF: [shF[0] + P.handF[0], shF[1] + P.handF[1]], handN: [shN[0] + P.handN[0], shN[1] + P.handN[1]] });
  return { img: f, pts: {} };
}

function leg(f, h, foot, far, P, S, B) {
  const { mid, end } = reach(h, [foot[0], foot[1] + 7], 39, 37, 1);
  const bare = P.outfit === 'dress' || P.outfit === 'office' || P.outfit === 'coat';
  const k = bare ? S : B;
  const L = new Limb(h, mid, end, [[0, 7.4, 7.2], [0.2, 7, 6.6], [0.5, 4.5, 4.5], [0.64, 5, 4.2], [0.92, 2.7, 2.6], [1, 2.7, 2.6]]);
  const m = f.flat(L.strip(-1, 1), k[far ? 1 : 2]);
  f.flat(L.strip(-1, -0.2), k[far ? 0 : 1], m);
  if (!far) f.flat(L.strip(0.35, 0.8), k[3], m);
  const [x, y] = end;
  const q = ramp(P.shoe);
  if (P.outfit === 'coat') { const b = new Limb(h, mid, end, [[0, 7.4, 7.2], [0.5, 4.8, 4.8], [0.56, 5.6, 5.4], [0.66, 5.6, 5], [1, 3.6, 3.6]]); const n = f.flat(b.strip(-1, 1, 0.55, 1), q[far ? 1 : 2]); f.flat(b.strip(0.3, 0.7, 0.55, 1), q[far ? 2 : 4], n); }
  // Heel, arch, toe
  f.form([[x - 3.4, y + 1], [x + 2.6, y + 1.4], [x + 7, y - 3.4], [x + 11, y - 5.6], [x + 10.6, y - 7, 1], [x + 4, y - 6.8], [x - 0.6, y - 2.6], [x - 1.8, y - 7, 1], [x - 3.2, y - 7, 1]], q[far ? 1 : 2]);
  f.brush([x + 3, y - 1.4], [x + 9.4, y - 5.2], q[4], { w: 1 });
}

function body(f, T, P, A, B, S) {
  const w = P.sway;
  const torso = [T(-4, 41.6), T(-10, 39.6), T(-11.4, 34), T(-9.8, 26), T(-6.8, 14), T(-9.6, 2), T(-10.8, -5, 1), T(10.4, -5, 1), T(9.4, 3), T(6.8, 14), T(11, 25), T(12, 29), T(11, 36), T(9, 39.4), T(4.6, 41.6)];
  if (P.outfit === 'dress' || P.outfit === 'saree') {
    const hem = Math.max(P.outfit === 'saree' ? -76 : -46, 6 - P.hip[1]);
    const wide = P.outfit === 'saree' ? 15 : 19;
    const m = f.form([T(-7, 13), T(-11, 0), T(-13, -20), [P.hip[0] - wide + w, P.hip[1] + hem, 1], [P.hip[0] - 5 + w, P.hip[1] + hem - 3], [P.hip[0] + 6 + w, P.hip[1] + hem + 1], [P.hip[0] + wide + w, P.hip[1] + hem - 2, 1], T(13, -20), T(10.4, 0), T(7, 13)], B[2]);
    f.form([T(-8, 13), T(-14, -10), [P.hip[0] - wide - 4 + w, P.hip[1] + hem - 5], [P.hip[0] - wide * 0.35 + w, P.hip[1] + hem - 5], T(-6, -20), T(-3, 4)], B[1], m);
    for (const [a, b, t] of [[-2, -6, 0], [3, 3, 1], [7, 11, 3], [9, 15, 0]]) f.brush(T(a, 2), [P.hip[0] + b + w, P.hip[1] + hem], B[t], { w: 1.8, bend: 2, clip: m });
    f.form([T(5, 4), T(9.6, -4), T(11, -22), T(7, -34), T(6, -14)], B[3], m);
    if (P.outfit === 'saree') { f.brush([P.hip[0] - wide + w, P.hip[1] + hem + 3], [P.hip[0] + wide + w, P.hip[1] + hem + 2], hex('#e8b84a'), { w: 3, clip: m }); }
  }
  const t = f.form(torso, A[2]);
  f.form([T(-12, 40), T(-5, 38), T(-4, 26), T(-3, 14), T(-6, 2), T(-6, -6), T(-13, -6), T(-14, 20)], A[1], t);
  f.brush(T(10, 36), T(10.6, 27), A[3], { w: 2, bend: 1.6, clip: t });
  f.brush(T(10.4, 24.6), T(2, 23.4), A[1], { w: 1.4, bend: -1, clip: t });
  f.brush(T(6, 12), T(8.6, -3), A[3], { w: 1.6, clip: t });
  if (P.outfit === 'dress') { // a square neckline, two straps
    f.form([T(-4, 42), T(-3.4, 35), T(5.6, 34.4), T(6.6, 42)], S[2], t); f.form([T(1.6, 41), T(5.6, 41), T(5, 35.4), T(2.4, 36)], S[3], t);
    f.brush(T(-6.6, 14), T(6.8, 14), A[0], { w: 2, clip: t });
  } else if (P.outfit === 'saree') {
    f.form([T(-8, 20), T(7.4, 20), T(7, 9), T(-7, 9)], S[2], t); f.form([T(-8, 20), T(-3, 20), T(-3, 9), T(-7, 9)], S[1], t);
    const d = f.form([T(-10, 40.6), T(-3.6, 41.6), T(10, 14), T(10.4, 2), T(-6, 4), T(-2, 18)], B[3]);
    f.form([T(-10, 40), T(-6.8, 41), T(3, 16), T(-6, 4), T(-2, 18)], B[1], d); f.brush(T(-4, 41), T(10, 13), hex('#e8b84a'), { w: 2, clip: d });
    const e = f.form([T(-10, 41), T(-5, 41), T(-10, 14), [P.hip[0] - 20 + w * 1.6, P.hip[1] - 26], [P.hip[0] - 27 + w * 1.6, P.hip[1] - 23], T(-16, 14)], B[2]); f.brush([P.hip[0] - 20 + w * 1.6, P.hip[1] - 24], [P.hip[0] - 27 + w * 1.6, P.hip[1] - 21], hex('#e8b84a'), { w: 3, clip: e });
  } else {
    // An open jacket over a light shirt
    const v = f.form([T(-3.4, 42, 1), T(-1, 26), T(-0.6, -5, 1), T(6, -5, 1), T(6, 26), T(5.6, 42, 1)], hex('#efe8e4')); f.form([T(-4, 42), T(0, 40), T(1.6, 20), T(0.6, -5), T(-3, -5)], hex('#a89ca8'), v);
    f.form([T(-1.6, 43), T(1, 33), T(4.4, 43)], S[2], v);
    f.brush(T(-3.6, 41), T(-0.6, 24), A[4], { w: 1.6 }); f.brush(T(6, 41), T(6, 24), A[4], { w: 1.6 }); f.brush(T(-0.6, 24), T(-1, -4), A[0], { w: 1.4 }); f.brush(T(6.2, 24), T(6.2, -4), A[0], { w: 1.2 });
    if (P.outfit === 'office') { const m = f.form([T(-10, 3), T(-11.6, -8), T(-10, -30), [P.hip[0] - 8, P.hip[1] - 40, 1], [P.hip[0] + 9, P.hip[1] - 40, 1], T(10.6, -28), T(11, -8), T(9.6, 3)], B[2]); f.form([T(-12, 4), T(-3, 2), T(-4, -42), T(-14, -42)], B[1], m); f.form([T(5, 0), T(10, -6), T(8.6, -36), T(5, -36)], B[3], m); }
    if (P.outfit === 'coat') { const m = f.form([T(-8.6, 12), T(-13, -8), [P.hip[0] - 17 + w, P.hip[1] - 42, 1], [P.hip[0] - 1 + w * 0.6, P.hip[1] - 44, 1], T(1, -4), T(3, -4), [P.hip[0] + 7 + w * 0.5, P.hip[1] - 43, 1], [P.hip[0] + 17 + w, P.hip[1] - 40, 1], T(12.4, -8), T(8, 12)], A[2]); f.form([T(-9, 12), T(-15, -14), [P.hip[0] - 20 + w, P.hip[1] - 46], [P.hip[0] - 9 + w, P.hip[1] - 46], T(-4, 2)], A[1], m); f.brush(T(10, 2), [P.hip[0] + 14 + w, P.hip[1] - 38], A[3], { w: 2, clip: m }); f.flat([T(-8.6, 14), T(8.4, 14), T(8.6, 10), T(-8.8, 10)], A[0]); f.flat([T(1, 14.6), T(5, 14.6), T(5, 9.4), T(1, 9.4)], hex('#d8b45a')); }
  }
}

function arm(f, sh, hand, bend, k, S, far, sleeve) {
  const to = [sh[0] + hand[0], sh[1] + hand[1]];
  const { mid, end } = reach(sh, to, 23, 22, bend);
  const L = new Limb(sh, mid, end, sleeve ? [[0, 5, 4.6], [0.3, 4.6, 4.3], [0.5, 4, 4], [1, 3.4, 3.3]] : [[0, 4.2, 4], [0.3, 3.8, 3.6], [0.5, 3, 3], [0.65, 3.2, 3], [1, 2, 2]]);
  const m = f.flat(L.strip(-1, 1), k[far ? 1 : 2]);
  f.flat(L.strip(-1, -0.25), k[far ? 0 : 1], m);
  if (!far) f.flat(L.strip(0.3, 0.8), k[3], m);
  const v = [end[0] - mid[0], end[1] - mid[1]]; const l = Math.hypot(...v) || 1; const u = [v[0] / l, v[1] / l];
  const E = (a, b) => [end[0] + u[0] * a - u[1] * b, end[1] + u[1] * a + u[0] * b];
  f.form([E(-0.6, 2), E(3, 2.6), E(8.6, 0.8), E(8.4, -0.8), E(3, -2.4), E(-0.6, -2)], S[far ? 2 : 3]);
  f.brush(E(1, -1.4), E(7, -0.8), S[1], { w: 1 });
}

function hairBack(f, N, G, P) {
  const w = P.sway * 0.8;
  if (P.style === 'long' || P.style === 'wave') { const m = f.form([N(-3, 24), N(-11, 17), N(-12.4, 4), N(-14 + w * 0.4, -10), N(-15 + w, -25), N(-8 + w, -28), N(-3, -14), N(1, 0), N(4, 18)], G[1]); f.brush(N(-10, 14), N(-12 + w, -24), G[3], { w: 1.8, bend: 2, clip: m }); f.brush(N(-7, 8), N(-8 + w, -24), G[0], { w: 1.8, bend: 1.4, clip: m }); }
  if (P.style === 'tail') { const m = f.form([N(-7, 21), N(-13, 24), N(-19 + w, 14), N(-20 + w * 1.4, -6), N(-15 + w * 1.4, -12), N(-14 + w, 6), N(-9, 15)], G[2]); f.brush(N(-13, 20), N(-18 + w * 1.4, -8), G[4], { w: 1.6, bend: 3, clip: m }); }
  if (P.style === 'braid') for (let i = 0; i < 7; i++) f.form([N(-9 - i * 0.6 + w * i * 0.15, 8 - i * 7), N(-5.6 - i * 0.6 + w * i * 0.15, 4 - i * 7), N(-8.6 - i * 0.6 + w * i * 0.15, -1 - i * 7), N(-12 - i * 0.6 + w * i * 0.15, 4 - i * 7)], G[i & 1 ? 1 : 2]);
}

function neckHead(f, T, N, P, S, G) {
  const n = f.form([T(-4.6, 40), T(-3, 44), N(-3.4, 6), N(3.4, 5), T(3.4, 44), T(5.4, 40)], S[2]);
  f.form([T(-5, 40), N(-4, 6), N(3.6, 4), N(1, 0), T(0, 41)], S[1], n);
  // A soft oval, a small chin
  const m = f.form([N(-5.4, 7), N(-6.8, 14), N(-4, 22), N(3, 23), N(7.6, 18), N(8.2, 12), N(7.2, 6), N(4.8, 2), N(2.4, 1.2), N(-2.4, 3.4)], S[3]);
  f.form([N(-8, 23), N(-2.4, 21), N(-2, 11), N(-0.6, 5), N(2.4, 0.4), N(-6, 1)], S[2], m);
  f.form([N(-1.4, 5), N(4.6, 2.6), N(3, 0), N(-3, 2)], S[1], m);
  // Eyes with a lash line; closed when she laughs
  for (const x of [1.4, 6]) {
    if (P.lid > 0.6) f.brush(N(x - 1.6, 12.4), N(x + 1.4, 12.6), G[0], { w: 1.2, bend: -0.8 });
    else { const [ex, ey] = N(x, 13); for (const [i, j, k] of [[-1, 0, '#f4ece4'], [0, 0, '#22120f'], [1, 0, '#22120f'], [0, -1, '#5a3020'], [1, -1, '#22120f'], [-1, -1, '#e8d8cc']]) f.dot(ex + i, ey + j, hex(k)); f.brush([ex - 1.8, ey + 1], [ex + 2, ey + 1.6], G[0], { w: 1 }); }
    f.brush(N(x - 1.5, 16.4 + P.brow * 0.8), N(x + 1.6, 16.6 + P.brow * 0.8), mix(G[2], S[2], 0.35), { w: 1, bend: 0.6 });
  }
  f.brush(N(4.4, 12), N(5.2, 9), S[2], { w: 1 });
  f.dot(...N(4.6, 8.4), S[1]);
  const lip = hex(P.lip);
  if (P.smile > 1) { f.form([N(1.8, 6.6), N(6.4, 6.8), N(5.4, 4), N(3, 3.8)], lip); f.brush(N(2.6, 6), N(5.8, 6.1), hex('#fff6f0'), { w: 1 }); } else f.brush(N(2.2, 5.4 + P.smile * 0.6), N(6, 5.6 + P.smile * 0.4), lip, { w: 1.6, bend: -P.smile * 0.9 });
  if (P.gasp) f.form([N(3, 6.2), N(5.4, 6.2), N(5.2, 3), N(3.2, 3)], hex('#3a1014'));
  if (P.glasses) { const k = hex(P.glasses); const y = P.peek ? 9 : 12.6; for (const x of [1.4, 6]) f.flat([N(x - 2.4, y + 1.8), N(x + 2, y + 1.8), N(x + 1.6, y - 1.8), N(x - 2, y - 1.8)], k); f.brush(N(-5, y + 1.8), N(8, y + 1.8), k, { w: 1 }); f.dot(...N(0.6, y + 1), hex('#fff')); }
  // Hair over the crown, parted, one side forward
  const h = f.form([N(-6.4, 3), N(-9.4, 12), N(-8.6, 21), N(-3, 26.4), N(4, 26), N(8.4, 21), N(8.6, 15.4), N(6, 19.6), N(1, 21.2), N(-3, 18), N(-4.4, 11), N(-4.4, 5)], G[2]);
  f.form([N(-10, 4), N(-9.4, 18), N(-5.6, 22), N(-5, 10), N(-5, 3)], G[1], h);
  f.brush(N(-2, 24.4), N(4, 24), G[3], { w: 1.2, bend: 1, clip: h });
  f.brush(N(-7, 18), N(-6, 6), G[3], { w: 1.4, bend: 1, clip: h });
  if (P.style === 'bun') { const b = f.form([N(-8, 20), N(-14, 23), N(-13, 30), N(-6, 30), N(-4, 25)], G[2]); f.brush(N(-12, 28), N(-7, 28), G[4], { w: 1.4, bend: 1, clip: b }); }
  if (P.style === 'bob') { const b = f.form([N(-9, 20), N(-11, 8), N(-9, -1, 1), N(-3, 0, 1), N(-3.4, 12)], G[2]); f.brush(N(-8, 18), N(-7, 1), G[4], { w: 1.4, bend: 1.4, clip: b }); }
  if (P.earring) { f.dot(...N(-3.6, 8), hex(P.earring)); f.dot(...N(-3.6, 7), hex(P.earring)); }
  if (P.flower) { f.form([N(-9, 22), N(-5, 25), N(-2.6, 21), N(-6, 18)], hex(P.flower)); f.dot(...N(-6, 21.4), hex('#ffe08a')); }
}
