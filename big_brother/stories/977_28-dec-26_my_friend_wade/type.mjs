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
export const SPOKEN = '#F2E5C9'
export const GOLD = '#FFC400'
export const UNDERLINE = '#FFBD4F'
export const INK = '#241916'

// Shorts Open Captions (STYLE_SHEET.md §10):
// - Non-overlapping group windows so every phrase animates cleanly in & out
// - Word-by-word active karaoke highlight: active word pops (scale 1.07, -3px lift, gold fill + animated underline)
export function drawCaption(c, f) {
  const t = f / tl.fps
  let activeIdx = -1
  for (let i = 0; i < tl.captions.length; i++) {
    const g = tl.captions[i]
    const nextStart = i + 1 < tl.captions.length ? tl.captions[i + 1][0][1] : 1e9
    const gStart = g[0][1] - 0.04
    const gEnd = Math.min(g[g.length - 1][2] + 0.14, nextStart - 0.02)
    if (t >= gStart && t < gEnd) {
      activeIdx = i
      break
    }
  }
  if (activeIdx < 0) return

  const grp = tl.captions[activeIdx]
  const nextStart = activeIdx + 1 < tl.captions.length ? tl.captions[activeIdx + 1][0][1] : 1e9
  const tStart = grp[0][1]
  const tEnd = Math.min(grp[grp.length - 1][2] + 0.14, nextStart - 0.02)

  const enterU = easeOut((t - (tStart - 0.04)) / 0.11)
  const exitU = 1 - ease(t, Math.max(tStart, tEnd - 0.08), tEnd)
  const alpha = (0.78 + 0.22 * enterU) * exitU
  const yOff = 12 * (1 - enterU)
  const blockScale = 0.96 + 0.04 * enterU

  c.save()
  c.font = '800 58px "Avenir Next", "Helvetica Neue", sans-serif'
  c.textBaseline = 'alphabetic'
  c.textAlign = 'left'
  c.lineJoin = 'round'

  const space = 15
  const maxW = 790
  const lines = [[]]
  let curW = 0
  for (let wi = 0; wi < grp.length; wi++) {
    const w = grp[wi]
    const ww = c.measureText(w[0]).width
    if (lines[lines.length - 1].length > 0 && curW + space + ww > maxW && lines.length < 2) {
      lines.push([])
      curW = 0
    }
    const nextWordA = wi + 1 < grp.length ? grp[wi + 1][1] : w[2] + 0.12
    lines[lines.length - 1].push({
      word: w[0],
      a: w[1],
      b: Math.max(w[2], Math.min(nextWordA, w[2] + 0.08)),
      w: ww,
    })
    curW += (lines[lines.length - 1].length > 1 ? space : 0) + ww
  }

  const lineH = 74
  const centerX = 495 // inside x=90..900 safe area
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
      const isActive = t >= item.a && t < item.b
      const isSpoken = t >= item.b
      let wScale = 1.0
      let liftY = 0
      let ulFrac = 0
      if (isActive) {
        const dur = Math.max(0.08, item.b - item.a)
        const u = clamp((t - item.a) / Math.min(0.09, dur))
        const pop = Math.sin(clamp((t - item.a) / Math.min(0.14, dur)) * Math.PI)
        wScale = 1.0 + 0.075 * pop
        liftY = -3.5 * easeOut(u)
        ulFrac = 0.35 + 0.65 * easeOut(u)
      }
      const cx = x + item.w / 2
      c.save()
      c.translate(cx, y + liftY)
      c.scale(wScale, wScale)
      c.lineWidth = 10
      c.strokeStyle = INK
      c.shadowColor = 'rgba(0, 0, 0, 0.52)'
      c.shadowBlur = 10
      c.shadowOffsetY = 4
      c.strokeText(item.word, -item.w / 2, 0)
      c.shadowColor = 'transparent'
      c.fillStyle = isActive ? GOLD : (isSpoken ? SPOKEN : IVORY)
      c.fillText(item.word, -item.w / 2, 0)

      if (isActive && ulFrac > 0) {
        const uw = item.w * ulFrac
        c.fillStyle = UNDERLINE
        c.fillRect(-uw / 2, 10, uw, 5)
      }
      c.restore()
      x += item.w + space
    }
  }
  c.restore()
}
