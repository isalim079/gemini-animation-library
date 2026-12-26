import { createCanvas } from '@napi-rs/canvas'
import { draw, tl } from './film.mjs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'

const mode = process.argv[2] || 'captioned' // 'captioned' | 'clean' | 'test'
const isTest = mode === 'test'
const subs = mode !== 'clean'
const w = isTest ? 540 : 1080
const h = isTest ? 960 : 1920
const cv = createCanvas(w, h)

fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true })
const outFile = new URL(`./out/${mode}.mp4`, import.meta.url).pathname

const start = isTest ? 2640 : 0      // test = Shots 7-8 (door opening + reveal, 0:44..0:54)
const stop = isTest ? 3240 : tl.frames

const input = [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(tl.fps), '-i', 'pipe:0',
]
const encode = [
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=fast_bilinear,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', isTest ? '18' : '15',
  '-threads', '6',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
  '-movflags', '+faststart',
]

const ff = spawn('ffmpeg', [...input, ...encode, outFile], { stdio: ['pipe', 'ignore', 'inherit'] })
const t0 = Date.now()

for (let f = start; f < stop; f++) {
  draw(cv, f, subs)
  const buf = cv.data()
  if (!ff.stdin.write(buf)) {
    await once(ff.stdin, 'drain')
  }
  if ((f - start) % 600 === 0) {
    console.log(`[${mode}] frame ${f}/${stop} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
  }
}

ff.stdin.end()
const [code] = await once(ff, 'exit')
if (code) throw new Error(`ffmpeg exited with code ${code}`)
console.log(`[${mode}] DONE in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outFile}`)
