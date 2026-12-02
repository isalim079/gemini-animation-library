import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');

const STORY = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const OUT_DIR = path.resolve(STORY, '../../../output_video/tiny_transistor/994_04-dec-26_1947_origin');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const filePath = path.join(STORY, urlPath);
  if (!fs.existsSync(filePath)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${server.address().port}/qa/thumb/index.html`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.READY === true, { timeout: 10000 });
const outJpg = path.join(OUT_DIR, 'Cover.jpg');
await page.screenshot({ path: outJpg, type: 'jpeg', quality: 94 });
console.log('Saved Cover:', outJpg);
await browser.close();
server.close();
