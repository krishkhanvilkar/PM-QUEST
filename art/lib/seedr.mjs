// Krish's own company mark, drawn from scratch at whatever size a wall needs: a drop with a leaf's
// veins let into it, blue at the tip and green at the base.
import { L } from './scene.mjs';
import { letters } from './letters.mjs';

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const stops = [[0, L('#58a8e8')], [0.5, L('#3cc8c0')], [1, L('#5cf08c')]];
const tone = (t) => { const i = t < 0.5 ? 0 : 1; const [a, p] = stops[i]; const [b, q] = stops[i + 1]; return lerp(p, q, (t - a) / (b - a)); };
/** Is the point inside one of the five leaves? They fan out of the lower left. */
function vein(u, v) {
  for (let i = 0; i < 5; i++) {
    const a = -1.46 + i * 0.36; const len = [0.5, 0.56, 0.54, 0.47, 0.36][i];
    const x = u + 0.2; const y = v - 0.9;
    const p = (x * Math.cos(a) + y * Math.sin(a)) / len; if (p < 0.24 || p > 1) continue;
    const q = -x * Math.sin(a) + y * Math.cos(a) + 0.05 * Math.sin(p * 3.1) * (i - 1.4) * 0.5;
    if (Math.abs(q) < 0.036 * Math.sin(((p - 0.24) / 0.76) * 3.1) ** 0.7) return true;
  }
  return false;
}
/** The mark, h pixels tall, centred on cx with its tip at y. `glow` is how brightly it is lit. */
export function mark(s, cx, y, h, { glow = 1 } = {}) {
  const R = 0.345 * h; const cy = h - R; const w = Math.ceil(R);
  s.box(cx - w, y, w * 2, h, (X, Y, a, b) => {
    const hw = b >= cy ? Math.sqrt(Math.max(0, R * R - (b - cy) ** 2)) : R * Math.sin((Math.PI / 2) * (b / cy) ** 1.12);
    const u = a - w + 0.5; if (Math.abs(u) > hw) return null;
    return vein(u / h, b / h) ? [0.95, 0.98, 1] : tone(b / h).map((v) => v * (0.9 + 0.18 * (u / hw)));
  }, glow);
}
export function sign(s, x, y, h, k, { c = '#f6f8f4', glow = 1, halo = 170, word = 'Seedr' } = {}) {
  const w = 0.7 * h; mark(s, x + w / 2, y, h, { glow });
  letters(s, x + w + h * 0.16, y + h * 0.56 - k * 3.5, word, k, c, glow);
  if (halo) s.light(x + w / 2, y + h * 0.6, halo, '#8af0c8', 0.9, { glow: halo * 0.6 });
}
