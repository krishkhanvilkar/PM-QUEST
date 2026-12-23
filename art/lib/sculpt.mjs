// Carved things: build a surface from capsules and bumps, then light it in a few flat tones with
// cracks and weathering. For giants, statues and anything else that used to be a mountain.
import { L, fbm, ridged, hash2, smooth, clamp } from './scene.mjs';

/** Relief from parts [x0, y0, r0, x1, y1, r1, lift], blended where they meet. */
export function relief(parts, { blend = 6 } = {}) {
  return (x, y) => {
    let h = -1e9;
    for (const [x0, y0, r0, x1 = x0, y1 = y0, r1 = r0, lift = 0] of parts) {
      const dx = x1 - x0; const dy = y1 - y0; const q = dx * dx + dy * dy;
      const t = q ? clamp(((x - x0) * dx + (y - y0) * dy) / q) : 0;
      const r = r0 + (r1 - r0) * t;
      const d2 = (x - x0 - dx * t) ** 2 + (y - y0 - dy * t) ** 2;
      if (d2 >= r * r) continue;
      const z = Math.sqrt(r * r - d2) + lift;
      const k = Math.max(0, blend - Math.abs(z - h)) / blend;
      h = Math.max(h, z) + k * k * blend * 0.25;
    }
    return h > -1e8 ? h : null;
  };
}
export const bump = (x, y, sx, sy, a) => (X, Y) => a * Math.exp(-(((X - x) / sx) ** 2) - ((Y - y) / sy) ** 2);

/** Paint a height function into a scene at ox, oy. */
export function carve(s, ox, oy, w, h, height, { c = '#8a9296', light = [0.62, -0.62, 0.48], seed = 1, moss = 0.68, crack = 0.92, tones = 8, rough = 2.2, e = 0, mossC = '#4a6438', amb = 0.16 } = {}) {
  const base = L(c); const green = L(mossC);
  const H = (x, y) => { const v = height(x, y); return v === null ? null : v + rough * fbm(x / 9, y / 9, seed, 4); };
  s.box(ox, oy, w, h, (X, Y, a, b) => {
    const z = H(a, b);
    if (z === null) return null;
    const zx = H(a + 1.5, b); const zy = H(a, b + 1.5);
    const nx = zx === null ? 1.4 : (z - zx) / 1.5; const ny = zy === null ? 1.4 : (z - zy) / 1.5;
    const n = Math.hypot(nx, ny, 1);
    let v = clamp((nx * light[0] + ny * light[1] * 1 + light[2]) / n);
    v = Math.floor(v * tones + hash2(X, Y, 3) * 0.5) / tones;
    let t = amb + 1.5 * v ** 1.3;
    if (ridged(a / 42, b / 42, seed + 4, 4) > crack) t *= 0.35;
    t *= 0.8 + 0.4 * fbm(a / 16, b / 11, seed + 6, 3);
    const g = moss < 1 && ny < 0.35 ? smooth(moss - 0.1, moss + 0.05, fbm(a / 17, b / 13, seed + 9, 4)) : 0;
    return [0, 1, 2].map((i) => (base[i] * (1 - g) + green[i] * g) * t);
  }, e);
}
