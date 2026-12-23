// A small RGBA raster with the handful of operations the painters need.
import { savePNG } from './png.mjs';

export const hex = (s) => {
  const n = parseInt(s.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Ordered-dither threshold in 0..1. */
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export class Img {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Uint8ClampedArray(w * h * 4);
  }

  set(x, y, c, a = 255) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
    this.px[i + 3] = a;
  }

  /** Mix a colour over what is already there. */
  blend(x, y, c, t) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    if (!this.px[i + 3]) return this.set(x, y, c, t * 255);
    for (let k = 0; k < 3; k++) this.px[i + k] += (c[k] - this.px[i + k]) * t;
  }

  get(x, y) {
    const i = (y * this.w + x) * 4;
    return [this.px[i], this.px[i + 1], this.px[i + 2], this.px[i + 3]];
  }

  alpha(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.px[(y * this.w + x) * 4 + 3];
  }

  rect(x, y, w, h, c, a = 255) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, a);
  }

  line(x0, y0, x1, y1, c, a = 255) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c, a);
  }

  /** Copy another image on top; transparent pixels are skipped. */
  draw(src, dx, dy, { flip = false, t = 1 } = {}) {
    for (let y = 0; y < src.h; y++) {
      for (let x = 0; x < src.w; x++) {
        const i = (y * src.w + (flip ? src.w - 1 - x : x)) * 4;
        const a = src.px[i + 3];
        if (!a) continue;
        const c = [src.px[i], src.px[i + 1], src.px[i + 2]];
        if (t < 1) this.blend(dx + x, dy + y, c, t);
        else this.set(dx + x, dy + y, c, a);
      }
    }
  }

  crop(x, y, w, h) {
    const out = new Img(w, h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (x + i < 0 || y + j < 0 || x + i >= this.w || y + j >= this.h) continue;
        const s = ((y + j) * this.w + x + i) * 4;
        out.px.set(this.px.subarray(s, s + 4), (j * w + i) * 4);
      }
    }
    return out;
  }

  scale(k) {
    const out = new Img(this.w * k, this.h * k);
    for (let y = 0; y < out.h; y++) {
      for (let x = 0; x < out.w; x++) {
        const s = (((y / k) | 0) * this.w + ((x / k) | 0)) * 4;
        out.px.set(this.px.subarray(s, s + 4), (y * out.w + x) * 4);
      }
    }
    return out;
  }

  fill(c) {
    for (let i = 0; i < this.w * this.h; i++) this.px.set([c[0], c[1], c[2], 255], i * 4);
    return this;
  }

  /** Tightest box around opaque pixels. */
  bounds() {
    let x0 = this.w;
    let y0 = this.h;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (!this.px[(y * this.w + x) * 4 + 3]) continue;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
    return x1 < 0 ? { x: 0, y: 0, w: 1, h: 1 } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  save(path) {
    return savePNG(path, this);
  }
}

/** Lay images out in a grid for review. */
export function contact(imgs, { cols = 8, k = 4, bg = [70, 84, 110], pad = 2 } = {}) {
  const cw = Math.max(...imgs.map((i) => i.w)) + pad;
  const ch = Math.max(...imgs.map((i) => i.h)) + pad;
  const out = new Img(cw * Math.min(cols, imgs.length), ch * Math.ceil(imgs.length / cols)).fill(bg);
  imgs.forEach((im, n) => out.draw(im, (n % cols) * cw + ((cw - im.w) >> 1), ((n / cols) | 0) * ch + (ch - im.h)));
  return out.scale(k);
}
