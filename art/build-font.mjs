// Writes the typeface as a font file for the cards and as compact data for the canvas.
import { writeFileSync, mkdirSync } from 'node:fs';
import { GLYPHS, ttf } from './lib/typeface.mjs';

mkdirSync('assets', { recursive: true });
writeFileSync('assets/pow.ttf', ttf('Proof Pixel'));
writeFileSync('assets/font.json', JSON.stringify(Object.fromEntries(Object.entries(GLYPHS).map(([c, r]) => [c, r.join(' ')]))));
console.log('font: ', Object.keys(GLYPHS).length, 'glyphs');
