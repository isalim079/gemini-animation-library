import { createCanvas, loadImage } from '@napi-rs/canvas'
import fs from 'node:fs'

const ids = process.argv.slice(2)
const list = ids.length ? ids : [
  'mark_ref', 'eli_ref', 'sarah_ref',
  's01_incident', 's02_rule', 's03_mem1', 's03_mem3', 's03_mem5',
  's04_watch', 's05_eli_wakes', 's06_title', 's07_knob_in', 's07_knob_out',
  's08_door_opens', 's09_bare_feet', 's10_hug_sarah', 's11_threshold',
  's12_kitchen', 's13_photo', 's14_ending',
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
