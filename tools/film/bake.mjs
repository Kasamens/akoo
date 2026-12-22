// Turns tools/film/sculpt.js into shared/film/akoo.bin. Uses the smoke test's Playwright and your installed Chrome:
//   npm --prefix tools/test install   (once)
//   node tools/film/bake.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.join(ROOT, 'tools/test/'))('playwright-core');
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage();
p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await p.setContent('<!doctype html>');
for (const f of ['shared/vendor/three.min.js', 'tools/film/sculpt.js']) await p.addScriptTag({ content: fs.readFileSync(path.join(ROOT, f), 'utf8') });
const b64 = await p.evaluate(() => { const u = window.SCULPT(); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); });
const out = path.join(ROOT, 'shared/film/akoo.bin'); fs.writeFileSync(out, Buffer.from(b64, 'base64'));
console.log(`shared/film/akoo.bin: ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
await b.close();
