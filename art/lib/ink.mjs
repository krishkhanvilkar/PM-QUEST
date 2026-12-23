// Figure drawing at a fine pixel scale. Everything is a closed curve filled with one flat tone;
// form comes from the shape of the shadows, the way an animator would block it in. Body space has
// y pointing up and the origin between the feet.
import { Img, hex } from './image.mjs';

export { hex };
export const R = (...c) => c.map((x) => (typeof x === 'string' ? hex(x) : x));
const col = (c) => (typeof c === 'string' ? hex(c) : c);

const SUB = 4; // sample rows per pixel

/** Smooth closed curve through points. A point with a third value of 1 is a hard corner. */
export function spline(pts, n = 7) {
  const L = pts.length;
  const out = [];
  for (let i = 0; i < L; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % L];
    const p0 = p1[2] ? p1 : pts[(i - 1 + L) % L];
    const p3 = p2[2] ? p2 : pts[(i + 2) % L];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
    }
  }
  return out;
}

export class Ink extends Img {
  /** k draws the same figure larger without larger pixels. */
  constructor(w, h, ox, oy, k = 1) {
    super(Math.ceil(w * k), Math.ceil(h * k));
    this.ox = ox * k;
    this.oy = oy * k;
    this.k = k;
  }

  /** Pixels covered by a polygon given in body space. */
  mask(poly) {
    const m = new Uint8Array(this.w * this.h);
    const p = poly.map(([x, y]) => [this.ox + x * this.k, this.oy - y * this.k]);
    const ys = p.map((q) => q[1]);
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(this.h - 1, Math.ceil(Math.max(...ys)));
    const row = new Float32Array(this.w);
    for (let y = y0; y <= y1; y++) {
      row.fill(0);
      for (let s = 0; s < SUB; s++) {
        const sy = y + (s + 0.5) / SUB;
        const xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > sy !== p[j][1] > sy) xs.push(((p[j][0] - p[i][0]) * (sy - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]);
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const a = Math.max(0, xs[k]);
          const b = Math.min(this.w, xs[k + 1]);
          for (let x = Math.floor(a); x < b; x++) row[x] += Math.min(b, x + 1) - Math.max(a, x);
        }
      }
      for (let x = 0; x < this.w; x++) if (row[x] >= SUB * 0.5) m[y * this.w + x] = 1;
    }
    return m;
  }

  paint(m, c, clip) {
    const k = col(c);
    for (let i = 0; i < m.length; i++) if (m[i] && (!clip || clip[i])) this.px.set([k[0], k[1], k[2], 255], i * 4);
    return m;
  }

  /** Fill a smooth curve; returns its mask so later tones can be clipped to it. */
  form(pts, c, clip) {
    return this.paint(this.mask(spline(pts)), c, clip);
  }

  flat(pts, c, clip) {
    return this.paint(this.mask(pts), c, clip);
  }

  dot(x, y, c, clip) {
    const a = Math.floor(this.ox + x * this.k);
    const b = Math.floor(this.oy - y * this.k);
    const n = Math.max(1, Math.round(this.k));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!clip || clip[(b + j) * this.w + a + i]) this.set(a + i, b + j, col(c));
  }

  /** A tapering brush line between two points, bowed sideways by bend. */
  brush(a, b, c, { w = 1, w1 = w, bend = 0, clip } = {}) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n = Math.ceil(len * 2) + 2;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const P = (t) => { const k = 4 * t * (1 - t) * bend; return [a[0] + (b[0] - a[0]) * t + nx * k, a[1] + (b[1] - a[1]) * t + ny * k]; };
    if (Math.max(w, w1) * this.k <= 1) { for (let i = 0; i <= n; i++) this.dot(...P(i / n), c, clip); return; }
    const A = [];
    const B = [];
    for (let i = 0; i <= n; i++) { const t = i / n; const q = P(t); const h = (w + (w1 - w) * t) / 2; A.push([q[0] + nx * h, q[1] + ny * h]); B.push([q[0] - nx * h, q[1] - ny * h]); }
    this.flat([...A, ...B.reverse()], c, clip);
  }
}

/**
 * A limb: a bent centre line with its own width on each side. prof = [[t, shadowSide, lightSide], ...]
 * with t from 0 to 1 along the whole limb. strip() fills between two lateral positions (-1..1),
 * either of which may be a function of t, so shadow edges can wander the way cloth does.
 */
export class Limb {
  constructor(a, m, b, prof, { round = 0.1 } = {}) {
    this.prof = prof;
    const l1 = Math.hypot(m[0] - a[0], m[1] - a[1]) || 1e-3;
    const l2 = Math.hypot(b[0] - m[0], b[1] - m[1]) || 1e-3;
    const len = l1 + l2;
    const k = l1 / len;
    this.at = (t) => {
      const p = t < k ? [a[0] + ((m[0] - a[0]) * t) / k, a[1] + ((m[1] - a[1]) * t) / k] : [m[0] + ((b[0] - m[0]) * (t - k)) / (1 - k), m[1] + ((b[1] - m[1]) * (t - k)) / (1 - k)];
      const d = Math.abs(t - k);
      if (d < round) { // ease the corner
        const q = (1 - d / round) ** 2 * round * 0.25 * len;
        p[0] += ((a[0] - m[0]) / l1 + (b[0] - m[0]) / l2) * q;
        p[1] += ((a[1] - m[1]) / l1 + (b[1] - m[1]) / l2) * q;
      }
      return p;
    };
    // Light comes from the upper right: the light side is whichever normal faces it
    this.side = -(b[1] - a[1]) * 0.8 + (b[0] - a[0]) * 0.6 >= 0 ? 1 : -1;
  }

  width(t) {
    const p = this.prof;
    let i = 0;
    while (i < p.length - 2 && t > p[i + 1][0]) i++;
    let u = Math.max(0, Math.min(1, (t - p[i][0]) / (p[i + 1][0] - p[i][0])));
    u = u * u * (3 - 2 * u);
    return [p[i][1] + (p[i + 1][1] - p[i][1]) * u, p[i][2] + (p[i + 1][2] - p[i][2]) * u];
  }

  /** Point at t along the limb and v across it (-1 shadow edge, 1 light edge). */
  pt(t, v = 0) {
    const c = this.at(t);
    const p = this.at(Math.max(0, t - 0.03));
    const q = this.at(Math.min(1, t + 0.03));
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const [s, o] = this.width(t);
    const d = (v < 0 ? v * s : v * o) * this.side;
    return [c[0] - ((q[1] - p[1]) / l) * d, c[1] + ((q[0] - p[0]) / l) * d];
  }

  strip(v0, v1, t0 = 0, t1 = 1, n = 28) {
    const f = (v, t) => (typeof v === 'function' ? v(t) : v);
    const A = [];
    const B = [];
    for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; A.push(this.pt(t, f(v0, t))); B.push(this.pt(t, f(v1, t))); }
    return [...A, ...B.reverse()];
  }
}

/** Two-bone reach. bend picks which side the joint folds to. */
export function reach(a, b, l1, l2, bend = 1) {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  let d = Math.hypot(dx, dy) || 1e-6;
  const max = (l1 + l2) * 0.9985;
  let end = b;
  if (d > max) { end = [a[0] + (dx / d) * max, a[1] + (dy / d) * max]; dx = end[0] - a[0]; dy = end[1] - a[1]; d = max; }
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * bend;
  return { mid: [a[0] + (dx / d) * x - (dy / d) * h, a[1] + (dy / d) * x + (dx / d) * h], end };
}
