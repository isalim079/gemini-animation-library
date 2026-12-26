import { createCanvas } from '@napi-rs/canvas'
import { draw } from './film.mjs'
import fs from 'node:fs'
import path from 'node:path'

const cv = createCanvas(1080, 1920)
// Render on-model clean frame from Scene 5 (Wade kneeling at gate holding Roman's drawing, frame 3280) for vertical cover
draw(cv, 3280, false)
const c = cv.getContext('2d')

c.save()
const grad = c.createLinearGradient(0, 0, 0, 460)
grad.addColorStop(0, 'rgba(12, 16, 24, 0.74)')
grad.addColorStop(1, 'rgba(12, 16, 24, 0)')
c.fillStyle = grad
c.fillRect(0, 0, 1080, 460)

c.textAlign = 'center'
c.textBaseline = 'middle'
c.font = '800 72px "Avenir Next", "Helvetica Neue", sans-serif'
c.lineJoin = 'round'
c.lineWidth = 12
c.strokeStyle = 'rgba(20, 14, 12, 0.90)'
c.strokeText('MY FRIEND', 540, 185)
c.strokeText('WADE', 540, 275)
c.fillStyle = '#FFF8EC'
c.fillText('MY FRIEND', 540, 185)
c.fillStyle = '#FFC400'
c.fillText('WADE', 540, 275)
c.restore()

const destDir = path.resolve(new URL('../../../output_video/big_brother/977_28-dec-26_my_friend_wade/', import.meta.url).pathname)
fs.mkdirSync(destDir, { recursive: true })
const png = cv.toBuffer('image/png')
fs.writeFileSync(path.join(destDir, 'cover.png'), png)
fs.writeFileSync(new URL('./out/cover.png', import.meta.url), png)
console.log('Wrote cover.png (1080x1920)')
