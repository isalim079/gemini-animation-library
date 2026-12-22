import { createCanvas } from '@napi-rs/canvas'
import { draw, tl } from './film.mjs'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const mode = process.argv[2] || 'test'
const UHD = mode.startsWith('uhd')
const w = UHD ? 3840 : mode === 'test' ? 1280 : 1920
const h = (w * 9) / 16
const cv = createCanvas(w, h)

const input = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', '30', '-i', 'pipe:0']
const out = [
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=fast_bilinear,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-threads', '6',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
  '-movflags', '+faststart'
]

// Hardest-beat test: hover_delete + accidental voicemail + freeze + tear + cant + cancel (frames 1392..1988, ~20s, or 360 frames 1392..1752)
const start = mode === 'test' ? 1392 : 0
const stop = mode === 'test' ? 1752 : tl.frames

const ff = spawn('ffmpeg', [...input, ...out, `out/${mode}.mp4`], { stdio: ['pipe', 'ignore', 'inherit'] })
const now = Date.now()
for (let f = start; f < stop; f++) {
  draw(cv, f, mode !== 'uhd')
  if (f === 180 && mode === 'uhd') {
    fs.writeFileSync('out/cover_base.png', cv.toBuffer('image/png'))
  }
  const data = cv.data()
  await new Promise((resolve, reject) => ff.stdin.write(data, (e) => (e ? reject(e) : resolve())))
  if ((f - start) % 300 === 0) {
    console.log(mode, f, stop, ((Date.now() - now) / 1000).toFixed(1) + 's')
  }
}
ff.stdin.end()
const [code] = await once(ff, 'exit')
if (code) throw Error('ffmpeg ' + code)
console.log(mode, 'done in', ((Date.now() - now) / 1000).toFixed(1) + 's')
