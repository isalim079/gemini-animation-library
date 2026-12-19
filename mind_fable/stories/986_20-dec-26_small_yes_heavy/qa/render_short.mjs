#!/usr/bin/env node
/**
 * Render MindFable Short 986: --stills [t1,t2,...] | --video  (1:1 native 1080x1920, 60 fps)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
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

const THREE_DIR = path.join(WS, 'skills', 'lemo-opuscar', 'node_modules', 'three');
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const filePath = rel.startsWith('three/')
    ? path.join(THREE_DIR, rel.slice('three/'.length))
    : path.join(ROOT, rel);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    console.error('404:', urlPath);
    res.writeHead(404);
    return res.end('nf');
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));
const isWin = process.platform === 'win32';
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: isWin
    ? ['--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage']
    : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
});

const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
let pageErrors = 0;
page.on('pageerror', (e) => {
  pageErrors++;
  console.error('PAGE ERROR:', e.message);
});
page.on('console', (m) => {
  if (m.type() === 'error') console.error('console.error:', m.text());
});

await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);
const stage = await page.$('#stage');

const mode = process.argv[2] || '--stills';
if (mode === '--stills') {
  const defaultTimes =
    '0.00,0.50,0.95,1.02,1.20,2.90,3.20,5.00,6.90,8.20,10.40,11.00,12.20,13.20,14.20,15.60,16.60,17.40,19.00,20.40,21.50,22.60,23.60,24.60,26.80,29.60,30.60,31.80,33.40,35.20,37.00,39.00,40.30,41.40,43.20,45.00,47.60,49.40,51.20,54.00,56.60,57.60,58.80,59.60,59.98';
  const times = (process.argv[3] || defaultTimes).split(',').map(Number);
  for (const t of times) {
    await page.evaluate((tt) => window.render(tt), t);
    const out = path.join(STILLS_DIR, `t_${t.toFixed(2).padStart(5, '0')}.jpg`);
    await stage.screenshot({ path: out, type: 'jpeg', quality: 92 });
    console.log('still', path.basename(out));
  }
} else if (mode === '--video') {
  const FPS = 60;
  const total = Math.round(DUR * FPS);
  const outMp4 = path.join(OUT_DIR, 'picture.mp4');
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-tune', 'grain',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate((tt) => window.render(tt), f / FPS);
    const buf = await stage.screenshot({ type: 'jpeg', quality: 96 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 120 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  console.log('video done', outMp4, 'pageErrors=', pageErrors);
}
await browser.close();
server.close();
if (pageErrors > 0) process.exit(1);
