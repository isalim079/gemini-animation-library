import fs from 'node:fs'

export const tl = JSON.parse(fs.readFileSync('timeline.json', 'utf8'))
export const clamp = (x) => Math.max(0, Math.min(1, x))
export const ease = (t, a, b) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const ivory = '#fff4dd'
export const amber = '#f1b263'

export function round(c, x, y, w, h, r, b) {
  c.fillStyle = b
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

export function label(c, s, x, y, size, color = ivory, weight = 500, font = 'Avenir Next', align = 'center') {
  c.textAlign = align
  c.fillStyle = color
  c.font = `${weight} ${size}px "${font}"`
  c.fillText(s, x, y)
}

export function houseIcon(c, cx, cy, s, color = amber) {
  c.save()
  c.translate(cx, cy)
  c.strokeStyle = color
  c.fillStyle = color
  c.lineWidth = Math.max(2, s * 0.14)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  // Roof
  c.moveTo(-s * 0.62, -s * 0.02)
  c.lineTo(0, -s * 0.56)
  c.lineTo(s * 0.62, -s * 0.02)
  // Walls
  c.moveTo(-s * 0.44, -s * 0.12)
  c.lineTo(-s * 0.44, s * 0.48)
  c.lineTo(s * 0.44, s * 0.48)
  c.lineTo(s * 0.44, -s * 0.12)
  c.stroke()
  // Small warm door
  c.beginPath()
  c.roundRect(-s * 0.14, s * 0.12, s * 0.28, s * 0.36, s * 0.05)
  c.fill()
  c.restore()
}

export function waveform(c, cx, y, w, h, k, progress = 1, opening = 1) {
  const n = tl.wave.length
  const dx = w / (n - 1)
  c.save()
  for (let j = 0; j < n; j++) {
    const p = j / (n - 1)
    if (opening < p) break
    const z = 2 + k * (h * tl.wave[j] + 2)
    const wid = dx * (1.04 - 0.49 * k)
    const x = cx - w / 2 + j * dx
    round(c, x - wid / 2, y - z / 2, wid, z, Math.min(z / 2, wid / 2), p <= progress ? amber : '#788290')
  }
  c.restore()
}

function tracked(c, string, y, font, space, shade, t, reveal) {
  c.save()
  c.font = font
  c.fillStyle = shade
  c.textAlign = 'left'
  const widths = [...string].map((a) => c.measureText(a).width)
  let x = 960 - (widths.reduce((a, b) => a + b, 0) + space * (widths.length - 1)) / 2
  const opacity = c.globalAlpha
  for (const [i, char] of [...string].entries()) {
    const u = ease(t, 0.42 + i * 0.04, 1.24 + i * 0.04)
    c.globalAlpha = opacity * (reveal ? u : 1)
    c.fillText(char, x, y + (reveal ? 13 * (1 - u) : 0))
    x += widths[i] + space
  }
  c.restore()
}

export function title(c, f, shot) {
  const t = (f - shot.in_frame) / 30
  const dur = (shot.out_frame - shot.in_frame) / 30
  c.save()
  c.fillStyle = '#050709'
  c.fillRect(0, 0, 1920, 1080)
  c.globalAlpha = 1 - ease(t, dur - 0.85, dur - 0.04)
  const quiet = ease(t, 0.77, 1.99)
  const k = 1 - ease(t, 0.64, 3.95)
  const y = 593 + 14 * quiet
  waveform(c, 960, y, 736 - 174 * quiet, 58, 1 - quiet, 1, ease(t, 0.12, 1.08))
  tracked(c, 'DAD’S NUMBER', 526, '400 149px Baskerville', 11 - 5 * k, ivory, t, true)
  c.globalAlpha *= ease(t, 1.93, 2.78)
  tracked(c, 'A BIG BROTHER FILM', 703, '500 30px "Avenir Next"', 9, '#e5be8d', t, false)
  c.restore()
}

export function caption(c, f) {
  const t = f / 30
  const g = tl.captions.find((a) => a[0][1] <= t && a.at(-1)[2] > t)
  if (!g) return
  c.save()
  c.font = '700 54px "Avenir Next"'
  c.textAlign = 'left'
  const widths = g.map((a) => c.measureText(a[0]).width)
  const space = 15
  const W = widths.reduce((a, b) => a + b, 0) + space * (g.length - 1)
  c.translate(960, 966)
  c.globalAlpha = 0.8 + 0.2 * ease(t, g[0][1], g[0][1] + 0.055)
  round(c, -W / 2 - 26, -62, W + 52, 90, 17, 'rgba(6,12,21,.81)')
  let x = -W / 2
  for (const [j, [s, a, b]] of g.entries()) {
    const hot = t >= a && t < b
    const k = hot ? ease(t, a, Math.min(b, a + 0.07)) : 0
    c.fillStyle = hot ? '#ffd16a' : '#fff9ec'
    c.fillText(s, x, -1.75 * k)
    if (hot) round(c, x, 12, widths[j] * (0.4 + 0.6 * k), 3, 1.5, '#ffbd4f')
    x += widths[j] + space
  }
  c.restore()
}
