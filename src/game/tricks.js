// The tailor, the co-founder, and the director: three favours that change how the picture looks.
import { cam, view, VH, glow, flash } from '../core/view.js';
import { Atlas } from '../core/assets.js';
import { ring, dust, cloth } from '../core/fx.js';
import { sfx } from '../core/audio.js';
import { damp } from '../core/util.js';
import { cheat } from './cheats.js';
import { fire, target } from './weapons.js';
import { FULL } from './player.js';
import { look } from './flight.js';

/** Wardrobe nobody needs on a first visit, so it is only fetched when asked for. */
export const ready = { sharp: null, fly: null };
const asked = {};
export function send(name) {
  asked[name] ??= Atlas.load(`assets/hero/${name}`).then((a) => { ready[name] = a; }, () => { asked[name] = null; });
  return asked[name];
}

// ------------------------------------------------------------------ the tailor
const CHANGE = 0.62;
export const changing = (p) => p.change != null;

/** One swing of the jacket, in either direction. */
export function tailor(world, dt) {
  const p = world.player;
  if (p.change == null) {
    if (p.dead || p.locked || p.suited === cheat.suit || (cheat.suit && !ready.sharp)) return;
    p.change = 0;
    world.slow(0.45, 0.8);
    sfx('slide');
    return;
  }
  const before = p.change;
  p.change += dt / CHANGE;
  if (before < 0.5 && p.change >= 0.5) {
    p.suited = cheat.suit;
    p.hp = Math.max(p.hp, FULL); // nobody is fitted for a torn one
    p.inv = Math.max(p.inv, 0.8);
    cloth(p.x, p.y - 100, 14, p.suited ? ['#dfa93d', '#bd8426', '#85571a'] : ['#1d1f2d', '#34384f', '#6a3440']);
    ring(p.x, p.y - 90, 150, p.suited ? '#cfd8ff' : '#ffe0a0');
    dust(p.x, p.y, 8, { v: 120 });
    flash(0.16, '#fff'); sfx('tear');
  }
  if (p.change >= 1) { p.change = null; sfx('cuff'); }
}
export function drawChange(g, p, x, y) { swirl(g, x, y, p.change, p.dir); }

/** A jacket going round somebody: a dark ribbon with a lit edge, front half only when it is in front. */
export function swirl(g, x, y, k, dir = 1) {
  const turn = k * Math.PI * 2.6 - 0.4;
  const open = Math.sin(Math.min(1, k * 2.4 + 0.25) * 1.57) * Math.min(1, (1 - k) * 5);
  for (let i = 119; i >= 0; i--) {
    const u = i / 119;
    const q = turn - u * 2.9;
    if (Math.sin(q) < -0.3) continue; // behind him
    const X = x + dir * Math.cos(q) * (62 - u * 14);
    const top = y - 152 + u * 26 + Math.sin(q) * 14 + Math.sin(u * 9 + k * 14) * 4;
    const h = (92 * (1 - u * 0.72) + Math.sin(u * 15 + k * 20) * 7) * open;
    if (h < 3) continue;
    const fold = Math.sin(u * 21 + k * 9);
    g.fillStyle = fold > 0.55 ? '#34384f' : fold > -0.3 ? '#1d1f2d' : '#101119';
    g.fillRect(Math.round(X - 1), Math.round(top), 3, Math.round(h));
    g.fillStyle = '#e8b878'; g.fillRect(Math.round(X - 1), Math.round(top), 3, 1);
    if (i % 3 === 0) { g.fillStyle = '#6a3440'; g.fillRect(Math.round(X - 1), Math.round(top + h - 2), 3, 2); }
  }
}

// ------------------------------------------------------------------ the co-founder
const DELAY = 30; // steps behind: half a second
const APART = 52;

/** He does everything the first one did, slightly later, and believes it was his idea. */
export function follow(world, dt) {
  const p = world.player;
  if (!cheat.echo || p.dead) { world.echo = null; return; }
  const e = world.echo ??= { past: [], side: -p.dir * APART };
  const [atlas, name] = look(p);
  e.past.push({ x: p.x, y: p.y, dir: p.dir, atlas, name, shot: p.shotAt, gaze: p.beam ? p.gaze : null });
  if (e.past.length <= DELAY) return;
  const now = e.now = e.past.shift();
  e.side = damp(e.side, -now.dir * APART, 5, dt);
  e.x = now.x + e.side; e.y = now.y;
  if (now.shot) shoot(world, e, now.shot.key, 'muzzle', now.shot.a);
  e.wait = (e.wait ?? 0) - dt;
  if (now.gaze !== null && e.wait <= 0) { e.wait = 0.14; shoot(world, e, 'first', 'eyes', now.gaze); }
}
function shoot(world, e, key, from, a) {
  const [x, y] = e.now.atlas.point(e.now.name, from, e.x, e.y, e.now.dir < 0);
  fire(world, key, x, y, target(world, x, y, a) ?? a);
}
export function drawEcho(g, world) {
  const e = world.echo;
  if (!e?.now) return;
  const x = e.x - cam.x; const y = e.y - cam.y;
  glow(g, x, y - 90, 120, '#6ab8ff', 0.3);
  e.now.atlas.draw(g, e.now.name, x, y, { flip: e.now.dir < 0, alpha: 0.62, white: 0.22 });
}

// ------------------------------------------------------------------ the director
let grain = 0;
/** Everything goes to black and white except him and whatever is trying to hit him. */
export function noir(g, dt = 1 / 60) {
  if (!cheat.noir) return;
  grain += dt;
  g.save();
  g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, view.w, VH);
  g.globalCompositeOperation = 'overlay'; g.fillStyle = 'rgba(24,24,30,.5)'; g.fillRect(0, 0, view.w, VH);
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(view.w / 2, VH * 0.5, VH * 0.35, view.w / 2, VH * 0.5, view.w * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.62)'); g.fillStyle = v; g.fillRect(0, 0, view.w, VH);
  // The print has been round a few cinemas
  const f = Math.floor(grain * 12);
  g.fillStyle = 'rgba(255,255,255,.16)';
  for (let i = 0; i < 14; i++) g.fillRect((f * 137 + i * 311) % view.w, (f * 71 + i * 173) % VH, 1 + (i % 2), 1 + (i % 3));
  if (f % 9 < 2) g.fillRect((f * 53) % view.w, 0, 1, VH);
  g.restore();
}
