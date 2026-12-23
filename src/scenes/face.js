// The close-up: the man in front, the city out of focus behind him.
import { g, view, VH, glow } from '../core/view.js';

/** A close-up: the man in front, the city out of focus behind him. */
export function drawFace(set, atlas, name, t, { x = 0.36, dark = 0.34, tint = '#ff9a4a', bg = '#0a0d1c' } = {}) {
  const near = set.layers[2]?.img;
  g.fillStyle = bg;
  g.fillRect(0, 0, view.w, VH);
  if (near) { g.imageSmoothingEnabled = true; g.globalAlpha = 0.5; const w = 300; g.drawImage(near, 260 + t * 5, 120, w, (w * VH) / view.w, 0, 0, view.w, VH); g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
  for (let i = 0; i < 26; i++) { const c = ['#ffb35a', '#ff4f8e', '#4fe0e6', '#ffd9a0'][i % 4]; const bx = ((i * 197.3) % (view.w + 120)) - 60 - t * (4 + (i % 5) * 3); const by = 60 + ((i * 131.7) % 390); const r = 16 + (i % 6) * 7; g.globalAlpha = 0.13 + 0.05 * Math.sin(t * 2 + i); g.fillStyle = c; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); }
  g.globalAlpha = dark;
  g.fillStyle = '#05060b';
  g.fillRect(0, 0, view.w, VH);
  g.globalAlpha = 1;
  const px = Math.round(view.w * x + t * 7);
  glow(g, px + 210, 210, 330, tint, 0.34 + 0.08 * Math.sin(t * 11));
  glow(g, px - 230, 260, 300, '#4a7aff', 0.28);
  atlas.draw(g, name, px, VH + 4 + Math.round(Math.sin(t * 1.6) * 2));
  set.rain({ heavy: 0.5, floor: null });
}
