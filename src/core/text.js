// The bitmap typeface on the canvas. Strings are cached as small images.
import { canvas } from './assets.js';

let font = {};
const cache = new Map();
export const setFont = (f) => { font = f; };

export function measure(text, k = 1, gap = 1) {
  let w = 0;
  for (const ch of text) { const q = font[ch]; w += (q ? q.split(' ')[0].length + gap : 3) * k; }
  return Math.max(0, w - gap * k);
}

export function text(g, str, x, y, { c = '#fff', k = 1, align = 'left', shadow = null, gap = 1, alpha = 1 } = {}) {
  str = String(str);
  const key = `${str}|${c}|${k}|${shadow}|${gap}`;
  let im = cache.get(key);
  if (!im) {
    if (cache.size > 400) cache.clear();
    im = canvas(measure(str, k, gap) + k * 2, 9 * k + k);
    const q = im.getContext('2d');
    const put = (col, o) => {
      q.fillStyle = col;
      let cx = o;
      for (const ch of str) {
        const m = font[ch];
        if (!m) { cx += 3 * k; continue; }
        const rows = m.split(' ');
        rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') q.fillRect(cx + i * k, o + j * k, k, k); });
        cx += (rows[0].length + gap) * k;
      }
    };
    if (shadow) put(shadow, k);
    put(c, 0);
    cache.set(key, im);
  }
  const dx = align === 'center' ? -im.width / 2 : align === 'right' ? -im.width : 0;
  g.globalAlpha = alpha;
  g.drawImage(im, Math.round(x + dx), Math.round(y));
  g.globalAlpha = 1;
}
