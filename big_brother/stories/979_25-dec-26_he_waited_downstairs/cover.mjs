import { createCanvas } from '@napi-rs/canvas'
import { draw } from './film.mjs'
import fs from 'node:fs'
import path from 'node:path'

const cv = createCanvas(1080, 1920)
// Frame 0 (clean, no subtitles, includes DON'T KNOCK upper hook title)
draw(cv, 0, false)
const jpg = cv.toBuffer('image/jpeg', 94)

const qaCover = new URL('./qa/Cover.jpg', import.meta.url).pathname
const destCover = path.resolve(new URL('../../../output_video/big_brother/979_25-dec-26_he_waited_downstairs/Cover.jpg', import.meta.url).pathname)

fs.mkdirSync(path.dirname(qaCover), { recursive: true })
fs.mkdirSync(path.dirname(destCover), { recursive: true })
fs.writeFileSync(qaCover, jpg)
fs.writeFileSync(destCover, jpg)
console.log('Saved Cover.jpg ->', destCover)
