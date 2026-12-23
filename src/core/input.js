// Keyboard, mouse, gamepad and touch all end up as the same handful of buttons.
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyK: 'jump', KeyJ: 'fire', KeyF: 'fire', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash',
  Enter: 'ok', Escape: 'pause', KeyP: 'pause', KeyM: 'mute',
};
const NAMES = ['left', 'right', 'up', 'down', 'fire', 'jump', 'dash', 'ok', 'pause', 'mute'];
const src = { key: {}, mouse: {}, touch: {}, pad: {}, script: {} };
export const held = {};
export const hit = {};
export const device = { kind: matchMedia?.('(pointer: coarse)').matches ? 'touch' : 'keys' };
const queued = new Set();
let first = null;
export const onFirstGesture = (f) => { first = f; };
const gesture = () => { if (first) { const f = first; first = null; f(); } };

addEventListener('keydown', (e) => {
  const b = KEYS[e.code];
  if (!b || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('a,button,input') && ['Enter', 'Space'].includes(e.code)) return;
  e.preventDefault();
  device.kind = 'keys';
  if (!e.repeat) { src.key[b] = true; queued.add(b); }
});
addEventListener('keyup', (e) => { const b = KEYS[e.code]; if (b) src.key[b] = false; });
// Left mouse button shoots, anywhere on the picture that is not a button
addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest?.('a,button,input,#sheet,#pad')) return;
  e.preventDefault();
  device.kind = 'keys';
  src.mouse.fire = true;
  queued.add('fire');
});
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) src.mouse = {}; });
addEventListener('blur', () => { src.key = {}; src.mouse = {}; src.touch = {}; });
// Any key at all counts as saying hello, not only the ones the game uses
for (const t of ['pointerdown', 'keydown', 'touchend']) addEventListener(t, (e) => { if (!['Escape', 'Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) gesture(); });

export function touch(b, on) { if (on && !src.touch[b]) queued.add(b); src.touch[b] = on; }
export function script(b, on) { if (on && !src.script[b]) queued.add(b); src.script[b] = on; }
export function releaseAll() { src.key = {}; src.mouse = {}; src.touch = {}; src.script = {}; queued.clear(); }

function readPad() {
  const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (!p) return;
  const b = (i) => p.buttons[i]?.pressed;
  const [x = 0, y = 0] = p.axes;
  const now = { left: x < -0.35 || b(14), right: x > 0.35 || b(15), up: y < -0.4 || b(12), down: y > 0.4 || b(13), jump: b(0), fire: b(2) || b(7) || b(5), dash: b(1) || b(6) || b(4), ok: b(0), pause: b(9) };
  for (const k in now) if (now[k] && !src.pad[k]) { queued.add(k); device.kind = 'pad'; gesture(); }
  src.pad = now;
}

/** Called once per simulation step. */
export function readInput() {
  readPad();
  for (const n of NAMES) {
    held[n] = !!(src.key[n] || src.mouse[n] || src.touch[n] || src.pad[n] || src.script[n]);
    hit[n] = queued.has(n);
  }
  queued.clear();
}
