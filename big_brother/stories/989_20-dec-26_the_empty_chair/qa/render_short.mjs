#!/usr/bin/env node
/**
 * Render Big Brother 990 (Father's Shoes):
 *   --stills [t1,t2,...] | --video (captioned 60 fps) | --clean (clean picture 60 fps)
 * Serves /three/ directly from skills/lemo-opuscar/node_modules/three (no copied three/ dir).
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
const THREE_DIR = path.join(WS, 'skills', 'lemo-opuscar', 'node_modules', 'three');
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
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
});

const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
let pageErrors = 0;
page.on('pageerror', (e) => { pageErrors++; console.error('PAGE ERROR:', e.message); });
page.on('console', (m) => { if (m.type() === 'error') console.error('console.error:', m.text()); });

await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);
const FPS = await page.evaluate(() => window.FPS || 60);
const SHOTS = await page.evaluate(() => window.SHOTS || []);
const stage = await page.$('#stage');

const mode = process.argv[2] || '--stills';
if (mode === '--stills') {
  let times;
  if (process.argv[3]) {
    times = process.argv[3].split(',').map(Number);
  } else {
    // Auto-sample start + middle of every shot (24 stills across 12 shots)
    times = [];
    for (const s of SHOTS) {
      times.push(Number((s.t0 + 0.35).toFixed(2)));
      times.push(Number(((s.t0 + s.t1) * 0.5).toFixed(2)));
    }
  }
  for (const t of times) {
    await page.evaluate((tt) => window.render(tt, true), t);
    const out = path.join(STILLS_DIR, `t_${t.toFixed(2).padStart(6, '0')}.jpg`);
    await stage.screenshot({ path: out, type: 'jpeg', quality: 92 });
    console.log('still', path.basename(out));
  }
} else if (mode === '--video' || mode === '--clean') {
  const showCaps = mode === '--video';
  const OUT_FPS = 30;
  const total = Math.round(DUR * OUT_FPS);
  const outMp4 = path.join(OUT_DIR, showCaps ? 'picture.mp4' : 'picture_clean.mp4');
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(OUT_FPS), '-i', '-',
      '-vf', 'noise=alls=4:allf=t+u',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
      '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
      '-movflags', '+faststart', outMp4,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate(([tt, sc]) => window.render(tt, sc), [f / OUT_FPS, showCaps]);
    const buf = await stage.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`${mode} frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  console.log('video done', outMp4, 'pageErrors=', pageErrors);
}
await browser.close();
server.close();
if (pageErrors > 0) process.exit(1);
