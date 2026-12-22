#!/usr/bin/env node
/**
 * Render Big Brother — Dad's Number (16:9 3840x2160 native, 30 FPS progressive)
 *   --stills [t1,t2,...]
 *   --captions     (1080p subtitle plates)
 *   --video-clean  (clean picture -> out/picture_clean.mp4)
 */
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WS = path.resolve(ROOT, '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright-core',{paths:[ROOT,path.join(WS,'skills/lemo-opuscar')]}));

const OUT_DIR = path.join(ROOT, 'out');
const STILLS_DIR = path.join(ROOT, 'qa', 'stills');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(STILLS_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.css': 'text/css', '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT+path.sep) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const mode = process.argv[2] || '--stills';
const isClean = true;

const browser = await chromium.launch({
  executablePath: process.env.CHROME || (process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':undefined),
  headless: true,
  args: ['--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 });
let pageErrors = 0;
page.on('pageerror', (e) => { pageErrors++; console.error('PAGE ERROR:', e.message); });
page.on('console', (m) => { if (m.type() === 'error') console.error('console.error:', m.text()); });

await page.goto(`http://127.0.0.1:${port}/index.html${isClean ? '?clean=1' : ''}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });
const DUR = await page.evaluate(() => window.DUR);
const stage = await page.$('#stage');

if (mode === '--captions') {
  const cues=JSON.parse(fs.readFileSync(path.join(OUT_DIR,'cues.json'),'utf8'));
  for (const [i,[,,text]] of cues.entries()) {
    const data=await page.evaluate(async text=>{
      await document.fonts.load('750 46px Nunito');
      const canvas=document.createElement('canvas');
      canvas.width=1920;canvas.height=1080;
      const ctx=canvas.getContext('2d');
      ctx.font='750 46px Nunito';
      ctx.textAlign='center';
      const lines=text.split('\n');
      const w=Math.max(...lines.map(line=>ctx.measureText(line).width))+44;
      if(w>724||lines.length>2)throw Error('caption exceeds safe area');
      ctx.fillStyle='rgba(12,16,30,0.78)';
      ctx.beginPath();ctx.roundRect(458-w/2,882-(lines.length-1)*55,w,76+(lines.length-1)*55,16);ctx.fill();
      ctx.fillStyle='#fff8ec';
      lines.forEach((line,j)=>ctx.fillText(line,458,936-55*(lines.length-1-j)));
      return canvas.toDataURL().split(',')[1];
    },text);
    fs.writeFileSync(path.join(OUT_DIR,'sub'+i+'.png'),Buffer.from(data,'base64'));
  }
} else if (mode === '--stills') {
  const times = process.argv[3]
    ? process.argv[3].split(',').map(Number)
    : [0,1,1.9667,2,3.7,4.5,5.233,6.767,9.967];
  for (const t of times) {
    await page.evaluate((tt) => window.render(tt), t);
    const out = path.join(STILLS_DIR, `t_${t.toFixed(2).padStart(6, '0')}.jpg`);
    await stage.screenshot({ path: out, type: 'jpeg', quality: 90 });
    console.log('still', path.basename(out));
  }
} else if (mode === '--video' || mode === '--video-clean') {
  const FPS = 30;
  const total = Math.round(DUR * FPS);
  const outMp4 = path.join(OUT_DIR, isClean ? 'picture_clean.mp4' : 'picture.mp4');
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', 'png', '-r', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
      '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-movflags', '+faststart', outMp4,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    const buf = Buffer.from(await page.evaluate(tt=>{window.render(tt);return document.querySelector('canvas').toDataURL().split(',')[1]},f/FPS),'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  console.log('video done', outMp4, 'pageErrors=', pageErrors);
}
await browser.close();
server.close();
if (pageErrors > 0) process.exit(1);
