#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');

const STORY = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const OUT = path.resolve(STORY, '../../../output_video/big_brother/998_02-dec-26_tip_bigger_than_bill/Cover.jpg');
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(STORY, 'qa', 'thumb', urlPath === '/' ? 'index.html' : urlPath);
  if (urlPath.startsWith('/art/')) filePath = path.join(STORY, urlPath.slice(1));
  if (!fs.existsSync(filePath)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920, deviceScaleFactor: 1 } });
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.THUMB_READY === true, { timeout: 10000 });
await page.screenshot({ path: OUT, type: 'jpeg', quality: 92 });
await browser.close();
server.close();
console.log('Saved Cover:', OUT);