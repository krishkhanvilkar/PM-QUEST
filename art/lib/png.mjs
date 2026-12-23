// Minimal PNG writer: palette output when an image has 256 colours or fewer, RGBA otherwise.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function buildPalette(px, count) {
  const map = new Map();
  const index = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const a = px[i * 4 + 3];
    const key = a === 0 ? 0 : ((px[i * 4] << 24) | (px[i * 4 + 1] << 16) | (px[i * 4 + 2] << 8) | a) >>> 0;
    let id = map.get(key);
    if (id === undefined) {
      if (map.size === 256) return null;
      id = map.size;
      map.set(key, id);
    }
    index[i] = id;
  }
  return { colours: [...map.keys()], index };
}

export function encodePNG(w, h, px) {
  const pal = buildPalette(px, w * h);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  head[9] = pal ? 3 : 6;
  const chunks = [chunk('IHDR', head)];
  const bpp = pal ? 1 : 4;
  const raw = Buffer.alloc((w * bpp + 1) * h);
  if (pal) {
    const plte = Buffer.alloc(pal.colours.length * 3);
    const trns = Buffer.alloc(pal.colours.length);
    pal.colours.forEach((k, i) => {
      plte[i * 3] = k >>> 24;
      plte[i * 3 + 1] = (k >>> 16) & 255;
      plte[i * 3 + 2] = (k >>> 8) & 255;
      trns[i] = k & 255;
    });
    chunks.push(chunk('PLTE', plte), chunk('tRNS', trns));
    for (let y = 0; y < h; y++) raw.set(pal.index.subarray(y * w, y * w + w), y * (w + 1) + 1);
  } else {
    // Sub filter: cheap and good enough for the few full-colour sheets
    for (let y = 0; y < h; y++) {
      const o = y * (w * 4 + 1);
      raw[o] = 1;
      for (let x = 0; x < w * 4; x++) {
        const i = y * w * 4 + x;
        raw[o + 1 + x] = (px[i] - (x >= 4 ? px[i - 4] : 0)) & 255;
      }
    }
  }
  chunks.push(chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ...chunks]);
}

export function savePNG(path, img) {
  mkdirSync(dirname(path), { recursive: true });
  const buf = encodePNG(img.w, img.h, img.px);
  writeFileSync(path, buf);
  return buf.length;
}
