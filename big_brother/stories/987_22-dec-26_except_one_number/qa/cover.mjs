#!/usr/bin/env node
// Export Cover_Vertical.jpg (1080x1920) & Cover_Horizontal.jpg (1920x1080)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WS = path.resolve(ROOT, '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(WS, 'skills', 'lemo-opuscar', 'node_modules', 'playwright-core'));
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };

const server = http.createServer((q, r) => {
  const u = decodeURIComponent((q.url || '/').split('?')[0]);
  const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
await page.evaluate(() => window.renderCover('vertical'));
await (await page.$('#stage')).screenshot({ path: path.join(ROOT, 'qa', 'Cover_Vertical.jpg'), type: 'jpeg', quality: 94 });
await browser.close();
server.close();
console.log('Cover_Vertical.jpg written');
process.exit(0);
