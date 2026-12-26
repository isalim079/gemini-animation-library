import { createCanvas, loadImage } from '@napi-rs/canvas'
import fs from 'node:fs'

const ids = process.argv.slice(2)
const list = ids.length ? ids : [
  'bb_ref', 'ben_ref', 'newboy_ref', 'mom_ref',
  's01a_approach', 's01b_land', 's01c_hand',
  's02a_stepback', 's02b_water',
  's03a_leanin', 's03b_ben_gaze',
  's04a_apron', 's04b_box_table',
  's05a_box_open', 's05b_eyeline', 's05c_boy_aisle',
  's06a_wave_lift', 's06b_place_chair', 's06c_sit',
  's07a_cut_push', 's07b_smile',
]

const cols = 5
const rows = Math.ceil(list.length / cols)
const tw = 288, th = 512
const cv = createCanvas(cols * tw, rows * th)
const c = cv.getContext('2d')
c.fillStyle = '#0B0D12'
c.fillRect(0, 0, cv.width, cv.height)

for (let i = 0; i < list.length; i++) {
  const id = list[i]
  const p = new URL(`../assets/${id}.png`, import.meta.url)
  if (!fs.existsSync(p)) continue
  const img = await loadImage(p)
  const col = i % cols
  const row = Math.floor(i / cols)
  c.drawImage(img, col * tw, row * th, tw, th)
  c.fillStyle = 'rgba(0,0,0,0.72)'
  c.fillRect(col * tw, row * th, tw, 26)
  c.fillStyle = '#FFF9EC'
  c.font = '700 15px "Avenir Next", sans-serif'
  c.fillText(id, col * tw + 8, row * th + 18)
}

fs.writeFileSync(new URL('./plates.jpg', import.meta.url), cv.toBuffer('image/jpeg', 90))
console.log('Saved qa/plates.jpg')
