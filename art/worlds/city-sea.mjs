// The seafront: a low wall, a railing, lamps, palms, and the whole sky. It breaks up the street so
// that whatever is happening beyond the city can be seen happening.
import { Scene, L, Img, fbm, noise2, hash2, rng, smooth, clamp, concrete } from '../lib/scene.mjs';
import { neon, bulbs, plant } from '../lib/street.mjs';

const H = 620;
const G = 500;

function palm(s, x, y, h, seed) {
  const R = rng(seed);
  const lean = (R() - 0.5) * 60;
  const at = (t) => [x + lean * t * t, y - h * t];
  for (let i = 0; i <= h; i++) { const t = i / h; const [a, b] = at(t); const w = 9 - 4 * t; s.box(a - w / 2, b, w, 1, (X, Y, q) => L('#5a4a48').map((v) => v * (i % 7 < 2 ? 0.4 : 0.6 + (q / w) * 0.9))); }
  const [cx, cy] = at(1);
  for (let k = 0; k < 13; k++) {
    const a = -Math.PI * (0.02 + (k / 12) * 0.96);
    const len = 62 + R() * 34;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const X = cx + Math.cos(a) * i;
      const Y = cy + Math.sin(a) * i * 0.7 + t * t * (46 + 26 * Math.abs(Math.cos(a)));
      const w = 15 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.86) + 1;
      s.px(X, Y, L('#6a8a5a'));
      if (i % 2) for (let j = 1; j < w; j++) { const c = L(j < w * 0.5 ? '#2c5040' : '#1c3830').map((v) => v * (0.7 + R() * 0.7)); s.px(X + j * 0.35 * Math.sign(Math.cos(a) || 1), Y + j, c); if (i % 4 === 1) s.px(X + j * 0.3, Y - j * 0.5, c); }
    }
  }
}

function lamp(s, x) {
  s.box(x - 2, 300, 4, 200, (X, Y, a) => L('#4a4e60').map((v) => v * [0.5, 0.9, 1.6, 0.8][a]));
  s.slab(x - 7, 486, 14, 14, '#3a3d4c', { cast: 0 });
  for (const d of [-1, 1]) { for (let i = 0; i < 26; i++) s.box(x + d * i, 300 - Math.sin((i / 26) * 2.4) * 13, 2, 2, '#5a5e70'); s.box(x + d * 26 - 6, 293, 12, 3, '#3a3d4c').disc(x + d * 26, 300, 5, 5, '#fff0c4', 2.6); s.light(x + d * 26, 300, 190, '#ffc06a', 1, { glow: 34 }); }
}

export function seafront(w, seed) {
  const s = new Scene(w, H);
  const R = rng(seed);
  // Dark water carrying the city's lights
  const water = L('#1c2a48');
  s.box(0, 440, w, 60, (x, y, a, b) => { const st = noise2(x / 7, seed, 3) ** 5 * 5; const rip = Math.sin(y * 1.7 + x * 0.05 + 3 * noise2(x / 30, y / 4, 6)) > 0.35; const c = L(['#ffb35a', '#ff4f8e', '#4fe0e6'][Math.floor(hash2(Math.floor(x / 90), seed, 4) * 3)]); return water.map((v, k) => v * (0.7 + 0.5 * noise2(x / 24, y / 3, seed)) + (rip ? c[k] * st * 0.55 * smooth(60, 8, b) : 0)); }, 0.85);
  // Breakwater
  for (let i = 0; i < w / 17; i++) { const x = i * 17 + R() * 10; const r = 11 + R() * 11; s.disc(x, 494 - R() * 14, r, r * 0.72, (X, Y, a, b) => L('#3a3e50').map((v) => v * Math.max(0.12, 0.55 + a * 0.45 - b * 0.7) * (0.75 + 0.4 * noise2(X / 4, Y / 4, seed)))); }
  palm(s, w * 0.2, 484, 250, seed + 1);
  palm(s, w * 0.78, 484, 210, seed + 5);
  s.slab(0, 470, w, 30, concrete('#6a6878', { pw: 74, ph: 40, seed }), { cast: 0 });
  s.slab(0, 464, w, 7, '#8a8898', { cast: 5 });
  for (let x = 6; x < w; x += 30) { s.slab(x, 428, 5, 38, '#565a70', { cast: 0 }); s.disc(x + 2, 427, 4, 4, '#7a7e96'); }
  s.slab(0, 438, w, 3, '#6a6e86', { cast: 0 }).slab(0, 452, w, 3, '#565a70', { cast: 0 });
  lamp(s, Math.round(w * 0.38)); lamp(s, Math.round(w * 0.95));
  bulbs(s, w * 0.38 + 26, 292, w * 0.95 - 26, 292, { n: 14, sag: 40 });
  // Bench
  const bx = w * 0.56;
  for (const y of [446, 454, 470]) s.slab(bx, y, 116, 5, '#8a5a34', { cast: 2 });
  for (const q of [6, 104]) s.box(bx + q, 446, 5, 54, '#23262f');
  if (seed % 2) { s.slab(w * 0.05, 378, 66, 46, '#1c2030'); s.box(w * 0.05 + 30, 424, 5, 76, '#2a2e3c'); neon(s, w * 0.05 + 9, 386, 'SEA', '#4fe0e6', { k: 2, r: 60, i: 0.8 }); neon(s, w * 0.05 + 9, 404, 'LINK', '#ff7a5a', { k: 2, r: 40, i: 0.5 }); }
  for (let i = 0; i < 4; i++) plant(s, 30 + R() * (w - 60), 465, { seed: seed + i, h: 20, r: 12 });
  return { img: s.bake({ ambient: [0.2, 0.23, 0.42], top: [0.3, 0.32, 0.6], steps: 26 }), glows: s.glows };
}

/** Cut the painted street at its alleys and slide the seafront in. */
export function openStreet({ img, glows }) {
  const A = seafront(780, 5);
  const B = seafront(900, 8);
  const plan = [[img, glows, 0, 476], [A.img, A.glows, 0, 780], [img, glows, 476, 1654], [B.img, B.glows, 0, 900], [img, glows, 1654, 2400]];
  const W = plan.reduce((n, p) => n + p[3] - p[2], 0);
  const out = new Img(W, H);
  const lamps = [];
  let x = 0;
  for (const [im, gl, a, b] of plan) { out.draw(im.crop(a, 0, b - a, H), x, 0); for (const q of gl) if (q[0] >= a && q[0] < b) lamps.push([q[0] - a + x, q[1], q[2], q[3]]); x += b - a; }
  return { img: out, glows: lamps };
}
export { G, fbm, clamp };
