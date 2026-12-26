#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WS = path.resolve(ROOT, '../../..');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(WS, 'skills/lemo-opuscar/node_modules/playwright-core'));
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`, { waitUntil: 'networkidle' });
await p.waitForFunction(() => window.READY === true, { timeout: 60000 });
const t = process.argv[2] ? Number(process.argv[2]) : null;
await p.evaluate(tt => window.renderCover(tt), t);
const out = process.argv[3] || path.join(ROOT, 'qa', 'Cover.jpg');
await (await p.$('#stage')).screenshot({ path: out, type: 'jpeg', quality: 93 });
console.log('cover', out);
await b.close();
srv.close();
