#!/usr/bin/env node
/**
 * Render 'The Transistor Who Stopped Working' (Story 990)
 * --stills [t1,t2,...] | --video   (native 1920x1080, 60 fps, Metal GPU)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WS = path.resolve(ROOT, '../../..');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(WS, 'skills/lemo-opuscar/node_modules/playwright-core'));

const OUT_DIR = path.join(ROOT, 'out');
const STILLS_DIR = path.join(ROOT, 'qa', 'stills');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(STILLS_DIR, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
let pageErrors = 0;
page.on('pageerror', e => { pageErrors++; console.error('PAGE ERROR:', e.message); });
page.on('console', m => { if (m.type() === 'error') console.error('console.error:', m.text()); });
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);
const stage = await page.$('#stage');

const mode = process.argv[2] || '--stills';
if (mode === '--stills') {
  const defaultTimes = await page.evaluate(() => window.DEFAULT_STILLS || [0, 8, 22, 42, 65, 92, 118, 138, 155]);
  const times = process.argv[3] ? process.argv[3].split(',').map(Number) : defaultTimes;
  for (const t of times) {
    await page.evaluate(tt => window.render(tt), t);
    const out = path.join(STILLS_DIR, `t_${t.toFixed(2)}.jpg`);
    await stage.screenshot({ path: out, type: 'jpeg', quality: 90 });
    console.log('still', path.basename(out));
  }
} else if (mode === '--video') {
  const FPS = 60, total = Math.round(DUR * FPS);
  const outMp4 = path.join(OUT_DIR, 'picture.mp4');
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-tune', 'grain',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate(tt => window.render(tt), f / FPS);
    const buf = await stage.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${total} (${((f / total) * 100).toFixed(1)}%)  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  console.log(`video done: ${outMp4} (pageErrors=${pageErrors})`);
}
await browser.close();
server.close();
if (pageErrors > 0) process.exit(1);
