#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');

const STORY = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const OUT = path.resolve(STORY, '../../../output_video/big_brother/999_02-dec-26_nobody_sat_lunch/Cover.jpg');
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8' };
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(STORY, 'qa', 'thumb', urlPath === '/' ? 'index.html' : urlPath);
  if (urlPath.includes('big_brother_rig.js')) filePath = path.join(STORY, 'big_brother_rig.js');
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
await page.screenshot({ path: OUT, type: 'jpeg', quality: 92 });
await browser.close();
server.close();
console.log('Saved Cover:', OUT);
