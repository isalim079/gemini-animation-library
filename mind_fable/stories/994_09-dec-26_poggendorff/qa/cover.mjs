#!/usr/bin/env node
// Cover.jpg (1080x1920): Shot 2 pointing composition at T = 2.55 (Zico pointing at road split by fence, A low / B high),
// hook text "A OR B?" in the y 480–1460 safe band.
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
  window.render(2.55);
  const caps = document.getElementById('caps');
  if (caps) {
    caps.innerHTML =
      `<div style="position:absolute;left:40px;width:1000px;top:1275px;text-align:center;font-family:Nunito;font-weight:900;font-size:132px;line-height:136px;letter-spacing:-1px;color:#FFFFFF;-webkit-text-stroke:18px #151820;paint-order:stroke fill;text-shadow:0 12px 32px rgba(10,12,18,0.65)">` +
      `<span style="color:#FFC400">A</span> OR <span style="color:#FFC400">B?</span></div>`;
  }
});
await (await page.$('#stage')).screenshot({ path: path.join(ROOT, 'qa', 'Cover.jpg'), type: 'jpeg', quality: 93 });
await browser.close();
server.close();
console.log('cover written');
process.exit(0);
