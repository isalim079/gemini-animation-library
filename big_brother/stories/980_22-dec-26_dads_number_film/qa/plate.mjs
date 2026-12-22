import { createCanvas, loadImage } from '@napi-rs/canvas'
import fs from 'node:fs'

const names = process.argv.slice(2)
if (!names.length) throw Error('Usage: node qa/plate.mjs <plate1> <plate2> ...')
const cols = Math.min(4, names.length)
const rows = Math.ceil(names.length / cols)
const tw = 640, th = 360, bar = 36
const cv = createCanvas(cols * tw, rows * (th + bar))
const c = cv.getContext('2d')
c.fillStyle = '#0e1116'
c.fillRect(0, 0, cv.width, cv.height)

for (let i = 0; i < names.length; i++) {
  const n = names[i]
  const img = await loadImage('assets/' + n + '.png')
  const x = (i % cols) * tw
  const y = Math.floor(i / cols) * (th + bar)
  c.drawImage(img, x, y, tw, th)
  c.fillStyle = '#181d25'
  c.fillRect(x, y + th, tw, bar)
  c.fillStyle = '#f2e8d5'
  c.font = '600 20px "Avenir Next"'
  c.fillText(n, x + 14, y + th + 25)
}

const outName = process.env.OUT || 'qa/plates.jpg'
fs.writeFileSync(outName, cv.toBuffer('image/jpeg', 88))
console.log('Wrote', outName, cv.width + 'x' + cv.height)
