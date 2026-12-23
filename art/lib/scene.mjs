// A painted layer that is lit afterwards. Surfaces are laid down as plain material colour, lights
// are placed in the scene, and the bake multiplies one by the other in a limited number of steps.
// That is what gives a night street its look: mostly dark, with a few lights doing all the work.
import { Img, hex, bayer } from './image.mjs';
import { fbm, noise2, hash2, rng, clamp, lerp, smooth, ridged } from './noise.mjs';

export { hex, fbm, noise2, hash2, rng, clamp, lerp, smooth, ridged, bayer, Img };
const lin = (c) => { const k = typeof c === 'string' ? hex(c) : c; return [(k[0] / 255) ** 1.8, (k[1] / 255) ** 1.8, (k[2] / 255) ** 1.8]; };
export const L = lin;

export class Scene {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.a = new Float32Array(w * h * 3);
    this.e = new Float32Array(w * h * 3);
    this.m = new Uint8Array(w * h);
    this.lights = [];
    this.glows = [];
    this.loop = false;
  }

  i(x, y) {
    x |= 0; y |= 0;
    if (y < 0 || y >= this.h) return -1;
    if (this.loop) x = ((x % this.w) + this.w) % this.w;
    return x < 0 || x >= this.w ? -1 : y * this.w + x;
  }

  px(x, y, c, e = 0) {
    const i = this.i(x, y);
    if (i < 0) return;
    this.m[i] = 1;
    for (let k = 0; k < 3; k++) { this.a[i * 3 + k] = c[k]; this.e[i * 3 + k] = c[k] * e; }
  }

  /** Fill a box. c is a colour or (x, y) => linear colour. e makes it shine on its own. */
  box(x, y, w, h, c, e = 0) {
    const f = typeof c === 'function' ? c : null;
    const k = f ? null : lin(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = f ? f(x + i, y + j, i, j) : k; if (q) this.px(x + i, y + j, q, e); }
    return this;
  }

  /** Multiply what is there, with an optional fall-off: 'd' fades downward, 'u' up, 'r' right, 'l' left. */
  dim(x, y, w, h, t, fade = '') {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = this.i(x + i, y + j);
      if (q < 0) continue;
      const f = fade === 'd' ? 1 - j / h : fade === 'u' ? j / h : fade === 'r' ? 1 - i / w : fade === 'l' ? i / w : 1;
      const k = 1 + (t - 1) * f;
      for (let n = 0; n < 3; n++) this.a[q * 3 + n] *= k;
    }
    return this;
  }

  /** A raised slab: lit top and light-side edge, dark underside, shadow cast below. */
  slab(x, y, w, h, c, { up = 1.7, down = 0.45, cast = 6, e = 0 } = {}) {
    this.box(x, y, w, h, c, e);
    this.dim(x, y, w, 1, up);
    this.dim(x + w - 1, y, 1, h, up * 0.8);
    this.dim(x, y + h - 1, w, 1, down);
    this.dim(x, y, 1, h, 0.7);
    if (cast) this.dim(x, y + h, w, cast, 0.35, 'd');
    return this;
  }

  line(x0, y0, x1, y1, c, { w = 1, sag = 0, e = 0 } = {}) {
    const k = lin(c);
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4) + 1;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
      for (let j = 0; j < w; j++) for (let q = 0; q < (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? w : 1); q++) this.px(Math.round(x) + q, Math.round(y) + j, k, e);
    }
    return this;
  }

  disc(x, y, rx, ry, c, e = 0) {
    const f = typeof c === 'function' ? c : null;
    const k = f ? null : lin(c);
    for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) { const q = f ? f(x + i, y + j, i / rx, j / ry) : k; if (q) this.px(Math.round(x) + i, Math.round(y) + j, q, e); }
    return this;
  }

  /** Rows of characters painted as material colours. */
  art(x, y, rows, key, { s = 1, e = 0 } = {}) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { const c = key[ch]; if (c) this.box(x + i * s, y + j * s, s, s, c, typeof e === 'object' ? e[ch] || 0 : e); }));
    return this;
  }

  /** c colour, r reach in pixels, i strength; sx/sy stretch it; down keeps it below the source. */
  light(x, y, r, c, i = 1, { sx = 1, sy = 1, down = false, glow = 0 } = {}) {
    this.lights.push({ x, y, r, c: lin(c), i, sx, sy, down });
    if (glow) this.glows.push([Math.round(x), Math.round(y), Math.round(glow), c]);
    return this;
  }

  bake({ ambient = [0.1, 0.12, 0.2], top = null, steps = 22, gain = 1, fog = null } = {}) {
    const { w, h } = this;
    const out = new Img(w, h);
    const buf = new Float32Array(w * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) buf[(y * w + x) * 3 + k] = top ? lerp(top[k], ambient[k], y / h) : ambient[k];
    for (const l of this.lights) {
      const X = l.r * l.sx;
      const Y = l.r * l.sy;
      for (let y = Math.max(0, Math.floor(l.y - (l.down ? 6 : Y))); y < Math.min(h, l.y + Y); y++) for (let x0 = Math.floor(l.x - X); x0 < l.x + X; x0++) {
        const x = this.loop ? ((x0 % w) + w) % w : x0;
        if (x < 0 || x >= w) continue;
        const d = Math.hypot((x0 - l.x) / X, (y - l.y) / Y);
        if (d >= 1) continue;
        let f = (l.i * (1 - d) ** 2) / (0.12 + d * d * 2.2);
        if (l.down) f *= smooth(-6, 10, y - l.y) * smooth(1.15, 0.35, Math.abs(x0 - l.x) / (X * (0.25 + 0.75 * ((y - l.y) / Y)) + 6));
        const q = (y * w + x) * 3;
        for (let k = 0; k < 3; k++) buf[q + k] += l.c[k] * f;
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!this.m[i]) continue;
      const c = [0, 1, 2].map((k) => { let v = this.a[i * 3 + k] * buf[i * 3 + k] * gain + this.e[i * 3 + k]; if (fog) v += fog.c[k] * fog.t(x, y); return (1 - Math.exp(-v * 1.5)) ** (1 / 1.8); });
      const M = Math.max(c[0], c[1], c[2], 1e-4);
      const q = Math.max(0.35, Math.floor(M * steps + bayer(x, y) * 0.8)) / steps / M;
      out.px.set([Math.round((c[0] * q * 255) / 6) * 6, Math.round((c[1] * q * 255) / 6) * 6, Math.round((c[2] * q * 255) / 6) * 6, 255], i * 4);
    }
    return out;
  }
}

// ------------------------------------------------------------------ materials: (x, y) => colour
const vary = (c, t) => [c[0] * t, c[1] * t, c[2] * t];
const grime = (x, y, s) => 0.62 + 0.62 * fbm(x / 46, y / 70, s, 4) - 0.35 * smooth(0.5, 0.78, fbm(x / 7, y / 60, s + 4, 3));

export const brick = (c, { bw = 14, bh = 6, seed = 1, mortar = 0.42 } = {}) => {
  const k = lin(c);
  return (x, y) => {
    const r = Math.floor(y / bh);
    const u = x + (r & 1) * bw * 0.5;
    const b = Math.floor(u / bw);
    const fx = u - b * bw;
    const fy = y - r * bh;
    const g = grime(x, y, seed);
    if (fy < 1 || fx < 1) return vary(k, mortar * g);
    const h = hash2(b, r, seed);
    return vary(k, g * (0.72 + h * 0.6) * (fy < 2 ? 1.35 : fy > bh - 2 ? 0.78 : 1) * (h > 0.94 ? 0.5 : 1));
  };
};

export const plaster = (c, { seed = 1, under = null } = {}) => {
  const k = lin(c);
  const u = under && brick(under, { seed: seed + 7 });
  return (x, y) => {
    const n = fbm(x / 34, y / 26, seed + 2, 5);
    if (u && n > 0.62) return u(x, y);
    const edge = u && n > 0.6 ? 0.45 : 1;
    return vary(k, edge * grime(x, y, seed) * (0.92 + 0.2 * hash2(x, y, seed)) * (ridged(x / 60, y / 60, seed + 8, 3) > 0.93 ? 0.55 : 1));
  };
};

export const corrugated = (c, { p = 6, seed = 1, rust = '#5a2c18' } = {}) => {
  const k = lin(c);
  const r = lin(rust);
  return (x, y) => {
    const f = ((x % p) + p) % p / p;
    const s = 0.55 + 0.75 * Math.sin(f * Math.PI) ** 1.4;
    const t = smooth(0.5, 0.66, fbm(x / 22, y / 34, seed, 4));
    return [0, 1, 2].map((i) => lerp(k[i], r[i], t) * s * (0.8 + 0.3 * hash2(x, y >> 1, seed)));
  };
};

export const concrete = (c, { pw = 60, ph = 44, seed = 1 } = {}) => {
  const k = lin(c);
  return (x, y) => {
    const fx = ((x % pw) + pw) % pw;
    const fy = ((y % ph) + ph) % ph;
    return vary(k, grime(x, y, seed) * (fx < 1 || fy < 1 ? 0.4 : fy < 2 ? 1.3 : 1) * (0.94 + 0.14 * hash2(x, y, seed)));
  };
};

export const tiles = (c, { s = 8, seed = 1 } = {}) => {
  const k = lin(c);
  return (x, y) => { const fx = ((x % s) + s) % s; const fy = ((y % s) + s) % s; return vary(k, (fx < 1 || fy < 1 ? 0.35 : fx < 2 || fy < 2 ? 1.4 : 1) * (0.8 + 0.4 * hash2(Math.floor(x / s), Math.floor(y / s), seed)) * grime(x, y, seed)); };
};

export const flat = (c, n = 0.12) => { const k = lin(c); return (x, y) => vary(k, 1 - n + 2 * n * hash2(x, y, 3)); };
