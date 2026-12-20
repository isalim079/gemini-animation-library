#!/usr/bin/env node
// Renders BOTH Vertical Cover (1080x1920) and Horizontal Cover (1280x720) per §10.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const WS = path.resolve(ROOT, '..', '..', '..');
const THREE_DIR = path.join(WS, 'skills', 'lemo-opuscar', 'node_modules', 'three');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(WS, 'skills', 'lemo-opuscar', 'node_modules', 'playwright-core'));

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const cleanUrl = decodeURIComponent((q.url || '/').split('?')[0]);
  const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
  const f = rel.startsWith('three/') ? path.join(THREE_DIR, rel.slice('three/'.length)) : path.join(ROOT, rel);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));
const browser = await chromium.launch({ executablePath, headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });

// 1. Vertical cover (1080x1920, "FATHER'S SHOES" small at bottom)
await page.evaluate(() => window.renderCover('vertical'));
await (await page.$('#stage')).screenshot({ path: path.join(ROOT, 'qa', 'Cover_Vertical.jpg'), type: 'jpeg', quality: 93 });
console.log('wrote qa/Cover_Vertical.jpg');

// 2. Horizontal cover (1280x720, no text in image per §10 prompt)
await page.setViewportSize({ width: 1280, height: 720 });
await page.evaluate(() => window.renderCover('horizontal'));
await (await page.$('#stage')).screenshot({ path: path.join(ROOT, 'qa', 'Cover_Horizontal.jpg'), type: 'jpeg', quality: 93 });
console.log('wrote qa/Cover_Horizontal.jpg');

await browser.close();
server.close();
process.exit(0);
