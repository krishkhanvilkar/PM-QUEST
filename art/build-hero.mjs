// Bakes Krish into sheets. `node art/build-hero.mjs <wear 0-3 | suit | sharp | fly>`; run them side by side.
import { krish, OX, OY } from './models/krish.mjs';
import { walk, run } from './models/krish-moves.mjs';
import { dressed } from './models/cast.mjs';
import { packAtlas } from './lib/atlas.mjs';

export const AIMS = {
  f: { gun: 0, handF: [31, -12] },
  uf: { gun: 0.74, handF: [25, 9], nod: 0.12 },
  u: { gun: 1.5, handF: [10, 27], nod: 0.2 },
  df: { gun: -0.66, handF: [27, -27], nod: -0.12 },
  d: { gun: -1.5, handF: [15, -40], nod: -0.2 },
};

/** Everything he does in the fight. */
export function battle() {
  const F = {};
  for (const [k, a] of Object.entries(AIMS)) {
    F[`idle_${k}`] = { ...a };
    F[`idleb_${k}`] = { ...a, hip: [0, 93], handF: [a.handF[0], a.handF[1] - 0.6], wind: 0.3 };
    F[`shot_${k}`] = { ...a, handF: [a.handF[0] - 3 * Math.cos(a.gun), a.handF[1] - 3 * Math.sin(a.gun)], twist: -1 };
    F[`up_${k}`] = { ...a, hip: [0, 98], lean: 0.08, footF: [16, 26], toeF: -0.35, footN: [-22, 6], toeN: -0.9, handN: [-20, -34], wind: 0.2 };
    F[`fall_${k}`] = { ...a, hip: [0, 98], lean: 0.03, footF: [14, 12], toeF: -0.2, footN: [-17, 18], toeN: -0.6, handN: [-30, -16], bendN: 1, wind: -0.8 };
    F[`crouch_${k}`] = { ...a, hip: [-6, 50], lean: 0.17, footF: [17, 0], footN: [-30, 3], toeN: -0.8, handN: [2, -46], wind: 0.1 };
  }
  for (let i = 0; i < 12; i++) for (const k of ['f', 'uf', 'u', 'df']) {
    const p = run(i / 12);
    const a = AIMS[k];
    F[`run_${k}${i}`] = { ...p, gun: a.gun + p.gun, handF: [a.handF[0], a.handF[1] - 2 + p.gun * 50], nod: (a.nod ?? 0) - 0.05 };
  }
  for (let i = 0; i < 12; i++) F[`stroll${i}`] = walk(i / 12, { gun: -1.05, handF: [14, -44], gunFront: true });
  F.slide0 = { ...AIMS.f, hip: [-12, 44], lean: -0.3, footF: [44, 2], toeF: 0.25, footN: [6, 0], handN: [-30, -36], nod: -0.2, wind: 0.9 };
  F.slide1 = { ...AIMS.f, hip: [-14, 37], lean: -0.46, footF: [52, 1], toeF: 0.35, footN: [8, 0], handN: [-32, -34], nod: -0.34, wind: 1 };
  F.hurt = { gun: 0.5, handF: [22, -8], hip: [-4, 90], lean: -0.22, footF: [14, 4], footN: [-12, 0], handN: [-26, -30], nod: -0.2, lid: 0.9, wind: 0.7 };
  F.land = { ...AIMS.f, hip: [-4, 66], lean: 0.2, footF: [14, 0], footN: [-20, 2], toeN: -0.5, handN: [-24, -34], wind: -0.4 };
  F.down = { gun: null, handF: [22, -47], hip: [-10, 40], lean: 0.5, footF: [20, 0], footN: [-40, 4], toeN: -1.1, handN: [16, -46], nod: -0.4, lid: 0.9 };
  F.hair = { gun: null, handF: [5, -51], handN: [16, 24], bendN: 1, nod: 0.12, lid: 0.9 };
  F.hair2 = { gun: null, handF: [5, -51], handN: [6, 27], bendN: 1, nod: 0.2, lid: 0.9, wind: 0.6 };
  F.gaze = { gun: null, nod: 0.2 };
  F.stand = { gun: null };
  F.catch = { gun: 0.9, handF: [22, 24], nod: 0.16 };
  F.rest = { gun: -1.15, handF: [13, -45] };
  // Nothing to do, so he does it well. The rifle stays in the other hand throughout
  const easy = F.rest;
  F.ghair = { ...easy, handN: [16, 24], bendN: 1, nod: 0.12, lid: 0.9 };
  F.ghair2 = { ...easy, handN: [6, 27], bendN: 1, nod: 0.2, lid: 0.9, wind: 0.6 };
  F.sling0 = { gun: 1.2, handF: [20, -14], nod: -0.04 };
  F.sling = { gun: 1.42, handF: [21, -24], bendF: -1, nod: 0.05, lean: -0.03, hip: [-2, 93], footF: [13, 0] };
  F.slingb = { ...F.sling, nod: 0.14, lid: 0.6, handF: [21, -22.5] };
  F.brush0 = { ...easy, handN: [35, 3], bendN: -1, nod: -0.12, lid: 0.6 };
  F.brush1 = { ...easy, handN: [39, -3], bendN: -1, nod: -0.14, lid: 0.6 };
  F.time0 = { ...easy, handN: [20, -26], bendN: -1, watch: true, nod: -0.1 };
  F.time1 = { ...easy, handN: [25, -15], bendN: -1, watch: true, nod: -0.22, lid: 0.5 };
  for (let i = 0; i < 8; i++) F[`spin${i}`] = { gun: -1.15 - (i / 8) * Math.PI * 2, handF: [25, -30], nod: -0.03 };
  F.coin0 = { ...easy, handN: [23, -24], bendN: -1, nod: -0.12, lid: 0.5 };
  F.coin1 = { ...easy, handN: [23, -18], bendN: -1, nod: 0.18 };
  F.yawn0 = { ...easy, handN: [21, 8], bendN: -1, nod: 0.06, lid: 0.6 };
  F.yawn1 = { ...easy, handN: [21, 13], bendN: -1, nod: 0.2, lid: 1 };
  // For when he has something to say to whoever is holding the controller
  F.kneel = { ...F.down, nod: -0.1, lid: 0.25 };
  F.kneel2 = { ...F.down, nod: 0.16, lid: 0.2 };
  F.getup = { gun: null, hip: [-3, 72], lean: 0.24, footF: [14, 0], footN: [-17, 0], handN: [-6, -48], handF: [12, -50] };
  F.flick0 = { gun: null, handN: [24, 4], bendN: -1, fist: true, nod: 0.04 };
  F.flick1 = { gun: null, handN: [46, 12], bendN: -1, nod: 0.06 };
  F.talk0 = { gun: null, handN: [30, -18], bendN: -1 };
  F.talk1 = { gun: null, handN: [34, -10], bendN: -1, nod: 0.08 };
  F.thumb = { gun: null, handN: [31, -2], bendN: -1, fist: true, nod: 0.05 };
  F.dust0 = { gun: null, handN: [24, -22], bendN: -1, nod: -0.16, lid: 0.6 };
  F.dust1 = { gun: null, handN: [22, -36], bendN: -1, nod: -0.18, lid: 0.6 };
  return F;
}

/** Everything he does in the suit, before and after. */
export function formal() {
  const F = { stand: {}, blink: { lid: 0.95 }, gaze: { nod: 0.22 }, turn: { nod: -0.08, headX: -1 } };
  for (let i = 0; i < 12; i++) F[`walk${i}`] = walk(i / 12);
  F.fall0 = { hip: [0, 98], lean: 0.06, footF: [12, 20], toeF: -0.3, footN: [-16, 10], toeN: -0.8, handF: [34, 16], bendF: 1, handN: [-34, 12], bendN: 1, wind: -1 };
  F.fall1 = { hip: [0, 98], lean: 0.1, footF: [14, 16], toeF: -0.2, footN: [-14, 16], toeN: -0.7, handF: [36, 24], bendF: 1, handN: [-36, 20], bendN: 1, wind: -1.2 };
  F.land0 = { hip: [-4, 44], lean: 0.5, footF: [20, 0], footN: [-26, 3], toeN: -0.9, handF: [16, -48], bendF: 1, handN: [-26, -30], nod: -0.4, wind: -0.6 };
  F.land1 = { hip: [-4, 50], lean: 0.38, footF: [18, 0], footN: [-24, 2], toeN: -0.8, handF: [14, -50], bendF: 1, handN: [-20, -40], nod: -0.1 };
  F.rise0 = { hip: [-2, 74], lean: 0.2, footF: [13, 0], footN: [-15, 0], handN: [-8, -48], handF: [10, -50] };
  F.rise1 = { hip: [0, 90], lean: 0.05, handN: [-6, -50] };
  F.cuff0 = { handF: [9, -25], bendF: 1, handN: [24, -28], bendN: -1, nod: -0.16, lid: 0.5 };
  F.cuff1 = { handF: [9, -23], bendF: 1, handN: [27, -27], bendN: -1, nod: -0.18, lid: 0.6 };
  F.watch0 = { handN: [25, -17], bendN: -1, watch: true, nod: -0.2, lid: 0.55 };
  F.watch1 = { handN: [25, -14], bendN: -1, watch: true, nod: -0.22, lid: 0.5 };
  F.tie0 = { handF: [-9, -4], bendF: 1, nod: 0.1 };
  F.tie1 = { handF: [-9, -1], bendF: 1, nod: 0.14 };
  F.button = { handF: [-9, -32], bendF: 1, handN: [18, -32], bendN: -1, nod: -0.14 };
  F.grab = { handF: [-6, -12], bendF: 1, handN: [12, -12], bendN: -1, fist: true, nod: -0.06 };
  F.rip0 = { open: 0.25, handF: [6, -20], bendF: 1, handN: [-4, -22], bendN: -1, fist: true, nod: 0.06, wind: 0.3 };
  F.rip1 = { open: 0.7, handF: [24, -22], bendF: 1, handN: [-24, -24], bendN: 1, fist: true, nod: 0.16, lean: -0.05, wind: 0.8 };
  F.rip2 = { open: 1, handF: [40, -16], bendF: 1, handN: [-40, -18], bendN: 1, fist: true, nod: 0.22, lean: -0.08, wind: 1 };
  // Getting dressed: one arm, the other arm, the shoulders, the lapels, the cuffs
  F.arm0 = { open: 1, white: true, handF: [30, 26], bendF: -1, handN: [-34, -14], bendN: 1, nod: -0.06, wind: 0.5 };
  F.arm1 = { open: 0.8, white: true, handF: [36, 6], bendF: -1, handN: [-20, -34], bendN: 1, nod: 0.02, lean: -0.04, wind: 0.7 };
  F.shrug0 = { open: 0.5, white: true, handF: [12, -14], bendF: 1, handN: [-2, -16], bendN: -1, fist: true, nod: 0.12, wind: 0.3 };
  F.shrug1 = { open: 0.15, white: true, handF: [4, -14], bendF: 1, handN: [6, -18], bendN: -1, fist: true, nod: 0.02 };
  F.lapel0 = { handF: [-7, -8], bendF: 1, handN: [15, -10], bendN: -1, fist: true, nod: 0.04 };
  F.lapel1 = { handF: [-6, -16], bendF: 1, handN: [14, -18], bendN: -1, fist: true, nod: 0.1 };
  F.far0 = { handF: [30, -22], bendF: -1, handN: [44, -20], bendN: -1, nod: -0.14, lid: 0.5 }; // near hand straightens the far sleeve
  F.far1 = { handF: [31, -20], bendF: -1, handN: [38, -19], bendN: -1, nod: -0.16, lid: 0.55 };
  F.neck0 = { handN: [14, 20], bendN: 1, nod: 0.16, lid: 0.7 };
  F.hair = { handN: [16, 24], bendN: 1, nod: 0.12, lid: 0.9 };
  F.hair2 = { handN: [6, 27], bendN: 1, nod: 0.2, lid: 0.9, wind: 0.6 };
  F.talk0 = { handN: [30, -18], bendN: -1 };
  F.talk1 = { handN: [34, -10], bendN: -1, nod: 0.08 };
  F.hi = { handN: [38, 20], bendN: -1, nod: 0.06 };
  F.lean0 = { hip: [-8, 91], lean: -0.13, footF: [16, 0], footN: [2, 0], nod: 0.02, handF: [13, -48] };
  F.lean1 = { ...F.lean0, nod: 0.12, lid: 0.7 };
  F.mug0 = { handF: [22, -22], bendF: -1 };
  F.mug1 = { handF: [14, 6], bendF: -1, nod: 0.1, lid: 0.8 };
  for (const k of Object.keys(F)) F[k].outfit = 'suit';
  return F;
}

/** Off the ground, hands free. The cape itself is cloth, and is worked out while the game runs. */
export function airborne() {
  const F = {};
  const calm = { gun: null, fist: true, hip: [0, 95], footN: [-9, 8], toeN: -1.05, footF: [9, 18], toeF: -0.8, handN: [-15, -45], bendN: 1, handF: [14, -45], bendF: -1 };
  F.hover0 = { ...calm, nod: -0.05, lid: 0.35 };
  F.hover1 = { ...calm, hip: [0, 96], footN: [-8, 9], footF: [10, 20], nod: -0.06, lid: 0.35, handN: [-16, -44.4], handF: [15, -44.4] };
  // Chin down, shoulders forward: the look itself
  F.glare = { ...calm, hip: [-3, 95], lean: 0.13, footN: [-20, 12], footF: [3, 22], handN: [-25, -38], handF: [2, -47], nod: -0.1, lid: 0.1 };
  F.rise = { gun: null, fist: true, hip: [-2, 96], lean: 0.05, footN: [-9, 1], toeN: -1.35, footF: [3, 6], toeF: -1.3, handF: [9, 50], bendF: 1, handN: [-10, -47], bendN: 1, nod: 0.24 };
  F.drop = { ...calm, hip: [0, 93], lean: -0.05, footN: [-5, 5], toeN: -0.7, footF: [16, 30], toeF: -0.5, handN: [-33, -22], handF: [32, -24], nod: -0.2 };
  const line = (lean, hip, back, o = {}) => ({ gun: null, fist: true, lean, hip, footN: [hip[0] + back[0], hip[1] + back[1]], footF: [hip[0] + back[0] + 5, hip[1] + back[1] + 9], ...o });
  F.fly_f = line(1.24, [8, 76], [-87, -36], { toeN: -2.75, toeF: -2.75, handF: [50, 8], bendF: -1, handN: [-42, -14], bendN: 1, nod: 0.12, lid: 0.15 });
  F.fly_u = line(0.72, [2, 88], [-62, -76], { toeN: -2.2, toeF: -2.2, handF: [36, 36], bendF: -1, handN: [-34, -32], bendN: 1, nod: 0.3, lid: 0.15 });
  F.fly_d = line(1.62, [6, 92], [-90, 0], { toeN: -3.1, toeF: -3.1, handF: [42, -28], bendF: 1, handN: [-40, 8], bendN: 1, nod: -0.14, lid: 0.1 });
  F.burst = line(1.4, [8, 80], [-90, -22], { toeN: -2.9, toeF: -2.9, handF: [52, 2], bendF: -1, handN: [-46, -4], bendN: 1, nod: 0.06, lid: 0.1 });
  for (const p of Object.values(F)) p.stare = true;
  return F;
}

/** Red cloth over both shoulders, gathered at the collar, for the cape to hang from. */
function clasp({ img, pts }, p) {
  const TALLER = 1.045; const h = [p.hip[0], p.hip[1] * TALLER]; const lean = p.lean ?? 0; const c = Math.cos(lean); const s = Math.sin(lean);
  const T = (x, y) => [h[0] + x * c + y * s, h[1] + y * c - x * s];
  const near = img.form([T(-5, 54), T(-12, 53.4), T(-22, 50), T(-24, 43), T(-18, 45), T(-10, 48), T(-4, 49)], '#b3202f'); img.brush(T(-5, 53.4), T(-22, 49), '#ec5a56', { w: 1.6, bend: 1.4, clip: near }); img.brush(T(-6, 49.6), T(-20, 45.4), '#6a1020', { w: 1.6, bend: 1, clip: near });
  const far = img.form([T(6, 53.6), T(13, 52.4), T(21, 48.6), T(21.6, 43.4), T(14, 46.4), T(6, 48.6)], '#b3202f'); img.brush(T(6.4, 53), T(20, 48.4), '#ec5a56', { w: 1.4, bend: -1.2, clip: far });
  const at = T(-12, 47); pts.cape = [OX + at[0], OY - at[1]];
  return { img, pts };
}

/** A fresh white shirt goes on under the jacket. */
const WHITE = { HENLEY: ['#6c7088', '#9a9fb4', '#cdd0dc', '#e8e9f0', '#ffffff'] };
export const drawn = (p) => (p.white ? dressed(WHITE, p) : krish(p));

export function bake(which) {
  if (which === 'fly') {
    const frames = [];
    for (const [pre, wearing] of [['', { wear: 0 }], ['s_', { outfit: 'suit' }]]) for (const [name, p] of Object.entries(airborne())) { const k = clasp(krish({ ...p, ...wearing }), p); frames.push({ name: pre + name, img: k.img, pts: k.pts, ox: OX, oy: OY }); }
    packAtlas('assets/hero/fly', frames, { width: 1024 });
    return;
  }
  if (which === 'sharp') { // the same fight, better dressed
    packAtlas('assets/hero/sharp', Object.entries(battle()).map(([name, p]) => { const k = krish({ ...p, outfit: 'suit' }); return { name, img: k.img, pts: k.pts, ox: OX, oy: OY }; }), { width: 2048 });
    return;
  }
  const suit = which === 'suit';
  const set = suit ? formal() : battle();
  const frames = Object.entries(set).map(([name, p]) => { const k = drawn(suit ? p : { ...p, wear: +which }); return { name, img: k.img, pts: k.pts, ox: OX, oy: OY }; });
  packAtlas(`assets/hero/${suit ? 'suit' : `w${which}`}`, frames, { width: 2048 });
}

if (process.argv[1]?.endsWith('build-hero.mjs') && process.argv[2]) bake(process.argv[2]);
