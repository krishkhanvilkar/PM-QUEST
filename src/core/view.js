// The screen: a 540-line canvas, a camera with weight, and the light and glass laid over the scene.
import { canvas } from './assets.js';
import { clamp, damp, rand, TAU } from './util.js';
import { options, lite } from './options.js';

export const VH = 540;
export const view = { w: 960, h: VH, scale: 1, portrait: false };
export const cam = { x: 0, y: 80, zoom: 1, tz: 1, shake: 0, sx: 0, sy: 0, bars: 0, tbars: 0, flash: 0, flashC: '#fff', fade: 0, fadeC: '#05060b', tint: null };

const out = document.getElementById('screen');
const og = out.getContext('2d', { alpha: false });
export const scene = canvas(960, VH);
export const g = scene.getContext('2d', { alpha: false });

export function resize() {
  const stage = document.getElementById('stage');
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  view.portrait = innerHeight > innerWidth * 1.05;
  view.w = Math.round(clamp((VH * W) / H, 700, 1280) / 2) * 2;
  for (const c of [out, scene]) { c.width = view.w; c.height = VH; }
  const s = Math.min(W / view.w, H / VH);
  view.scale = s;
  out.style.width = `${Math.round(view.w * s)}px`;
  out.style.height = `${Math.round(VH * s)}px`;
  const dev = s * (devicePixelRatio || 1);
  out.style.imageRendering = Math.abs(dev - Math.round(dev)) < 0.04 ? 'pixelated' : 'auto';
  for (const c of [g, og]) c.imageSmoothingEnabled = false;
}

export function shake(n) { cam.shake = Math.min(26, Math.max(cam.shake, n * options.shake)); }
export function flash(a = 0.7, c = '#fff') { cam.flash = options.calm ? a * 0.25 : a; cam.flashC = c; }

export function updateCamera(dt) {
  cam.shake = damp(cam.shake, 0, 7, dt);
  const a = rand(TAU);
  cam.sx = Math.cos(a) * cam.shake;
  cam.sy = Math.sin(a) * cam.shake * 0.7;
  cam.zoom = damp(cam.zoom, cam.tz, 3.2, dt);
  cam.bars = damp(cam.bars, cam.tbars, 5, dt);
  cam.flash = damp(cam.flash, 0, 9, dt);
}

// Soft round light, one per colour, drawn additively
const glows = new Map();
export function glow(ctx, x, y, r, c, a = 1) {
  if (a <= (lite() ? 0.16 : 0.01)) return;
  if (!glows.has(c)) {
    const q = canvas(64, 64);
    const k = q.getContext('2d');
    const gr = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, c);
    gr.addColorStop(0.35, `${c}66`);
    gr.addColorStop(1, `${c}00`);
    k.fillStyle = gr;
    k.fillRect(0, 0, 64, 64);
    glows.set(c, q);
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(glows.get(c), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

let vig = null;
function vignette() {
  if (vig?.width === view.w) return vig;
  vig = canvas(view.w, VH);
  const k = vig.getContext('2d');
  const r = k.createRadialGradient(view.w / 2, VH * 0.5, VH * 0.42, view.w / 2, VH * 0.5, view.w * 0.66);
  r.addColorStop(0, 'rgba(4,5,14,0)');
  r.addColorStop(1, 'rgba(4,5,14,.62)');
  k.fillStyle = r;
  k.fillRect(0, 0, view.w, VH);
  return vig;
}

// Reading a canvas while drawing to it forces a full copy per strip, so the strips come from one snapshot
const mirror = canvas(960, VH);
const mg = mirror.getContext('2d', { alpha: false });

/** Everything drawn so far, thrown back by wet ground from line y down. */
export function reflect(y, { alpha = 0.4, wave = 2, t = 0, squash = 1.5, tint = 'rgba(8,10,24,.35)' } = {}) {
  y = Math.round(y);
  if (y >= VH) return;
  const step = 2;
  if (mirror.width !== view.w) mirror.width = view.w;
  const top = Math.max(0, y - Math.round((VH - y) * squash) - step);
  mg.drawImage(scene, 0, top, view.w, y - top, 0, top, view.w, y - top);
  g.globalAlpha = alpha;
  if (lite()) { // one still, flipped copy
    g.save();
    g.translate(0, VH);
    g.scale(1, -1);
    g.drawImage(mirror, 0, top, view.w, y - top, 0, 0, view.w, VH - y);
    g.restore();
  } else for (let d = 0; y + d < VH; d += step) {
    const sy = y - Math.round(d * squash) - step;
    if (sy < 0) break;
    const dx = Math.round(Math.sin(d * 0.34 + t * 2.6) * wave * (0.35 + d / 60) + Math.sin(d * 0.11 - t * 1.3) * wave * 0.6);
    g.drawImage(mirror, 0, sy, view.w, step, dx, y + d, view.w, step);
  }
  g.globalAlpha = 1;
  g.fillStyle = tint;
  g.fillRect(0, y, view.w, VH - y);
}

/** Copy the finished scene to the screen with zoom, shake, bars and fades. */
export function present() {
  const z = cam.zoom;
  const w = view.w / z;
  const h = VH / z;
  const fx = cam.fx ?? view.w / 2;
  const fy = cam.fy ?? VH * 0.6;
  const x = clamp(fx - w / 2 + cam.sx, 0, view.w - w);
  const y = clamp(fy - h / 2 + cam.sy, 0, VH - h);
  og.fillStyle = '#05060b';
  og.fillRect(0, 0, view.w, VH);
  if (z <= 1.002) og.drawImage(scene, Math.round(-cam.sx), Math.round(-cam.sy));
  else og.drawImage(scene, x, y, w, h, 0, 0, view.w, VH);
  if (cam.tint) { og.globalCompositeOperation = cam.tint[1]; og.fillStyle = cam.tint[0]; og.fillRect(0, 0, view.w, VH); og.globalCompositeOperation = 'source-over'; }
  og.drawImage(vignette(), 0, 0);
  if (cam.flash > 0.01) { og.globalAlpha = cam.flash; og.fillStyle = cam.flashC; og.fillRect(0, 0, view.w, VH); og.globalAlpha = 1; }
  if (cam.fade > 0.003) { og.globalAlpha = clamp(cam.fade); og.fillStyle = cam.fadeC; og.fillRect(0, 0, view.w, VH); og.globalAlpha = 1; }
  if (cam.bars > 0.5) { og.fillStyle = '#000'; const b = Math.round(cam.bars); og.fillRect(0, 0, view.w, b); og.fillRect(0, VH - b, view.w, b); }
}
export { og };
