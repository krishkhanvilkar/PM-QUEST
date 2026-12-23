// Deterministic randomness and noise. Every picture in the game is reproducible from its seed.

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2(x, y, seed = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Value noise in 0..1. */
export function noise2(x, y, seed = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = fade(x - xi);
  const v = fade(y - yi);
  return lerp(
    lerp(hash2(xi, yi, seed), hash2(xi + 1, yi, seed), u),
    lerp(hash2(xi, yi + 1, seed), hash2(xi + 1, yi + 1, seed), u),
    v,
  );
}

export function fbm(x, y, seed = 0, oct = 5, gain = 0.5, lac = 2.03) {
  let a = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += a * noise2(x, y, seed + i * 17);
    norm += a;
    a *= gain;
    x = x * lac + 13.7;
    y = y * lac + 7.3;
  }
  return sum / norm;
}

/** Ridged noise: sharp crests, good for mountains. */
export function ridged(x, y, seed = 0, oct = 5, gain = 0.5, lac = 2.07) {
  let a = 1;
  let sum = 0;
  let norm = 0;
  let prev = 1;
  for (let i = 0; i < oct; i++) {
    let n = 1 - Math.abs(noise2(x, y, seed + i * 31) * 2 - 1);
    n *= n;
    sum += a * n * prev;
    norm += a;
    prev = n;
    a *= gain;
    x = x * lac + 5.1;
    y = y * lac + 9.2;
  }
  return sum / norm;
}

/** Cellular noise: distance to nearest and second-nearest point, plus the cell id. */
export function cell2(x, y, seed = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let d1 = 9;
  let d2 = 9;
  let id = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const px = xi + i + hash2(xi + i, yi + j, seed);
      const py = yi + j + hash2(xi + i, yi + j, seed + 91);
      const d = Math.hypot(px - x, py - y);
      if (d < d1) {
        d2 = d1;
        d1 = d;
        id = hash2(xi + i, yi + j, seed + 7);
      } else if (d < d2) d2 = d;
    }
  }
  return { d1, d2, id };
}
