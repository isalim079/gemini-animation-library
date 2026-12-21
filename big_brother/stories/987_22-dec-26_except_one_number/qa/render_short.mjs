#!/usr/bin/env node
/**
 * Render Big Brother Short:
 *   --stills [t1,t2,...]
 *   --video        (captioned 1080x1920, 60 fps -> out/picture.mp4)
 *   --video-clean  (clean picture, no burned captions -> out/picture_clean.mp4)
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

const mode = process.argv[2] || '--stills';
const isClean = mode === '--video-clean';

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
let pageErrors = 0;
page.on('pageerror', (e) => { pageErrors++; console.error('PAGE ERROR:', e.message); });
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') console.error('console.' + m.type() + ':', m.text());
});
await page.goto(`http://127.0.0.1:${port}/index.html${isClean ? '?clean=1' : ''}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);
const stage = await page.$('#stage');

if (mode === '--stills') {
  const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'timeline.json'), 'utf-8'));
  const times = process.argv[3]
    ? process.argv[3].split(',').map(Number)
    : [
        0.0,
        TL.shots[0].t0 + 1.2,
        TL.shots[1].t0 + 1.2,
        TL.shots[2].t0 + 0.5,
        TL.shots[2].t0 + 2.5,
        TL.shots[3].t0 + 1.8,
        TL.events.s04_wake_tap + 0.3,
        TL.events.s05_tear_drop + 0.8,
        TL.events.s06_cancel_tap,
        TL.events.s06_face_cut + 1.0,
        TL.shots[6].t0 + 1.8,
        TL.events.s08_amber_bloom + 0.5,
        TL.shots[8].t0 + 1.2,
        TL.shots[8].t0 + 2.7,
        TL.shots[9].t0 + 1.2,
        DUR - 0.04,
      ];
  for (const t of times) {
    await page.evaluate((tt) => window.render(tt), t);
    const out = path.join(STILLS_DIR, `t_${t.toFixed(2).padStart(5, '0')}.jpg`);
    await stage.screenshot({ path: out, type: 'jpeg', quality: 92 });
    console.log('still', path.basename(out));
  }
} else if (mode === '--video' || mode === '--video-clean') {
  const FPS = 60;
  const total = Math.round(DUR * FPS);
  const outMp4 = path.join(OUT_DIR, isClean ? 'picture_clean.mp4' : 'picture.mp4');
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-tune', 'grain',
      '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-movflags', '+faststart', outMp4,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate((tt) => window.render(tt), f / FPS);
    const buf = await stage.screenshot({ type: 'jpeg', quality: 96 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 240 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  console.log('video done', outMp4, 'pageErrors=', pageErrors);
}
await browser.close();
server.close();
if (pageErrors > 0) process.exit(1);
