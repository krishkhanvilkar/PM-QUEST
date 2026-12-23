// What a phone needs to treat the game as an app: home screen icons, drawn from the same face as the title.
// Needs Playwright with Chromium: PLAYWRIGHT=file:///path/to/playwright/index.mjs node art/build-app.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
const face = `data:image/png;base64,${readFileSync('assets/night/face.png', 'base64')}`;
const frame = JSON.parse(readFileSync('assets/night/face.json', 'utf8')).suit;
mkdirSync('assets/app', { recursive: true });

/** `room` is how much of the square he may fill: phones that cut icons into circles need more air round him. */
async function icon(name, size, room) {
  const data = await page.evaluate(async ([src, f, size, room]) => {
    const im = new Image(); im.src = src; await im.decode();
    const N = 128; // drawn small, so the icon has honest pixels at every size
    const small = Object.assign(document.createElement('canvas'), { width: N, height: N }); const g = small.getContext('2d');
    const bands = ['#0a0c1c', '#11132a', '#1b1a3a', '#2a2048', '#402852', '#5c3152'];
    bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.floor((i * N) / bands.length), N, N); });
    for (let y = -46; y <= 46; y++) { const w = Math.round(Math.sqrt(46 * 46 - y * y)); g.fillStyle = y < -8 ? '#ffd672' : y < 20 ? '#f0b83c' : '#d8932e'; g.fillRect(70 - w, 54 + y, w * 2, 1); }
    const c = Object.assign(document.createElement('canvas'), { width: size, height: size }); const k = c.getContext('2d');
    k.imageSmoothingEnabled = false; k.drawImage(small, 0, 0, size, size);
    const [u, v, w, h] = f; const s = (size * room) / h;
    k.imageSmoothingEnabled = s < 1; k.imageSmoothingQuality = 'high';
    k.drawImage(im, u, v, w, h, size * 0.5 - w * s * 0.5, size - h * s, w * s, h * s);
    return c.toDataURL('image/png');
  }, [face, frame, size, room]);
  writeFileSync(`assets/app/${name}.png`, Buffer.from(data.split(',')[1], 'base64'));
}
await Promise.all([icon('icon-192', 192, 0.96), icon('icon-512', 512, 0.96), icon('maskable-512', 512, 0.8), icon('apple-180', 180, 0.96)]);
await browser.close();
