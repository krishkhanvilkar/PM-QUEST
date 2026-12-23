// Painters for skies, clouds, land, stone, trees and buildings. All of them work the same way:
// decide a tone between 0 and 1 for each pixel, then pick from a short ramp with ordered dither.
import { Img, bayer, mix, hex } from './image.mjs';
import { rng, fbm, ridged, noise2, hash2, cell2, clamp, smooth, lerp } from './noise.mjs';

export { rng, fbm, ridged, noise2, hash2, cell2, clamp, smooth, lerp, Img, bayer, mix, hex };
export const ramp = (...c) => c.map((x) => (Array.isArray(x) ? x : hex(x)));

/** Pick a ramp colour for tone t. `d` is how much dither blends neighbouring steps. */
export function pick(r, t, x, y, d = 0.6) {
  const f = clamp(t, 0, 0.9999) * r.length;
  const i = Math.floor(f + (bayer(x, y) - 0.5) * d);
  return r[clamp(i, 0, r.length - 1)];
}

/** Push a whole ramp toward the air colour: distance in one call. */
export const haze = (r, air, t) => r.map((c) => mix(c, Array.isArray(air) ? air : hex(air), t).map(Math.round));

/** Vertical gradient sky from [position, colour] stops, stepped into bands and dithered. */
export function sky(w, h, stops, { bands = 26, wobble = 5, seed = 1 } = {}) {
  const img = new Img(w, h);
  const at = (t) => {
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const [a, ca] = stops[i - 1];
        const [b, cb] = stops[i];
        return mix(hex(ca), hex(cb), (t - a) / (b - a));
      }
    }
    return hex(stops.at(-1)[1]);
  };
  const table = Array.from({ length: bands + 1 }, (_, i) => at(i / bands).map(Math.round));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = (fbm(x / 160, y / 40, seed, 3) - 0.5) * wobble;
      const t = clamp((y + n) / h) * bands;
      img.set(x, y, table[clamp(Math.floor(t + bayer(x, y)), 0, bands)]);
    }
  }
  return img;
}

/** Soft radial glow, stepped and dithered so it stays in the pixel style. */
export function sun(img, cx, cy, r, c, { core = 0, coreC = [255, 250, 230], power = 2, max = 0.9, steps = 10 } = {}) {
  for (let y = Math.max(0, cy - r) | 0; y < Math.min(img.h, cy + r); y++) {
    for (let x = Math.max(0, cx - r) | 0; x < Math.min(img.w, cx + r); x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < core) {
        img.set(x, y, coreC);
        continue;
      }
      const t = clamp(1 - (d - core) / (r - core)) ** power * max;
      const q = Math.floor(t * steps + bayer(x, y)) / steps;
      if (q > 0) img.blend(x, y, c, q);
    }
  }
}

export function stars(img, n, seed, { y1 = img.h, colours = ['#ffffff', '#bcd4ff', '#ffe3b8'], big = 0.06 } = {}) {
  const r = rng(seed);
  const cs = colours.map(hex);
  for (let i = 0; i < n; i++) {
    const x = (r() * img.w) | 0;
    const y = (r() ** 1.4 * y1) | 0;
    const c = cs[(r() * cs.length) | 0];
    const b = r();
    img.blend(x, y, c, 0.3 + b * 0.7);
    if (r() < big) for (const [i2, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) img.blend(x + i2, y + j, c, 0.35);
  }
}

/**
 * A heap of puffs, each a lit sphere with a noisy skin. Used for cumulus, treetops, smoke and
 * bushes. puffs: [x, y, r]. sun: [x, y, z] unit-ish vector (y up).
 */
export function puffs(img, list, r, sunV, { rough = 0.3, scale = 0.14, seed = 3, dither = 0.5, flat = null, gain = 0.62, base = 0.36, soft = 0, shade = null } = {}) {
  const b = list.reduce((a, [x, y, q]) => [Math.min(a[0], x - q), Math.min(a[1], y - q), Math.max(a[2], x + q), Math.max(a[3], y + q)], [1e9, 1e9, -1e9, -1e9]);
  const l = Math.hypot(...sunV);
  const s = sunV.map((v) => v / l);
  for (let y = Math.floor(b[1]) - 3; y <= b[3] + 3; y++) {
    if (y < 0 || y >= img.h) continue;
    for (let x = Math.floor(b[0]) - 3; x <= b[2] + 3; x++) {
      if (x < 0 || x >= img.w) continue;
      const n = fbm(x * scale, y * scale, seed, 4) - 0.5;
      const n2 = fbm(x * scale * 1.9 + 40, y * scale * 1.9, seed + 9, 3) - 0.5;
      let best = -1e9;
      let N = null;
      for (const [px, py, q] of list) {
        const dx = x - px + n * q * rough * 2;
        const dy = y - py + n2 * q * rough * 2;
        const d = q * q - dx * dx - dy * dy;
        if (d <= 0) continue;
        const z = Math.sqrt(d) + q * 0.25;
        if (z > best) {
          best = z;
          N = [dx / q, -dy / q, Math.sqrt(d) / q];
        }
      }
      if (!N) continue;
      if (flat && y > flat + n * 6) continue;
      let t = base + gain * (N[0] * s[0] + N[1] * s[1] + N[2] * s[2]) + n * 0.35;
      if (shade) t += shade(x, y);
      const c = pick(r, t, x, y, dither);
      if (soft) img.blend(x, y, c, soft);
      else img.set(x, y, c);
    }
  }
}

/** Build a cumulus: broad base, piled-up crown. */
export function cumulus(cx, base, w, h, seed) {
  const r = rng(seed);
  const out = [];
  const n = Math.max(8, (w / 7) | 0);
  for (let i = 0; i < n; i++) {
    const t = r() * 2 - 1;
    const top = (1 - Math.abs(t) ** 1.7) * h;
    const y = r() ** 0.8 * top;
    const q = lerp(h * 0.26, h * 0.13, y / h) * (0.75 + r() * 0.6);
    out.push([cx + t * w * 0.5, base - y - q * 0.35, q]);
  }
  return out;
}

/** Long flat cloud streaks. */
export function streaks(img, y0, y1, r, seed, { cover = 0.52, sx = 90, sy = 7, alpha = 1, fade: fd = 0.12 } = {}) {
  for (let y = y0; y < y1; y++) {
    const edge = smooth(y0, y0 + (y1 - y0) * 0.3, y) * (1 - smooth(y1 - (y1 - y0) * 0.3, y1, y));
    for (let x = 0; x < img.w; x++) {
      const v = fbm(x / sx, y / sy, seed, 5, 0.55) * edge;
      const t = (v - cover * 0.75) / fd;
      if (t <= bayer(x, y) * 0.9) continue;
      const lit = clamp((v - fbm(x / sx, (y - 2) / sy, seed, 5, 0.55) * edge) * 9 + 0.5);
      img.blend(x, y, pick(r, lit, x, y, 0.5), alpha);
    }
  }
}

/** Fill below a skyline. top(x) gives the edge; tone(x, y, depth) the light. */
export function land(img, top, r, tone, { dither = 0.6, rim = null, x0 = 0, x1 = img.w } = {}) {
  for (let x = x0; x < x1; x++) {
    const t = Math.round(top(x));
    for (let y = Math.max(0, t); y < img.h; y++) img.set(x, y, pick(r, tone(x, y, y - t), x, y, dither));
    if (rim && t >= 0) {
      img.set(x, t, rim);
    }
  }
}

/** Mountain range with lit and shaded faces and optional snow. */
export function mountains(img, { base, height, scale = 160, seed = 1, r, snow = null, sunX = 1, snowLine = 0.55, sharp = 1.25 }) {
  const H = (x) => base - ridged(x / scale, 0.3, seed, 6, 0.48) ** sharp * height;
  for (let x = 0; x < img.w; x++) {
    const top = H(x);
    for (let y = Math.max(0, Math.round(top)); y < img.h; y++) {
      const d = y - top;
      // Faces: follow the ridge lines down the slope
      const a = ridged((x + d * 0.35) / (scale * 0.3), y / (scale * 0.75), seed + 5, 4);
      const b = ridged((x - 3 + d * 0.35) / (scale * 0.3), y / (scale * 0.75), seed + 5, 4);
      const slope = (H(x + 3) - H(x - 3)) / 6;
      const t = 0.5 + (a - b) * 2.6 * sunX + slope * 0.28 * sunX - d / (height * 5);
      const isSnow = snow && d < height * snowLine * (0.25 + 0.9 * noise2(x / 9, y / 14, seed + 3)) * clamp((base - top) / height);
      img.set(x, y, pick(isSnow ? snow : r, t, x, y, 0.55));
    }
  }
}

/** Irregular coursed masonry. Returns { t, edge, id } for a point on a wall. */
export function masonry(x, y, { bw = 16, bh = 8, seed = 1, jitter = 0.35, bevel = 1.3 } = {}) {
  const row = Math.floor(y / bh);
  const off = hash2(row, 3, seed) * bw;
  const u = (x + off) / bw;
  const i = Math.floor(u);
  const j = (k) => (k + (hash2(k, row, seed + 5) - 0.5) * jitter * 2) * bw - off;
  let a = j(i);
  let b = j(i + 1);
  let id = i;
  if (x < a) {
    b = a;
    a = j(i - 1);
    id = i - 1;
  } else if (x >= b) {
    a = b;
    b = j(i + 2);
    id = i + 1;
  }
  const fx = x - a;
  const gx = b - x;
  const fy = y - row * bh;
  const gy = bh - fy;
  const h = hash2(id, row, seed + 11);
  let t = 0.5 + (h - 0.5) * 0.26;
  if (fy < bevel || fx < bevel) t += 0.16;
  if (gy <= bevel || gx <= bevel) t -= 0.2;
  const joint = fy < 0.99 && gy > 0 ? fy < 1 && false : false;
  const seam = gy <= 1 || gx <= 1;
  return { t, seam: seam || joint, id: h, row };
}

/** A conifer: stacked, drooping boughs. */
export function pine(img, x, y, h, r, sunX = 1, seed = 1) {
  const R = rng(seed + x * 7);
  const w = h * 0.36;
  for (let j = 0; j < h; j++) {
    const t = j / h;
    const tier = (t * (h / 6)) % 1;
    const half = (t ** 0.85 * w * (0.55 + tier * 0.5)) / 2 + 0.4;
    for (let i = -Math.ceil(half); i <= half; i++) {
      if (Math.abs(i) > half - R() * 1.2) continue;
      const s = 0.42 + (i / (half + 1)) * 0.34 * sunX - tier * 0.26 + (R() - 0.5) * 0.22 + (1 - t) * 0.12;
      img.set(x + i, y - h + j, pick(r, s, x + i, j, 0.4));
    }
  }
}

/** Broadleaf tree: trunk plus a heap of leaf puffs. */
export function tree(img, x, y, h, leaf, bark, sunV, seed = 1) {
  const R = rng(seed);
  const tw = Math.max(1.5, h * 0.045);
  let cx = x;
  for (let j = 0; j < h * 0.62; j++) {
    cx += (noise2(j / 9, seed, 4) - 0.5) * 0.5;
    const w = tw * (1.5 - (j / h) * 1.3) + (j < 4 ? (4 - j) * 0.7 : 0);
    for (let i = -w; i <= w; i++) img.set(cx + i, y - j, pick(bark, 0.5 + (i / w) * 0.4 * Math.sign(sunV[0] || 1), x + i, y - j));
  }
  const p = [];
  const n = 9 + ((h / 14) | 0);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2;
    const d = Math.sqrt(R()) * h * 0.27;
    p.push([cx + Math.cos(a) * d * 1.25, y - h * 0.7 + Math.sin(a) * d * 0.85, h * (0.1 + R() * 0.09)]);
  }
  puffs(img, p.sort((a, b) => b[1] - a[1]), leaf, sunV, { rough: 0.55, scale: 0.32, seed, gain: 0.55, base: 0.38 });
}

/** Half-timbered house seen at a slight angle: gable end plus long roof. */
export function house(img, x, y, { w = 34, h = 22, roof = 18, gable = 16, wall, tim, tile, glass, seed = 1, sunX = 1, chimney = true, lit = 0.6 }) {
  const R = rng(seed);
  const dir = sunX >= 0 ? 1 : -1;
  // Long side
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) img.set(x + i, y - 1 - j, pick(wall, 0.42 + noise2(i / 5, j / 4, seed) * 0.2 - (j > h - 4 ? 0.22 : 0), x + i, y - j));
  // Gable end
  for (let i = 0; i < gable; i++) {
    const top = h + (1 - Math.abs(i - gable / 2 + 0.5) / (gable / 2)) * roof;
    for (let j = 0; j < top; j++) img.set(x + w + i, y - 1 - j, pick(wall, (dir > 0 ? 0.78 : 0.3) + noise2(i / 4, j / 4, seed + 4) * 0.18 - (top - j < 3 ? 0.25 : 0), x + w + i, y - j));
  }
  // Timbers
  const beam = (x0, y0, x1, y1) => img.line(x0, y0, x1, y1, tim[(R() * 2) | 0]);
  for (let i = 0; i <= w; i += Math.max(7, Math.round(w / 4))) beam(x + i, y - 1, x + i, y - h);
  beam(x, y - (h >> 1), x + w, y - (h >> 1));
  beam(x + w, y - 1, x + w, y - h);
  beam(x + w + gable - 1, y - 1, x + w + gable - 1, y - h);
  beam(x + w, y - h, x + w + gable - 1, y - h);
  beam(x + w, y - (h >> 1), x + w + gable - 1, y - (h >> 1));
  beam(x + w + 1, y - (h >> 1), x + w + (gable >> 1), y - h);
  beam(x + w + gable - 2, y - (h >> 1), x + w + (gable >> 1), y - h);
  // Roof: slope of tiles running along the long side
  for (let j = 0; j <= roof + 2; j++) {
    const shift = (j / roof) * (gable / 2);
    for (let i = -3; i < w + 2; i++) {
      const row = j >> 1;
      const t = 0.62 - (j & 1 ? 0.16 : 0) + (hash2((i + (row & 1) * 2) >> 2, row, seed) - 0.5) * 0.34 + (j / roof) * 0.12;
      img.set(x + i + shift, y - h + 2 - j, pick(tile, t, x + i, y - j, 0.3));
    }
  }
  for (let j = 0; j <= roof + 2; j++) {
    const s = (j / roof) * (gable / 2);
    img.set(x + w + gable - s, y - h + 1 - j, tile.at(-1));
    img.set(x + w + gable + 1 - s, y - h + 1 - j, tile[1]);
  }
  // Windows
  const win = (wx, wy) => {
    const g = R() < lit ? glass.at(-1) : glass[0];
    img.rect(wx - 1, wy - 1, 5, 6, tim[0]);
    img.rect(wx, wy, 3, 4, g);
    img.set(wx + 1, wy, glass[1]);
  };
  for (let i = 5; i < w - 6; i += 10) {
    win(x + i, y - h + 4);
    if (h > 24) win(x + i, y - (h >> 1) + 3);
  }
  win(x + w + (gable >> 1) - 1, y - h - 3);
  if (chimney) {
    const cx = x + (w * 0.3 + gable * 0.3) | 0;
    img.rect(cx, y - h - roof - 5, 5, 10, wall[0]);
    img.rect(cx + (dir > 0 ? 3 : 0), y - h - roof - 5, 2, 10, wall[2]);
    img.rect(cx - 1, y - h - roof - 6, 7, 2, tim[1]);
  }
}

/** Tufts of grass or reeds along a line. */
export function grass(img, x0, x1, top, r, { len = 6, density = 1.2, seed = 1, lean = 0.3 } = {}) {
  const R = rng(seed);
  for (let i = 0; i < (x1 - x0) * density; i++) {
    const x = x0 + R() * (x1 - x0);
    const n = len * (0.4 + R() * 0.8) * (0.5 + noise2(x / 14, 1, seed) * 0.9);
    const l = (R() - 0.5 + lean) * 0.7;
    const c = r[(R() * r.length) | 0];
    const y = typeof top === 'function' ? top(x) : top;
    for (let j = 0; j < n; j++) img.set(x + l * j * (j / n), y - j, j > n * 0.65 ? r.at(-1) : c);
  }
}

/** Darken or tint a whole image; useful for distance and for foreground silhouettes. */
export function tint(img, c, t) {
  const k = Array.isArray(c) ? c : hex(c);
  for (let i = 0; i < img.px.length; i += 4) if (img.px[i + 3]) for (let j = 0; j < 3; j++) img.px[i + j] += (k[j] - img.px[i + j]) * t;
  return img;
}

/** Bright edge on the side of shapes facing the light. */
export function rimlight(img, dx, dy, c, t = 0.6, depth = 1) {
  const src = img.px.slice();
  const A = (x, y) => (x < 0 || y < 0 || x >= img.w || y >= img.h ? 0 : src[(y * img.w + x) * 4 + 3]);
  for (let y = 0; y < img.h; y++) {
    for (let x = 0; x < img.w; x++) {
      if (!A(x, y)) continue;
      for (let k = 1; k <= depth; k++) {
        if (y + dy * k >= 0 && !A(x + dx * k, y + dy * k)) {
          img.blend(x, y, c, t / k);
          break;
        }
      }
    }
  }
  return img;
}
