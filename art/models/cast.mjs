// The opposition wears the same bodies in other clothes: swap the cloth, swap the head.
import { krish, OX, OY } from './krish.mjs';
import * as tones from './krish-tones.mjs';
import { walk } from './krish-moves.mjs';
import { hex, Ink } from '../lib/ink.mjs';

/** Draw with some of the tone ramps replaced. */
export function dressed(swap, pose) {
  const keep = {};
  for (const k in swap) { keep[k] = [...tones[k]]; swap[k].forEach((c, i) => { tones[k][i] = hex(c); }); }
  try { return krish(pose); } finally { for (const k in keep) keep[k].forEach((c, i) => { tones[k][i] = c; }); }
}

/** The opposition only looks down on him figuratively: lose rows below the head, and move the anchors to match. */
const CUT = 12;
function trim({ img, pts }) {
  const drop = new Set(Array.from({ length: CUT }, (_, i) => Math.round(OY - 8 - (i + 0.5) * (118 / CUT))));
  const f = new Ink(img.w, img.h, img.ox, img.oy);
  let y = img.h - 1;
  for (let q = img.h - 1; q >= 0; q--) { if (drop.has(q)) continue; f.px.set(img.px.subarray(q * img.w * 4, (q + 1) * img.w * 4), y * img.w * 4); y--; }
  const down = (v) => v + [...drop].filter((d) => d > v).length;
  return { img: f, pts: pts && Object.fromEntries(Object.entries(pts).map(([k, p]) => [k, [p[0], down(p[1])]])) };
}

export function gunnerFrames(id, swap, headFn, base = {}, after = null) {
  const pose = (p) => ({ outfit: 'suit', pistol: true, ...base, ...p, headFn: (f, n, P) => headFn(f, n, P, p.face ?? 'calm') });
  const F = {
    stand: { gun: -1.1, handF: [12, -46], handN: [-5, -51] },
    aim: { gun: 0, handF: [40, -6], face: 'warn', handN: [-5, -51] },
    fire: { gun: 0.08, handF: [37, -4], face: 'fire', twist: -1.5, handN: [-5, -51] },
    work: { gun: null, handF: [24, -20], handN: [-5, -51] }, // after hours: no pistol, one mug
    die0: { gun: 0.9, handF: [30, 14], hip: [-6, 90], lean: -0.34, footF: [16, 6], footN: [-12, 0], handN: [-34, -20], bendN: 1, face: 'dead' },
    die1: { gun: null, handF: [30, 6], hip: [-16, 52], lean: -0.95, footF: [36, 4], toeF: 0.4, footN: [16, 0], handN: [-26, -30], bendN: 1, face: 'dead' },
  };
  for (let i = 0; i < 8; i++) F[`walk${i}`] = { ...walk(i / 8), gunFront: true, gun: -1.1, handF: [12 - 6 * Math.cos((i / 8) * Math.PI * 2), -47], handN: [-6 + 13 * Math.cos((i / 8) * Math.PI * 2), -50] };
  return Object.entries(F).map(([k, p]) => { const r = dressed(swap, pose(p)); after?.(r.img, k, r.pts); return { name: `${id}_${k}`, ...trim(r), ox: OX, oy: OY }; });
}

/** A monitor for a head. It has already read your résumé. */
export function crtHead(f, n, P, face) {
  const x = Math.round(n[0] - 13 + P.headX);
  const y = Math.round(n[1] + 2);
  const box = (a, b, w, h, c) => { const k = hex(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) f.set(f.ox + x + a + i, f.oy - y - b - j - 1, k); };
  box(9, -4, 8, 6, '#3a3630');
  box(0, 2, 26, 23, '#8c8472'); // case
  box(1, 22, 24, 2, '#c9c1ab'); box(24, 3, 2, 21, '#c9c1ab'); box(0, 2, 26, 2, '#4a453b'); box(0, 3, 3, 21, '#5e584b');
  box(-4, 6, 4, 15, '#4a453b'); // tube at the back
  box(4, 6, 20, 16, '#2a2620');
  const lit = { calm: '#39120f', warn: '#7a1512', fire: '#b81f18', dead: '#0c0d10' }[face];
  box(5, 7, 18, 14, lit);
  const ink = { calm: '#ff5a48', warn: '#ffd0a0', fire: '#fff4e0' }[face];
  if (ink) {
    if (face === 'calm') { box(9, 14, 3, 2, ink); box(17, 14, 3, 2, ink); box(11, 10, 7, 1, ink); } else { for (let i = 0; i < 4; i++) { box(8 + i, 12 + i, 1, 2, ink); box(11 - i, 12 + i, 1, 2, ink); box(17 + i, 12 + i, 1, 2, ink); box(20 - i, 12 + i, 1, 2, ink); } box(11, 9, 8, 1, ink); }
    box(6, 19, 7, 1, '#ff9a8a'); box(6, 17, 1, 2, '#ff9a8a');
  } else { for (const [a, b, w] of [[7, 17, 5], [11, 15, 3], [13, 12, 2], [14, 9, 3], [9, 11, 4]]) box(a, b, w, 1, '#8a909c'); }
  box(20, 3, 2, 2, face === 'dead' ? '#3a1a14' : '#ff4a3a');
  box(17, 24, 1, 9, '#9a9aa4'); box(20, 24, 1, 6, '#9a9aa4');
}
