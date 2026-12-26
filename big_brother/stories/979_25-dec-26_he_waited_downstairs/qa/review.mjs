import { createCanvas } from '@napi-rs/canvas'
import { draw, tl } from '../film.mjs'
import fs from 'node:fs'

// Generate a 14-row x 3-col (start, mid, end) contact sheet of all shots with captions
const cols = 3
const rows = tl.shots.length
const tw = 270, th = 480
const board = createCanvas(cols * tw, rows * th)
const bc = board.getContext('2d')
bc.fillStyle = '#0B0D12'
bc.fillRect(0, 0, board.width, board.height)

const tmp = createCanvas(540, 960)
for (let r = 0; r < rows; r++) {
  const s = tl.shots[r]
  const picks = [
    s.in_frame + 12,
    Math.floor((s.in_frame + s.out_frame) / 2),
    Math.max(s.in_frame, s.out_frame - 18),
  ]
  for (let col = 0; col < cols; col++) {
    const f = picks[col]
    draw(tmp, f, true)
    bc.drawImage(tmp, col * tw, r * th, tw, th)
    bc.fillStyle = 'rgba(0,0,0,0.68)'
    bc.fillRect(col * tw, r * th, tw, 24)
    bc.fillStyle = '#FFF9EC'
    bc.font = '600 13px "Avenir Next", sans-serif'
    bc.fillText(`${s.name} f=${f} (${(f / tl.fps).toFixed(1)}s)`, col * tw + 6, r * th + 16)
  }
}

fs.mkdirSync(new URL('./', import.meta.url), { recursive: true })
fs.writeFileSync(new URL('./frames.jpg', import.meta.url), board.toBuffer('image/jpeg', 88))
console.log('Saved qa/frames.jpg')
