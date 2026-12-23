// The opening. He gets off a train. The train did not agree to this.
import { cam, view, VH, g, og, glow, shake, flash } from '../core/view.js';
import { boom, sparks, dust, cloth, paper, ring, chunk } from '../core/fx.js';
import { sfx, play } from '../core/audio.js';
import { text, measure } from '../core/text.js';
import { image } from '../core/assets.js';
import { clamp, ease, easeOut, lerp, rand } from '../core/util.js';
import { Scene, loadLayers, Atlas, wait, over } from './set.js';

const FLOOR = 514;
const COACH = 640;
const NIGHTCLOTH = ['#171b28', '#0c0e17', '#272d41', '#4d5878', '#f2f4f9'];

export async function loadIntro() {
  const [layers, ground, train, face, foes] = await Promise.all([
    loadLayers([['city/sky', 0.03], ['city/far', 0.1, 1], ['city/near', 0.26, 1], ['night/station', 1, 1]]),
    image('assets/city/ground.png'), Atlas.load('assets/night/train'), Atlas.load('assets/night/face'), Atlas.load('assets/city/foes')]);
  return { layers, ground, train, face, foes };
}

export class Intro extends Scene {
  constructor(shared, art, end) {
    super(shared, art.layers, { cameos: ['bombers', 'lightning', 'taxis', 'watcher'], end, floor: FLOOR });
    this.art = art;
    cam.x = 420;
    this.train = null;
    this.claw = null;
    this.he = { sheet: shared.suit, frame: 'fall0', x: 900, y: FLOOR, dir: 1, hide: true };
    this.actors.push(this.he);
    this.shots = [];
    play('night', 1);
    this.begin(this.script());
  }

  *walk(s, v = 96) {
    const { he } = this;
    let t = 0;
    let p = this.p ?? 0;
    while (t < s) {
      const dt = yield;
      t += dt;
      const q = p;
      p += (dt * v) / 180;
      he.x += v * dt;
      he.frame = `walk${Math.floor(p * 12) % 12}`;
      if (Math.floor(q * 2 + 0.1) !== Math.floor(p * 2 + 0.1)) sfx('heel');
      this.p = p % 1;
    }
  }

  *pose(...list) { for (const [f, s, snd] of list) { this.he.frame = f; if (snd) sfx(snd); yield* wait(s); } }

  *script() {
    const { he } = this;
    const mid = () => cam.x + view.w * 0.5;
    yield* over(1, (u) => { cam.fade = 1 - u; });
    this.say('MUMBAI. LATER THAN USUAL.', { life: 2.4, x: 40, y: VH - 32, k: 2, c: '#e8dcc0' });
    yield* wait(1);
    // The last local, coming in too fast
    sfx('train');
    this.train = { x: cam.x + view.w + 40, v: -1500, torn: false };
    while (this.train.x + COACH * 4 > cam.x + view.w * 0.8) { cam.shake = Math.max(cam.shake, 2.5); yield; }
    this.claw = { x: this.train.x + COACH * 4 - 130, y: -430 };
    sfx('roar');
    yield* over(0.16, (u) => { this.claw.y = lerp(-430, 20, u * u); this.claw.x = this.train.x + COACH * 4 - 130; });
    this.train.torn = true;
    this.slow = 0.3;
    flash(0.8, '#ffe0c0');
    shake(20);
    sfx('boom');
    const tx = this.train.x + COACH * 3 + 500;
    for (let i = 0; i < 3; i++) boom(tx + i * 40, 330 + i * 40, { big: 1.4, debris: '#6a7088' });
    for (let i = 0; i < 14; i++) chunk(tx, 330, '#8a90a4', 520);
    // Out through the hole, unhurried even now
    Object.assign(he, { hide: false, air: true, x: tx - 40, y: 440 });
    const x0 = he.x;
    const x1 = mid() + 10;
    cam.tz = 1.35;
    this.focus = he;
    yield* over(0.62, (u) => { he.x = lerp(x0, x1, u); he.y = lerp(440, FLOOR, u) - Math.sin(u * Math.PI) * 190; he.frame = u < 0.5 ? 'fall0' : 'fall1'; this.claw.y = lerp(20, -460, easeOut(u * 1.3)); if (Math.random() < 0.4) sparks(he.x - 60, he.y - 60, 1, { v: 160 }); });
    he.air = false;
    he.y = FLOOR;
    this.claw = null;
    this.slow = 1;
    sfx('land');
    shake(9);
    dust(he.x, FLOOR, 12, { v: 160, r: 12 });
    ring(he.x, FLOOR - 4, 90, '#cfd8ff');
    yield* this.pose(['land0', 0.2], ['land1', 0.62], ['rise0', 0.16], ['rise1', 0.16], ['stand', 0.45]);
    // Behind him, consequences. He fixes his cuffs
    this.train = null;
    this.blaze = 1;
    boom(cam.x + 130, 400, { big: 2.4, quake: 12 });
    flash(0.45, '#ffb070');
    sfx('boom');
    yield* wait(0.3);
    boom(cam.x + 250, 440, { big: 1.5 });
    sfx('boom');
    cam.tz = 1.7;
    yield* this.pose(['cuff0', 0.34, 'cuff'], ['cuff1', 0.4], ['cuff0', 0.14, 'cuff'], ['stand', 0.2], ['button', 0.36], ['blink', 0.12], ['stand', 0.16]);
    cam.tz = 1.3;
    yield* this.walk(2.1);
    yield* this.closeUp();
    // The welcoming committee
    cam.tz = 1.12;
    cam.zoom = 1.12;
    const mk = (x, dir) => ({ sheet: this.art.foes, frame: 'suit_stand', x, y: FLOOR, dir, foe: true, p: rand(1) });
    const foes = [mk(he.x + 300, -1), mk(he.x + 370, -1), mk(he.x + 440, -1)];
    this.actors.unshift(...foes);
    yield* this.walk(0.55);
    he.frame = 'stand';
    yield* wait(0.35);
    foes.forEach((f) => { f.frame = 'suit_aim'; });
    sfx('warn');
    this.say('APPLICATION STATUS: NO', { life: 1.5, at: foes[1], k: 2, c: '#fff' });
    yield* wait(0.8);
    yield* this.pose(['gaze', 0.5], ['tie0', 0.3, 'cuff'], ['tie1', 0.3], ['grab', 0.45]);
    cam.tz = 1.6;
    yield* this.pose(['rip0', 0.1, 'tear'], ['rip1', 0.12]);
    this.slow = 0.35;
    he.frame = 'rip2';
    cloth(he.x, FLOOR - 110, 34, NIGHTCLOTH, 420);
    flash(0.4, '#ffe8c0');
    shake(8);
    yield* wait(0.17);
    he.sheet = this.shared.hero[0];
    he.frame = 'hair';
    cloth(he.x, FLOOR - 110, 14, NIGHTCLOTH, 300);
    yield* wait(0.12);
    this.slow = 1;
    yield* this.pose(['hair', 0.26], ['hair2', 0.42], ['stand', 0.2]);
    he.frame = 'catch';
    this.glint = 0;
    yield* over(0.24, (u) => { this.glint = u; });
    this.glint = null;
    sfx('clink');
    sparks(he.x + 20, FLOOR - 190, 8);
    yield* wait(0.18);
    cam.tz = 1.12;
    he.frame = 'idle_f';
    yield* wait(0.12);
    for (const f of foes) {
      he.frame = 'shot_f';
      sfx('shot');
      const [mx, my] = he.sheet.point('shot_f', 'muzzle', he.x, he.y);
      this.shots.push({ x: mx, y: my, x1: f.x, t: 0 });
      yield* wait(0.07);
      f.frame = 'suit_die0';
      f.hitAt = 0.01;
      boom(f.x, FLOOR - 160, { big: 0.8 });
      paper(f.x, FLOOR - 110, 12, 320);
      sfx('foedown');
      yield* wait(0.1);
      he.frame = 'idle_f';
      yield* wait(0.05);
    }
    foes.forEach((f) => { f.frame = 'suit_die1'; });
    yield* wait(0.25);
    he.frame = 'rest';
    yield* wait(0.75);
    this.slam = 0;
    sfx('title');
    shake(14);
    play('none', 0);
    yield* wait(1.7);
    yield* over(0.3, (u) => { cam.fade = u; });
  }

  *closeUp() {
    this.face = { t: 0, name: 'suit' };
    flash(0.25, '#fff');
    sfx('title');
    cam.zoom = 1;
    cam.tz = 1;
    yield* wait(1.25);
    this.face.name = 'blink';
    yield* wait(0.12);
    this.face.name = 'suit';
    yield* wait(0.8);
    this.face.name = 'smirk';
    yield* wait(1.35);
    this.face = null;
    flash(0.2, '#fff');
  }

  tick(dt) {
    if (this.train) this.train.x += this.train.v * dt;
    if (this.focus) {
      cam.x += (this.he.x - view.w * 0.42 - cam.x) * (1 - Math.exp(-3 * dt));
      cam.fx = this.he.x - cam.x + 20;
      cam.fy = this.he.y - cam.y - 88;
    }
    if (this.face) this.face.t += dt;
    if (this.slam !== undefined && this.slam !== null) this.slam += dt;
    for (const s of this.shots) s.t += dt;
    if (this.blaze && Math.random() < dt * 1.4 && !this.face) { boom(cam.x + rand(-40, 160), rand(330, 460), { big: rand(0.6, 1.3), quake: 2 }); sfx('far'); }
  }

  draw() {
    if (this.face) { drawFace(this, this.art.face, this.face.name, this.face.t); return; }
    for (let i = 0; i < 3; i++) this.paint(i);
    if (this.train) {
      for (let i = 0; i < 4; i++) this.art.train.draw(g, i === 3 && this.train.torn ? 'wreck' : 'coach', this.train.x + i * COACH - cam.x, 480 - cam.y);
      glow(g, this.train.x - cam.x, 380 - cam.y, 200, '#fff0c0', 0.9);
      for (let i = 0; i < 2; i++) sparks(this.train.x + rand(COACH * 4), 478, 1, { a: 0, spread: 1, v: 300 });
    }
    if (this.claw) this.art.train.draw(g, 'claw', this.claw.x - cam.x, this.claw.y - cam.y + 90);
    this.paint(3);
    this.floorStrip(this.art.ground);
    if (this.blaze) { const n = 0.5 + 0.12 * Math.sin(this.t * 13) + 0.08 * Math.sin(this.t * 31); glow(g, 40, 330, 460, '#ff7a2a', n); }
    this.people();
    if (this.glint !== undefined && this.glint !== null) glow(g, this.he.x - cam.x + 22, lerp(-20, FLOOR - 196 - cam.y, this.glint), 40, '#cfe8ff', 1);
    for (const s of this.shots) if (s.t < 0.09) { const y = s.y - cam.y; g.strokeStyle = '#7cf5d8'; g.lineWidth = 4; g.beginPath(); g.moveTo(s.x - cam.x, y); g.lineTo(s.x1 - cam.x, y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); glow(g, s.x - cam.x, y, 50, '#7cf5d8', 1); }
    this.fx();
    this.wet();
    this.rain();
  }

  hud() {
    for (const l of this.lines) {
      const a = clamp(l.t * 5) * clamp((l.life - l.t) * 4);
      if (l.at) { const z = cam.zoom; const x = ((l.at.x - cam.x) - (cam.fx ?? 0)) * z + view.w / 2; const w = measure(l.str, l.k) + 24; const X = Math.min(view.w - w / 2 - 20, x); og.fillStyle = `rgba(150,20,24,${a})`; og.fillRect(Math.round(X - w / 2), VH * 0.27 - 9, w, l.k * 7 + 18); text(og, l.str, X, VH * 0.27, { k: l.k, c: l.c, align: 'center', alpha: a }); } else text(og, l.str, l.x, l.y, { k: l.k, c: l.c, alpha: a });
    }
    if (this.face) nameCard(this.face.t);
    if (this.slam !== undefined && this.slam !== null) {
      const u = clamp(this.slam * 7);
      og.fillStyle = `rgba(5,6,11,${0.74 * u})`;
      og.fillRect(0, 0, view.w, VH);
      const k = u < 1 ? 10 : 8;
      text(og, 'PROOF', view.w / 2, VH / 2 - k * 9.4, { k, align: 'center', c: '#fff' });
      text(og, 'OF WORK', view.w / 2, VH / 2 + k * 0.8, { k, align: 'center', c: '#f0b83c' });
    }
  }
}

/** A close-up: the man in front, the city out of focus behind him. */
export function drawFace(set, atlas, name, t, { x = 0.36, dark = 0.34, tint = '#ff9a4a', bg = '#0a0d1c' } = {}) {
  const near = set.layers[2]?.img;
  g.fillStyle = bg;
  g.fillRect(0, 0, view.w, VH);
  if (near) { g.imageSmoothingEnabled = true; g.globalAlpha = 0.5; const w = 300; g.drawImage(near, 260 + t * 5, 120, w, (w * VH) / view.w, 0, 0, view.w, VH); g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
  for (let i = 0; i < 26; i++) { const c = ['#ffb35a', '#ff4f8e', '#4fe0e6', '#ffd9a0'][i % 4]; const bx = ((i * 197.3) % (view.w + 120)) - 60 - t * (4 + (i % 5) * 3); const by = 60 + ((i * 131.7) % 390); const r = 16 + (i % 6) * 7; g.globalAlpha = 0.13 + 0.05 * Math.sin(t * 2 + i); g.fillStyle = c; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); }
  g.globalAlpha = dark;
  g.fillStyle = '#05060b';
  g.fillRect(0, 0, view.w, VH);
  g.globalAlpha = 1;
  const px = Math.round(view.w * x + t * 7);
  glow(g, px + 210, 210, 330, tint, 0.34 + 0.08 * Math.sin(t * 11));
  glow(g, px - 230, 260, 300, '#4a7aff', 0.28);
  atlas.draw(g, name, px, VH + 4 + Math.round(Math.sin(t * 1.6) * 2));
  set.rain({ heavy: 0.5, floor: null });
}

function nameCard(t) {
  const a = ease((t - 0.35) * 3);
  const narrow = view.w < 860;
  const x = Math.round(view.w * (narrow ? 0.96 : 0.62) + (1 - a) * 30);
  const o = narrow ? { align: 'right' } : {};
  const y = narrow ? VH - 150 : VH * 0.42;
  text(og, 'KRISH', x, y - 44, { k: narrow ? 5 : 6, c: '#fff', shadow: '#05060b', alpha: a, ...o });
  text(og, 'KHANVILKAR', x, y + 4, { k: narrow ? 5 : 6, c: '#f0b83c', shadow: '#05060b', alpha: a, ...o });
  const b = ease((t - 1) * 3);
  text(og, 'Builds products from first principles', x, y + 62, { k: 2, c: '#f4efe2', shadow: '#05060b', alpha: b, ...o });
  text(og, 'to live users.', x, y + 82, { k: 2, c: '#f4efe2', shadow: '#05060b', alpha: b, ...o });
}
