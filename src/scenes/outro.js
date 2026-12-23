// The ending. A lift where no lift should be, three worlds going past the glass, and a clean cuff.
import { cam, view, VH, g, og, glow, flash } from '../core/view.js';
import { hit, held, device } from '../core/input.js';
import { dust, paper } from '../core/fx.js';
import { sfx, play } from '../core/audio.js';
import { text, measure } from '../core/text.js';
import { image } from '../core/assets.js';
import { clamp, ease, lerp } from '../core/util.js';
import { Scene, loadLayers, Atlas, wait, over } from './set.js';
import { drawFace } from './face.js';
import { pusher } from '../game/cameos-niche.js';
import { swirl } from '../game/tricks.js';

const FLOOR = 514;
const STOREY = 660;
const SLAB = 120;
const LIFT = 900;
const LOW = 50;
const WAIT = LIFT - 172;
const STAND = LIFT - 122;
const DESK = 2620;

export async function loadOutro() {
  const [desert, office, sand, boards, cabin, props, wrist, face, city, wall, dunes, views] = await Promise.all([
    loadLayers([['dunes/sky', 0.03], ['dunes/far', 0.1], ['dunes/near', 0.26, 1]]),
    loadLayers([['office/sky', 0.02], ['office/far', 0.12], ['office/room', 1, 1]]),
    image('assets/dunes/ground.png'), image('assets/office/ground.png'), image('assets/office/cabin.png'),
    Atlas.load('assets/office/props'), Atlas.load('assets/office/wrist'), Atlas.load('assets/night/face'),
    Atlas.load('assets/city/foes'), Atlas.load('assets/wall/foes'), Atlas.load('assets/dunes/foes'),
    Promise.all([['dunes', 'THE DUNES'], ['wall', 'THE WALL'], ['city', 'THE CITY'], ['office', 'MONDAY']].map(async ([id, name]) => ({ name, sky: await image(`assets/${id}/sky.png`), far: await image(`assets/${id}/far.png`), near: id === 'office' ? null : await image(`assets/${id}/near.png`) })))]);
  return { desert, office, sand, boards, cabin, props, wrist, face, foes: { city, wall, dunes }, views };
}

export class Outro extends Scene {
  /** `straight` starts him already waiting at the lift. */
  constructor(shared, art, end, { straight = false } = {}) {
    super(shared, art.desert, { end, floor: FLOOR });
    this.art = art;
    this.set = 'desert';
    this.door = 0;
    this.p = 0;
    this.he = { sheet: shared.hero[3], frame: 'stroll0', x: straight ? WAIT : 470, y: FLOOR, dir: 1 };
    this.straight = straight;
    this.coat = 'stand1';
    // Two people with somewhere to be, and a sudden shortage of urgency
    this.leela = { sheet: shared.crowd, frame: 'leela', x: LIFT + 132, y: FLOOR, n: 4, see: 5 };
    this.zara = { sheet: shared.crowd, frame: 'zara', x: LIFT + 44, y: FLOOR, n: 4, see: 4 };
    this.actors.push(this.he);
    cam.x = this.he.x - view.w * 0.34;
    play('dawn', 1);
    this.begin(this.script());
  }

  *walk(s, v = 100, frames = 'walk', heel = 'heel') {
    const { he } = this;
    let t = 0;
    while (t < s) {
      const dt = yield;
      t += dt;
      const q = this.p;
      this.p += (dt * v) / 180;
      he.x += v * dt;
      he.frame = `${frames}${Math.floor(this.p * 12) % 12}`;
      if (Math.floor(q * 2 + 0.1) !== Math.floor(this.p * 2 + 0.1)) { if (heel) sfx(heel); if (this.set === 'desert') dust(he.x - 6, FLOOR, 1, { v: 26, r: 7, c: '224,160,100' }); }
    }
  }
  *walkTo(x, v, frames, heel) { yield* this.walk((x - this.he.x) / v, v, frames, heel); this.he.x = x; }
  *pose(...list) { for (const [f, s, snd] of list) { this.he.frame = f; if (snd) sfx(snd); yield* wait(s); } }

  *script() {
    yield* this.desert();
    yield* this.ride();
    yield* this.office();
  }

  // ---------------------------------------------------------------- sand, sunrise, a door
  *desert() {
    const { he } = this;
    this.focus = 0.34;
    cam.tz = 1.08;
    yield* over(1.2, (u) => { cam.fade = 1 - u; });
    if (!this.straight) yield* this.walkTo(WAIT, 105, 'stroll', null);
    cam.tz = 1.25;
    yield* this.linger();
    yield* this.dress();
    sfx('ding');
    this.lamp = 1;
    yield* wait(0.35);
    sfx('slide');
    yield* over(0.8, (u) => { this.door = ease(u); });
    this.zara.t0 = this.t + 0.1;
    yield* wait(0.35);
    he.inside = true;
    yield* this.walkTo(LIFT, 92, 'walk', 'heel');
    yield* this.pose(['stand', 0.25], ['far0', 0.35, 'cuff'], ['far1', 0.45], ['stand', 0.2]);
    yield* over(0.8, (u) => { this.door = 1 - ease(u); });
    sfx('ding');
    yield* wait(0.3);
    yield* over(0.35, (u) => { cam.fade = u; });
  }

  /** Waiting, but as if it were his idea. Ends when the player says so, or when the lift gives in. */
  *linger() {
    const { he } = this;
    let go = false;
    const tap = (e) => { if (!e.target.closest?.('button,a')) go = true; };
    addEventListener('pointerdown', tap);
    this.asks = true;
    this.waited = 0;
    const idle = [['rest', 0.9], ['time0', 0.35], ['time1', 1.5, 'THE LIFT IS LATE.', he], ['rest', 1.7, 'THERE IS NO BUILDING.', this.leela], ['hair', 0.3, 'NOT YET.', he], ['hair2', 0.45], ['rest', 0.8], ['coin0', 0.3], ['coin1', 0.5], ['coin0', 0.3], ['coin1', 0.5], ['rest', 0.7], ['brush0', 0.3], ['brush1', 0.35], ['rest', 0.9], ['yawn0', 0.35], ['yawn1', 0.7], ['rest', 1.2]];
    done: for (const [f, s, line, who] of idle) {
      he.frame = f;
      if (line) this.say(line, { at: who, life: 1.6, k: 2, me: who === he });
      for (let t = 0; t < s;) { const dt = yield; t += dt; this.waited += dt; if (this.waited > 0.7 && (go || held.right || hit.jump || hit.fire || hit.ok)) break done; }
    }
    removeEventListener('pointerdown', tap);
    this.asks = false;
    this.waited = null;
    he.frame = 'stand';
  }

  /** One jacket, one swing. The street stays outside it. */
  *dress() {
    const { he, shared } = this;
    this.leela.t0 = this.t;
    yield* this.walkTo(STAND - 34, 80, 'stroll', null);
    yield* this.pose(['gaze', 0.45], ['catch', 0.22, 'cuff']);
    this.coat = 'stand0';
    play('suit', 1); // the first beat is the jacket leaving the hook
    sfx('slide');
    this.swirl = 0;
    for (let i = 0; i < 8; i++) { he.frame = `spin${i}`; if (i === 4) { he.sheet = shared.suit; } if (i >= 4) he.frame = i < 6 ? 'arm0' : 'arm1'; if (i === 3) dust(he.x, FLOOR, 7, { v: 90, r: 12, c: '224,160,100' }); yield* over(0.075, (u) => { this.swirl = (i + u) / 8; }); }
    this.swirl = null;
    yield* this.pose(['arm1', 0.2], ['shrug0', 0.22, 'cuff'], ['shrug1', 0.3], ['stand', 0.2], ['lapel0', 0.28, 'cuff'], ['lapel1', 0.42], ['stand', 0.25], ['cuff0', 0.35, 'cuff'], ['cuff1', 0.5], ['hair', 0.25], ['hair2', 0.35], ['stand', 0.35]);
  }

  // ---------------------------------------------------------------- up
  *ride() {
    const { he } = this;
    this.set = 'ride';
    this.focus = null;
    this.rise = 0;
    this.worn = [this.shared.suit, 'stand'];
    cam.x = 0; cam.y = 0; cam.zoom = 1.12; cam.tz = 1.5; cam.fx = view.w / 2; cam.fy = 516 - LOW;
    yield* over(0.4, (u) => { cam.fade = 1 - u; });
    this.zara.t0 = this.t + 1.4;
    const at = view.w / 2;
    const lines = [['WHICH FLOOR?', 96, false], ['HOW MANY ARE THERE?', 0, true]];
    const habit = [[['lean0', 0.5], ['lean1', 0.9]], [['neck0', 0.4], ['stand', 0.2], ['tie0', 0.3], ['tie1', 0.35]], [['button', 0.4], ['stand', 0.15]]];
    for (let k = 0; k < 3; k++) {
      const bob = () => { this.rise = k + 0.02 * Math.sin(this.t); };
      if (lines[k]) this.say(lines[k][0], { at: { x: at + lines[k][1] }, life: 1.9, k: 2, me: lines[k][2] });
      yield* over(0.35, bob);
      for (const [f, s] of habit[k]) { this.worn = [this.shared.suit, f]; if (f !== 'stand') sfx('cuff'); yield* over(s, bob); }
      sfx('far');
      yield* over(1.4, (u) => { this.rise = k + ease(u); });
      this.rise = k + 1;
    }
    this.worn = [this.shared.suit, 'stand'];
    yield* wait(0.3);
    // Close: the face, then the wrist
    cam.zoom = cam.tz = 1; cam.fx = null;
    this.face = { t: 0, name: 'suit' };
    flash(0.2, '#fff4dc');
    yield* wait(1.3);
    this.face.name = 'blink'; yield* wait(0.12);
    this.face.name = 'smirk'; yield* wait(1.15);
    this.face = null;
    this.wrist = { t: 0, pull: 0 };
    yield* wait(0.75);
    sfx('cuff');
    yield* over(0.5, (u) => { this.wrist.pull = ease(u); });
    yield* wait(0.3);
    sfx('cuff');
    yield* over(0.24, (u) => { this.wrist.pull = 1 - 0.12 * Math.sin(u * Math.PI); });
    yield* wait(0.75);
    this.wrist = null;
    sfx('ding');
    yield* over(0.2, (u) => { cam.fade = u; });
  }

  // ---------------------------------------------------------------- and into a life
  *office() {
    const { he, art, shared } = this;
    this.set = 'office';
    this.layers = art.office;
    this.door = 0;
    cam.x = 0; cam.y = 80; cam.zoom = cam.tz = 1.07;
    const mk = (sheet, frame, x, dir, o = {}) => ({ sheet, frame, x, y: FLOOR - 8, dir, ...o });
    const C = shared.crowd;
    // The people from downstairs work here now. Same people, better Tuesday
    this.back = [
      mk(art.foes.city, 'suit_work', 640, -1, { mug: 1 }), mk(C, 'uncle', 716, -1, { n: 2, r: 0.5 }), mk(C, 'cat', 930, 1, { n: 2, r: 0.8 }), mk(C, 'isha', 1090, -1, { n: 2, r: 0.7, see: 4 }),
      mk(art.foes.wall, 'guard_work', 1410, -1), mk(C, 'stapler', 1520, -1, { n: 2, r: 0.7 }), mk(C, 'sleuth', 1690, 1, { n: 2, r: 0.5 }), mk(art.foes.dunes, 'raider_work', 1880, 1), mk(C, 'maya', 2150, -1, { n: 2, r: 0.6, see: 5 }), mk(C, 'rocker', 2330, -1, { n: 4, r: 6 }), mk(C, 'noor', 262, 1, { n: 2, r: 0.5, see: 4 }), mk(C, 'marine', 1605, -1, { n: 2, r: 0.7 }), mk(shared.grand, 'errand', 2450, -1, { n: 1, r: 0, k: 0.86 }), mk(shared.grand, 'heir', 1762, -1, { n: 3, r: 6, lift: 26, k: 0.86 }), mk(C, 'astro', 1330, 1, { n: 2, r: 0.8 })];
    this.things = [[980, 'desk'], [1230, 'printer'], [2060, 'desk']];
    Object.assign(he, { sheet: shared.suit, frame: 'stand', x: 164, y: FLOOR - 4, dir: 1, inside: true });
    this.focus = 0.4;
    play('office', 1);
    yield* over(0.3, (u) => { cam.fade = 1 - u; });
    yield* wait(0.2);
    sfx('slide');
    yield* over(0.8, (u) => { this.door = ease(u); });
    yield* wait(0.25);
    he.inside = false;
    he.y = FLOOR;
    cam.tz = 1.1;
    const say = (str, a, life = 1.7) => this.say(str, { at: a, life, k: 2, me: a === he });
    yield* this.walkTo(330, 100);
    // Under his own name for a second. He lets himself have one
    cam.tz = 1.02;
    yield* this.pose(['gaze', 1.5], ['stand', 0.25]);
    cam.tz = 1.12;
    yield* this.walkTo(470, 112);
    say('WHO INTRODUCED YOU?', this.back[0]);
    yield* this.walkTo(640, 100);
    say('STILL NOBODY.', he);
    yield* this.walkTo(850, 112);
    say('SO WHAT DO YOU ACTUALLY DO?', this.back[3]);
    yield* this.walkTo(1010, 104);
    he.frame = 'talk0';
    say('I ASK WHY UNTIL IT GETS AWKWARD.', he, 2);
    yield* this.pose(['talk0', 0.5], ['talk1', 0.6], ['talk0', 0.5], ['stand', 0.2]);
    paper(1230, FLOOR - 100, 5, 120);
    yield* this.walkTo(1240, 112);
    say('THE RULES CHANGED AGAIN.', this.back[4]);
    yield* this.walkTo(1410, 104);
    say('THEY DO THAT.', he);
    yield* this.walkTo(1720, 116);
    say('SEVEN MONTHS OF ANDROID.', this.back[7]);
    yield* this.walkTo(1880, 104);
    say('GOOD MONTHS, THOUGH.', he);
    yield* this.walkTo(2040, 118);
    say('DOES IT EVER FEEL FINISHED?', this.back[8]);
    yield* this.walkTo(2200, 104);
    say('ONCE. IT WAS A BUG.', he, 1.9);
    yield* this.walkTo(2370, 104);
    say('LEEKS ARE ON SALE TODAY.', this.back[12]);
    yield* this.walkTo(DESK, 100);
    // The corner, the window, the cuff
    he.frame = 'stand';
    this.focus = 0.5;
    cam.tz = 1.32;
    yield* wait(0.5);
    yield* this.pose(['cuff0', 0.4, 'cuff'], ['cuff1', 0.45], ['stand', 0.25], ['watch0', 0.35, 'cuff'], ['watch1', 0.9], ['stand', 0.3], ['gaze', 1.1]);
    cam.tz = 1;
    this.titles = 0;
    this.focus = 0.62;
    sfx('title');
    yield* wait(1.2);
    yield* this.pose(['blink', 0.12], ['stand', 0.4], ['button', 0.5, 'cuff'], ['stand', 2.6]);
  }

  tick(dt) {
    if (this.focus) {
      cam.x += (this.he.x - view.w * this.focus - cam.x) * (1 - Math.exp(-3.4 * dt));
      if (this.set === 'office') cam.x = clamp(cam.x, 0, 3200 - view.w);
      cam.fx = this.he.x - cam.x + 14;
      cam.fy = FLOOR - cam.y - 92;
    }
    if (this.face) this.face.t += dt;
    if (this.wrist) this.wrist.t += dt;
    if (this.titles !== undefined) this.titles += dt;
  }

  draw() {
    if (this.face) { drawFace({ layers: [0, 0, { img: this.art.views[3].far }], rain() {} }, this.art.face, this.face.name, this.face.t, { dark: 0, tint: '#ffd28a', bg: '#d8a888' }); this.sunrise(0.12); return; }
    if (this.wrist) { this.drawWrist(); return; }
    this[`${this.set}Set`]();
  }

  /** Someone who is not staring. Just looking, for as long as it takes. */
  onlooker(a, x, y, flip) { const d = a.t0 === undefined ? -1 : this.t - a.t0; a.sheet.draw(g, d < 0 ? `${a.frame}${Math.floor(this.t * 1.1) % a.n}` : `${a.frame}_see${Math.min(a.see - 1, Math.floor(d * 2.2))}`, x, y, { flip }); }
  shade(x, y) { g.fillStyle = 'rgba(40,20,20,.26)'; g.beginPath(); g.ellipse(x, y, 30, 4, 0, 0, 7); g.fill(); }

  leaves(sheet, x, y, h, w) { const o = this.door * w * 0.94; for (const d of [-1, 1]) { g.save(); g.beginPath(); g.rect(x - w, y - h, w * 2, h); g.clip(); sheet[0].draw(g, sheet[1], d < 0 ? x - w - o : x + o, y); g.restore(); } }

  desertSet() {
    for (let i = 0; i < 3; i++) this.paint(i);
    // The eclipse is over
    const x = 690 - cam.x * 0.03; const y = 134;
    g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(x, y, 75, 0, 7); g.fill();
    glow(g, x, y, 300, '#ffe6a8', 0.6);
    this.floorStrip(this.art.sand);
    const lx = LIFT - cam.x; const ly = FLOOR - cam.y;
    glow(g, lx, ly - 120, 240, '#ffd890', 0.3 + 0.4 * this.door);
    this.art.props.draw(g, 'lift', lx, ly);
    this.shade(this.leela.x - cam.x, ly); this.onlooker(this.leela, this.leela.x - cam.x, ly, true);
    if (this.door > 0) this.onlooker(this.zara, lx + 44, ly - 3, true);
    if (this.he.inside) this.people();
    this.leaves([this.art.props, 'door'], lx, ly, 256, 72);
    this.art.props.draw(g, this.coat, STAND - cam.x, ly);
    if (this.coat === 'stand0') this.drawRifle(STAND - 14 - cam.x, ly - 3);
    if (!this.he.inside) this.people();
    if (this.swirl != null) swirl(g, this.he.x - cam.x, ly, this.swirl);
    if (this.lamp) glow(g, lx, ly - 252, 60, '#fff0c0', 0.9);
    for (let i = 0; i < 20; i++) { const v = 120 + (i % 7) * 50; const X = (((i * 211 - this.t * v - cam.x) % (view.w + 200)) + view.w + 200) % (view.w + 200) - 100; g.globalAlpha = 0.25; g.fillStyle = '#ffe8c4'; g.fillRect(Math.round(X), 120 + ((i * 97) % 330), 8 + (i % 5) * 5, 1); }
    g.globalAlpha = 1;
    this.fx();
    this.sunrise(0.16);
  }

  /** He won't be needing it upstairs. */
  drawRifle(x, y) {
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-1.32);
    for (const [a, b, w, h, c] of [[0, -4, 17, 9, '#3a2a22'], [17, -4, 26, 7, '#23252f'], [17, -4, 26, 2, '#8a92a8'], [24, 3, 5, 10, '#14151c'], [43, -3, 28, 3, '#4a5064'], [43, -3, 28, 1, '#aab2c8'], [68, -5, 3, 3, '#23252f']]) { g.fillStyle = c; g.fillRect(a, b, w, h); }
    g.restore();
  }

  /** Everything rides up a little so the man clears the lower bar. */
  rideSet() { g.save(); g.translate(0, -LOW); this.shaft(); g.restore(); }

  shaft() {
    const { views, cabin } = this.art;
    // Storeys go past; the one being left sinks, the next comes down from above
    for (let i = 0; i < views.length; i++) {
      const top = Math.round((this.rise - i) * STOREY);
      if (top > VH || top + STOREY < -SLAB) continue;
      const v = views[i];
      g.save(); g.beginPath(); g.rect(0, top, view.w, VH); g.clip();
      const px = 200 + this.t * 6;
      for (const [im, k] of [[v.sky, 0.3], [v.far, 1], [v.near, 1.8]]) if (im) { const x0 = -((px * k) % im.width); for (let x = Math.round(x0); x < view.w; x += im.width) g.drawImage(im, x, top - 74); }
      if (i === 3) glow(g, 860 - (px * 0.3) % 1280, top + 226, 240, '#fff0c0', 0.5);
      g.restore();
      const sy = top - SLAB;
      g.fillStyle = '#14141c'; g.fillRect(0, sy, view.w, SLAB);
      g.fillStyle = '#2a2c38'; g.fillRect(0, sy, view.w, 5); g.fillStyle = '#ffd890'; g.fillRect(0, top - 5, view.w, 2);
      for (let x = 24; x < view.w; x += 96) { g.fillStyle = '#23252f'; g.fillRect(x, sy + 14, 60, 4); g.fillRect(x + 20, sy + 98, 60, 4); }
    }
    const cx = Math.round(-((cabin.width - view.w) / 2));
    g.drawImage(cabin, cx, 0);
    const hx = Math.round(view.w / 2); const hy = 516;
    const man = ([sheet, frame]) => sheet.draw(g, frame, hx, hy);
    g.fillStyle = 'rgba(6,8,16,.4)'; g.beginPath(); g.ellipse(hx, hy + 1, 34, 5, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(hx + 96, hy + 1, 30, 5, 0, 0, 7); g.fill();
    this.onlooker(this.zara, hx + 96, hy, true);
    man(this.worn);
    // Reflections on the glass
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(160,190,230,.05)';
    for (let i = 0; i < 4; i++) { const x = i * 330 - 40; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 190, 58); g.lineTo(x + 250, 58); g.lineTo(x + 60, 470); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  }

  officeSet() {
    this.paint(0);
    this.paint(1);
    // Out past the glass, somebody else's sprint
    pusher(g, 2720 - cam.x, 262 - (cam.y - 80), this.t + 3, { k: 1.15, c: '#5a4460', hill: '#a88a9c', rim: '#ffe6c0', deep: 170 });
    const { props } = this.art;
    this.paint(2);
    this.floorStrip(this.art.boards);
    // Sun across the boards, one slab per window
    g.globalCompositeOperation = 'lighter';
    for (const [x, w] of [[310, 212], [546, 212], [782, 212], [1018, 212], [1840, 212], [2400, 760]]) { const X = x - cam.x; g.fillStyle = 'rgba(255,196,110,.17)'; g.beginPath(); g.moveTo(X - 60, 500 - cam.y); g.lineTo(X + w - 60, 500 - cam.y); g.lineTo(X + w - 220, VH + 10); g.lineTo(X - 220, VH + 10); g.fill(); g.fillStyle = 'rgba(255,214,140,.05)'; g.beginPath(); g.moveTo(X, 128 - cam.y); g.lineTo(X + w, 128 - cam.y); g.lineTo(X + w - 220, 540 - cam.y); g.lineTo(X - 220, 540 - cam.y); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    const lx = 164 - cam.x; const ly = 500 - cam.y;
    if (this.door > 0) this.onlooker(this.zara, lx + 44, ly - 2, false);
    if (this.he.inside) this.people();
    this.leaves([props, 'steel'], lx, ly, 264, 72);
    for (const a of this.back) { const near = a.see && Math.abs(this.he.x - a.x) < 230; if (near) { a.t0 ??= this.t; a.dir = this.he.x < a.x ? -1 : 1; } const f = near ? `${a.frame}_see${Math.min(a.see - 1, Math.floor((this.t - a.t0) * 2.4))}` : a.n ? `${a.frame}${Math.floor(this.t * a.r + a.x) % a.n}` : a.frame; g.fillStyle = 'rgba(40,20,20,.22)'; g.beginPath(); g.ellipse(a.x - cam.x, a.y - cam.y, 30, 4, 0, 0, 7); g.fill(); a.sheet.draw(g, f, a.x - cam.x, a.y - cam.y - (a.lift ? a.lift + Math.sin(this.t * 2.2) * 4 : 0), { flip: a.dir < 0, sx: a.k ?? 1, sy: a.k ?? 1 }); if (a.frame.endsWith('_work')) this.shared.items.draw(g, 'chai', a.x + a.dir * 33 - cam.x, a.y - 118 - cam.y, { sx: 0.8, sy: 0.8 }); }
    this.art.foes.dunes.draw(g, 'cactus_base', 1160 - cam.x, FLOOR - 4 - cam.y);
    for (const [x, n] of this.things) props.draw(g, n, x - cam.x, FLOOR + 4 - cam.y);
    // Meeting-room drone, promoted
    this.art.foes.dunes.draw(g, `badge${Math.floor(this.t * 16) % 2}`, 1560 + Math.sin(this.t * 0.7) * 70 - cam.x, 250 + Math.sin(this.t * 2) * 10 - cam.y);
    if (!this.he.inside) this.people();
    this.fx();
    for (const [x, s] of [[420, 1], [1360, 1], [2320, 1.1], [3180, 1]]) props.draw(g, 'fern', x - cam.x * 1.35 + 140, VH + 66, { sx: s, sy: s });
    for (let i = 0; i < 30; i++) { const X = (((i * 173 + this.t * (6 + (i % 5) * 3) - cam.x * 1.1) % (view.w + 40)) + view.w + 40) % (view.w + 40) - 20; const Y = 80 + ((i * 89) % 380) + Math.sin(this.t * 0.8 + i) * 12; g.globalAlpha = 0.35 + 0.3 * Math.sin(this.t + i * 2); g.fillStyle = '#fff0c8'; g.fillRect(Math.round(X), Math.round(Y), 2, 2); }
    g.globalAlpha = 1;
    this.sunrise(0.1 + 0.1 * clamp((cam.x - 1500) / 900));
  }

  drawWrist() {
    const { t, pull } = this.wrist;
    const v = this.art.views[3];
    g.imageSmoothingEnabled = true; g.drawImage(v.sky, 420 + t * 8, 150, 420, 236, 0, 0, view.w, VH); g.globalAlpha = 0.8; g.drawImage(v.far, 200 + t * 14, 250, 420, 236, 0, 0, view.w, VH); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    for (let i = 0; i < 22; i++) { g.globalAlpha = 0.14; g.fillStyle = i % 2 ? '#fff0c0' : '#ffc078'; g.beginPath(); g.arc(((i * 197) % (view.w + 100)) - 50 - t * (6 + i % 5 * 3), 50 + ((i * 131) % 440), 18 + (i % 5) * 9, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    const x = Math.round(view.w * 0.58 + t * 5); const y = 276 + Math.round(Math.sin(t * 1.5) * 2);
    glow(g, x + 200, y - 190, 320, '#ffe0a0', 0.35);
    this.art.wrist.draw(g, 'wrist', x, y);
    const hand = (a, l, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - Math.sin(a) * 8, y + Math.cos(a) * 8); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); };
    hand(5.27, 32, 5, '#f4ecd8'); hand(0.96, 48, 4, '#f4ecd8'); hand(Math.floor(t * 6) * 0.1047 + 3, 56, 1.5, '#ff7a4a');
    g.fillStyle = '#f4ecd8'; g.fillRect(x - 4, y - 4, 8, 8);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${0.1 + 0.1 * Math.sin(t * 2)})`; g.beginPath(); g.moveTo(x - 50 + t * 16, y - 44); g.lineTo(x - 20 + t * 16, y - 62); g.lineTo(x - 26 + t * 8, y + 58); g.lineTo(x - 48 + t * 8, y + 48); g.fill(); g.globalCompositeOperation = 'source-over';
    const cuff = Math.round(lerp(x + 62, x - 92, pull));
    for (const o of [680, 340]) this.art.wrist.draw(g, 'sleeve', cuff - o, y + 2);
    this.art.wrist.draw(g, 'sleeve', Math.round(lerp(x + 62, x - 92, pull)), y + 2);
    this.sunrise(0.14);
  }

  sunrise(k) { const q = g.createLinearGradient(view.w, 0, 0, VH); q.addColorStop(0, `rgba(255,214,140,${k})`); q.addColorStop(1, 'rgba(255,140,80,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, 0, view.w, VH); g.globalCompositeOperation = 'source-over'; }

  hud() {
    for (const l of this.lines) {
      const a = clamp(l.t * 5) * clamp((l.life - l.t) * 4);
      const x = (l.at.x - cam.x - (cam.fx ?? 0)) * cam.zoom + (cam.fx ?? 0);
      const w = measure(l.str, l.k) + 24; const X = clamp(x, w / 2 + 12, view.w - w / 2 - 12);
      const y = (l.me ? 84 : 118) + (this.set === 'ride' ? 40 : 0);
      og.fillStyle = l.me ? `rgba(240,184,60,${0.95 * a})` : `rgba(28,18,28,${0.86 * a})`; og.fillRect(Math.round(X - w / 2), y, w, 32); og.fillRect(Math.round(X - 5), y + 32, 10, 6);
      text(og, l.str, X, y + 9, { k: l.k, c: l.me ? '#1a1218' : '#fff6e0', align: 'center', alpha: a });
    }
    if (this.waited > 1.6 && Math.sin(this.waited * 4) > -0.6) text(og, device.kind === 'touch' ? 'TAP WHEN YOU ARE READY' : 'PRESS D WHEN YOU ARE READY', view.w / 2, VH - 88, { k: 2, c: '#fff6e0', align: 'center', shadow: '#1a1018' });
    if (this.set === 'ride' && !this.face && !this.wrist) { const i = Math.min(3, Math.round(this.rise)); text(og, this.art.views[i].name, view.w / 2, 72, { k: 3, c: '#ffcf70', align: 'center', shadow: '#0a0a12' }); }
    if (this.titles === undefined || this.over) return;
    const t = this.titles;
    const x = Math.round(view.w * 0.08);
    const q = og.createLinearGradient(0, 0, view.w * 0.7, 0); q.addColorStop(0, `rgba(10,8,18,${0.72 * clamp(t * 2)})`); q.addColorStop(1, 'rgba(10,8,18,0)'); og.fillStyle = q; og.fillRect(0, 0, view.w, VH);
    const k = view.w < 860 ? 4 : 6;
    text(og, 'KRISH', x, 190, { k, c: '#fff', shadow: '#05060b', alpha: ease(t * 2) });
    text(og, 'KHANVILKAR', x, 190 + k * 9, { k, c: '#f0b83c', shadow: '#05060b', alpha: ease((t - 0.25) * 2) });
    text(og, 'The boulder is in beta.', x, 206 + k * 19, { k: 2, c: '#f4efe2', shadow: '#05060b', alpha: ease((t - 0.9) * 2) });
    text(og, 'One must imagine him happy.', x, 240 + k * 19, { k: 2, c: '#f0b83c', shadow: '#05060b', alpha: ease((t - 1.7) * 2) });
  }
}
