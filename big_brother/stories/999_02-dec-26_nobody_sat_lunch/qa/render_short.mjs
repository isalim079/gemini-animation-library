#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
};
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); return res.end(); }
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

const timings = JSON.parse(fs.readFileSync(path.join(ROOT, 'voice_timings.json'), 'utf8'));
await page.evaluate(async (t) => {
  window.setTimings(t);
  await window.loadAssets();
}, timings);

const mode = process.argv[2] || '--stills';
if (mode === '--stills') {
  const stamps = [0.00, 4.20, 7.00, 10.50, 13.20, 16.40, 21.20, 25.40, 30.00, 34.50, 38.40];
  for (const ts of stamps) {
    await page.evaluate((t) => window.renderAtTime(t), ts);
    const out = path.join(STILLS_DIR, `t_${ts.toFixed(2)}.jpg`);
    await page.screenshot({ path: out, type: 'jpeg', quality: 92 });
    console.log('Saved still:', path.basename(out));
  }
} else if (mode === '--video') {
  const totalFrames = timings.total_frames;
  const fps = timings.fps;
  const outMp4 = path.join(OUT_DIR, 'picture.mp4');
  const ff = spawn('ffmpeg', [
    '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(fps), '-i', 'pipe:0',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', '-movflags', '+faststart',
    outMp4,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps;
    await page.evaluate((ts) => window.renderAtTime(ts), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 180 === 0) console.log(`Frame ${f}/${totalFrames} (${t.toFixed(2)}s)`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  console.log('Rendered video:', outMp4);
}

await browser.close();
server.close();
