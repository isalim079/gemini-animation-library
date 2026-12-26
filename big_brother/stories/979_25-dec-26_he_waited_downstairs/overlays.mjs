import { clamp, ease } from './type.mjs'

// Deterministic pseudo-random snow particles
const FLAKES = Array.from({ length: 85 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453
  const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453
  const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453
  const r1 = s1 - Math.floor(s1)
  const r2 = s2 - Math.floor(s2)
  const r3 = s3 - Math.floor(s3)
  return {
    x0: r1 * 1080,
    y0: r2 * 1920,
    r: 1.6 + r3 * 4.2,
    vy: 55 + r3 * 120,
    vx: -18 - r1 * 28,
    phase: r2 * Math.PI * 2,
    alpha: 0.25 + r3 * 0.45,
  }
})

export function drawSnow(c, tSec, intensity = 1.0, maxX = 1080) {
  if (intensity <= 0.01) return
  c.save()
  for (let i = 0; i < FLAKES.length; i++) {
    const fl = FLAKES[i]
    const x = ((fl.x0 + fl.vx * tSec + Math.sin(tSec * 1.4 + fl.phase) * 18) % 1120 + 1120) % 1120 - 20
    const y = ((fl.y0 + fl.vy * tSec) % 1960 + 1960) % 1960 - 20
    if (x > maxX) continue
    c.globalAlpha = fl.alpha * intensity
    c.fillStyle = '#E8F2FF'
    c.beginPath()
    c.arc(x, y, fl.r, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

export function drawSteam(c, cx, cy, tSec, scale = 1.0, alpha = 0.35, color = '255, 236, 200') {
  if (alpha <= 0.01) return
  c.save()
  for (let i = 0; i < 4; i++) {
    const cycle = (tSec * 0.36 + i * 0.25) % 1.0
    const y = cy - cycle * 150 * scale
    const x = cx + Math.sin(cycle * 5.2 + i * 1.9) * 18 * scale + (i - 1.5) * 14 * scale
    const rad = (14 + cycle * 32) * scale
    const a = Math.sin(cycle * Math.PI) * alpha
    const grad = c.createRadialGradient(x, y, 2, x, y, rad)
    grad.addColorStop(0, `rgba(${color}, ${a})`)
    grad.addColorStop(1, `rgba(${color}, 0)`)
    c.fillStyle = grad
    c.beginPath()
    c.arc(x, y, rad, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

// Shot 1 breath puff at 0:02
export function drawBreathPuff(c, tLocal) {
  const u = (tLocal - 1.7) / 1.8
  if (u <= 0 || u >= 1) return
  const a = Math.sin(u * Math.PI) * 0.34
  const x = 355 - u * 75
  const y = 700 - u * 22
  const r = 18 + u * 54
  c.save()
  const grad = c.createRadialGradient(x, y, 2, x, y, r)
  grad.addColorStop(0, `rgba(220, 236, 255, ${a})`)
  grad.addColorStop(1, 'rgba(220, 236, 255, 0)')
  c.fillStyle = grad
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  c.restore()
}

// Shot 2 Floating Pop-Up SMS Bubble (pops up cleanly from the phone Mark is reading; never pasted onto the phone back)
export function drawPhoneMessage(c, tLocal) {
  const enterU = ease(tLocal, 0.25, 0.72)
  const exitU = 1 - ease(tLocal, 7.1, 7.75)
  const a = enterU * exitU
  if (a <= 0.01) return

  c.save()
  c.globalAlpha = a

  // Floating frosted-glass SMS card centered below Mark's beard (y=935..1265), well above y=1415 captions
  const cx = 540
  const w = 780
  const h = 320
  const yBase = 935 + 36 * (1 - enterU)
  const scale = 0.88 + 0.12 * enterU
  const x0 = -w / 2
  const y0 = 0

  c.translate(cx, yBase)
  c.scale(scale, scale)

  // Soft outer glow + cinematic shadow separating bubble from the phone behind it
  c.shadowColor = 'rgba(0, 0, 0, 0.62)'
  c.shadowBlur = 34
  c.shadowOffsetY = 14

  // Rounded floating message bubble with bottom pointer tail toward the phone
  c.fillStyle = 'rgba(18, 26, 40, 0.90)'
  c.beginPath()
  c.roundRect(x0, y0, w, h, 30)
  c.fill()

  // Pointer tail at bottom center pointing down to the phone Mark is holding
  c.shadowColor = 'transparent'
  c.beginPath()
  c.moveTo(-22, y0 + h - 2)
  c.lineTo(0, y0 + h + 24)
  c.lineTo(22, y0 + h - 2)
  c.closePath()
  c.fill()

  // Crisp subtle frosted-glass rim
  c.lineWidth = 2.5
  c.strokeStyle = 'rgba(195, 222, 255, 0.34)'
  c.beginPath()
  c.roundRect(x0, y0, w, h, 30)
  c.stroke()

  // Header row: circular "S" avatar + "Sarah" + "5:54 AM"
  const ax = x0 + 54, ay = y0 + 52
  c.fillStyle = 'rgba(241, 178, 99, 0.22)'
  c.beginPath()
  c.arc(ax, ay, 24, 0, Math.PI * 2)
  c.fill()
  c.lineWidth = 1.8
  c.strokeStyle = 'rgba(255, 209, 106, 0.7)'
  c.stroke()

  c.fillStyle = '#FFD16A'
  c.font = '700 24px "Avenir Next", sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('S', ax, ay + 1)

  c.textAlign = 'left'
  c.fillStyle = '#FFF9EC'
  c.font = '700 30px "Avenir Next", sans-serif'
  c.fillText('Sarah', x0 + 92, ay + 1)

  c.textAlign = 'right'
  c.fillStyle = '#9BB4D4'
  c.font = '600 24px "Avenir Next", sans-serif'
  c.fillText('5:54 AM', x0 + w - 36, ay + 1)

  // Subtle divider
  c.fillStyle = 'rgba(255, 255, 255, 0.12)'
  c.fillRect(x0 + 32, y0 + 92, w - 64, 1.5)

  // Large, effortless-to-read message lines
  c.textAlign = 'left'
  c.textBaseline = 'alphabetic'
  c.font = '600 36px "Avenir Next", sans-serif'

  c.fillStyle = '#FFF9EC'
  c.fillText('Come at six. ', x0 + 40, y0 + 150)
  const w1 = c.measureText('Come at six. ').width
  c.fillStyle = '#FFD16A'
  c.font = '700 36px "Avenir Next", sans-serif'
  c.fillText("Don't knock.", x0 + 40 + w1, y0 + 150)

  c.fillStyle = '#FFF9EC'
  c.font = '600 36px "Avenir Next", sans-serif'
  c.fillText('Eli wants to open the door', x0 + 40, y0 + 212)
  c.fillText('himself.', x0 + 40, y0 + 266)

  c.restore()
}

// Shot 4 Animated 5:58 Smartwatch Face (aligned to s04_watch.png tilted watch glass)
export function drawWatchFace(c, tLocal) {
  c.save()
  const cx = 528, cy = 945
  c.translate(cx, cy)
  c.rotate(-0.72)

  // Subtle tick ring inside the tilted watch glass
  const r = 92
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2
    c.strokeStyle = i % 3 === 0 ? 'rgba(255, 214, 130, 0.72)' : 'rgba(160, 190, 225, 0.35)'
    c.lineWidth = i % 3 === 0 ? 3.5 : 1.8
    c.beginPath()
    c.moveTo(Math.cos(ang) * (r - 12), Math.sin(ang) * (r - 12))
    c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r)
    c.stroke()
  }

  // Digital 5:58 time
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#E8F2FF'
  c.font = '700 66px "Avenir Next", sans-serif'
  c.fillText('5:58', 0, -8)

  c.fillStyle = '#8AA8CC'
  c.font = '600 22px "Avenir Next", sans-serif'
  c.fillText('DEC 25', 0, 44)

  // Live stepped second hand (ticks cleanly once per second from :52 -> :58)
  const secStep = Math.floor(tLocal)
  const frac = tLocal - secStep
  const smoothTick = secStep + Math.min(1, frac * 6.0)
  const secAng = ((52 + smoothTick) / 60) * Math.PI * 2 - Math.PI / 2
  c.strokeStyle = '#FFB84D'
  c.lineWidth = 4
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(Math.cos(secAng) * (r - 24), Math.sin(secAng) * (r - 24))
  c.lineTo(Math.cos(secAng) * (r - 2), Math.sin(secAng) * (r - 2))
  c.stroke()
  c.restore()
}

// Shot 13 Photo Six polaroid freeze frame (triggers at tLocal = 1.6s -> 107.6s shutter click)
export function drawPhotoFrame(c, img, tLocal) {
  const clickU = ease(tLocal, 1.55, 1.85)
  if (clickU <= 0.005) return

  // Brief soft warm shutter blink (no harsh white flash)
  if (tLocal >= 1.55 && tLocal <= 1.72) {
    const blink = Math.sin(((tLocal - 1.55) / 0.17) * Math.PI) * 0.45
    c.save()
    c.fillStyle = `rgba(255, 248, 232, ${blink})`
    c.fillRect(0, 0, 1080, 1920)
    c.restore()
  }

  // Settle into warm framed Photo Six card
  const s = 1.0 - 0.16 * clickU
  const rot = -0.025 * clickU
  c.save()
  c.fillStyle = `rgba(22, 16, 14, ${0.88 * clickU})`
  c.fillRect(0, 0, 1080, 1920)

  c.translate(540, 920)
  c.rotate(rot)
  c.scale(s, s)

  // Cream photo border
  const pw = 920, ph = 1320
  c.shadowColor = 'rgba(0, 0, 0, 0.55)'
  c.shadowBlur = 45
  c.shadowOffsetY = 18
  c.fillStyle = '#F7EFE2'
  c.beginPath()
  c.roundRect(-pw / 2, -ph / 2, pw, ph, 14)
  c.fill()
  c.shadowColor = 'transparent'

  // Clipped inner photo
  c.save()
  c.beginPath()
  c.rect(-pw / 2 + 34, -ph / 2 + 34, pw - 68, ph - 190)
  c.clip()
  c.drawImage(img, -540, -960, 1080, 1920)
  c.restore()

  // Handwritten-style subtle date on photo border
  c.fillStyle = '#4B3A30'
  c.font = 'italic 38px Baskerville, Georgia, serif'
  c.textAlign = 'center'
  c.globalAlpha = clickU * 0.9
  c.fillText('Christmas Morning · Year Six', 0, ph / 2 - 66)
  c.restore()
}

// Cinematic vignette & subtle warm/cool grade
export function drawGrade(c, warm = 0.0, vig = 0.28) {
  c.save()
  if (warm > 0.01) {
    c.fillStyle = `rgba(244, 180, 40, ${0.06 * warm})`
    c.fillRect(0, 0, 1080, 1920)
  } else if (warm < -0.01) {
    c.fillStyle = `rgba(42, 63, 111, ${0.07 * (-warm)})`
    c.fillRect(0, 0, 1080, 1920)
  }
  const grad = c.createRadialGradient(540, 960, 420, 540, 960, 1180)
  grad.addColorStop(0, 'rgba(0,0,0,0)')
  grad.addColorStop(1, `rgba(6, 8, 14, ${vig})`)
  c.fillStyle = grad
  c.fillRect(0, 0, 1080, 1920)
  c.restore()
}
