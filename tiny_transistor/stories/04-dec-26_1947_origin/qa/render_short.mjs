#!/usr/bin/env node
/**
 * Render HTML5 Canvas animation from index.html to stills (--stills) or 60fps MP4 (--video).
 */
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
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    return res.end('Not found');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/index.html`;

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 15000 });
const DUR = await page.evaluate(() => window.DUR);

const mode = process.argv[2] || '--stills';

if (mode === '--stills') {
  const times = [0.00, 4.45, 7.60, 10.60, 13.45, 15.60, 19.50, 22.90, 23.90, 24.90, 25.90, 27.10, 30.80];
  for (const t of times) {
    await page.evaluate(tt => window.render(tt), t);
    const outPath = path.join(STILLS_DIR, `t_${t.toFixed(2)}.jpg`);
    await page.screenshot({ path: outPath, type: 'jpeg', quality: 92 });
    console.log('Saved still:', path.basename(outPath));
  }
} else if (mode === '--video') {
  const FPS = 60;
  const totalFrames = Math.round(DUR * FPS);
  const outMp4 = path.join(OUT_DIR, 'picture.mp4');
  const ff = spawn('ffmpeg', [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(FPS),
    '-i', '-',
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '16',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outMp4,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;
    await page.evaluate(tt => window.render(tt), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) {
      await new Promise(res => ff.stdin.once('drain', res));
    }
    if (f % 180 === 0) console.log(`Rendered frame ${f}/${totalFrames} (${t.toFixed(2)}s)`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
  console.log('Rendered video:', outMp4);
}

await browser.close();
server.close();
