import { createCanvas, loadImage } from '@napi-rs/canvas'
import fs from 'node:fs'
import path from 'node:path'
import { round, label, ivory, amber } from './type.mjs'

const dest = path.resolve('../../../output_video/big_brother', path.basename(process.cwd()))
fs.mkdirSync(dest, { recursive: true })

const bed = await loadImage('assets/bed.png')
const cv = createCanvas(1280, 720)
const c = cv.getContext('2d')
c.imageSmoothingEnabled = true
c.imageSmoothingQuality = 'high'

// Base frame: Ethan on bed at night, warm lamp right, cool window left, phone in hand
c.drawImage(bed, 0, 0, 1280, 720)

// Subtle warm screen glow near his hands
const g = c.createRadialGradient(690, 480, 10, 690, 480, 210)
g.addColorStop(0, 'rgba(180,218,255,0.22)')
g.addColorStop(1, 'rgba(180,218,255,0)')
c.save()
c.globalCompositeOperation = 'screen'
c.fillStyle = g
c.fillRect(460, 260, 460, 440)
c.restore()

// Left vignette for clean title legibility
const vig = c.createLinearGradient(0, 0, 680, 0)
vig.addColorStop(0, 'rgba(5,9,16,0.72)')
vig.addColorStop(0.62, 'rgba(5,9,16,0.34)')
vig.addColorStop(1, 'rgba(5,9,16,0)')
c.fillStyle = vig
c.fillRect(0, 0, 680, 720)

// Minimal, tasteful title on upper-left over window space
label(c, 'DAD’S', 78, 250, 88, ivory, 400, 'Baskerville', 'left')
label(c, 'NUMBER', 78, 340, 88, ivory, 400, 'Baskerville', 'left')
round(c, 80, 368, 178, 3, 1.5, amber)

// Clean subtle phone contact pill showing "Dad" (no father photo, restrained)
round(c, 80, 404, 210, 54, 14, 'rgba(14,27,41,0.86)')
c.strokeStyle = 'rgba(241,178,99,0.55)'
c.lineWidth = 1.5
c.beginPath(); c.roundRect(80, 404, 210, 54, 14); c.stroke()
label(c, 'Dad', 185, 441, 28, '#ffd08b', 600, 'Avenir Next', 'center')

const jpg = cv.toBuffer('image/jpeg', 92)
fs.writeFileSync('qa/cover.jpg', jpg)
fs.writeFileSync(path.join(dest, 'Cover.jpg'), jpg)
console.log('Wrote cover:', path.join(dest, 'Cover.jpg'), jpg.length, 'bytes')
