// Player settings, remembered between visits where the browser allows it.
const KEY = 'cold-start:options';
const calm = matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
export const options = { shake: calm ? 0.25 : 1, calm, story: false, autofire: false, mute: false, volume: 0.8, low: false };
try { Object.assign(options, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private mode: defaults are fine */ }

/** Lighter drawing: chosen by the player, or by the game when the device cannot keep up. Never saved. */
export const strain = { on: false };
export const lite = () => options.low || strain.on;

export function saveOptions() { try { localStorage.setItem(KEY, JSON.stringify(options)); } catch { /* nothing to do */ } }
