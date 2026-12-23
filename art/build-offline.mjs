// Writes the list of files, with fingerprints, that sw.js keeps for offline play. `--check` only reports.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const SKIP = new Set(['assets/social.png', 'assets/icon.png']); // for link previews and tabs, not for playing
const TEXT = /\.(html|css|js|json|webmanifest)$/;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${dir}/${f.name}`) : `${dir}/${f.name}`));
/** As git publishes it: text always has Unix line ends, whatever this computer uses. */
const bytes = (path) => { const b = readFileSync(path); return TEXT.test(path) ? Buffer.from(b.toString('utf8').replaceAll('\r\n', '\n')) : b; };
const files = ['index.html', 'style.css', 'manifest.webmanifest', ...walk('src'), ...walk('assets')].filter((p) => !SKIP.has(p)).sort();
const list = Object.fromEntries(files.map((p) => [p, createHash('sha256').update(bytes(p)).digest('base64')]));

const before = readFileSync('sw.js', 'utf8').replaceAll('\r\n', '\n');
const after = before.replace(/^const FILES = .*$/m, () => `const FILES = ${JSON.stringify(list)}; // generated`);
if (process.argv.includes('--check')) {
  if (after !== before) { console.error('sw.js is out of date. Run: node art/build-offline.mjs'); process.exit(1); }
  console.log(`sw.js matches all ${files.length} files`);
} else { writeFileSync('sw.js', after); console.log(`${files.length} files listed in sw.js`); }
