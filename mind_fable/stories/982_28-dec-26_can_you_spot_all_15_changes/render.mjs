import { createCanvas } from '@napi-rs/canvas';
import { draw, tl } from './film.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';

const cv = createCanvas(1080, 1920);
fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
const outFile = new URL('./out/picture.mp4', import.meta.url).pathname;

const input = [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-r', String(tl.fps), '-i', 'pipe:0',
];
const encode = [
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=fast_bilinear,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17',
  '-threads', '6',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
  '-movflags', '+faststart',
];

const ff = spawn('ffmpeg', [...input, ...encode, outFile], { stdio: ['pipe', 'ignore', 'inherit'] });
const t0 = Date.now();

for (let f = 0; f < tl.frames; f++) {
  draw(cv, f);
  const buf = cv.data();
  if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  if (f % 900 === 0) console.log(`[render] frame ${f}/${tl.frames} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}

ff.stdin.end();
const [code] = await once(ff, 'exit');
if (code) throw new Error(`ffmpeg exited with code ${code}`);
console.log(`[render] DONE ${tl.frames} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outFile}`);
