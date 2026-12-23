// Pavement, kerb and wet road. 120 rows; the wet part is finished live by the reflection pass.
import { Scene, L, fbm, noise2, hash2, smooth, ridged } from '../lib/scene.mjs';

export function ground(w = 1600) {
  const s = new Scene(w, 120);
  s.loop = true;
  const slab = L('#5a5868');
  const wrap = (f) => (x, y) => { const u = smooth(0.85, 1, x / w); return f(x, y) * (1 - u) + f(x - w, y) * u; };
  const n = wrap((x, y) => fbm(x / 40, y / 9, 3, 4));
  const wet = wrap((x, y) => fbm(x / 90, y / 12, 8, 4));
  s.box(0, 0, w, 34, (x, y) => {
    const row = y < 9 ? 0 : y < 20 ? 1 : 2;
    const pw = [40, 50, 64][row];
    const o = [0, 17, 9][row];
    const fx = (x + o) % pw;
    const top = [0, 9, 20][row];
    const seam = fx < 1 || y === top;
    const h = hash2(Math.floor((x + o) / pw), row, 5);
    const v = seam ? 0.3 : (0.55 + 0.5 * n(x, y)) * (0.75 + 0.4 * h) * (y === top + 1 ? 1.35 : 1);
    return slab.map((k) => k * v);
  });
  s.box(0, 34, w, 3, '#8a8494').box(0, 37, w, 7, '#34323f').box(0, 44, w, 3, '#0c0c14');
  for (let x = 0; x < w; x += 80) s.box(x, 34, 1, 10, '#1a1922');
  for (let x = 40; x < w; x += 160) s.box(x, 37, 40, 7, '#c8a83a');
  const road = L('#2c2e3e');
  s.box(0, 47, w, 73, (x, y) => { const v = 0.5 + 0.5 * n(x * 1.3, y) + 0.3 * hash2(x, y, 7) - 0.4 * smooth(0.5, 0.64, wet(x, y)); return road.map((k, i) => k * v + (wet(x, y) > 0.56 ? [0.006, 0.009, 0.022][i] : 0)); });
  for (let x = 30; x < w; x += 200) s.box(x, 84, 110, 6, (X, Y) => (noise2(X / 5, Y / 3, 4) > 0.3 ? L('#8a8890') : null));
  for (const x of [330, 1130]) { s.disc(x, 24, 26, 6, '#23222c'); s.disc(x, 24, 23, 5, (X, Y, a, b) => ((Math.floor(a * 9) + Math.floor(b * 4)) & 1 ? L('#4a4856') : L('#2a2934'))); }
  for (let x = 0; x < w; x++) if (ridged(x / 50, 3, 9, 3) > 0.9) for (let y = 22; y < 33; y++) if (hash2(x, y, 2) > 0.5) s.px(x, y, L('#22212c'));
  return s.bake({ ambient: [0.34, 0.36, 0.56], steps: 26 });
}
