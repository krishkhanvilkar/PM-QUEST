// Everything on the page that is not the canvas: menus, cards, buttons, touch controls.
import { options, saveOptions } from './options.js';
import { applyVolume, sfx } from './audio.js';
import { touch, device, releaseAll } from './input.js';
import { view } from './view.js';

export const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
export const PORTFOLIO = 'https://krishkhanvilkar.vercel.app/';

// ------------------------------------------------------------------ dialogs
let onClose = null;
let back = null;
export const sheetOpen = () => !$('sheet').hidden;

export function openSheet(html, { clear = false, close = null } = {}) {
  back ??= document.activeElement;
  const box = $('sheet');
  box.className = clear ? 'clear' : '';
  box.replaceChildren(el(`<div>${html}</div>`));
  box.hidden = false;
  document.body.classList.add('reading');
  box.scrollTop = 0;
  onClose = close;
  releaseAll();
  setTimeout(() => (box.querySelector('.main') ?? box.querySelector('button,a'))?.focus({ preventScroll: true }), 30);
  return box;
}

export function closeSheet() {
  if (!sheetOpen()) return;
  $('sheet').hidden = true;
  document.body.classList.remove('reading');
  $('sheet').replaceChildren();
  releaseAll();
  const f = onClose;
  onClose = null;
  if (back?.isConnected) back.focus?.({ preventScroll: true });
  back = null;
  f?.();
}

$('sheet').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); return; }
  const list = [...$('sheet').querySelectorAll('a,button')];
  const i = list.indexOf(document.activeElement);
  const go = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (go) { e.preventDefault(); list[(i + go + list.length) % list.length]?.focus(); }
  if (e.key === 'Tab') { e.preventDefault(); list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus(); }
});

/** A finished universe: what was real about it, and where to read more. */
export function showCard(card, stats, next) {
  const box = openSheet(`<p class="k">${card.kicker}</p><h2>${card.title}</h2><ul>${card.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
    <div class="row"><button class="btn main" type="button">CONTINUE</button><a href="${card.link[1]}" target="_blank" rel="noopener">${card.link[0]}</a></div>`, { clear: true, close: next });
  box.querySelector('.main').onclick = () => { sfx('ui'); closeSheet(); };
}

const P = PORTFOLIO;
const HEAD = `<p class="k">KRISH KHANVILKAR</p><h2>I build products from first principles to live users.</h2>
  <p>Looking for APM and Founder's Office roles. Based in Mumbai, open to relocating, can join immediately.</p>`;
const WORK = `
  <div class="work">
    <div><h3>Seedr</h3><p>A proof-of-work discovery network for founders, builders and investors. Live closed beta. Founder and CEO since April 2026.</p><a href="${P}seedr" target="_blank" rel="noopener">Case study</a> &nbsp; <a href="https://seedr.space/" target="_blank" rel="noopener">seedr.space</a></div>
    <div><h3>Recruit AI</h3><p>Technical PM and AI Orchestrator at a stealth startup. n8n multi-agent screening, problem to production in 14 days, 100+ applications scored.</p><a href="${P}recruit-ai" target="_blank" rel="noopener">Case study</a></div>
    <div><h3>Hospital operations platform</h3><p>Product Architect, pilot, 2025. Workflow fit and change management decide adoption.</p><a href="${P}decisions/hospital-pilot" target="_blank" rel="noopener">The decision</a></div>
    <div><h3>Campus Connect</h3><p>A 25-page product requirements document, November 2025.</p><a href="${P}campus-connect" target="_blank" rel="noopener">Read about the spec</a></div>
    <div><h3>Teardowns</h3><p>How two hiring and matching products really work.</p><a href="${P}teardowns/linkedin-easy-apply" target="_blank" rel="noopener">LinkedIn Easy Apply</a> &nbsp; <a href="${P}teardowns/yc-cofounder-matching" target="_blank" rel="noopener">YC co-founder matching</a></div>
  </div>`;

export function showWork(close) {
  const box = openSheet(`${HEAD}<div class="row top"><a class="btn main" href="${P}" target="_blank" rel="noopener">OPEN THE PORTFOLIO</a><button class="btn" type="button" data-x>Back</button></div>${WORK}`, { clear: true, close });
  box.querySelector('[data-x]').onclick = closeSheet;
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** After the credits that are not credits. */
export function showEnd({ pages, kills, falls, time }, again) {
  const full = pages >= 25;
  const box = openSheet(`<p class="stats"><span><b>${pages}/25</b> pages</span><span><b>${clock(time)}</b> on foot</span><span><b>${kills}</b> objections handled</span><span><b>${falls || 'No'}</b> ${falls === 1 ? 'fall' : 'falls'}${falls ? ', all recovered' : ''}</span></p>${full ? '<p class="k">ALL 25 PAGES. THE SPEC IS COMPLETE.</p>' : ''}
    ${HEAD}<div class="row top"><a class="btn main" href="${P}" target="_blank" rel="noopener">OPEN THE PORTFOLIO</a><button class="btn" type="button" data-x>Play again</button></div>${WORK}`, { clear: true, close: again });
  box.querySelector('[data-x]').onclick = closeSheet;
}

const CONTROLS = `<dl><dt>Move, aim</dt><dd>Arrows or WASD</dd><dt>Shoot</dt><dd>J, Z or F</dd><dt>Jump</dt><dd>K, X or Space</dd><dt>Slide</dt><dd>L, C or Shift</dd><dt>Drop down</dt><dd>Down and jump</dd><dt>Pause, mute</dt><dd>Esc, M</dd></dl>`;

export function showOptions({ playing = false, close = null, quit = null, skip = null } = {}) {
  const rows = [['story', 'Story mode (half damage, more aim help)', () => (options.story ? 'ON' : 'OFF'), () => { options.story = !options.story; }],
    ['mute', 'Sound', () => (options.mute ? 'OFF' : 'ON'), () => { options.mute = !options.mute; }],
    ['shake', 'Screen shake', () => `${Math.round(options.shake * 100)}%`, () => { options.shake = options.shake >= 1 ? 0 : options.shake + 0.5 > 1 ? 1 : options.shake + 0.5; }],
    ['calm', 'Reduced flashes and motion', () => (options.calm ? 'ON' : 'OFF'), () => { options.calm = !options.calm; }],
    ['low', 'Lighter graphics', () => (options.low ? 'ON' : 'OFF'), () => { options.low = !options.low; }]];
  const box = openSheet(`<h2>${playing ? 'Paused' : 'Options'}</h2><div class="set">${rows.map(([k, n]) => `<span id="l-${k}">${n}</span><button type="button" data-k="${k}" aria-labelledby="l-${k}"></button>`).join('')}</div>${device.kind === 'touch' ? '' : CONTROLS}
    <div class="row"><button class="btn main" type="button" data-x>${playing ? 'RESUME' : 'DONE'}</button>${playing ? '<button class="btn" type="button" data-skip>Skip this level</button><button class="btn" type="button" data-work>The work</button><button class="btn" type="button" data-quit>Title</button>' : ''}</div>`, { close });
  const draw = () => rows.forEach(([k, , v]) => { box.querySelector(`[data-k=${k}]`).textContent = v(); });
  draw();
  rows.forEach(([k, , , f]) => { box.querySelector(`[data-k=${k}]`).onclick = () => { f(); saveOptions(); applyVolume(); drawMute(); sfx('ui'); draw(); }; });
  box.querySelector('[data-x]').onclick = closeSheet;
  if (!playing) return;
  box.querySelector('[data-skip]').onclick = () => { closeSheet(); skip(); };
  box.querySelector('[data-quit]').onclick = () => { closeSheet(); quit(); };
  box.querySelector('[data-work]').onclick = () => showWork(close);
}

// ------------------------------------------------------------------ corner buttons
const ICON = {
  pause: '<svg viewBox="0 0 10 10"><path d="M1 0h3v10H1zM6 0h3v10H6z"/></svg>',
  on: '<svg viewBox="0 0 12 10"><path d="M0 3h2V2h1V1h1V0h1v10H4V9H3V8H2V7H0zM7 3h1v4H7zM9 1h1v8H9z"/></svg>',
  off: '<svg viewBox="0 0 12 10"><path d="M0 3h2V2h1V1h1V0h1v10H4V9H3V8H2V7H0zM7 3h1v1h1v1h1V4h1V3h1v1h-1v1h-1v1h1v1h1v1h-1V7h-1V6H9v1H8v1H7V7h1V6h1V5H8V4H7z"/></svg>',
};
export function drawMute() { $('bmute').innerHTML = options.mute ? ICON.off : ICON.on; }
$('bpause').innerHTML = ICON.pause;
drawMute();
export function toggleMute() { options.mute = !options.mute; saveOptions(); applyVolume(); drawMute(); }
$('bmute').onclick = (e) => { toggleMute(); e.currentTarget.blur(); };

// ------------------------------------------------------------------ thumbs
export function showPad(on) { $('pad').hidden = !(on && (device.kind === 'touch' || view.portrait)); }
const stick = $('stick');
let sid = null;
let org = null;
const knob = stick.firstElementChild;
function aim(e) {
  const dx = e.clientX - org.x;
  const dy = e.clientY - org.y;
  const d = Math.hypot(dx, dy);
  const m = Math.min(d, 46);
  knob.style.setProperty('--x', `${(dx / (d || 1)) * m}px`);
  knob.style.setProperty('--y', `${(dy / (d || 1)) * m}px`);
  const a = Math.atan2(dy, dx);
  const go = d > 13;
  const near = (t, w) => go && Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) < w;
  touch('right', near(0, 1.12));
  touch('left', near(Math.PI, 1.12));
  touch('up', near(-Math.PI / 2, 1.06));
  touch('down', near(Math.PI / 2, 0.98));
}
stick.addEventListener('pointerdown', (e) => {
  if (sid !== null) return;
  e.preventDefault();
  sid = e.pointerId;
  try { stick.setPointerCapture(sid); } catch { /* synthetic events have no capture */ }
  const b = knob.getBoundingClientRect();
  org = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  if (Math.hypot(e.clientX - org.x, e.clientY - org.y) > b.width * 0.75) org = { x: e.clientX, y: e.clientY };
  device.kind = 'touch';
  aim(e);
});
stick.addEventListener('pointermove', (e) => { if (e.pointerId === sid) aim(e); });
const letGo = (e) => { if (e.pointerId !== sid) return; sid = null; for (const d of ['left', 'right', 'up', 'down']) touch(d, false); knob.style.setProperty('--x', '0px'); knob.style.setProperty('--y', '0px'); };
stick.addEventListener('pointerup', letGo);
stick.addEventListener('pointercancel', letGo);

// One thumb can roll from one button to the next without lifting
const fingers = new Map();
const buttons = [...document.querySelectorAll('#btns button')];
const under = (e) => { let best = null; let bd = 26; for (const b of buttons) { const r = b.getBoundingClientRect(); const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) - r.width / 2; if (d < bd) { bd = d; best = b; } } return best; };
function setFinger(id, b) {
  const old = fingers.get(id);
  if (old === b) return;
  if (old) { touch(old.dataset.b, false); old.classList.remove('on'); }
  if (b) { fingers.set(id, b); touch(b.dataset.b, true); b.classList.add('on'); device.kind = 'touch'; } else fingers.delete(id);
}
$('pad').addEventListener('pointerdown', (e) => { if (e.target.closest('#stick')) return; e.preventDefault(); if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); setFinger(e.pointerId, under(e)); });
addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) setFinger(e.pointerId, under(e) ?? fingers.get(e.pointerId)); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (fingers.has(e.pointerId)) setFinger(e.pointerId, null); });
addEventListener('contextmenu', (e) => { if (!e.target.closest?.('a')) e.preventDefault(); });
for (const t of ['touchmove', 'gesturestart', 'dblclick']) document.addEventListener(t, (e) => { if (!e.target.closest?.('#sheet')) e.preventDefault(); }, { passive: false });
