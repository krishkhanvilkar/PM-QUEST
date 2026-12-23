// How Krish moves. Unhurried: long stride, level head, shoulders that counter the hips a little.
const TAU = Math.PI * 2;
const mixn = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

/** Ankle height that keeps a rotated foot touching the ground. */
const planted = (a) => (a < 0 ? 15 * Math.sin(-a) + 8 * Math.cos(a) : 6 * Math.sin(a) + 8 * Math.cos(a)) - 8;

/** One foot through a walk cycle: heel down, roll over it, push off, swing low. */
function step(p, front, back) {
  const st = 0.6;
  if (p < st) {
    const t = p / st;
    const toe = t < 0.16 ? 0.34 * (1 - t / 0.16) : t > 0.62 ? -0.78 * ease((t - 0.62) / 0.38) : 0;
    return { foot: [mixn(front, back, t), planted(toe)], toe };
  }
  const t = (p - st) / (1 - st);
  const toe = t < 0.5 ? mixn(-0.78, -0.1, ease(t * 2)) : mixn(-0.1, 0.34, ease(t * 2 - 1));
  return { foot: [mixn(back, front, ease(t)), planted(-0.78) * (1 - ease(Math.min(1, t * 1.6))) + 7 * Math.sin(Math.PI * t) + planted(0.34) * ease(t)], toe };
}

export function walk(p, base = {}) {
  const n = step((p + 0.5) % 1, 27, -27);
  const f = step(p, 27, -27);
  const sw = Math.cos(p * TAU); // 1 when the far foot leads
  const arm = -0.36 * sw + 0.12; // far arm opposes the far leg
  const bob = 91.4 + 2.2 * (1 - Math.abs(Math.cos(p * TAU))) ** 0.8;
  return {
    hip: [0, bob], lean: 0.015, twist: -1.5 * sw,
    footN: n.foot, toeN: n.toe, footF: f.foot, toeF: f.toe,
    handF: [50 * Math.sin(arm) + 1, -50 * Math.cos(arm)],
    gunFront: false, nod: 0.02 * Math.cos(p * TAU * 2), wind: 0.15 + 0.12 * Math.sin(p * TAU * 2), ...base,
  };
}

/** Running foot: strike under the hip, drive long, heel folds up behind, knee comes through. */
function pace(p) {
  const st = 0.34;
  if (p < st) {
    const t = p / st;
    const toe = t < 0.2 ? 0.12 * (1 - t / 0.2) : -0.95 * ease((t - 0.2) / 0.8);
    return { foot: [mixn(24, -36, t), planted(toe)], toe };
  }
  const t = (p - st) / (1 - st);
  const K = [[-36, 8, -0.95], [-48, 27, -1.35], [-34, 40, -1.2], [2, 34, -0.6], [32, 22, 0.05], [36, 9, 0.2], [24, 0, 0.12]];
  const i = Math.min(K.length - 2, Math.floor(t * (K.length - 1)));
  const u = t * (K.length - 1) - i;
  const at = (k) => { const a = K[Math.max(0, i - 1)][k]; const b = K[i][k]; const c = K[i + 1][k]; const d = K[Math.min(K.length - 1, i + 2)][k]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); };
  return { foot: [at(0), at(1)], toe: at(2) };
}

export function run(p, base = {}) {
  const f = pace(p);
  const n = pace((p + 0.5) % 1);
  const sw = Math.cos((p - 0.02) * TAU);
  const up = Math.cos((p - 0.42) * TAU * 2); // highest just after push-off
  const a = 0.75 * sw - 0.1;
  return {
    hip: [0, 88 + 3.4 * up], lean: 0.13, twist: -2.6 * sw, nod: -0.05, headX: 0.6,
    footF: f.foot, toeF: f.toe, footN: n.foot, toeN: n.toe,
    handN: [26 * Math.sin(a) + 25 * Math.sin(a + 1.25), -26 * Math.cos(a) - 25 * Math.cos(a + 1.25)], bendN: -1, fist: true,
    gun: 0.02 * up, handF: [31, -14 + up], wind: 0.7 + 0.2 * Math.sin(p * TAU * 2), ...base,
  };
}
