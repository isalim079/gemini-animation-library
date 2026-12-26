import { clamp, ease } from './type.mjs'

// Morning golden sunlight shafts & drifting pollen/dust motes
export function drawMorningSun(c, tGlobal, intensity = 0.18) {
  c.save()
  const drift = Math.sin(tGlobal * 0.28) * 22
  const g = c.createLinearGradient(0, 0, 960 + drift, 1520)
  g.addColorStop(0, `rgba(255, 230, 168, ${intensity})`)
  g.addColorStop(0.45, `rgba(255, 220, 148, ${intensity * 0.42})`)
  g.addColorStop(1, 'rgba(255, 220, 148, 0)')
  c.fillStyle = g
  c.fillRect(0, 0, 1080, 1920)

  c.fillStyle = `rgba(255, 246, 218, ${intensity * 1.3})`
  for (let i = 0; i < 14; i++) {
    const seed = i * 83.17
    const mx = ((seed * 15.3 + tGlobal * (8 + (i % 4) * 3)) % 980) + 40
    const my = ((seed * 31.7 + Math.sin(tGlobal * 0.65 + i) * 24 + tGlobal * 3.5) % 1420) + 100
    const r = 1.6 + (i % 3) * 0.9
    const tw = 0.45 + 0.55 * Math.sin(tGlobal * 1.2 + seed)
    c.globalAlpha = intensity * 1.35 * tw
    c.beginPath()
    c.arc(mx, my, r, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

// Gentle curtain breeze / soft window light sway for Wade's interior window shots
export function drawCurtainBreeze(c, tGlobal, alpha = 0.10) {
  c.save()
  const sway = Math.sin(tGlobal * 0.9) * 26
  const g = c.createLinearGradient(0, 200, 420 + sway, 1400)
  g.addColorStop(0, `rgba(255, 240, 210, ${alpha})`)
  g.addColorStop(0.6, `rgba(255, 232, 190, ${alpha * 0.35})`)
  g.addColorStop(1, 'rgba(255, 232, 190, 0)')
  c.fillStyle = g
  c.fillRect(0, 0, 620, 1920)
  c.restore()
}

// Natural falling rain streaks & glistening droplets down the window glass (Scene 4)
export function drawRainOnWindow(c, tGlobal, density = 1.0) {
  c.save()
  // Soft cool rain streaks outside glass
  c.strokeStyle = `rgba(195, 215, 235, ${0.26 * density})`
  c.lineWidth = 2.0
  for (let i = 0; i < 42; i++) {
    const seed = i * 47.91
    const x = ((seed * 23.7 + tGlobal * 36) % 1160) - 40
    const y = ((seed * 59.3 + tGlobal * (540 + (i % 5) * 95)) % 2100) - 120
    const len = 36 + (i % 4) * 16
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - len * 0.14, y + len)
    c.stroke()
  }
  // Slowly sliding glass droplets
  for (let i = 0; i < 18; i++) {
    const seed = i * 113.3
    const dx = ((seed * 19.1) % 940) + 70
    const speed = 28 + (i % 4) * 14
    const dy = ((seed * 41.7 + tGlobal * speed) % 1620) + 120
    const r = 3.0 + (i % 3) * 1.4
    c.fillStyle = `rgba(218, 234, 248, ${0.32 * density})`
    c.beginPath()
    c.ellipse(dx, dy, r * 0.72, r * 1.45, 0, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

// Crisp childlike crayon handwriting "MY FRIEND WADE." rendered deterministically on the drawing close-up (Scene 5)
export function drawDrawingText(c, zoom = 1.0, px = 0.5, py = 0.5, alpha = 1.0) {
  c.save()
  const cx = 1080 * px
  const cy = 1920 * py
  c.translate(cx, cy)
  c.scale(zoom, zoom)
  c.translate(-cx, -cy)
  c.globalAlpha = alpha

  // Slight natural childish tilt (-2.2 deg) placed cleanly in upper paper region
  c.translate(540, 560)
  c.rotate(-0.038)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '700 66px "Marker Felt", "Chalkboard SE", "Comic Sans MS", "Avenir Next", sans-serif'

  // Subtle crayon double-pass texture in warm navy-blue/red child crayon tones
  c.fillStyle = 'rgba(38, 62, 118, 0.90)'
  c.fillText('MY FRIEND WADE.', 0, 0)
  c.fillStyle = 'rgba(38, 62, 118, 0.35)'
  c.fillText('MY FRIEND WADE.', 1.5, 1.2)
  c.restore()
}

// Rich golden evening sunset glow (Scene 7)
export function drawSunsetGlow(c, tGlobal, intensity = 0.26) {
  c.save()
  const g = c.createRadialGradient(540, 360, 80, 540, 520, 1280)
  g.addColorStop(0, `rgba(255, 196, 108, ${intensity})`)
  g.addColorStop(0.5, `rgba(255, 152, 74, ${intensity * 0.45})`)
  g.addColorStop(1, 'rgba(255, 130, 60, 0)')
  c.fillStyle = g
  c.fillRect(0, 0, 1080, 1920)
  c.restore()
}

// Color progression grade + gentle edge vignette
export function drawGrade(c, warmth = 0.25, vig = 0.20) {
  c.save()
  if (warmth > 0) {
    c.fillStyle = `rgba(255, 198, 114, ${warmth * 0.09})`
    c.fillRect(0, 0, 1080, 1920)
  } else if (warmth < 0) {
    c.fillStyle = `rgba(74, 106, 154, ${-warmth * 0.12})`
    c.fillRect(0, 0, 1080, 1920)
  }
  if (vig > 0) {
    const g = c.createRadialGradient(540, 920, 380, 540, 960, 1240)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, `rgba(12, 14, 20, ${vig})`)
    c.fillStyle = g
    c.fillRect(0, 0, 1080, 1920)
  }
  c.restore()
}
