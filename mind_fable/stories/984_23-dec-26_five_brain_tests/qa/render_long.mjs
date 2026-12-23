#!/usr/bin/env node
/**
 * Render MindFable Long-Form Pilot (1920x1080, 30 fps, Metal GPU):
 *   node qa/render_long.mjs --stills 0,10,20,...
 *   node qa/render_long.mjs --cover
 *   node qa/render_long.mjs --video [--start-frame 0 --end-frame 1000 --out out/chunk_0.mp4]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WS = path.resolve(ROOT, '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(WS, 'skills', 'lemo-opuscar', 'node_modules', 'playwright-core'));

const OUT_DIR = path.join(ROOT, 'out');
const STILLS_DIR = path.join(ROOT, 'qa', 'stills');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(STILLS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
};

const args = process.argv.slice(2);
const getArg = (flag, def = null) => {
  const i = args.indexOf(flag);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    return res.end('nf');
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
let pageErrors = 0;
page.on('pageerror', (e) => { pageErrors++; console.error('PAGE ERROR:', e.message); });
page.on('console', (m) => {
  if (m.type() === 'error') console.error('console.error:', m.text());
});
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);
const FPS = await page.evaluate(() => window.FPS || 30);
const stage = await page.$('#stage');

if (args.includes('--cover')) {
  await page.evaluate(() => window.renderCover());
  const out = path.join(ROOT, 'qa', 'Cover.jpg');
  await stage.screenshot({ path: out, type: 'jpeg', quality: 94 });
  console.log('cover written:', out);
} else if (args.includes('--stills')) {
  const listStr = getArg('--stills', '0,5,15,30,60,120,180,240,300,350');
  const times = listStr.split(',').map(Number);
  for (const t of times) {
    await page.evaluate((tt) => window.render(tt), t);
    const out = path.join(STILLS_DIR, `t_${t.toFixed(2).padStart(6, '0')}.jpg`);
    await stage.screenshot({ path: out, type: 'jpeg', quality: 90 });
    console.log('still', path.basename(out));
  }
} else if (args.includes('--video')) {
  const totalAll = Math.round(DUR * FPS);
  const fStart = Number(getArg('--start-frame', '0'));
  const fEnd = Math.min(totalAll, Number(getArg('--end-frame', String(totalAll))));
  const outMp4 = path.resolve(ROOT, getArg('--out', 'out/picture.mp4'));
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const t0 = Date.now();
  const count = fEnd - fStart;
  for (let f = fStart; f < fEnd; f++) {
    await page.evaluate((tt) => window.render(tt), f / FPS);
    const buf = await stage.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - fStart) % 150 === 0) {
      const done = f - fStart;
      const el = (Date.now() - t0) / 1000;
      const rate = done / Math.max(0.1, el);
      console.log(`[${path.basename(outMp4)}] ${done}/${count} (${rate.toFixed(1)} fps, ${el.toFixed(0)}s)`);
    }
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  console.log('chunk done', path.basename(outMp4), 'frames=', count, 'pageErrors=', pageErrors);
}

await browser.close();
server.close();
if (pageErrors > 0) process.exit(1);
