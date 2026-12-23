// Weather, painted: a gradient, a light source, and cloud that is lit from behind and below.
import { Img, hex, fbm, smooth, clamp, lerp, bayer } from './scene.mjs';

/**
 * stops [[t, '#hex']], sun {x, y, r, c, reach} (r 0 hides the disc), cloud {dark, lit, rim, cover, sx, sy},
 * extra(x, y, c) may repaint a pixel before the palette is reduced.
 */
export function stormSky(w, h, { stops, sun, cloud, seed = 4, levels = 28, extra = null }) {
  const s = new Img(w, h);
  const S = stops.map(([t, c]) => [t, hex(c)]);
  const at = (t) => { let i = 1; while (i < S.length - 1 && t > S[i][0]) i++; const [a, ca] = S[i - 1]; const [b, cb] = S[i]; const u = clamp((t - a) / (b - a)); return [0, 1, 2].map((k) => lerp(ca[k], cb[k], u)); };
  const wrap = (x, y, sd, o = 6) => lerp(fbm(x / cloud.sx + 0.35 * fbm(x / 60, y / 40, sd + 9, 3), y / cloud.sy, sd, o), fbm((x - w) / cloud.sx + 0.35 * fbm((x - w) / 60, y / 40, sd + 9, 3), y / cloud.sy, sd, o), smooth(0.72, 1, x / w));
  const [dark, lit, rim, sc] = [cloud.dark, cloud.lit, cloud.rim, sun.c].map(hex);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let c = at(y / (h * 0.84) + (bayer(x, y) - 0.5) * 0.03);
    const d = Math.hypot(x - sun.x, (y - sun.y) * 1.25);
    const near = Math.exp(-((d / sun.reach) ** 2));
    c = c.map((v, k) => v + sc[k] * near * 0.55);
    if (sun.r && Math.hypot(x - sun.x, y - sun.y) < sun.r) c = sc.map((v) => v * (0.9 + 0.12 * fbm(x / 12, y / 12, 3, 3)));
    if (extra) c = extra(x, y, c, near) ?? c;
    // Two decks: a high thin one, then the heavy one
    for (const [off, k0, op] of [[31, cloud.cover + 0.07, 0.55], [0, cloud.cover, 0.96]]) {
      const n = wrap(x, y + off * 5, seed + off);
      const up = wrap(x + (sun.x - x) * 0.012, y + off * 5 + (y > sun.y ? -8 : 7), seed + off);
      const body = smooth(k0, k0 + 0.13, n);
      if (body <= 0) continue;
      const face = clamp((n - up) * 8 + 0.32);
      const edge = (1 - smooth(k0 + 0.02, k0 + 0.1, n)) * near * 1.6;
      const q = [0, 1, 2].map((k) => lerp(dark[k], lit[k], clamp(face * (0.5 + near * 1.3) + (y / h) * 0.3)) + rim[k] * edge);
      c = c.map((v, k) => lerp(v, q[k], body * op));
    }
    const m = Math.max(c[0], c[1], c[2], 1);
    const f = Math.floor((Math.min(m, 255) / 255) * levels + bayer(x, y) * 0.9) / levels / (m / 255);
    s.px.set([...c.map((v) => Math.round((v * f) / 6) * 6), 255], (y * w + x) * 4);
  }
  return s;
}
