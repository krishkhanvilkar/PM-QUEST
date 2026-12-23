// The first screen. The city is already busy; he is already waiting.
import { cam, view, VH, og, g } from '../core/view.js';
import { text } from '../core/text.js';
import { play } from '../core/audio.js';
import { ease } from '../core/util.js';
import { Scene } from './set.js';

export class Title extends Scene {
  constructor(shared, art) {
    super(shared, art.layers, { cameos: ['duel', 'regent', 'swinger', 'home', 'cycle', 'kaiju', 'saucer', 'taxis', 'bombers', 'code', 'incursion', 'portal', 'train', 'timecar', 'lightning'], end() {} });
    this.art = art;
    this.title = true;
    this.skip = false;
    cam.tbars = 0;
    cam.bars = 0;
    cam.x = 200;
    play('night', 1);
    this.director.wait = 0;
    this.begin((function* idle() { for (;;) yield; })());
  }

  tick(dt) { cam.x += dt * 16; cam.fade = Math.max(0, cam.fade - dt * 1.6); }

  draw() {
    for (let i = 0; i < 3; i++) this.paint(i);
    const k = g.createLinearGradient(0, 0, view.w, 0);
    k.addColorStop(0, 'rgba(5,6,14,.72)');
    k.addColorStop(0.6, 'rgba(5,6,14,.18)');
    k.addColorStop(1, 'rgba(5,6,14,.3)');
    g.fillStyle = k;
    g.fillRect(0, 0, view.w, VH);
    const b = this.t % 5.2;
    const look = b > 4.9 && b < 5.03 ? 'blink' : this.t % 11 > 8 ? 'smirk' : 'suit';
    const x = Math.round(view.w * (view.w < 860 ? 0.72 : 0.71));
    this.fx();
    this.art.face.draw(g, look, x + (1 - ease(this.t * 0.8)) * 60, VH + 4 + Math.round(Math.sin(this.t * 1.5) * 2));
    this.rain({ heavy: 0.8, floor: null });
  }

  hud() {
    const x = Math.round(view.w * 0.065);
    const k = view.w < 860 ? 7 : 9;
    const y = Math.round(VH * (view.w < 860 ? 0.13 : 0.12));
    text(og, 'COLD', x, y, { k, c: '#fff', shadow: '#05060b' });
    text(og, 'START', x, y + k * 9, { k, c: '#f0b83c', shadow: '#05060b' });
    text(og, 'A founder story you can play. By Krish Khanvilkar', x + 2, y + k * 19, { k: 2, c: '#e6e0d2', shadow: '#05060b' });
  }
}
