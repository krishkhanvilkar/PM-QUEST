// Small-object helpers on top of the lit scene: bake a sprite with a key light and trim-ready alpha.
import { Scene, L } from './scene.mjs';

export function sprite(w, h, paint, { ambient = [0.5, 0.52, 0.66], key = [1.1, 1.02, 0.95], steps = 24 } = {}) {
  const s = new Scene(w, h);
  paint(s);
  // Rim: anything with nothing to its upper right catches the light
  const has = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : s.m[y * w + x]);
  const copy = s.m.slice();
  const was = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : copy[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!has(x, y)) continue;
    const i = (y * w + x) * 3;
    const m = !was(x, y - 1) || !was(x + 1, y) ? 1.8 : !was(x - 1, y) || !was(x, y + 1) ? 0.5 : 1;
    for (let k = 0; k < 3; k++) s.a[i + k] = s.a[i + k] * m + (m > 1 ? 0.03 : 0);
  }
  return s.bake({ ambient: ambient.map((v, k) => v * 0.9 + key[k] * 0.45), top: ambient.map((v, k) => v + key[k] * 0.9), steps });
}

/** Rounded solid: shaded as if it were a cylinder lying along x or standing along y. */
export const round = (c, w, h, axis = 'y') => { const k = L(c); return (X, Y, a, b) => { const t = axis === 'y' ? b / h : 1 - a / w; const v = 0.35 + 1.25 * Math.sin((1 - t) * Math.PI * 0.62 + 0.28) ** 2; return k.map((n) => n * v); }; };
