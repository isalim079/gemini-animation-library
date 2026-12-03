#!/usr/bin/env node
/**
 * Render 1080x1920 (9:16) Cover.jpg matching Tiny Transistor Short thumbnail standards.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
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
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 60000 });

// Render T1 pointing at the crystal with golden ON eyes (t = 17.50)
await page.evaluate(() => {
  window.render(17.50);
  const caps = document.getElementById('caps');
  caps.innerHTML = `
    <div style="position:absolute;top:210px;left:0;width:1080px;text-align:center;">
      <div style="display:inline-block;background:#FFC400;color:#151820;border:6px solid #151820;border-radius:18px;padding:8px 28px;font:900 36px/44px 'Avenir Next',Arial,sans-serif;letter-spacing:6px;margin-bottom:26px;box-shadow:0 8px 0 rgba(21,24,32,.35);">
        DECEMBER 1947
      </div>
      <div style="font:900 108px/114px 'Avenir Next',Arial,sans-serif;color:#FFF8EC;text-shadow:0 8px 0 #151820,0 14px 36px rgba(0,0,0,.6);letter-spacing:-1px;">
        IT WASN'T
      </div>
      <div style="font:900 116px/120px 'Avenir Next',Arial,sans-serif;color:#FFC400;text-shadow:0 8px 0 #151820,0 14px 36px rgba(0,0,0,.6);letter-spacing:-1px;">
        SUPPOSED
      </div>
      <div style="font:900 108px/114px 'Avenir Next',Arial,sans-serif;color:#FFF8EC;text-shadow:0 8px 0 #151820,0 14px 36px rgba(0,0,0,.6);letter-spacing:-1px;">
        TO WORK
      </div>
    </div>
  `;
});

const stage = await page.$('#stage');
const out = path.join(ROOT, 'qa', 'Cover.jpg');
await stage.screenshot({ path: out, type: 'jpeg', quality: 94 });
console.log('cover saved:', out);

await browser.close();
server.close();
