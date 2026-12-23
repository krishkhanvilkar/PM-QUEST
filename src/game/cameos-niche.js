// The quiet ones. Nobody announces them. If you know, you nod once and keep playing.
// Same contract as the other cameo files: { layer, p, life, draw(g, t, dx, state) }.
import { view, glow } from '../core/view.js';
import { rand, clamp, ease, easeOut, lerp, TAU } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { flash } from './director.js';
import { horizon, quake, once, roof } from './cameos-grand.js';

const W = () => view.w;

/** Air that has just been told to move: a flat ring opening around a point. */
function vapour(g, x, y, u, r = 190, c = '#f4f8ff') {
  if (u <= 0 || u >= 1) return;
  g.globalAlpha = (1 - u) * 0.8; g.strokeStyle = c; g.lineWidth = 10 * (1 - u) + 1;
  g.beginPath(); g.ellipse(x, y, r * easeOut(u), r * 0.3 * easeOut(u), 0, 0, TAU); g.stroke();
  g.globalAlpha = 1;
}

/** The oldest product manager in the world, and his roadmap. Feet at (x, y), slope going up to the right. */
export function pusher(g, x, y, t, { k = 1, c = '#14121f', hill = c, rim = null, deep = 0 } = {}) {
  const T = 11; const q = t % T; const run = 150 * k; const up = 62 * k; const R = 13 * k;
  const at = (u) => [x + u * run, y - u * up];
  const push = Math.min(1, q / 7); const roll = clamp((q - 7.5) / 1.1); const walk = clamp((q - 9) / 2);
  // A hill with somewhere to stand on it, not a triangle: a long foot, a rounded top, and as much below as the view needs
  const [tx, ty] = [x + run + 26 * k, y - up - 10 * k];
  g.fillStyle = hill; g.beginPath(); g.moveTo(x - 210 * k, y + 1 + deep); g.quadraticCurveTo(x - 90 * k, y + 2 + deep * 0.12, x + 8 * k, y); g.lineTo(tx - 6 * k, ty + 2 * k); g.quadraticCurveTo(tx + 6 * k, ty - 2 * k, tx + 24 * k, ty + 8 * k); g.quadraticCurveTo(tx + 90 * k, y - 8 * k, tx + 190 * k, y + 1 + deep); g.fill();
  if (rim) { g.strokeStyle = rim; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 8 * k, y); g.lineTo(tx - 6 * k, ty + 2 * k); g.stroke(); }
  const [bx, by] = at(push * 0.92 * (1 - roll * roll) + 0.12 - roll * roll * 0.3); const turn = push * 9 * (1 - roll * roll);
  g.fillStyle = c; g.beginPath(); g.arc(bx, by - R, R, 0, TAU); g.fill();
  if (rim) { g.strokeStyle = rim; g.beginPath(); g.arc(bx, by - R, R - 0.5, -2.2 + 0.1 * Math.sin(turn), 0.2); g.stroke(); g.beginPath(); g.moveTo(bx + Math.cos(turn) * R * 0.5, by - R + Math.sin(turn) * R * 0.5); g.lineTo(bx + Math.cos(turn + 0.7) * R * 0.8, by - R + Math.sin(turn + 0.7) * R * 0.8); g.stroke(); }
  const [mx, my] = at(push * 0.92 * (1 - walk) + 0.12 - (18 * k) / run); const busy = q < 7; const step = Math.sin(t * 7) * 3 * k * (busy || walk > 0 ? 1 : 0);
  g.save(); g.translate(mx, my); g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = 3 * k;
  const lean = busy ? 0.5 : 0; const hip = [lean * -2 * k, -10 * k]; const neck = [hip[0] + lean * 13 * k, -21 * k];
  g.beginPath(); g.moveTo(-3 * k - step, 0); g.lineTo(...hip); g.lineTo(3 * k + step, 0); g.moveTo(...hip); g.lineTo(...neck); if (busy) { g.lineTo(neck[0] + 9 * k, -18 * k); } else { g.moveTo(...neck); g.lineTo(neck[0] + (walk > 0 ? 3 : 6) * k, -13 * k); g.moveTo(...neck); g.lineTo(neck[0] - (walk > 0 ? 3 : 6) * k, -13 * k); } g.stroke();
  g.fillStyle = c; g.beginPath(); g.arc(neck[0] + 1.5 * k, neck[1] - 4 * k, 3.4 * k, 0, TAU); g.fill(); g.restore();
}

export const NICHE = {
  // Quarterly planning
  uphill: (d) => { const x0 = d.spot() - 70; return { small: true, layer: 2, p: 0.18, life: 22, draw(g, t, dx) { g.globalAlpha = clamp(t) * clamp(22 - t); pusher(g, x0 + dx, horizon() - 78, t, { k: 1.25, c: '#2a1626', hill: '#8a4854', rim: '#ffc890', deep: 170 }); g.globalAlpha = 1; } }; },
  // He has been standing on nothing for a while. The boy is still working on it
  hover: (d) => {
    const x0 = d.spot();
    return { layer: 2, p: 0.2, life: 13, draw(g, t, dx, c) {
      const x = x0 + dx; const gone = clamp((t - 9.4) / 0.5); const y = lerp(-40, 262, ease(t / 2.6)) - gone * gone * 900;
      if (gone < 1) {
        glow(g, x + 70, y - 90, 170, '#ffe0b8', 0.2);
        d.grand.draw(g, `sire${Math.floor(t * 3.2) % 3}`, x + 70, y);
      }
      // Arrives too fast, overshoots, comes back pretending that was the plan
      if (t > 3.6) {
        const u = t - 3.6; const off = -Math.exp(-1.5 * u) * Math.cos(u * 3.1) * 560; const leave = clamp((t - 10.6) / 0.9);
        const hx = x - 92 + off + leave * leave * 700; const hy = 282 + Math.sin(u * 5.2) * 9 * Math.exp(-0.12 * u) + Math.sin(u * 1.7) * 6 - leave * leave * 460;
        const fast = u < 0.45 || leave > 0;
        if (fast) for (let i = 1; i < 5; i++) d.grand.draw(g, 'heir2', hx - i * 24, hy + (leave ? i * 14 : 0), { alpha: 0.2 / i });
        d.grand.draw(g, fast ? 'heir2' : `heir${Math.floor(t * 2.4) % 2}`, hx, hy);
        once(c, 'in', true, () => sfx('far'));
      }
      vapour(g, x + 70, 250, (t - 9.4) / 0.8, 230); vapour(g, x + 70, 180, (t - 9.52) / 0.7, 150);
      once(c, 'go', t > 9.4, () => { sfx('boom'); quake(4); flash(0.16, '#fff4e0'); });
      vapour(g, x - 60, 270, (t - 10.7) / 0.6, 110);
    } };
  },
  // It was a sale day. This was on the way
  errand: (d) => {
    const x0 = d.spot(); const bits = Array.from({ length: 46 }, () => ({ a: rand(TAU), v: rand(120, 520), r: rand(3, 13), h: rand(40, 330) }));
    return { layer: 2, p: 0.18, life: 13.5, draw(g, t, dx, c) {
      const x = x0 + dx; const y = horizon() - 118 + (1 - ease(t / 1.2)) * 380 + ease((t - 12.4) / 1.1) * 380; const HIT = 6.6;
      const rise = ease((t - 1.6) / 2.4); const mx = x + 128; const my = horizon() + 40 + (1 - rise) * 440; const sway = Math.sin(t * 1.6) * 6;
      if (t < HIT + 0.09) {
        // Whatever it is, it has rehearsed a speech
        g.fillStyle = '#1c1836'; g.beginPath(); g.moveTo(mx - 122, my); g.quadraticCurveTo(mx - 128 + sway, my - 230, mx - 66 + sway, my - 296); g.lineTo(mx - 86 + sway, my - 372); g.lineTo(mx - 28 + sway, my - 326); g.lineTo(mx + 30 + sway, my - 328); g.lineTo(mx + 84 + sway, my - 380); g.lineTo(mx + 70 + sway, my - 292); g.quadraticCurveTo(mx + 136 + sway, my - 220, mx + 128, my); g.fill();
        g.fillStyle = '#3a3264'; g.beginPath(); g.moveTo(mx + 70 + sway, my - 292); g.quadraticCurveTo(mx + 136 + sway, my - 220, mx + 128, my); g.lineTo(mx + 108, my); g.quadraticCurveTo(mx + 112 + sway, my - 210, mx + 70 + sway, my - 292); g.fill();
        g.fillStyle = '#ffcf5a'; for (const [ex, w] of [[-44, 1], [-6, 1.3], [38, 1]]) { g.beginPath(); g.ellipse(mx + ex + sway, my - 262, 9 * w, 5 * w, 0.1, 0, TAU); g.fill(); glow(g, mx + ex + sway, my - 262, 40, '#ffb03a', 0.5 * rise); }
        const talk = t > 3.6 && t < 6.2 ? Math.abs(Math.sin(t * 8)) * 16 : 2;
        g.fillStyle = '#0a0818'; g.beginPath(); g.ellipse(mx + sway, my - 218, 44, 5 + talk, 0, 0, TAU); g.fill();
        g.fillStyle = '#d8d0e8'; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(mx + i * 11 - 5 + sway, my - 222 - talk * 0.7); g.lineTo(mx + i * 11 + 5 + sway, my - 222 - talk * 0.7); g.lineTo(mx + i * 11 + sway, my - 214 - talk * 0.5); g.fill(); }
        once(c, 'r', t > 3.6, () => { sfx('roar'); quake(3); });
      }
      const k = t - HIT;
      if (k > 0 && k < 5) {
        // The clouds noticed too
        const a = clamp(k * 8) * clamp((4.6 - k) * 0.7); const half = 40 + easeOut(k / 1.2) * 130; const b = g.createLinearGradient(mx - half, 0, mx + half, 0); b.addColorStop(0, 'rgba(255,236,190,0)'); b.addColorStop(0.5, `rgba(255,240,206,${0.5 * a})`); b.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = b; g.fillRect(mx - half, 0, half * 2, horizon());
        for (const q of bits) { const u = k * q.v; const bx = mx + Math.cos(q.a) * u; const by = my - q.h + Math.sin(q.a) * u * 0.6 + k * k * 260; if (by > horizon() + 20) continue; g.globalAlpha = clamp(2.4 - k); g.fillStyle = q.r > 8 ? '#2c2650' : '#5a4e8a'; g.fillRect(Math.round(bx), Math.round(by), Math.round(q.r), Math.round(q.r)); }
        g.globalAlpha = 1; vapour(g, mx, my - 190, k / 0.9, 420, '#fff2d0');
      }
      once(c, 'p', t > HIT, () => { sfx('clink'); }); once(c, 'b', t > HIT + 0.09, () => { sfx('boom'); quake(9); flash(0.5, '#fff6e0'); });
      roof(g, x - 96, y, 190);
      const walk = t < 2.6; const px = x - 180 + ease(t / 2.6) * 92 - ease((t - 9.6) / 2.6) * 60;
      const f = t > HIT - 0.12 && t < HIT + 1.4 ? 'errand2' : walk || t > 9.6 ? `errand${Math.floor(t * 4) % 2}` : 'errand0';
      d.grand.draw(g, f, px, y, { flip: t > 9.6, sx: 0.8, sy: 0.8 });
    } };
  },
  // The sky has a door in it. In case we don't meet again
  exit: (d) => {
    const x0 = d.spot() + 40;
    return { layer: 2, p: 0.1, life: 14, draw(g, t, dx, c) {
      const a = clamp(t * 1.2) * clamp((14 - t) * 1.2); const x = x0 + dx; const y = 226; const open = ease((t - 4.6) / 1) * (1 - ease((t - 11.6) / 0.8));
      g.globalAlpha = a;
      // Up close it is only paint, with a seam every few metres
      g.fillStyle = 'rgba(190,214,240,.13)'; g.fillRect(x - 190, 0, 300, horizon()); g.fillStyle = 'rgba(16,20,48,.28)'; for (const o of [-190, -90, 10, 110]) g.fillRect(Math.round(x + o), 0, 1, horizon());
      const steps = 9; for (let i = 0; i < steps; i++) { const sx = x - 20 - (steps - i) * 15; const sy = y + (steps - i) * 9; g.fillStyle = '#cfdaea'; g.fillRect(Math.round(sx), Math.round(sy), 17, 3); g.fillStyle = '#7f92b4'; g.fillRect(Math.round(sx), Math.round(sy + 3), 17, 7); }
      g.fillStyle = '#cfdaea'; g.fillRect(Math.round(x - 22), y, 62, 3); g.fillStyle = '#7f92b4'; g.fillRect(Math.round(x - 22), y + 3, 62, 7);
      g.fillStyle = '#dfe8f4'; g.fillRect(Math.round(x), y - 66, 34, 66); g.fillStyle = '#05060c'; g.fillRect(Math.round(x + 3), y - 63, 28, 63);
      g.fillStyle = '#a8bcd8'; g.fillRect(Math.round(x + 3), y - 63, Math.round(28 * (1 - open * 0.86)), 63); g.fillStyle = '#5a6c90'; g.fillRect(Math.round(x + 3 + 22 * (1 - open * 0.86)), y - 32, 2, 3);
      g.fillStyle = '#ff5a4a'; g.fillRect(Math.round(x + 7), y - 76, 20, 7); g.fillStyle = '#fff'; g.font = '6px monospace'; g.fillText('EXIT', Math.round(x + 9), y - 70);
      const climb = clamp((t - 0.8) / 3.4); const bow = Math.sin(clamp((t - 7) / 1.8) * Math.PI); const go = ease((t - 9.8) / 1.2);
      if (go < 1) {
        const mx = Math.round(lerp(x - 158, x - 8, climb) + go * 24); const my = Math.round(Math.min(y + 84, y + (1 - climb) * 84)) - (climb < 1 ? Math.abs(Math.sin(t * 9)) * 2 : 0);
        g.globalAlpha = a * (1 - go); g.save(); g.translate(mx, my); g.fillStyle = '#2a2438'; const s = climb < 1 ? Math.sin(t * 9) * 4 : 1; g.fillRect(-4 + s, -20, 4, 20); g.fillRect(0 - s, -20, 4, 20); g.translate(0, -20); g.rotate(-bow * 1.05); g.fillStyle = '#d8c8a0'; g.fillRect(-5, -20, 10, 21); g.fillStyle = '#b8a47c'; g.fillRect(-5, -20, 3, 21); g.fillStyle = '#e0b090'; g.fillRect(-3, -29, 7, 8); g.fillStyle = '#4a2c20'; g.fillRect(-4, -31, 8, 4); g.fillStyle = '#d8c8a0'; if (bow > 0.1) { g.fillRect(-11, -18, 7, 3); g.fillRect(4, -18, 7, 3); } else g.fillRect(-1, -17, 4, 14); g.restore();
      }
      g.globalAlpha = 1; once(c, 'd', t > 4.6, () => sfx('clink'));
    } };
  },
  // Exact proportions, no instructions, nobody signed for it
  slab: (d) => {
    const x0 = d.spot();
    return { layer: 2, p: 0.1, life: 15, draw(g, t, dx, c) {
      const a = ease(t / 2.4) * (1 - ease((t - 13) / 2)); const x = x0 + dx; const base = horizon() - 26; const h = 288; const w = 128;
      // Everything lines up behind it, once
      const up = ease((t - 3) / 6); const sy = base - h - 20 - up * 46;
      g.globalAlpha = a; glow(g, x, sy + 34, 230, '#ffe6b0', 0.6 * up * a); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(x, sy + 34, 25, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(214,226,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, sy - 46, 15, 0.25, 2.9); g.stroke();
      g.fillStyle = '#030308'; g.fillRect(Math.round(x - w / 2), base - h, w, h + 60); g.fillStyle = 'rgba(150,170,220,.5)'; g.fillRect(Math.round(x + w / 2 - 1), base - h, 1, h + 60); g.fillStyle = 'rgba(255,240,206,.8)'; g.fillRect(Math.round(x - w / 2), base - h, w, 1);
      // The committee has been asked for comment
      for (const [i, o] of [-118, -88, 86, 112, 140].entries()) { const hop = t > 5.4 ? Math.abs(Math.sin(t * (5 + i) + i)) * 6 : 0; const s = o < 0 ? 1 : -1; g.save(); g.translate(Math.round(x + o), Math.round(base + 12 - hop)); g.scale(s, 1); g.fillStyle = '#0d0c18'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-11, -13); g.lineTo(-3, -23); g.lineTo(5, -24); g.lineTo(8, -31); g.lineTo(15, -30); g.lineTo(15, -23); g.lineTo(9, -19); g.lineTo(8, 0); g.lineTo(3, 0); g.lineTo(1, -9); g.lineTo(-4, -8); g.lineTo(-5, 0); g.fill(); if (t > 5.4) { g.lineWidth = 3; g.strokeStyle = '#0d0c18'; g.beginPath(); g.moveTo(5, -20); g.lineTo(15, -20 - 13 * Math.abs(Math.sin(t * 4 + i * 2))); g.stroke(); } g.restore(); }
      if (t > 8.2 && t < 12) { const q = (t - 8.2) / 3.8; const bx = x - 88 + q * 176; const by = base - 34 - Math.sin(q * Math.PI) * 250; g.save(); g.translate(bx, by); g.rotate(t * 7); g.fillStyle = '#f0e8d8'; g.fillRect(-9, -2, 18, 4); g.fillRect(-11, -3, 5, 6); g.fillRect(6, -3, 5, 6); g.restore(); }
      g.globalAlpha = 1; once(c, 'h', t > 3, () => sfx('far'));
    } };
  },
  // A holiday vehicle. Two men, one very small window, no holiday
  van: (d) => ({ small: true, layer: 2, p: 0.3, life: 15, draw(g, t, dx, c) {
    const x = (t < 5 ? lerp(-130, W() * 0.52, easeOut(t / 5)) : W() * 0.52 + Math.max(0, t - 11.4) ** 2 * 60) + dx; const y = horizon() - 34; const still = t > 4.4 && t < 11.4;
    if (!still) for (let i = 0; i < 12; i++) { const u = (i / 12 + t) % 1; g.globalAlpha = 0.4 * (1 - u); g.fillStyle = '#e0a878'; g.beginPath(); g.arc(x - 78 - u * 130, y - 4 - u * 22, 6 + u * 20, 0, TAU); g.fill(); }
    if (still) for (let i = 0; i < 14; i++) { const u = (i / 14 + t * 0.36) % 1; g.globalAlpha = 0.5 * (1 - u) * clamp((t - 4.4) * 1.5); g.fillStyle = i % 3 ? '#c8d86a' : '#e8e89a'; g.beginPath(); g.arc(x - 33 + Math.sin(i * 2 + t) * 8 * u - u * 40, y - 88 - u * 120, 4 + u * 17, 0, TAU); g.fill(); }
    g.globalAlpha = 1; d.grand.draw(g, 'van', x, y + (still ? Math.sin(t * 22) * 0.6 : Math.sin(t * 16) * 1.6));
    if (still) glow(g, x - 58, y - 63, 34, '#d8f07a', 0.4 + 0.2 * Math.sin(t * 9)); once(c, 's', t > 4.2, () => sfx('slide'));
  } }),
};
