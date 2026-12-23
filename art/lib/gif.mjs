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

/** 255 colours for a set of frames: split the widest box of colours until there are enough. */
function medianCut(frames, size) {
  const count = new Map();
  for (const f of frames) for (let i = 0; i < f.px.length; i += 4) { const c = ((f.px[i] >> 2) << 12) | ((f.px[i + 1] >> 2) << 6) | (f.px[i + 2] >> 2); count.set(c, (count.get(c) || 0) + 1); }
  const box = (list) => {
    const lo = [63, 63, 63]; const hi = [0, 0, 0]; let n = 0;
    for (const [c, k] of list) { n += k; for (let a = 0; a < 3; a++) { const v = (c >> (12 - a * 6)) & 63; lo[a] = Math.min(lo[a], v); hi[a] = Math.max(hi[a], v); } }
    const span = hi.map((v, a) => v - lo[a]); const axis = span.indexOf(Math.max(...span));
    return { list, axis, score: span[axis] * Math.sqrt(n), n };
  };
  const boxes = [box([...count])];
  while (boxes.length < size) {
    boxes.sort((a, b) => b.score - a.score);
    const b = boxes[0];
    if (b.list.length < 2 || !b.score) break;
    const at = (e) => (e[0] >> (12 - b.axis * 6)) & 63;
    b.list.sort((x, y) => at(x) - at(y));
    let sum = 0; let i = 0;
    while (i < b.list.length - 1 && sum < b.n / 2) sum += b.list[i++][1];
    boxes.splice(0, 1, box(b.list.slice(0, Math.max(1, i))), box(b.list.slice(Math.max(1, i))));
  }
  const table = []; const index = new Map();
  boxes.forEach((b, q) => {
    const s = [0, 0, 0];
    for (const [c, k] of b.list) { index.set(c, q); for (let a = 0; a < 3; a++) s[a] += ((c >> (12 - a * 6)) & 63) * k; }
    table.push(s.map((v) => Math.min(255, Math.round((v / b.n) * 4 + 2))));
  });
  return { table, index };
}

/** A longer film: every clip gets its own palette, and only pixels that change are stored. */
export function film(path, clips, delay = 9) {
  const { w, h } = clips[0][0];
  const size = [w & 255, w >> 8, h & 255, h >> 8];
  const out = [Buffer.from('GIF89a'), Buffer.from([...size, 0x70, 0, 0, 0x21, 0xff, 11]), Buffer.from('NETSCAPE2.0'), Buffer.from([3, 1, 0, 0, 0])];
  for (const frames of clips) {
    const { table, index } = medianCut(frames, 255);
    const pal = Buffer.alloc(768);
    table.forEach((c, i) => pal.set(c, i * 3));
    let last = null;
    for (const f of frames) {
      const full = new Uint8Array(w * h);
      for (let i = 0; i < full.length; i++) full[i] = index.get(((f.px[i * 4] >> 2) << 12) | ((f.px[i * 4 + 1] >> 2) << 6) | (f.px[i * 4 + 2] >> 2));
      const idx = last ? full.map((v, i) => (v === last[i] ? 255 : v)) : full;
      last = full;
      out.push(Buffer.from([0x21, 0xf9, 4, 5, delay & 255, delay >> 8, 255, 0, 0x2c, 0, 0, 0, 0, ...size, 0x87]), pal, Buffer.from([8]), lzw(idx), Buffer.from([0]));
    }
  }
  out.push(Buffer.from([0x3b]));
  writeFileSync(path, Buffer.concat(out));
}
