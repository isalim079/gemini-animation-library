import { Path2D } from '@napi-rs/canvas'
import { ease, clamp } from './type.mjs'
import { blinkNear } from './eyes.mjs'

const { PI, sin } = Math

function dot(c, x, y, w, h, col) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, 2 * PI)
  c.fill()
}

function light(c, x, y, w, h, a, col = '255,178,86') {
  if (a <= 0.001) return
  c.save()
  c.globalCompositeOperation = 'screen'
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, `rgba(${col},${a})`)
  g.addColorStop(1, `rgba(${col},0)`)
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

export function handset(c, displayFn) {
  c.save()
  c.transform(0.555, -0.0025, 0.0045, 0.597, 407.7, 49.5)
  c.beginPath()
  c.roundRect(0, 0, 400, 800, 52)
  c.clip()
  displayFn(c)
  c.fillStyle = '#040810'
  c.beginPath()
  c.roundRect(98, -15, 204, 49, 22)
  c.fill()
  c.restore()
}

// Placeholder transform for pillow.png — calibrated after inspecting generated pillow.png
export function pillowHandset(c, displayFn, cfg) {
  c.save()
  c.transform(cfg.a, cfg.b, cfg.c, cfg.d, cfg.e, cfg.f)
  c.beginPath()
  c.roundRect(0, 0, 400, 800, 48)
  c.clip()
  displayFn(c)
  c.fillStyle = '#040810'
  c.beginPath()
  c.roundRect(108, -12, 184, 42, 18)
  c.fill()
  c.restore()
}

const FINGER_PATH = new Path2D('M-17 -9Q-13 -26 5 -28Q19 -30 37 -25L95 -15Q106 -15 117 -9L185 12Q200 16 208 29L280 78L362 107L332 302L112 264Q75 225 84 193L91 124Q92 101 123 97L137 64L97 48Q83 47 74 42L24 25Q-1 21 -15 8Q-22 1 -17 -9Z')

function drawFinger(c, x, y, k, press, dayMode = false) {
  c.save()
  c.translate(x, y)
  c.rotate(0.46 + 0.19 * (1 - k) - 0.02 * press)
  c.scale(1 - 0.09 * press, 1 + 0.04 * press)
  // Contact shadow tightens as finger presses glass
  c.save()
  c.translate(-7, 29 - 22 * press)
  c.fillStyle = dayMode ? '#141e2c55' : '#070b1788'
  c.fill(FINGER_PATH)
  c.restore()

  const gradient = c.createLinearGradient(12, -17, 115, 100)
  if (dayMode) {
    gradient.addColorStop(0, '#deb8a4')
    gradient.addColorStop(0.5, '#c29684')
    gradient.addColorStop(1, '#986e66')
  } else {
    gradient.addColorStop(0, '#ba9280')
    gradient.addColorStop(0.5, '#9c7166')
    gradient.addColorStop(1, '#784f50')
  }
  c.fillStyle = gradient
  c.fill(FINGER_PATH)
  c.lineWidth = 2.4
  c.strokeStyle = '#080d19'
  c.stroke(FINGER_PATH)
  c.save()
  c.clip(FINGER_PATH)
  const shape = (d, col) => { c.fillStyle = col; c.fill(new Path2D(d)) }
  shape('M-24 0L-4 6L38 12L89 35L107 34L169 50L183 61L161 130L92 173L77 243L-19 180Z', dayMode ? '#8a6c70' : '#503e50')
  shape('M41 -27L118 -21L215 14L289 66L303 94L204 35L190 24L142 7L154 16L112 -1L94 -7Z', dayMode ? '#f6d8be' : '#edb36e')
  shape('M-12 -3Q-10 -22 7 -23Q18 -24 33 -18Q36 -7 27 3Q-3 4 -12 -3Z', dayMode ? '#efd0c0' : '#d8aea0')
  shape('M-12 -4Q-9 -21 7 -23L14 -22Q0 -20 -4 -2Z', '#ffdaad')
  c.lineWidth = 1
  c.lineCap = 'round'
  c.strokeStyle = '#613f43'
  for (const d of [
    'M-12 -3Q-10 -22 7 -23Q18 -24 33 -18Q36 -7 27 3Q-3 4 -12 -3',
    'M74 -10Q86 -13 89 -2M76 -7Q85 -8 86 -4M63 26L66 18',
    'M123 99L178 115M138 67Q159 73 200 91M182 27Q183 19 194 18',
  ]) {
    c.stroke(new Path2D(d))
  }
  c.restore()
  c.restore()
}

function fingerTap(c, f, tx, ty, enterF, tapF, exitF, dayMode = false) {
  if (f < enterF || f >= exitF) return
  const k = ease(f, enterF, tapF - 4) * 0.91 + 0.09 * ease(f, tapF - 4, tapF) - ease(f, tapF + 3, exitF)
  const press = ease(f, tapF - 1, tapF + 1) - ease(f, tapF + 3, tapF + 7)
  const x = tx + 344 * (1 - k)
  const y = ty + 209 * (1 - k) - 38 * sin(clamp(k) * PI)
  if (press > 0.1) light(c, tx - 10, ty - 10, 44, 44, 0.14 * press, '254,180,95')
  drawFinger(c, x, y, k, press, dayMode)
}

function fingerHoverWithdraw(c, f, tx, ty, enterF, arriveF, leaveF, exitF, dayMode = false) {
  if (f < enterF || f >= exitF) return
  const k = ease(f, enterF, arriveF) * 0.92 - ease(f, leaveF, exitF) * 0.92
  const trem = f > arriveF && f < leaveF ? Math.sin((f - arriveF) * 0.18) * 1.5 : 0
  const x = tx + 344 * (1 - k) + trem
  const y = ty + 209 * (1 - k) - 30 * sin(clamp(k) * PI)
  drawFinger(c, x, y, k, 0, dayMode)
}

function fingerHoverAccidentalTap(c, f) {
  // Enters toward Delete (530, 430), hesitates, pulls back, approaches again, accidentally taps Voicemail (530, 355) at f=1536
  if (f < 1402 || f >= 1568) return
  let x = 870, y = 630, k = 0, press = 0
  if (f < 1495) {
    const go = ease(f, 1402, 1434) * 0.88 - ease(f, 1456, 1486) * 0.28
    k = go
    x = 535 + 340 * (1 - k)
    y = 432 + 190 * (1 - k)
  } else {
    const toTap = ease(f, 1495, 1536)
    const out = ease(f, 1541, 1568)
    k = 0.60 + 0.40 * toTap - out
    press = ease(f, 1535, 1537) - ease(f, 1539, 1543)
    const tx = 532
    const ty = 432 - 78 * ease(f, 1512, 1536)
    x = tx + 340 * (1 - k)
    y = ty + 190 * (1 - k)
  }
  if (press > 0.1) light(c, 520, 344, 48, 48, 0.15 * press, '254,180,95')
  drawFinger(c, x, y, clamp(k), clamp(press), false)
}

function exterior(c, t) {
  const x = 222 + 15 * t
  const y = 361 + 7 * t
  light(c, 804, 260, 143, 167, 0.055 + 0.02 * sin(t * 2))
  light(c, x, y, 17, 11, 0.36 + 0.15 * t, '197,223,255')
  for (const i of [-1, 1]) dot(c, x + i * (3 + 3 * t), y, 1.4 + 0.6 * t, 0.9 + t * 0.5, '#ffecd2')
  for (let j = 0; j < 17; j++) {
    const u = j / 17
    dot(c, x + u * 12 + 4 * sin(j * 5 + t * 2), y + 8 + 36 * u, 1 + sin(j + 2 * t) ** 2 * 4, 0.55, `rgba(255,220,161,${0.34 * (1 - u)})`)
  }
}

export function animate(c, { id, name, t, f }) {
  if (id === 'night') exterior(c, t)
  if (id === 'bed' || id === 'rejection' || id === 'chest') {
    light(c, 587, 197, 69, 63, 0.05 + 0.012 * sin(2 * t), '157,208,255')
    light(c, 537, 412, 79, 42, 0.075 + 0.025 * sin(2 * t), '164,200,255')
    for (let j = 0; j < 11; j++) {
      dot(c, 931 + 80 * Math.sin(j * 19) + t * 1.6, 164 + 127 * Math.cos(j * 5) - t * ((j % 3) + 0.4), 0.6, 0.5, `rgba(250,196,129,${0.14 + 0.12 * sin(j + t)})`)
    }
  }
  if (id === 'listen') {
    const glint = ease(f, 1705, 1726) - ease(f, 1726, 1754) + ease(f, 1830, 1852) * 0.4
    light(c, 713, 332, 9, 10, 0.43 * clamp(glint), '201,232,255')
    dot(c, 712, 329 + 5 * clamp(glint), 1.14, 1.6, `rgba(244,252,255,${0.18 + 0.65 * clamp(glint)})`)
  }
  if (name === 'near_hesitate') {
    blinkNear(c, f, 1344)
    light(c, 538, 333, 153, 145, 0.05 + 0.03 * sin(2 * t), '137,195,255')
  }
  if (name === 'near_e1' || name === 'freeze' || name === 'home_smile') {
    light(c, 538, 333, 140, 130, 0.045 + 0.02 * sin(2 * t), '137,195,255')
  }
  if (name === 'storage') {
    fingerTap(c, f, 534, 404, 488, 514, 534, false)
  }
  if (name === 'cleanup') {
    const taps = [638, 686, 734, 782, 830]
    for (const tf of taps) {
      fingerTap(c, f, 606, 222, tf - 18, tf, tf + 16, false)
    }
  }
  if (name === 'hover_delete' || name === 'play_vm') {
    fingerHoverAccidentalTap(c, f)
  }
  if (name === 'cancel') {
    fingerTap(c, f, 534, 466, 1912, 1938, 1964, false)
  }
  if (name === 'office_phone') {
    fingerHoverWithdraw(c, f, 534, 374, 3192, 3228, 3255, 3282, true)
  }
  if (name === 'loss_phone') {
    fingerHoverWithdraw(c, f, 534, 374, 4502, 4540, 4568, 4594, false)
  }
  if (name === 'mom_ring') {
    fingerTap(c, f, 584, 444, 4858, 4882, 4904, true)
  }
  if (name === 'open_edit') {
    fingerTap(c, f, 608, 122, 5624, 5646, 5668, false)
  }
  if (name === 'save_home') {
    fingerTap(c, f, 534, 404, 5918, 5942, 5968, false)
  }
  if (name === 'rest' || name === 'pillow') {
    light(c, 640, 290, 180, 160, 0.06 + 0.02 * sin(1.6 * t), '255,204,132')
  }
}
