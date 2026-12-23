// What the cutscenes share: painted layers with working lamps, actors on marks, and a script that
// is just a generator: every `yield` hands back the time since the last one.
import { cam, view, VH, g, glow, reflect } from '../core/view.js';
import { updateFx, drawFx, clearFx, rain } from '../core/fx.js';
import { image, json, Atlas } from '../core/assets.js';
import { shadow } from '../game/player.js';
import { Director } from '../game/director.js';

export function* wait(s) { while (s > 0) s -= yield; }
/** Run f(0..1) over s seconds. */
export function* over(s, f) { let t = 0; while (t < s) { t += yield; f(Math.min(1, t / s)); } }

export async function loadLayers(list) {
  return Promise.all(list.map(async ([path, p, lit]) => { const [img, meta] = await Promise.all([image(`assets/${path}.png`), lit ? json(`assets/${path}.json`) : null]); return { img, p, glows: meta?.glows }; }));
}
export { Atlas };

export class Scene {
  constructor(shared, layers, { cameos = [], floor = 514, end }) {
    this.skip = true;
    this.shared = shared;
    this.layers = layers;
    this.floor = floor;
    this.end = end;
    this.t = 0;
    this.slow = 1;
    this.actors = [];
    this.director = new Director(this, cameos, shared);
    this.lines = [];
    clearFx();
    Object.assign(cam, { x: 0, y: 80, zoom: 1, tz: 1, bars: 60, tbars: 52, fade: 1, flash: 0, fx: null, fy: null, shake: 0 });
  }

  begin(gen) { this.co = gen; this.co.next(); }

  update(dt) {
    dt *= this.slow;
    this.t += dt;
    this.tick?.(dt);
    if (!this.over && this.co.next(dt).done) { this.over = true; this.end(); }
    updateFx(dt);
    this.director.update(dt);
    for (const l of this.lines) l.t += dt;
    this.lines = this.lines.filter((l) => l.t < l.life);
  }

  finish() { if (this.over) return; this.over = true; this.end(); }

  /** Loop a layer across the view, with its lights breathing. */
  paint(i) {
    const { img, p, glows } = this.layers[i];
    const w = img.width;
    const y = -80 + Math.round((80 - cam.y) * p);
    const x0 = Math.round(-((((cam.x * p) % w) + w) % w));
    for (let x = x0; x < view.w; x += w) g.drawImage(img, x, y);
    if (glows) for (let k = 0; k < 2; k++) glows.forEach(([gx, gy, r, c], n) => { const x = x0 + gx + k * w; if (x > -r && x < view.w + r) glow(g, x, gy + y, r * 1.5, c, 0.32 + 0.05 * Math.sin(this.t * (1.3 + (n % 5) * 0.7) + n * 2)); });
    this.director.draw(g, i);
  }

  floorStrip(img, groundY = 500) { for (let x = -Math.round(((cam.x % img.width) + img.width) % img.width); x < view.w; x += img.width) g.drawImage(img, x, groundY - cam.y); }

  people() {
    for (const a of this.actors) {
      if (a.hide) continue;
      const x = a.x - cam.x;
      if (!a.air) shadow(g, x, this.floor - cam.y, 32);
      a.sheet.draw(g, a.frame, x, a.y - cam.y, { flip: a.dir < 0, alpha: a.alpha ?? 1, white: a.white ?? 0 });
    }
  }

  wet(o = {}) { reflect(this.floor + 2 - cam.y, { t: this.t, alpha: 0.42, wave: 2.4, squash: 1.35, tint: 'rgba(8,10,26,.3)', ...o }); }
  rain(o) { rain(g, this.t, { heavy: 1, wind: 0.2, floor: 430, ...o }); }
  fx() { drawFx(g); }
  say(str, o) { this.lines.push({ t: 0, life: 2, str, ...o }); }
}
export { VH };
