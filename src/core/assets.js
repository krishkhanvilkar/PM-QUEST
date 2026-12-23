// Loads images and frame tables once, reports progress, and never lets one missing file stop the game.
const cache = new Map();
export const progress = { done: 0, total: 0 };

function track(p) {
  progress.total++;
  return p.finally(() => { progress.done++; });
}

export function image(path) {
  if (!cache.has(path)) {
    cache.set(path, track(new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => no(new Error(`Could not load ${path}`));
      im.src = path;
    })));
  }
  return cache.get(path);
}

export function json(path) {
  if (!cache.has(path)) {
    cache.set(path, track(fetch(path).then((r) => { if (!r.ok) throw new Error(`Could not load ${path}`); return r.json(); })));
  }
  return cache.get(path);
}

/** A sheet of trimmed frames. Frames are placed by their pivot, normally between the feet. */
export class Atlas {
  constructor(img, meta) {
    this.img = img;
    this.meta = meta;
    this.flash = null;
  }

  static async load(path, sheet = path) {
    const [img, meta] = await Promise.all([image(`${sheet}.png`), json(`${path}.json`)]);
    return new Atlas(img, meta);
  }

  has(name) { return name in this.meta; }

  draw(g, name, x, y, { flip = false, white = 0, alpha = 1, sx = 1, sy = 1 } = {}) {
    const m = this.meta[name];
    if (!m) return;
    const [u, v, w, h, ox, oy] = m;
    const src = white && this.whiteSheet();
    if (alpha < 1) g.globalAlpha = alpha;
    const W = w * sx;
    const H = h * sy;
    const dy = Math.round(y + oy * sy);
    const put = (im) => {
      if (flip) { g.save(); g.translate(Math.round(x - ox * sx), dy); g.scale(-1, 1); g.drawImage(im, u, v, w, h, 0, 0, W, H); g.restore(); } else g.drawImage(im, u, v, w, h, Math.round(x + ox * sx), dy, W, H);
    };
    put(this.img);
    if (src) { g.globalAlpha = white * alpha; put(src); }
    g.globalAlpha = 1;
  }

  /** Where a named anchor of a frame lands in the world. */
  point(name, key, x, y, flip) {
    const p = this.meta[name]?.[6]?.[key] ?? [0, -80];
    return [x + (flip ? -p[0] : p[0]), y + p[1]];
  }

  whiteSheet() {
    if (!this.flash) {
      this.flash = canvas(this.img.width, this.img.height);
      const g = this.flash.getContext('2d');
      g.drawImage(this.img, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#fff';
      g.fillRect(0, 0, this.flash.width, this.flash.height);
    }
    return this.flash;
  }
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
