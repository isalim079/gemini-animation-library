import fs from 'node:fs'

export const tl = JSON.parse(fs.readFileSync(new URL('./timeline.json', import.meta.url)))
export const clamp = x => Math.max(0, Math.min(1, x))
export const ease = (t, a, b) => {
  const u = clamp((t - a) / Math.max(1e-6, b - a))
  return u * u * (3 - 2 * u)
}
export const easeOut = u => {
  const x = clamp(u)
  return 1 - (1 - x) * (1 - x) * (1 - x)
}

export const IVORY = '#FFF8EC'
export const GOLD = '#FFC400'
export const INK = '#241916'

// Shorts Open Captions (STYLE_SHEET.md §10: 64px bold, #FFF8EC, #241916 stroke, #FFC400 active/hero word, safe band x=90..900, y=1250..1450)
export function drawCaption(c, f) {
  const t = f / tl.fps
  const grp = tl.captions.find(g => g[0][1] - 0.04 <= t && g[g.length - 1][2] + 0.14 > t)
  if (!grp) return

  const tStart = grp[0][1]
  const tEnd = grp[grp.length - 1][2]
  const enterU = easeOut((t - (tStart - 0.04)) / 0.10) // 100ms ease out (3 frames @ 30fps)
  const exitU = 1 - ease(t, tEnd + 0.06, tEnd + 0.14)
  const alpha = (0.80 + 0.20 * enterU) * exitU
  const yOff = 10 * (1 - enterU)
  const blockScale = 0.98 + 0.02 * enterU

  c.save()
  c.font = '800 62px "Avenir Next", "Helvetica Neue", sans-serif'
  c.textBaseline = 'alphabetic'
  c.textAlign = 'left'
  c.lineJoin = 'round'

  // Wrap into at most 2 lines fitting inside maxW = 780 px (x=90..900 centered at 495)
  const space = 16
  const maxW = 780
  const lines = [[]]
  let curW = 0
  for (const w of grp) {
    const ww = c.measureText(w[0]).width
    if (lines[lines.length - 1].length > 0 && curW + space + ww > maxW && lines.length < 2) {
      lines.push([])
      curW = 0
    }
    lines[lines.length - 1].push({ word: w[0], a: w[1], b: w[2], hero: !!w[3], w: ww })
    curW += (lines[lines.length - 1].length > 1 ? space : 0) + ww
  }

  const lineH = 78
  const centerX = 495 // inside x=90..900 safe area (protects right-side Shorts UI icons)
  const baseBottomY = 1415

  c.translate(centerX, baseBottomY + yOff)
  c.scale(blockScale, blockScale)
  c.globalAlpha = alpha

  for (let li = 0; li < lines.length; li++) {
    const row = lines[li]
    const rowW = row.reduce((s, o) => s + o.w, 0) + space * (row.length - 1)
    const y = (li - (lines.length - 1)) * lineH
    let x = -rowW / 2

    for (const item of row) {
      const isActive = t >= item.a && t < item.b + 0.06
      const isHeroActive = item.hero && t >= item.a
      const hot = isActive || isHeroActive
      let wScale = 1.0
      if (isActive) {
        const dt = t - item.a
        if (dt < 0.067) wScale = 1.0 + 0.04 * (dt / 0.067)
        else if (dt < 0.133) wScale = 1.04 - 0.04 * ((dt - 0.067) / 0.067)
      }
      const cx = x + item.w / 2
      c.save()
      c.translate(cx, y)
      c.scale(wScale, wScale)
      c.lineWidth = 10
      c.strokeStyle = INK
      c.shadowColor = 'rgba(0, 0, 0, 0.50)'
      c.shadowBlur = 10
      c.shadowOffsetY = 4
      c.strokeText(item.word, -item.w / 2, 0)
      c.shadowColor = 'transparent'
      c.fillStyle = hot ? GOLD : IVORY
      c.fillText(item.word, -item.w / 2, 0)
      c.restore()
      x += item.w + space
    }
  }
  c.restore()
}
