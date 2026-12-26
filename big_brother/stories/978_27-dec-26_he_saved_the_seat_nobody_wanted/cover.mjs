import { createCanvas } from '@napi-rs/canvas'
import { draw } from './film.mjs'
import fs from 'node:fs'
import path from 'node:path'

const cv = createCanvas(1080, 1920)
// Render on-model clean frame from Shot 5 (open cupcake box with frosting rose, frame 560) for vertical cover
draw(cv, 560, false)
const c = cv.getContext('2d')

// Clean readable top title band for vertical thumbnail/cover
c.save()
const grad = c.createLinearGradient(0, 0, 0, 440)
grad.addColorStop(0, 'rgba(12, 16, 24, 0.72)')
grad.addColorStop(1, 'rgba(12, 16, 24, 0)')
c.fillStyle = grad
c.fillRect(0, 0, 1080, 440)

c.textAlign = 'center'
c.textBaseline = 'middle'
c.font = '800 72px "Avenir Next", "Helvetica Neue", sans-serif'
c.lineJoin = 'round'
c.lineWidth = 12
c.strokeStyle = 'rgba(20, 14, 12, 0.90)'
c.strokeText('HE SAVED THE', 540, 185)
c.strokeText('LAST SEAT', 540, 270)
c.fillStyle = '#FFF8EC'
c.fillText('HE SAVED THE', 540, 185)
c.fillStyle = '#FFC400'
c.fillText('LAST SEAT', 540, 270)
c.restore()

const destDir = path.resolve(new URL('../../../output_video/big_brother/978_27-dec-26_he_saved_the_seat_nobody_wanted/', import.meta.url).pathname)
fs.mkdirSync(destDir, { recursive: true })
const png = cv.toBuffer('image/png')
fs.writeFileSync(path.join(destDir, 'cover.png'), png)
fs.writeFileSync(new URL('./out/cover.png', import.meta.url), png)
console.log('Wrote cover.png (1080x1920)')
