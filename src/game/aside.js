// When he goes down too often, the game tries to end. He has notes.
import { g, og, cam, view, VH, glow, shake, flash } from '../core/view.js';
import { text, measure } from '../core/text.js';
import { sfx, setIntensity, muffle } from '../core/audio.js';
import { hit } from '../core/input.js';
import { clamp, damp, ease, rand } from '../core/util.js';
import { sparks, dust, ring } from '../core/fx.js';
import { drawFace } from '../scenes/face.js';
import { WEAPONS } from './weapons.js';
import { FULL } from './player.js';

const TITLE = 'GAME OVER';
/** What he says after an ordinary fall, in order. */
const LINES = ['WARM-UP.', 'OKAY. NOW I AM AWAKE.', 'SAME PLAN. BETTER TIMING.', 'I AM FINE. THE SHIRT IS NOT.', 'WATCH HIM BLINK. THEN MOVE.', 'NO RUSH. HE IS NOT GOING ANYWHERE.', 'SLIDE. TRUST ME.'];
const IDLE = ['TAKE YOUR TIME.', 'STILL THERE? SO AM I.', 'WE ARE CALLING THIS DISCOVERY.', 'NICE EVENING, ACTUALLY.', 'I CONTAIN MULTITUDES. THEY ARE TIRED.', 'GODOT SAID FIVE MINUTES.'];
const pick = (list, n) => list[n % list.length];
export const afterFall = (n) => pick(LINES, n - 1);
export const whileIdle = (n) => pick(IDLE, n);
/** The third fall and the sixth: the moments he declines to lose. */
export const refuses = (falls) => falls === 3 || falls === 6;

const wait = function* wait(s) { while (s > 0) s -= yield; };

export class Aside {
  constructor(world, falls) {
    this.world = world;
    this.p = world.player;
    this.t = 0;
    this.dark = 0;
    this.face = null;
    this.letters = [];
    this.line = null;
    this.co = falls === 3 ? this.first() : this.second();
    this.co.next();
    setIntensity(0);
    muffle(true);
  }

  update(dt) {
    this.t += dt;
    this.dark = damp(this.dark, 1, 6, dt);
    if (this.face) this.face.t += dt;
    if (this.line) { this.line.t += dt; if (this.line.t > this.line.life) this.line = null; }
    for (const l of this.letters) if (l.loose) { l.vy += 1500 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt; }
    if (this.t > 1.4 && (hit.jump || hit.ok || hit.pause)) return this.finish();
    if (this.co.next(dt).done) return this.finish();
    return undefined;
  }

  say(str, life = 1.7) { this.line = { str, t: 0, life }; }
  *pose(...list) { for (const [name, s, sound] of list) { this.p.frame = name; if (sound) sfx(sound); yield* wait(s); } }

  /** The verdict arrives, one letter at a time. */
  *slam(str) {
    const k = view.w < 860 ? 10 : 13;
    const total = measure(TITLE, k);
    for (const [i, ch] of [...TITLE].entries()) {
      if (i >= str.length) break;
      if (ch === ' ') continue;
      const l = { ch, k, x: view.w / 2 - total / 2 + measure(TITLE.slice(0, i), k) + (i ? k : 0), y: -120, y1: 92, a: 0 };
      this.letters.push(l);
      for (let u = 0; u < 1;) { u += (yield) * 13; l.y = -120 + (l.y1 + 120) * Math.min(1, u * u); }
      sfx('land'); shake(5);
    }
  }

  *first() {
    const { p } = this;
    p.dir = 1;
    yield* this.pose(['down', 0.5]);
    yield* this.slam(TITLE);
    sfx('title');
    shake(12);
    yield* wait(0.9);
    yield* this.pose(['kneel', 0.6], ['kneel2', 0.7]);
    this.say('WHO ORDERED THAT?');
    yield* wait(1.7);
    this.face = { t: 0, name: 'aside0' };
    flash(0.2, '#fff');
    yield* wait(0.7);
    this.face.name = 'asideblink';
    yield* wait(0.12);
    this.face.name = 'aside0';
    this.say('RELAX. YOU STEER. I TAKE THE HITS.', 2.7);
    yield* wait(1.7);
    this.face.name = 'aside';
    yield* wait(1.2);
    this.face = null;
    flash(0.2, '#fff');
    yield* this.pose(['getup', 0.24], ['stand', 0.3], ['dust0', 0.16, 'cuff'], ['dust1', 0.16], ['dust0', 0.16, 'cuff'], ['dust1', 0.16], ['gaze', 0.55], ['flick0', 0.4]);
    this.say('NOT IN THE SPEC.', 1.9);
    yield* this.pose(['flick1', 0.1, 'hit']);
    this.scatter();
    yield* this.pose(['flick1', 0.4], ['stand', 0.7]);
    yield* this.arm();
  }

  *second() {
    this.p.dir = 1;
    yield* this.pose(['down', 0.4]);
    yield* this.slam('GAME OV');
    yield* this.pose(['kneel2', 0.5]);
    this.say("DON'T.", 1.2);
    yield* wait(1);
    // The letters think about it, and leave the way they came
    for (let i = this.letters.length - 1; i >= 0; i--) { const l = this.letters[i]; for (let u = 0; u < 1;) { u += (yield) * 9; l.y = l.y1 - (l.y1 + 140) * ease(u); } sfx('ui'); }
    yield* this.pose(['getup', 0.2], ['stand', 0.2], ['hair', 0.3], ['hair2', 0.45]);
    this.say('WE TALKED ABOUT THIS.', 1.6);
    yield* wait(0.8);
    yield* this.arm();
  }

  scatter() {
    shake(14);
    sfx('boom');
    flash(0.25, '#ffe0a0');
    this.letters.forEach((l, i) => Object.assign(l, { loose: true, vx: rand(-60, 60) + (i - 4) * 46, vy: -rand(180, 460), va: rand(-5, 5) }));
  }

  /** Something better than what he had falls out of the dark. */
  *arm() {
    this.glint = 0;
    for (let u = 0; u < 1;) { u += (yield) * 4; this.glint = Math.min(1, u); }
    this.glint = null;
    this.p.frame = 'catch';
    sfx('clink');
    sparks(this.p.x + 20, this.p.y - 190, 10);
    yield* wait(0.35);
  }

  finish() {
    const { p, world } = this;
    Object.assign(p, { dead: 0, hp: FULL, inv: 4, stun: 0, vx: 0, vy: 0, weapon: 'ship', ammo: WEAPONS.ship.time, idle: 0, habit: null });
    world.danger.length = 0;
    world.aside = null;
    ring(p.x, p.y - 6, 150, '#ffe0a0');
    dust(p.x, p.y, 10, { v: 170 });
    sfx('win');
    muffle(false);
    setIntensity(world.bossOn || world.gate ? 2 : 1);
  }

  /** Over the world: the lights go down on everybody else. */
  draw() {
    if (this.face) { drawFace({ layers: [null, null, { img: this.world.art.layers[2] }], rain() {} }, this.world.art.face, this.face.name, this.face.t, { x: 0.5 }); return; }
    g.fillStyle = `rgba(4,5,12,${0.8 * this.dark})`;
    g.fillRect(0, 0, view.w, VH);
    const x = this.p.x - cam.x;
    const y = this.p.y - cam.y;
    glow(g, x, y - 80, 190, '#ffd9a0', 0.28 * this.dark);
    this.p.draw(g);
    if (this.glint !== null && this.glint !== undefined) glow(g, x + 22, (y - 196) * this.glint, 44, '#cfe8ff', 1);
  }

  hud() {
    if (!this.face) for (const l of this.letters) {
      if (l.y > VH + 80) continue;
      og.save();
      og.translate(l.x + l.k * 2.5, l.y + l.k * 3.5);
      og.rotate(l.a);
      text(og, l.ch, -l.k * 2.5, -l.k * 3.5, { k: l.k, c: '#e8322a', shadow: '#2a0508' });
      og.restore();
    }
    if (this.line) { const l = this.line; if (this.face) caption(l); else bubble(l.str, this.p, clamp(l.t * 9) * clamp((l.life - l.t) * 7)); }
  }
}

function caption({ str, t, life }) {
  const k = view.w < 860 ? 2 : 3;
  text(og, str, view.w / 2, VH - 74, { k, align: 'center', c: '#fff', shadow: '#05060b', alpha: clamp(t * 6) * clamp((life - t) * 5) });
}

/** Speech, in a small black box with a tail. */
export function bubble(str, who, a = 1) {
  const z = cam.zoom;
  const w = measure(str, 2) + 24;
  const px = (who.x - cam.x - (cam.fx ?? view.w / 2)) * z + view.w / 2;
  const x = Math.round(clamp(z > 1.01 ? px : who.x - cam.x, w / 2 + 14, view.w - w / 2 - 14));
  const y = Math.round(Math.max(66, who.y - cam.y - 226));
  og.globalAlpha = a;
  og.fillStyle = '#05060b';
  og.fillRect(x - Math.round(w / 2), y, w, 30);
  for (let i = 0; i < 6; i++) og.fillRect(x - 6 + i, y + 30 + i, 12 - i * 2, 1);
  og.fillStyle = '#f0b83c';
  og.fillRect(x - Math.round(w / 2), y, w, 2);
  og.globalAlpha = 1;
  text(og, str, x, y + 9, { k: 2, align: 'center', c: '#f4efe2', alpha: a });
}
