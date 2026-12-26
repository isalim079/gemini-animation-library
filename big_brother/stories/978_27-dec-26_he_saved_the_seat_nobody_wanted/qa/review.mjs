import { createCanvas } from '@napi-rs/canvas'
import { draw, tl } from '../film.mjs'
import fs from 'node:fs'

// Generate a 7-row x 4-col (start, key-contact/mid, late, end) contact sheet of all shots with captions
const cols = 4
const rows = tl.shots.length
const tw = 270, th = 480
const board = createCanvas(cols * tw, rows * th)
const bc = board.getContext('2d')
bc.fillStyle = '#0B0D12'
bc.fillRect(0, 0, board.width, board.height)

const tmp = createCanvas(540, 960)
for (let r = 0; r < rows; r++) {
  const s = tl.shots[r]
  const span = s.out_frame - s.in_frame
  const picks = r === 0
    ? [s.in_frame + 6, 30, 82, s.out_frame - 6] // Shot 1: exact frame 30 bag landing & stopped hand insert
    : r === 6
      ? [s.in_frame + 12, 906, 980, s.out_frame - 8] // Shot 7: cupcake insert -> "You sure?" face cut -> warm smile hold
      : [
          s.in_frame + 6,
          Math.floor(s.in_frame + span * 0.38),
          Math.floor(s.in_frame + span * 0.72),
          s.out_frame - 6,
        ]
  for (let col = 0; col < cols; col++) {
    const f = Math.min(tl.frames - 1, Math.max(0, picks[col]))
    draw(tmp, f, true)
    bc.drawImage(tmp, col * tw, r * th, tw, th)
    bc.fillStyle = 'rgba(0,0,0,0.70)'
    bc.fillRect(col * tw, r * th, tw, 24)
    bc.fillStyle = '#FFF9EC'
    bc.font = '600 13px "Avenir Next", sans-serif'
    bc.fillText(`${s.name} f=${f} (${(f / tl.fps).toFixed(2)}s)`, col * tw + 6, r * th + 16)
  }
}

fs.mkdirSync(new URL('./', import.meta.url), { recursive: true })
fs.writeFileSync(new URL('./frames.jpg', import.meta.url), board.toBuffer('image/jpeg', 88))
console.log('Saved qa/frames.jpg')
