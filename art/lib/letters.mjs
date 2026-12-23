import { GLYPHS } from './typeface.mjs';
/** Lettering painted on to a Scene in the game's own typeface. Returns where the next letter would go. */
export const letters = (s, x, y, text, k, c, e = 0) => { for (const ch of text) { const g = GLYPHS[ch]; if (!g) { x += 3 * k; continue; } g.forEach((r, j) => [...r].forEach((b, q) => { if (b === '1') s.box(x + q * k, y + j * k, k, k, c, e); })); x += (g[0].length + 1) * k; } return x; };
