import { createCanvas } from '@napi-rs/canvas'
import fs from 'node:fs'
import { draw, tl } from '../film.mjs'

// Render first, middle, last frames across shots into paged contact sheets (21 shots per sheet)
const tw = 480, th = 270, bar = 28
const perPage = 21
const pages = Math.ceil(tl.shots.length / perPage)
const tmp = createCanvas(960, 540)

for (let p = 0; p < pages; p++) {
  const slice = tl.shots.slice(p * perPage, (p + 1) * perPage)
  const cv = createCanvas(tw * 3, slice.length * (th + bar))
  const c = cv.getContext('2d')
  c.fillStyle = '#0e1116'
  c.fillRect(0, 0, cv.width, cv.height)

  for (let i = 0; i < slice.length; i++) {
    const s = slice[i]
    const frames = [s.in_frame, Math.floor((s.in_frame + s.out_frame - 1) / 2), s.out_frame - 1]
    const y = i * (th + bar)
    for (let j = 0; j < 3; j++) {
      draw(tmp, frames[j], true)
      c.drawImage(tmp, j * tw, y, tw, th)
      c.fillStyle = '#161b23'
      c.fillRect(j * tw, y + th, tw, bar)
      c.fillStyle = '#f2e8d5'
      c.font = '500 16px "Avenir Next"'
      c.fillText(`${frames[j]}  ${s.name}`, j * tw + 10, y + th + 20)
    }
  }
  const outPath = pages === 1 ? 'qa/frames.jpg' : `qa/frames_p${p + 1}.jpg`
  fs.writeFileSync(outPath, cv.toBuffer('image/jpeg', 85))
  console.log('Wrote', outPath, cv.width + 'x' + cv.height)
}
