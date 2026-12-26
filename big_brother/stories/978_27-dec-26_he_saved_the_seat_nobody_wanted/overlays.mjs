import { clamp, ease } from './type.mjs'

// Subtle midday cafeteria window light shafts & floating dust motes (key from upper-left)
export function drawSunShafts(c, tGlobal, intensity = 0.16) {
  c.save()
  const drift = Math.sin(tGlobal * 0.35) * 18
  const g = c.createLinearGradient(0, 0, 920 + drift, 1480)
  g.addColorStop(0, `rgba(255, 232, 178, ${intensity})`)
  g.addColorStop(0.45, `rgba(255, 224, 160, ${intensity * 0.45})`)
  g.addColorStop(1, 'rgba(255, 224, 160, 0)')
  c.fillStyle = g
  c.fillRect(0, 0, 1080, 1920)

  // Gentle sunlit dust motes
  c.fillStyle = `rgba(255, 244, 214, ${intensity * 1.4})`
  for (let i = 0; i < 14; i++) {
    const seed = i * 97.31
    const mx = ((seed * 13.7 + tGlobal * (9 + (i % 4) * 3)) % 980) + 40
    const my = ((seed * 29.1 + Math.sin(tGlobal * 0.7 + i) * 26 + tGlobal * 4) % 1400) + 120
    const r = 1.6 + (i % 3) * 0.9
    const tw = 0.45 + 0.55 * Math.sin(tGlobal * 1.4 + seed)
    c.globalAlpha = intensity * 1.5 * tw
    c.beginPath()
    c.arc(mx, my, r, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

// Shot 1: Subtle closing seat shadow right as backpack lands at frame 18
export function drawBagSeatShadow(c, fLocal) {
  const landU = ease(fLocal, 16, 22)
  if (landU <= 0.001) return
  c.save()
  const g = c.createRadialGradient(570, 1080, 20, 570, 1080, 220)
  g.addColorStop(0, `rgba(18, 22, 30, ${0.26 * landU})`)
  g.addColorStop(1, 'rgba(18, 22, 30, 0)')
  c.fillStyle = g
  c.fillRect(320, 860, 520, 420)
  c.restore()
}

// Shot 3: Subtle moving rim of cafeteria window light across Big Brother's glasses
export function drawGlassesRim(c, tLocal) {
  const sweep = ease(tLocal, 0.4, 3.0)
  const alpha = 0.22 * Math.sin(clamp(sweep) * Math.PI)
  if (alpha <= 0.005) return
  c.save()
  const x0 = 160 + sweep * 120
  const y0 = 640
  const g = c.createLinearGradient(x0 - 80, y0 - 80, x0 + 80, y0 + 80)
  g.addColorStop(0, 'rgba(255, 245, 210, 0)')
  g.addColorStop(0.5, `rgba(255, 245, 210, ${alpha})`)
  g.addColorStop(1, 'rgba(255, 245, 210, 0)')
  c.fillStyle = g
  c.fillRect(40, 460, 440, 380)
  c.restore()
}

// Shot 5: Moving bakery box lid shadow sweeping gently across the cupcake icing as Mom opens the lid
export function drawLidShadow(c, tLocal) {
  const openU = ease(tLocal, 0.2, 1.8)
  if (openU >= 0.995) return
  const alpha = 0.28 * (1 - openU)
  c.save()
  const yEdge = 960 + openU * 280
  const g = c.createLinearGradient(0, yEdge - 240, 0, yEdge + 80)
  g.addColorStop(0, `rgba(22, 26, 36, ${alpha})`)
  g.addColorStop(0.7, `rgba(22, 26, 36, ${alpha * 0.45})`)
  g.addColorStop(1, 'rgba(22, 26, 36, 0)')
  c.fillStyle = g
  c.fillRect(220, 720, 640, 560)
  c.restore()
}

// Subtle daylight color grade + gentle edge vignette
export function drawGrade(c, warmth = 0.25, vig = 0.20) {
  c.save()
  if (warmth > 0) {
    c.fillStyle = `rgba(255, 206, 128, ${warmth * 0.08})`
    c.fillRect(0, 0, 1080, 1920)
  } else if (warmth < 0) {
    c.fillStyle = `rgba(92, 124, 168, ${-warmth * 0.09})`
    c.fillRect(0, 0, 1080, 1920)
  }
  if (vig > 0) {
    const g = c.createRadialGradient(540, 920, 380, 540, 960, 1220)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, `rgba(12, 14, 20, ${vig})`)
    c.fillStyle = g
    c.fillRect(0, 0, 1080, 1920)
  }
  c.restore()
}
