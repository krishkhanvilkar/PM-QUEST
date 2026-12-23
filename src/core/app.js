// The game as an app: installing it, keeping it for offline play, and updating it politely.
import { $, openSheet, closeSheet, sheetOpen } from './dom.js';
import { sfx } from './audio.js';

const ua = navigator.userAgent;
const HOME = 'https://krishkhanvilkar.github.io/PM-QUEST/';
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const android = /Android/.test(ua);
/** Links opened inside another app get a cut-down browser that cannot install anything. */
const inside = /LinkedInApp|Instagram|FBAN|FBAV|FB_IAB|Twitter|Snapchat|Line\/|; wv\)/.test(ua);
export const installed = () => navigator.standalone === true || ['standalone', 'fullscreen'].some((m) => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement);

// ------------------------------------------------------------------ installing
let offer = null;
let gone = false;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; drawInstall(); });
addEventListener('appinstalled', () => { offer = null; gone = true; drawInstall(); keep(); });
function drawInstall() { $('install').hidden = gone || installed() || !(offer || ios || android); }

const steps = (list) => `<ol class="steps">${list.map((s) => `<li>${s}</li>`).join('')}</ol>`;
function guide() {
  if (inside) return ['One step first', `<p>This link opened inside another app, which cannot install games. Open it in ${ios ? 'Safari' : 'Chrome'} and tap Install there.</p>${ios ? steps(['Tap the menu, usually three dots', 'Tap <b>Open in browser</b>']) : ''}`];
  if (ios) return ['Put it on your home screen', `${steps(['Tap <b>Share</b>, the square with an arrow. If it is not showing, tap the three dots first', 'Scroll down and tap <b>Add to Home Screen</b>', 'Tap <b>Add</b>'])}<p class="dim">Then open it from the new icon: full screen, and it works offline.</p>`];
  return ['Put it on your home screen', `${steps(["Open the browser's menu, usually three dots", 'Tap <b>Install app</b> or <b>Add to Home screen</b>'])}<p class="dim">Already installed? Look for the COLD START icon.</p>`];
}
async function install() {
  sfx('ui');
  if (offer) { const o = offer; offer = null; o.prompt(); const { outcome } = await o.userChoice; if (outcome === 'accepted') gone = true; drawInstall(); return; }
  const [title, text] = guide();
  const out = inside && android ? `<a class="btn main" href="intent://${HOME.slice(8)}#Intent;scheme=https;action=android.intent.action.VIEW;end">OPEN IN BROWSER</a><button class="btn" type="button" data-x>Back</button>` : '<button class="btn main" type="button" data-x>GOT IT</button>';
  const box = openSheet(`<h2>${title}</h2>${text}<div class="row">${out}${inside ? '<button class="btn" type="button" data-copy>Copy link</button>' : ''}</div>`);
  box.querySelector('[data-x]').onclick = closeSheet;
  const copy = box.querySelector('[data-copy]');
  if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText(HOME); copy.textContent = 'Copied'; } catch { copy.textContent = HOME; } };
}

// ------------------------------------------------------------------ offline
/** 'none' (not supported here), 'off', 'saving', 'ready' or 'failed'. */
export const offline = { state: 'none', part: 0, tell: null };
function mark(state, part = 0) { Object.assign(offline, { state, part }); offline.tell?.(); }
export async function keep() {
  if (offline.state === 'none' || offline.state === 'saving' || offline.state === 'ready') return;
  mark('saving');
  navigator.storage?.persist?.().catch(() => {});
  (await navigator.serviceWorker.ready).active.postMessage('save all');
}

/** `calm()` says whether a restart right now would go unnoticed. */
async function startOffline(calm) {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !new URLSearchParams(location.search).has('app');
  if (!('serviceWorker' in navigator) || !window.caches || local) return;
  const sw = navigator.serviceWorker;
  sw.addEventListener('message', ({ data }) => { if (data.saving) mark('saving', data.saving); if (data.saved) mark('ready', 1); if (data.failed) mark('failed'); });
  const reg = await sw.register('sw.js', { updateViaCache: 'none' });
  let asked = false;
  sw.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  // A new version only steps in while the first screen is still waiting for a hello. Otherwise: next time
  const swap = () => { if (reg.waiting && sw.controller && calm()) { asked = true; reg.waiting.postMessage('take over'); } };
  const follow = (w) => w?.addEventListener('statechange', swap);
  follow(reg.installing);
  reg.addEventListener('updatefound', () => follow(reg.installing));
  swap();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) reg.update().catch(() => {}); });
  const all = await caches.match(new URL('__all-saved', reg.scope).pathname);
  mark(all ? 'ready' : 'off');
  if (installed()) keep();
}

/** On Android the back gesture would close the app mid-fight. Here it pauses, or closes what is open. */
function guardBack(playing, pause) {
  if (!android || !installed()) return;
  addEventListener('pointerup', () => { if (playing() && !history.state?.inside) history.pushState({ inside: true }, ''); });
  addEventListener('popstate', () => { if (sheetOpen()) closeSheet(); else if (playing()) pause(); });
}

export async function startApp({ calm, playing, pause }) {
  $('install').onclick = install;
  drawInstall();
  guardBack(playing, pause);
  if (!installed()) navigator.getInstalledRelatedApps?.().then((l) => { if (l.length) { gone = true; drawInstall(); } }, () => {});
  try { await startOffline(calm); } catch (e) { console.warn('Offline play is not available:', e.message); }
}
