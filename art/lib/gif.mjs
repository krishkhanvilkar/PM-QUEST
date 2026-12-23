// Small animated GIF writer. Frames are Img-like {w,h,px}; colours are snapped to one shared table.
import { writeFileSync } from 'fs';

export function gif(path, frames, delay = 6, k = 1) {
  const w = frames[0].w * k;
  const h = frames[0].h * k;
  const count = new Map();
  for (const f of frames) for (let i = 0; i < f.px.length; i += 4) { const c = (f.px[i] << 16) | (f.px[i + 1] << 8) | f.px[i + 2]; count.set(c, (count.get(c) || 0) + 1); }
  const table = [...count].sort((a, b) => b[1] - a[1]).slice(0, 256).map((e) => e[0]);
  const index = new Map(table.map((c, i) => [c, i]));
  const near = (c) => {
    let q = index.get(c);
    if (q !== undefined) return q;
    let bd = 1e9;
    table.forEach((t, i) => { const d = ((t >> 16) - (c >> 16)) ** 2 + (((t >> 8) & 255) - ((c >> 8) & 255)) ** 2 + ((t & 255) - (c & 255)) ** 2; if (d < bd) { bd = d; q = i; } });
    index.set(c, q);
    return q;
  };
  const out = [Buffer.from('GIF89a'), Buffer.from([w & 255, w >> 8, h & 255, h >> 8, 0xf7, 0, 0])];
  const pal = Buffer.alloc(768);
  table.forEach((c, i) => { pal[i * 3] = c >> 16; pal[i * 3 + 1] = (c >> 8) & 255; pal[i * 3 + 2] = c & 255; });
  out.push(pal, Buffer.from([0x21, 0xff, 11]), Buffer.from('NETSCAPE2.0'), Buffer.from([3, 1, 0, 0, 0]));
  for (const f of frames) {
    const idx = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (Math.floor(y / k) * f.w + Math.floor(x / k)) * 4; idx[y * w + x] = near((f.px[i] << 16) | (f.px[i + 1] << 8) | f.px[i + 2]); }
    out.push(Buffer.from([0x21, 0xf9, 4, 4, delay & 255, delay >> 8, 0, 0, 0x2c, 0, 0, 0, 0, w & 255, w >> 8, h & 255, h >> 8, 0, 8]), lzw(idx), Buffer.from([0]));
  }
  out.push(Buffer.from([0x3b]));
  writeFileSync(path, Buffer.concat(out));
}

function lzw(idx) {
  const bytes = [];
  let acc = 0;
  let bits = 0;
  let size = 9;
  let dict = new Map();
  let next = 258;
  const put = (c) => { acc |= c << bits; bits += size; while (bits >= 8) { bytes.push(acc & 255); acc >>>= 8; bits -= 8; } };
  put(256);
  let cur = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const key = cur * 256 + idx[i];
    const hit = dict.get(key);
    if (hit !== undefined) { cur = hit; continue; }
    put(cur);
    if (next < 4096) { dict.set(key, next++); if (next - 1 === 1 << size && size < 12) size++; } else { put(256); dict = new Map(); next = 258; size = 9; }
    cur = idx[i];
  }
  put(cur);
  put(257);
  if (bits) bytes.push(acc & 255);
  const parts = [];
  for (let i = 0; i < bytes.length; i += 255) { const c = bytes.slice(i, i + 255); parts.push(Buffer.from([c.length, ...c])); }
  return Buffer.concat(parts);
}
