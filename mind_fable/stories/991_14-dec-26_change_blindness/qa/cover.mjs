#!/usr/bin/env node
// Cover.jpg (1080x1920): Frame 0 late-night diner booth (Zico propping eyes open, Leo 3 fingers)
// with crisp hook text inside safe bands (y 480-1460 / top hook band).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };

const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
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
await page.evaluate(() => {
  window.render(0.05);
  const cap = document.getElementById('cap');
  if (cap) cap.innerHTML = '';
  const hook = document.getElementById('hook');
  if (hook) {
    hook.style.display = 'block';
    hook.style.top = '490px';
    hook.innerHTML =
      `<span class="l" style="font-size:84px;line-height:94px"><span class="k">3 THINGS</span> CHANGE.</span>` +
      `<span class="sub" style="font-size:74px;line-height:84px">DON'T BLINK.</span>`;
  }
});
await (await page.$('#stage')).screenshot({ path: path.join(ROOT, 'qa', 'Cover.jpg'), type: 'jpeg', quality: 93 });
await browser.close();
server.close();
console.log('cover written');
process.exit(0);
