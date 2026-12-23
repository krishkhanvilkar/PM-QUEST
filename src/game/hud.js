// Heads-up display: small, out of the way, readable on a phone.
import { og, view, VH, cam } from '../core/view.js';
import { text, measure } from '../core/text.js';
import { clamp } from '../core/util.js';
import { WEAPONS } from './weapons.js';
import { FULL } from './player.js';
import { device } from '../core/input.js';
import { bubble } from './aside.js';
import { slam } from './cheats.js';
import { aloft } from './flight.js';

const g = og;
const LOOK = { name: 'THE LOOK', c: '#ff6a4a' };
export function drawHud(world, total) {
  if (world.aside) { world.aside.hud(); return; }
  if (slam(g, world)) return;
  if (cam.bars > 8 || world.quiet) return;
  const p = world.player;
  const x = 22;
  const y = 20;
  // Condition of the shirt, which is to say, health
  for (let i = 0; i < FULL / 2; i++) {
    const v = clamp((p.hp - i * 2) / 2);
    shirt(x + i * 23, y, v, p.suited);
  }
  if (p.hp > FULL) text(g, `x${Math.ceil(p.hp / 2)}`, x + (FULL / 2) * 23 + 4, y + 4, { c: '#ffe07a', k: 2, shadow: '#05060b' });
  const w = aloft(p) ? LOOK : WEAPONS[p.weapon];
  text(g, w.name, x, y + 28, { c: w.c, k: 2, shadow: '#05060b' });
  if (p.ammo > 0 && w.time) { g.fillStyle = 'rgba(5,6,11,.6)'; g.fillRect(x, y + 47, 92, 4); g.fillStyle = w.c; g.fillRect(x, y + 47, Math.round((92 * p.ammo) / w.time), 4); }
  text(g, `${total + world.stats.pages}/25`, view.w - 22, y, { c: '#ffe9b0', k: 2, align: 'right', shadow: '#05060b' });
  text(g, 'PAGES', view.w - 22, y + 18, { c: '#b8aa8a', k: 1, align: 'right', shadow: '#05060b' });
  const b = world.bossOn;
  if (b && !b.hideBar) bossBar(b);
  if (world.go > 0) { world.go -= 1 / 60; if (Math.floor(world.go * 4) % 2) text(g, 'GO', view.w - 60, VH * 0.42, { c: '#ffe07a', k: 5, align: 'right', shadow: '#05060b' }); }
  if (world.hint) hint(world);
  if (world.line) { const l = world.line; bubble(l.str, p, clamp(l.t * 8) * clamp((l.life - l.t) * 5)); }
}

function shirt(x, y, v, suit) {
  const put = (c) => { g.fillStyle = c; g.fillRect(x + 4, y + 2, 12, 17); g.fillRect(x, y + 3, 5, 8); g.fillRect(x + 15, y + 3, 5, 8); };
  put('#05060b'); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 4, y + 2, 12, 17);
  if (v <= 0) return;
  g.fillStyle = suit ? (v < 1 ? '#2c3044' : '#454c6a') : v < 1 ? '#a87a2c' : '#f0b83c';
  g.fillRect(x + 5, y + 3, 10, 15); g.fillRect(x + 1, y + 4, 4, 6); g.fillRect(x + 15, y + 4, 4, 6);
  if (suit) { g.fillStyle = '#eef0f6'; g.fillRect(x + 8, y + 3, 4, 4); g.fillRect(x + 9, y + 7, 2, 3); }
  g.fillStyle = '#05060b'; g.fillRect(x + 9, y + 3, 2, 5);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 13, y + 4, 2, 12);
  if (v < 1) { g.fillStyle = '#05060b'; g.fillRect(x + 6, y + 10, 4, 2); g.fillRect(x + 10, y + 13, 3, 2); }
}

function bossBar(b) {
  const n = b.segments ?? 12;
  const w = Math.min(460, view.w - 330);
  const x = Math.round((view.w - w) / 2);
  const y = 24;
  text(g, b.name, view.w / 2, y - 6, { k: 2, align: 'center', c: '#fff', shadow: '#05060b' });
  const s = w / n;
  b.shown = (b.shown ?? 1) + ((b.hp / b.max) - (b.shown ?? 1)) * 0.12;
  for (let i = 0; i < n; i++) {
    g.fillStyle = 'rgba(5,6,11,.7)'; g.fillRect(Math.round(x + i * s), y + 14, Math.round(s) - 2, 9);
    const v = clamp(b.shown * n - i);
    if (v > 0) { g.fillStyle = b.barC ?? '#ff4a5a'; g.fillRect(Math.round(x + i * s) + 1, y + 15, Math.round((s - 4) * v), 7); }
  }
}

function hint(world) {
  const H = world.hint;
  if (H.t <= 0) { world.hint = null; return; }
  const line = device.kind === 'touch' ? H.touch : device.kind === 'pad' ? H.pad ?? H.keys : H.keys;
  const w = measure(line, 2) + 28;
  g.globalAlpha = clamp(H.t * 2) * 0.72;
  g.fillStyle = '#05060b';
  g.fillRect(Math.round((view.w - w) / 2), VH - 62, w, 30);
  g.globalAlpha = clamp(H.t * 2);
  text(g, line, view.w / 2, VH - 54, { k: 2, align: 'center', c: '#f4efe2', alpha: clamp(H.t * 2) });
}
