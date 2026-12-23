// Krish. Eight heads tall, wide at the shoulder, narrow at the waist, long in the leg. Wet hair
// combed back, with strands that never stay there. One hand lives in his pocket.
import { Ink, Limb, R, reach } from '../lib/ink.mjs';
import { head } from './krish-head.mjs';
import { wornCloth, wornLimb, bruise } from './krish-wear.mjs';
import { SKIN, HENLEY, FAR, SLACK, SLACKF, SUIT, SUITF, SHIRT, SHOE, OXFORD, GUN } from './krish-tones.mjs';

export const W = 250;
export const H = 224;
export const OX = 104;
export const OY = 206;

const THIGH = 44;
const SHIN = 42;
const TALL = 1.045; // six foot two; everyone who borrows this body gets it at the ordinary size
const UPPER = 27;
const FORE = 25;

const BASE = {
  outfit: 'henley', hip: [0, 93.6], lean: 0, footN: [-7, 0], footF: [8, 0], toeN: 0, toeF: 0,
  nod: 0, headX: 0, headY: 0, twist: 0,
  gun: null, // weapon angle, or null for empty hands
  handN: 'pocket', // near hand: 'pocket', or [x, y] from the shoulder
  handF: [5, -51], // far hand, from the shoulder; this is the gun arm
  bendN: null, bendF: null, gunFront: true, watch: false,
  fist: false, lid: 0.25, wind: 0,
  wear: 0, // 0 clean, 1 dusty and nicked, 2 torn, 3 wrecked
  open: 0, // jacket being torn open, 0..1
  build: 1, bulk: 1, sleeves: null, headFn: null, pistol: false, // other people borrow this body
};

export function krish(pose = {}) {
  const P = { ...BASE, ...pose };
  const tall = P.headFn ? 1 : TALL;
  P.hip = [P.hip[0], P.hip[1] * tall];
  const suit = P.outfit === 'suit';
  const f = new Ink(W, H, OX, OY, P.scale ?? 1);
  const c = Math.cos(P.lean);
  const s = Math.sin(P.lean);
  const T = (w, l, h) => [P.hip[0] + (w *= P.build) * c + l * s, P.hip[1] + l * c - w * s, h];
  const shN = T(-17 + P.twist, 44);
  const shF = T(16.4 + P.twist, 43);
  const far = reach(shF, [shF[0] + P.handF[0], shF[1] + P.handF[1]], UPPER, FORE, P.bendF ?? (P.gun === null ? 1 : -1));
  const armF = () => {
    if (P.gun !== null) (P.pistol ? pistol : rifle)(f, far.end, P.gun);
    arm(f, shF, far, suit, true, P);
  };
  if (!P.gunFront) armF();
  leg(f, [P.hip[0] + 5.4 * P.bulk, P.hip[1]], P.footF, P.toeF, true, suit, P.wear, tall, P.bulk);
  leg(f, [P.hip[0] - 5.2 * P.bulk, P.hip[1]], P.footN, P.toeN, false, suit, P.wear, tall, P.bulk);
  neck(f, T, suit && !P.open);
  if (suit && !P.open) jacket(f, T);
  else {
    const m = henley(f, T, !!P.headFn);
    if (P.wear) wornCloth(f, m, P, c, s);
    if (P.open) torn(f, T, P.open);
  }
  (P.headFn ?? head)(f, T(1, 54.4), P);
  if (P.gunFront) armF();
  if (P.wear > 1) bruise(f, T, P);
  const nh = P.handN === 'pocket' ? [P.hip[0] - 9, P.hip[1] - 3.4] : P.handN && [shN[0] + P.handN[0], shN[1] + P.handN[1]];
  if (nh) arm(f, shN, reach(shN, nh, UPPER, FORE, P.bendN ?? -1), suit, false, P);
  const g = P.gun ?? 0;
  const e = far.end;
  const reachOut = P.pistol ? 23 : 46;
  const muzzle = [OX + e[0] + Math.cos(g) * reachOut - Math.sin(g) * 4, OY - e[1] - Math.sin(g) * reachOut - Math.cos(g) * 4];
  // Where he is looking from, for the days when that matters
  const q = [Math.cos(-P.nod), Math.sin(-P.nod)]; const n = T(1, 54.4);
  const eyes = [OX + n[0] + (17 * q[0] - 34 * q[1] - 6) * 0.236, OY - n[1] - (17 * q[1] + 34 * q[0] + 20) * 0.236];
  return { img: f, pts: { muzzle, head: [OX + T(4, 64)[0], OY - T(4, 64)[1]], ...(P.stare && { eyes }) } };
}

// ------------------------------------------------------------------ legs
const thick = (prof, k) => (k === 1 ? prof : prof.map(([t, a, b]) => [t, a * k, b * k]));
function leg(f, h, foot, toe, far, suit, wear, tall, bulk) {
  const { mid, end } = reach(h, [foot[0], foot[1] + 8], THIGH * tall, SHIN * tall, 1);
  const k = suit ? (far ? SUITF : SUIT) : far ? SLACKF : SLACK;
  shoe(f, end, toe, far, suit);
  // Full at the top, a clean knee, a slim calf, the hem breaking once on the shoe
  const L = new Limb(h, mid, [end[0], end[1] - 2], thick(suit
    ? [[0, 8.6, 8.8], [0.2, 8.2, 8.2], [0.5, 6.4, 6.3], [0.68, 6.4, 5.8], [0.93, 5.5, 5.4], [1, 5.9, 5.8]]
    : [[0, 8.6, 9], [0.18, 8.2, 8.6], [0.5, 6, 6.1], [0.66, 6.3, 5.4], [0.92, 4.6, 4.5], [1, 5.1, 5.1]], bulk));
  const m = f.flat(L.strip(-1, 1), k[2]);
  const wob = (a, b, q) => (t) => a + b * Math.sin(t * q) + (Math.abs(t - 0.5) < 0.05 ? 0.12 : 0);
  f.flat(L.strip(-1, wob(-0.22, 0.12, 9)), k[1], m);
  f.flat(L.strip(-1, wob(-0.72, 0.1, 11)), k[0], m);
  f.flat(L.strip(wob(0.34, 0.1, 10), 0.86), k[3], m);
  if (!far) {
    f.flat(L.strip(wob(0.6, 0.06, 14), 0.74, 0.12, 0.4), k[4], m);
    f.flat(L.strip(wob(0.56, 0.06, 13), 0.7, 0.6, 0.8), k[4], m);
  }
  // Drag lines at the hip, the knee and the ankle
  const g = (t0, v0, t1, v1, c, w = 1.4, bend = 0.8) => f.brush(L.pt(t0, v0), L.pt(t1, v1), c, { w, w1: 0.8, bend, clip: m });
  g(0.05, 0.9, 0.14, -0.4, k[1], 1.8);
  g(0.1, 0.9, 0.2, 0, k[1]);
  g(0.47, -0.9, 0.5, 0.6, k[0], 1.8);
  g(0.52, -0.8, 0.545, 0.4, k[1]);
  g(0.45, 0.8, 0.48, -0.2, k[4], 1);
  g(0.87, -0.9, 0.9, 0.7, k[0], 1.6);
  g(0.93, 0.9, 0.95, -0.6, k[0], 1.6);
  g(0.91, 0.9, 0.925, 0, k[4], 1);
  if (suit && !far) f.flat(L.strip(0.1, 0.22, 0.14, 0.9), k[3], m); // pressed crease
  if (wear) wornLimb(f, L, m, wear, far, 'leg');
}

function shoe(f, a, toe, far, suit) {
  const c = Math.cos(toe);
  const s = Math.sin(toe);
  const F = (x, y, h) => [a[0] + x * c - y * s, a[1] + x * s + y * c, h];
  if (suit) {
    const k = OXFORD;
    const m = f.form([F(-5.6, 1), F(3, 2), F(8, -2.4), F(14.4, -4.2), F(17.4, -6.4), F(16.6, -8, 1), F(-5.6, -8, 1)], k[2]);
    f.form([F(-6, 0), F(1, -2), F(6, -5), F(16, -7), F(16, -9), F(-6, -9)], k[1], m);
    f.brush(F(6, -1.6), F(14.6, -5), k[4], { w: 1.4, w1: 0.8, bend: 0.8, clip: m });
    f.brush(F(-5, -7.4), F(16.6, -7.4), k[0], { clip: m });
    if (!far) f.brush(F(-4, -0.4), F(-3.4, -4.4), k[3], { clip: m });
    return;
  }
  // Low leather sneaker, no logo, nothing to prove
  const k = SHOE;
  const m = f.form([F(-6, 1.4), F(3.4, 2.6), F(8, -1.6), F(13.6, -3), F(16.6, -5.4), F(16.4, -8, 1), F(-6.4, -8, 1)], far ? k[1] : k[3]);
  f.form([F(-7, 2), F(-1, 1), F(0, -3), F(5, -5.6), F(-7, -6)], far ? k[0] : k[2], m);
  if (!far) f.form([F(9, -2.4), F(13.4, -3.4), F(15.6, -5.2), F(10, -4.8)], k[4], m);
  f.flat([F(-7, -5.7), F(17, -5.7), F(17, -9), F(-7, -9)], far ? k[1] : k[4], m);
  f.brush(F(-6, -7.5), F(16, -7.5), k[1], { clip: m });
  f.brush(F(-6, -5.4), F(15, -5.4), far ? k[0] : k[1], { clip: m });
  for (let i = 0; i < 4; i++) f.brush(F(3.6 + i * 1.8, 1 - i * 1.3), F(5.4 + i * 1.6, 0.2 - i * 1.2), far ? k[0] : k[1], { clip: m });
}

// ------------------------------------------------------------------ arms
function arm(f, sh, { mid, end }, suit, far, P) {
  const pocket = !far && P.handN === 'pocket';
  const k = P.sleeves ? P.sleeves[far ? 1 : 0] : suit ? (far ? SUITF : SUIT) : far ? FAR : HENLEY;
  const v = [end[0] - mid[0], end[1] - mid[1]];
  const l = Math.hypot(...v) || 1;
  const u = [v[0] / l, v[1] / l];
  const E = (a, b) => [end[0] + u[0] * a - u[1] * b, end[1] + u[1] * a + u[0] * b];
  if (!pocket) hand(f, E, P.fist || (far && P.gun !== null));
  if (!suit) {
    const S = new Limb(sh, mid, E(0, 0), [[0, 5, 5], [0.6, 5.2, 4.9], [0.78, 4.6, 4.4], [1, 3.1, 3]]);
    const q = f.flat(S.strip(-1, 1, 0.6), SKIN[far ? 2 : 3]);
    f.flat(S.strip(-1, (t) => -0.1 + 0.2 * Math.sin(t * 14), 0.6), SKIN[far ? 1 : 2], q);
    f.flat(S.strip(-1, -0.62, 0.6), SKIN[far ? 0 : 1], q);
    f.flat(S.strip(0.5, 0.86, 0.7, 0.92), SKIN[far ? 3 : 4], q);
  }
  // Deltoid, biceps, a taper to the wrist
  const L = new Limb(sh, mid, E(-1.4, 0), thick(suit
    ? [[0, 7.2, 6.8], [0.16, 7.4, 6.8], [0.5, 5.6, 5.4], [0.66, 5.6, 5.2], [1, 4.4, 4.3]]
    : [[0, 6.5, 6.3], [0.16, 6.8, 6.5], [0.34, 5.9, 6.2], [0.5, 5, 5.2], [0.62, 5.9, 5.5], [0.72, 5.6, 5.3], [0.76, 5.1, 4.9], [1, 4, 4]], P.bulk));
  const cap = [];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; cap.push([sh[0] + Math.cos(a) * 6.8 * P.bulk, sh[1] + Math.sin(a) * 6.6 * P.bulk]); }
  const t1 = suit ? 1 : 0.76;
  const m = f.mask(L.strip(-1, 1, 0, t1));
  f.mask(cap).forEach((b, i) => { if (b) m[i] = 1; });
  f.paint(m, k[2]);
  const wob = (a, b, q, r = 0) => (t) => a + b * Math.sin(t * q + r);
  f.flat(L.strip(-1.2, wob(-0.16, 0.16, 12, 1)), k[1], m);
  f.flat(L.strip(-1.2, wob(-0.66, 0.14, 13)), k[0], m);
  f.flat(L.strip(wob(0.3, 0.14, 11, 2), 1.2), k[3], m);
  f.flat(L.strip(wob(0.62, 0.08, 12, 2), 0.86, 0.1, 0.34), k[4], m);
  f.form([[sh[0] - 3, sh[1] + 6.6], [sh[0] + 3, sh[1] + 6.6], [sh[0] + 6, sh[1] + 2], [sh[0] + 1, sh[1] + 4]], k[3], m);
  const g = (t0, v0, t1, v1, c, w = 1.4, bend = 0.7) => f.brush(L.pt(t0, v0), L.pt(t1, v1), c, { w, w1: 0.8, bend, clip: m });
  g(0.45, 1, 0.49, -0.5, k[1], 1.8);
  g(0.49, 1, 0.52, -0.7, k[0], 1.6);
  g(0.53, 0.8, 0.57, -0.4, k[1]);
  g(0.4, 0.9, 0.44, 0.1, k[1]);
  g(0.2, -0.4, 0.38, 0.3, k[1], 1.2);
  if (!suit) {
    g(0.6, -0.9, 0.635, 1, k[1], 1.4);
    g(0.655, -1, 0.68, 0.9, k[0], 1.4);
    g(0.67, 0.2, 0.685, 1, k[4], 1);
    g(0.71, -1, 0.725, 1, k[1], 1.2);
    g(0.75, -1, 0.755, 1, k[0], 1, 0.2);
  }
  if (P.wear && !suit) wornLimb(f, L, m, P.wear, far, 'arm');
  if (suit && !pocket) {
    f.flat([E(-2, 4.4), E(1.6, 4), E(1.6, -4), E(-2, -4.4)], SHIRT[3]);
    f.flat([E(-2, -0.6), E(1.6, -0.6), E(1.6, -4), E(-2, -4.4)], SHIRT[1]);
    f.dot(...E(0, -1.6), '#d8b35a');
    for (let i = 0; i < 3; i++) f.dot(...E(-4.6 - i * 1.9, -3), k[4], m);
  }
  if (P.watch && !far) {
    f.flat([E(1.4, 4), E(4.4, 3.8), E(4.4, -3.8), E(1.4, -4)], '#1a1410');
    f.flat([E(1.2, 2.6), E(4.8, 2.6), E(4.8, -1.6), E(1.2, -1.6)], '#c9a24a');
    f.flat([E(2, 1.8), E(4, 1.8), E(4, -0.8), E(2, -0.8)], '#fff6d8');
  }
  if (!pocket) return;
  // The hand is in there, thumb out
  const q = suit ? SUIT : SLACK;
  const [x, y] = end;
  f.form([[x - 3, y + 0.6], [x + 4, y - 1], [x + 4.4, y - 8], [x + 1, y - 13], [x - 2.6, y - 8]], q[2]);
  f.form([[x + 0.8, y - 3], [x + 3.4, y - 3.2], [x + 3.4, y - 8], [x + 1.4, y - 9.6]], q[3]);
  f.brush([x - 4, y + 1.4], [x + 5.4, y - 1.8], q[0], { w: 1.4, bend: 0.4 });
  if (!suit) f.form([[x + 1, y + 2], [x + 4.4, y + 1.6], [x + 6.6, y - 3], [x + 4.6, y - 2.6]], SKIN[3]);
}

function hand(f, E, grip) {
  const k = SKIN;
  if (grip) {
    const m = f.form([E(-1, 3), E(5, 4), E(8.6, 2), E(8, -3.4), E(3, -4.6), E(-1, -3)], k[3]);
    f.form([E(-1, -0.4), E(5, -1), E(8, -2), E(6, -5), E(-1, -4)], k[1], m);
    for (const x of [4.4, 6.4]) f.brush(E(x, 2.6), E(x + 0.4, -3), k[1], { clip: m });
    return;
  }
  const m = f.form([E(-1, 3), E(4, 3.8), E(8, 3), E(12.4, 1.4), E(12.6, -0.8), E(8, -3), E(3, -3.6), E(-1, -3)], k[3]);
  f.form([E(-1, 0), E(5, 0), E(12, 0), E(12, -2), E(5, -5), E(-1, -4)], k[2], m);
  f.form([E(3, -2), E(8, -2), E(12, -1), E(8, -5), E(3, -5)], k[1], m);
  f.form([E(1.6, 3), E(5, 5), E(8.4, 4.2), E(6, 2.6)], k[4]);
  f.brush(E(6.4, 0.8), E(11.6, 0.4), k[1], { clip: m });
}

// ------------------------------------------------------------------ torso
function neck(f, T, suit) {
  const m = f.form([T(-7.6, 50), T(-5, 54), T(-4.6, 62), T(4.4, 62), T(4.6, 55), T(6.4, 50.6), T(1, 44)], SKIN[2]);
  f.form([T(-8, 49), T(-5, 64), T(2, 62), T(-0.4, 55), T(-1.6, 50)], SKIN[1], m);
  f.form([T(-5, 63), T(6, 63), T(5, 56.6), T(1, 55), T(-4, 58)], SKIN[0], m); // shadow of the jaw
  if (!suit) f.brush(T(-3.6, 57), T(1.6, 48), SKIN[3], { bend: -0.8, clip: m });
}

function henley(f, T, crew) {
  const k = HENLEY;
  // Square shoulders, long lats, small waist
  const m = f.form([
    T(-6, 53.6), T(-13, 52), T(-22, 48), T(-21, 35), T(-16, 20), T(-12, 8), T(-12.4, -5, 1),
    T(11.6, -5, 1), T(11.2, 8), T(14.6, 21), T(19.6, 35), T(21, 46.6), T(13, 51), T(6.4, 53.2)], k[2]);
  const g = (a, b, c, w = 1.4, bend = 0.8, w1 = 0.8) => f.brush(T(...a), T(...b), c, { w, w1, bend, clip: m });
  // The flank falls into shadow; that edge is what draws the V
  f.form([T(-24, 48), T(-15, 41), T(-12.6, 28), T(-7.4, 15), T(-5, 4), T(-6, -6), T(-16, -6), T(-24, 20)], k[1], m);
  f.form([T(-24, 38), T(-17.6, 32), T(-13.4, 18), T(-10, 7), T(-10.4, -6), T(-18, -6), T(-26, 20)], k[0], m);
  // Chest carries the light; the cloth hangs from it
  f.form([T(-14, 47), T(-7, 47.6), T(-3, 41), T(-3.6, 35), T(-9, 34), T(-14, 38)], k[3], m);
  f.form([T(3, 42), T(5, 48), T(13, 49), T(19.6, 45), T(18.8, 36), T(13, 31.4), T(5, 32.6)], k[3], m);
  f.form([T(8, 47.4), T(14, 47.6), T(18, 44), T(14, 43.4), T(9.6, 44.6)], k[4], m);
  f.form([T(-15, 34), T(-9, 31.6), T(-1, 32.4), T(-3, 29.6), T(-10, 28), T(-15, 30)], k[1], m);
  f.form([T(18.6, 34), T(12, 30.6), T(4.4, 31.6), T(6, 28.6), T(13, 27.6), T(17, 30)], k[1], m);
  f.form([T(5, 26), T(12.6, 25), T(12.6, 16), T(10, 5), T(6.4, 4), T(5, 14)], k[3], m);
  // Long pulls from chest to hip, then the hem bunching at the belt
  g([-11, 27], [-3.4, 9], k[0], 1.6, 1.6);
  g([-7, 24], [0, 12], k[1], 1.4, 1);
  g([13.4, 24], [4, 13], k[1], 2, 1.6);
  g([12, 15], [2.6, 7.4], k[1], 1.8, 1.4);
  g([11.6, 16.6], [5, 10.4], k[4], 1, 1);
  g([-10, 5.4], [2, 2.4], k[0], 1.8, -1.6);
  g([11, 6], [1, 1.6], k[1], 2, 1.4);
  g([10.4, 4.4], [4, 2], k[4], 1, 0.6);
  g([-10.6, 0.6], [-2, -1.6], k[0], 1.6, -1);
  g([11.4, 0.4], [4, -1.8], k[1], 1.6, 0.8);
  g([-20, 42], [-13, 34], k[0], 1.8, 1.4);
  g([19.8, 41], [15, 34], k[1], 1.6, -1);
  g([-12.6, -4], [12, -4], k[0], 1.8, 0, 1.8);
  if (crew) { // other people do theirs up
    f.flat([T(-7.4, 54.4), T(-3, 50.4), T(3, 49.6), T(7.6, 53.6), T(6, 55), T(2, 52.4), T(-3, 53)], k[1]);
    f.brush(T(-6.8, 54), T(7, 53.4), k[4], { w: 1, bend: -3.4 });
    return m;
  }
  // First two buttons open: collarbone, sternum, the inside of the chest
  const o = f.form([T(-6, 53.4, 1), T(-3.4, 45), T(0.8, 34.4, 1), T(2.6, 34.4, 1), T(5, 44), T(6.8, 52.8, 1)], SKIN[2]);
  f.form([T(-7, 54), T(-1.4, 54), T(-0.4, 46), T(1, 38), T(0.4, 33), T(-4, 44)], SKIN[1], o);
  f.form([T(2.6, 50), T(6, 52), T(4.6, 44.6), T(2.8, 39), T(2, 44)], SKIN[3], o);
  f.brush(T(-4.6, 50.4), T(-0.4, 48), SKIN[0], { w: 1.2, bend: -0.5, clip: o });
  f.brush(T(6, 50), T(1.8, 48), SKIN[4], { w: 1.2, bend: 0.5, clip: o });
  f.brush(T(0.9, 46), T(1.4, 36), SKIN[0], { clip: o });
  // Collar band falling open
  const e = (a, b, c, w = 1, bend = 0) => f.brush(T(...a), T(...b), c, { w, w1: Math.max(1, w - 0.4), bend });
  e([-7, 53.6], [-4, 45], k[4], 2, -0.4);
  e([-4, 45], [0.2, 34], k[3], 2, -0.4);
  e([-5.2, 44.6], [-1.2, 34], k[0]);
  e([7.4, 53], [5.6, 45], k[4], 1.8, 0.3);
  e([5.6, 45], [3, 34], k[4], 1.8, 0.3);
  e([6.8, 44.6], [4.2, 34], k[1]);
  e([0.4, 33.4], [0.6, 26], k[1]);
  e([3.6, 33.4], [3.4, 26], k[0]);
  e([0.8, 25.6], [3.4, 25.6], k[1]);
  for (const [x, y] of [[5.4, 41], [4.2, 36.6], [2, 29.6]]) { f.dot(...T(x, y), '#fffaf0'); f.dot(...T(x, y - 1), '#6b4a1a'); }
  return m;
}

function jacket(f, T) {
  const k = SUIT;
  // Roped shoulder, nipped waist, a clean flare over the hip
  const m = f.form([
    T(-6, 53), T(-14, 51.4), T(-22.8, 49, 1), T(-21.6, 34), T(-16, 20), T(-12.6, 11), T(-14.4, 0), T(-15.6, -12, 1), T(-3, -13.4), T(2.6, -10, 1),
    T(4, -10, 1), T(9, -13), T(15, -11.4, 1), T(13.4, 0), T(12.2, 12), T(15.4, 21), T(20.6, 34), T(22, 48.4, 1), T(13, 51), T(7, 52.6)], k[2]);
  const g = (a, b, c, w = 1.4, bend = 0.8, w1 = 0.8) => f.brush(T(...a), T(...b), c, { w, w1, bend, clip: m });
  f.form([T(-25, 50), T(-14.6, 44), T(-14, 30), T(-9, 18), T(-7, 9), T(-8, -14), T(-20, -14), T(-26, 20)], k[1], m);
  f.form([T(-25, 44), T(-18.6, 36), T(-14, 20), T(-10.6, 10), T(-12, -14), T(-20, -14), T(-28, 20)], k[0], m);
  f.form([T(12, 48), T(19.6, 45), T(18.6, 34), T(13.6, 22), T(10.6, 11), T(12.4, -11), T(9, -12), T(7.8, 10), T(10, 24), T(13, 34)], k[3], m);
  g([19.6, 43], [13.6, 21.6], k[4], 1.4, -1.2);
  g([12.4, 10], [13.8, -8], k[4], 1.2, 0.8);
  g([-20, 40], [-10, 27], k[0], 1.6, 1.4);
  g([-12, 14], [-2, 10], k[0], 1.6, -1);
  g([11.6, 14], [5, 9.6], k[1], 1.6, 1);
  g([-12.4, 7], [-4, 5], k[0], 1.4, -0.8);
  // Shirt and a narrow black tie
  const v = f.form([T(-5.8, 54, 1), T(-4, 42), T(3, 12, 1), T(6.4, 38), T(8.4, 53.4, 1)], SHIRT[3]);
  f.form([T(-7, 55), T(-1, 54), T(0, 40), T(2.6, 14), T(-1, 20), T(-6, 40)], SHIRT[1], v);
  f.flat([T(0, 47.4), T(4.4, 47.4), T(3.8, 43.6), T(5.2, 20), T(3, 13), T(0.4, 22), T(0.8, 43.6)], '#07080d', v);
  f.brush(T(3.4, 42), T(3.9, 20), k[4], { clip: v });
  f.brush(T(0.6, 43.4), T(3.8, 43.4), k[3], { clip: v });
  f.brush(T(1, 47), T(3.8, 47), k[3], { clip: v });
  // Collar points
  f.flat([T(-6.4, 55.4), T(-3.4, 53), T(1.2, 47), T(-3.4, 43.6), T(-6.2, 50)], SHIRT[2]);
  f.flat([T(8.8, 54.6), T(6.6, 52.6), T(3.6, 47), T(6.6, 43.8), T(8.8, 50)], SHIRT[4]);
  f.brush(T(-3.4, 43.4), T(1, 46.6), SHIRT[0]);
  f.brush(T(6.4, 43.6), T(3.8, 46.6), SHIRT[1]);
  // Peak lapels
  const lp = f.flat([T(-7, 53), T(-12.6, 40.4), T(-9.6, 39.4), T(-12, 36), T(2.6, 9.6), T(-1.6, 30), T(-4, 43)], k[1]);
  f.brush(T(-6.6, 52), T(-4, 42), k[4], { w: 1.4, clip: lp });
  f.brush(T(-4, 42), T(2.6, 10.4), k[4], { w: 1.4, w1: 1, bend: -1.2, clip: lp });
  f.brush(T(-12.6, 40), T(-9.4, 39.2), k[4]);
  f.brush(T(-12, 35.8), T(2, 9.6), k[0], { w: 1.4, bend: 0.8 });
  const rp = f.flat([T(9.2, 53), T(14.4, 41), T(11.6, 39.8), T(13.6, 36.4), T(3.6, 9.6), T(6.2, 30), T(7, 43)], k[3]);
  f.brush(T(8.8, 52), T(7, 42), k[4], { w: 1.6, clip: rp });
  f.brush(T(7, 42), T(3.8, 11), k[4], { w: 1.4, w1: 1, bend: 0.8, clip: rp });
  f.brush(T(13.6, 36), T(4.2, 9.6), k[0], { w: 1.6, bend: -0.6 });
  f.brush(T(14.4, 40.6), T(11.4, 39.6), k[0]);
  // Button, front edge, flaps, pocket square
  g([3.4, 9], [3.2, -9], k[0], 1.4, 0);
  g([4.4, 8], [4.4, -9], k[4], 1, 0);
  f.flat([T(4.6, 9.4), T(6.4, 9.4), T(6.4, 7.4), T(4.6, 7.4)], k[4], m);
  g([-12, -1], [-4.6, -1.8], k[0], 1.4, 0);
  g([7, -1.8], [13.4, -0.8], k[0], 1.4, 0);
  f.flat([T(12.6, 33.6), T(17, 34.6), T(17, 36), T(15.6, 37.8), T(14.4, 36.2), T(13, 37)], SHIRT[4], m);
  g([12.4, 33.2], [17.4, 34.2], k[0], 1, 0);
  g([-14.4, -11], [-3, -12.4], k[3], 1, 0.4);
}

/** The jacket coming apart down the middle: two halves pulled wide off the shirt beneath. */
function torn(f, T, q) {
  const k = SUIT;
  const d = q * 15;
  const l = f.form([T(-10, 52), T(-22, 49, 1), T(-24 - d * 0.4, 30), T(-20 - d, 4), T(-24 - d * 1.3, -14, 1), T(-14 - d, -10), T(-10 - d * 0.7, 8), T(-11 - d * 0.3, 24), T(-8 - d * 0.2, 40)], k[1]);
  f.form([T(-10, 52), T(-13 - d * 0.2, 36), T(-15 - d * 0.7, 8), T(-10 - d * 0.6, 8), T(-8, 40)], k[3], l);
  f.brush(T(-9, 50), T(-11 - d * 0.7, 6), k[4], { w: 1.4, bend: -1, clip: l });
  const r = f.form([T(9, 52), T(21, 48.6, 1), T(23 + d * 0.4, 30), T(18 + d, 4), T(22 + d * 1.3, -13, 1), T(12 + d, -11), T(9 + d * 0.8, 8), T(11 + d * 0.3, 26), T(8 + d * 0.2, 42)], k[2]);
  f.form([T(9, 52), T(13 + d * 0.3, 36), T(13 + d * 0.8, 6), T(9 + d * 0.7, 8), T(8, 42)], k[4], r);
  for (let i = 0; i < 7; i++) f.brush(T(-9 - d * (0.2 + i * 0.09), 40 - i * 6), T(-5 - d * 0.1 * i, 37 - i * 6), k[3], { w: 1 });
}

// ------------------------------------------------------------------ the rifle
function pistol(f, g, a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const G = (x, y) => [g[0] + c * x - s * y, g[1] + s * x + c * y];
  const k = GUN;
  f.flat([G(0, 2), G(6, 2), G(4, -8), G(-2, -8)], k[1]);
  f.flat([G(-2, 8), G(22, 8), G(22, 1.4), G(-2, 1.4)], k[2]);
  f.flat([G(-2, 8), G(22, 8), G(22, 5.6), G(-2, 5.6)], k[4]);
  f.flat([G(8, 1.6), G(22, 1.6), G(20, -2), G(9, -2)], k[1]);
  f.flat([G(18, 9.4), G(20, 9.4), G(20, 8), G(18, 8)], k[4]);
}

function rifle(f, g, a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const G = (x, y) => [g[0] + c * x - s * y, g[1] + s * x + c * y];
  const k = GUN;
  const box = (x0, y0, x1, y1, tone) => f.flat([G(x0, y0), G(x1, y0), G(x1, y1), G(x0, y1)], tone);
  f.flat([G(-19, 6), G(-6, 7.4), G(-5, 1), G(-10, 0), G(-18, -4)], k[1]);
  f.brush(G(-18.6, 5.4), G(-6, 6.8), k[3], { w: 1.4 });
  box(-6, 9, 19, 0.6, k[2]);
  box(-6, 9, 19, 7.4, k[4]);
  box(-6, 7.4, 19, 5.6, k[3]);
  box(-6, 2, 19, 0.6, k[0]);
  f.flat([G(6, 1), G(12.4, 1), G(10, -10.6), G(4, -9.6)], k[1]);
  f.brush(G(11.4, 0), G(9.2, -9.8), k[3]);
  f.flat([G(-3, 1), G(2, 1), G(0, -7), G(-4, -6)], k[0]);
  box(19, 7.8, 35, 1.4, k[1]);
  box(19, 7.8, 35, 6.4, k[3]);
  for (let i = 21; i < 34; i += 3) box(i, 5, i + 1.6, 3, k[0]);
  box(35, 6, 46, 2.8, k[2]);
  box(35, 6, 46, 5, k[4]);
  box(42, 7, 46, 1.8, k[1]);
  box(0, 10.4, 12, 9, k[1]);
  f.flat([G(0, 10.4), G(11, 10.4), G(10, 14), G(1.4, 14)], k[2]);
  f.brush(G(1.6, 13.6), G(10, 13.6), k[4]);
  f.dot(...G(10.4, 12), '#7cf5d8');
  for (let i = 0; i < 9; i++) f.dot(...G(2 + i, 4), i < 7 ? '#2fd9b0' : '#0f5a4c');
}
