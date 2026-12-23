// Every cheat, in one list. The menu, the typed words and the thumbs all pull the same switches.
import { view, VH, glow, shake, flash, cam } from '../core/view.js';
import { hit } from '../core/input.js';
import { sfx, muffle } from '../core/audio.js';
import { ring, sparks, ghost } from '../core/fx.js';
import { text, measure } from '../core/text.js';
import { damp, rand } from '../core/util.js';
import { send, tailor, follow } from './tricks.js';
import { swing, untouchable, look } from './flight.js';

/** What is currently bent. Everything here is off for everyone, until somebody asks. */
export const cheat = { still: 0, soar: false, suit: false, echo: false, noir: false, arms: false, blow: 1 };
const LIVES = 60;
const HOLD = 6; // seconds the clock can be talked into waiting

/** `once` happens and is over; everything else stays on until it is switched off. */
export const CHEATS = [
  { id: 'soar', name: 'Cape and a look', code: 'THINK', text: 'Fly. No rifle: hold fire and it comes out of his eyes. Slide breaks the sound barrier.', say: 'AT THIS POINT I AM BASICALLY INVINC' },
  { id: 'suit', name: 'Suit up', code: 'BABAYAGA', text: 'Tailored mid-stride, with a lining that halves the damage. Off again for casuals.', say: 'THE LINING IS TACTICAL.' },
  { id: 'echo', name: 'Co-founder', code: 'SHADOWCLONE', text: 'A second you, half a second behind, who agrees with everything and is also armed.', say: 'MEET MY CO-FOUNDER. HE AGREES.' },
  { id: 'noir', name: "Director's cut", code: 'CHINATOWN', text: 'Black and white, except for him and the trouble.', say: 'SOME PROBLEMS YOU SOLVE IN THE DARK.' },
  { id: 'still', name: 'Stop the clock', code: 'ZAWARUDO', text: 'Six seconds in which only he moves.', say: 'HOLD THAT THOUGHT.', once: true },
  { id: 'one', name: 'There is no spoon', code: 'THEONE', text: 'Incoming fire reconsiders.', say: 'WHOA.' },
  { id: 'god', name: 'No more feedback', code: 'IDDQD', text: 'Nothing hurts.', say: 'I HAVE STOPPED TAKING FEEDBACK.' },
  { id: 'arms', name: 'Scope creep', code: 'IDKFA', text: 'The biggest launcher, twice as fast, for ever.', say: 'SCOPE CREEP. THE GOOD KIND.' },
  { id: 'blow', name: 'One punch', code: 'SERIOUS', text: 'Everything goes down in one hit. Bosses included.', say: 'OKAY.' },
  { id: 'lives', name: 'Thirty lives', code: 'UP UP DOWN DOWN LEFT RIGHT LEFT RIGHT', text: 'A generous amount of shirts.', say: 'THIRTY LIVES. ONE CALENDAR.', once: true },
  { id: 'pages', name: 'Call the pages', code: 'ROSEBUD', text: 'Every loose page in this world comes to him.', say: 'IT WAS A SLEDGE.', once: true },
];
const RUN = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right'];
const LONGEST = 12;

let typed = '';
let trail = [];
let pending = [];
let watcher = null;
const state = { god: false, one: false };
export const record = { used: false };

const isOn = (id) => ({ god: state.god, one: state.one, blow: cheat.blow > 1 }[id] ?? cheat[id] ?? false);
/** What the menu should show: 'on', 'off', or 'next' for a one-off waiting for the game to carry on. */
export const status = (q) => (q.once ? (pending.includes(q.id) ? 'next' : 'off') : isOn(q.id) ? 'on' : 'off');
export const count = () => CHEATS.filter((q) => status(q) !== 'off').length;
/** The menu wants to know when a word is typed while it is open. */
export const watch = (f) => { watcher = f; };

function flip(id) {
  if (id === 'god') { state.god = !state.god; if (state.god) state.one = false; } else if (id === 'one') { state.one = !state.one; if (state.one) state.god = false; } else if (id === 'blow') cheat.blow = cheat.blow > 1 ? 1 : 999;
  else cheat[id] = !cheat[id];
  if (id === 'soar' && cheat.soar) send('fly');
  if (id === 'suit' && cheat.suit) send('sharp');
}

/** Pull a switch. The world finds out on its next step. */
export function toggle(id) {
  const q = CHEATS.find((k) => k.id === id);
  const waiting = pending.includes(id);
  if (!q.once) flip(id);
  // Changing your mind before anything happened means nothing happened
  pending = waiting ? pending.filter((k) => k !== id) : [...pending, id];
  if (status(q) !== 'off') record.used = true;
  sfx(status(q) === 'off' && !waiting ? 'ui' : 'win');
  watcher?.();
}
export function allOff() { for (const q of CHEATS) if (status(q) !== 'off') { if (q.once) pending = pending.filter((k) => k !== q.id); else toggle(q.id); } watcher?.(); }

addEventListener('keydown', (e) => {
  if (e.repeat || !/^Key[A-Z]$/.test(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
  typed = (typed + e.key.toUpperCase()).slice(-LONGEST);
  const q = CHEATS.find((k) => typed.endsWith(k.code));
  if (q) { typed = ''; toggle(q.id); }
}, true);

/** Directions come from any device, so this one works with thumbs too. Called once per step. */
export function listen() {
  for (const b of ['up', 'down', 'left', 'right']) if (hit[b]) { trail = [...trail, b].slice(-RUN.length); if (trail.length === RUN.length && trail.every((q, i) => q === RUN[i])) { trail = []; toggle('lives'); } }
}

/** Things that happen to the world the moment a word lands. */
function begin(world, name) {
  const p = world.player;
  const q = CHEATS.find((k) => k.id === name);
  if (!q.once && !isOn(name)) { world.speak(name === 'suit' ? 'AT EASE.' : 'BACK TO BEING MORTAL.', 1.6); return; }
  world.speak(q.say, name === 'soar' ? 1.25 : 2);
  ring(p.x, p.y - 90, 190, '#ffe0a0');
  if (name === 'lives') p.hp = LIVES;
  if (name === 'arms') Object.assign(p, { weapon: 'ship', ammo: 22 });
  if (name === 'pages') for (const q of world.pickups) if (q.kind === 'page') q.called = true;
  if (name === 'soar') world.slam = { t: -1.1 };
  if (name === 'still') { cheat.still = HOLD; world.halt = { x: p.x, y: p.y - 90, t: 0 }; muffle(true); sfx('far'); sfx('title'); }
}

/** Returns true while the clock is stopped for everybody else. */
export function bend(world, dt) {
  const news = pending;
  pending = [];
  for (const id of news) begin(world, id);
  tailor(world, dt);
  const p = world.player;
  if (cheat.arms && !p.dead) { if (p.weapon === 'draft') p.weapon = 'ship'; p.ammo = 22; }
  if (world.slam) { const before = world.slam.t; world.slam.t += dt; if (before < 0 && world.slam.t >= 0) { sfx('title'); shake(12); } if (world.slam.t > 1.15) world.slam = null; }
  if (cheat.still <= 0) return false;
  world.halt ??= { x: p.x, y: p.y - 90, t: 0 };
  world.halt.t += dt;
  cheat.still -= dt;
  if (cheat.still <= 0 || p.dead) { cheat.still = 0; world.halt = null; muffle(false); flash(0.25, '#fff'); sfx('boom'); }
  return cheat.still > 0;
}

/** Things that hang off him, once he has moved: the cape, and the man half a second behind. */
export function attend(world, dt) { swing(world.player, dt); follow(world, dt); }

/** Leaving a level mid-pause must not leave the next one deaf. */
export function settle() { if (cheat.still > 0) { cheat.still = 0; muffle(false); } }

/** Does this hit count? */
export function shrug(p, fromX) {
  if (state.god) { sparks(p.x + (fromX > p.x ? 18 : -18), p.y - 110, 5, { c: '#ffe07a' }); sfx('clink'); return true; }
  if (state.one || untouchable(p)) { ghost(...look(p), p.x - p.dir * 16, p.y, p.dir < 0); return true; }
  return false;
}

/** Incoming fire thinks better of it. */
export function halt(d, p, dt) {
  if (!state.one) return false;
  if (!d.spent) {
    if (Math.hypot(d.x - p.x, d.y - (p.y - 96)) > 150) return false;
    Object.assign(d, { spent: 0.0001, vx0: d.vx, vy0: d.vy, grav: 0 });
    ring(d.x, d.y, 34, '#8affb0'); sfx('clink');
  }
  d.spent += dt;
  if (d.spent < 0.75) { d.vx = damp(d.vx, 0, 16, dt); d.vy = damp(d.vy, 0, 16, dt); } else d.grav = 1100;
  return true;
}

/** Behind him. */
export function aura(g, p, x, y) {
  if (state.god) for (let i = 0; i < 3; i++) glow(g, x + Math.sin(p.t * 5 + i * 2) * 8, y - 50 - i * 46, 92 + Math.sin(p.t * 9 + i) * 8, i ? '#ffd84a' : '#ff9a3a', 0.42);
  if (state.one) glow(g, x, y - 90, 150, '#3aff8a', 0.24);
}

/** Colour leaves everything that is waiting. He keeps his. */
export function drain(g, world) {
  if (!world.halt || cheat.still <= 0) return;
  const { x, y, t } = world.halt; const r = Math.min(1, t * 2.2) * view.w * 1.3;
  g.save(); g.beginPath(); g.arc(x - cam.x, y - cam.y, r, 0, 7); g.clip();
  g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, view.w, VH);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(20,18,52,.34)'; g.fillRect(0, 0, view.w, VH);
  g.restore();
  if (t < 0.6) { g.strokeStyle = 'rgba(255,240,190,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(x - cam.x, y - cam.y, r, 0, 7); g.stroke(); }
}

/** The title has always had wonderful timing. */
export function slam(g, world) {
  if (!world.slam || world.slam.t < 0) return false;
  const k = view.w < 860 ? 12 : 17; const j = Math.max(0, 1 - world.slam.t * 9) * 14;
  g.fillStyle = '#f0b83c'; g.fillRect(0, 0, view.w, VH);
  for (const [w, y, c] of [['COLD', VH / 2 - k * 8.4, '#fff'], ['START', VH / 2 + k * 0.6, '#14101c']]) text(g, w, view.w / 2 - measure(w, k) / 2 + rand(-j, j), y + rand(-j, j), { k, c, shadow: '#8a5a14' });
  return true;
}
