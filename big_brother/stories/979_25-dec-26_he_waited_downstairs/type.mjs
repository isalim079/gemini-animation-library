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
export const AMBER = '#F1B263'
export const INK = '#241916'

// Frame 0 Hook Title ("DON'T KNOCK") — Shot 1 & Cover
export function drawHookTitle(c, alpha = 1) {
  if (alpha <= 0.005) return
  c.save()
  c.globalAlpha = alpha
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '800 92px "Avenir Next", "Helvetica Neue", sans-serif'
  c.lineJoin = 'round'
  c.lineWidth = 14
  c.strokeStyle = 'rgba(18, 16, 22, 0.92)'
  c.shadowColor = 'rgba(0, 0, 0, 0.55)'
  c.shadowBlur = 18
  c.shadowOffsetY = 6
  c.strokeText("DON'T KNOCK", 540, 265)
  c.shadowColor = 'transparent'
  c.fillStyle = '#FFF9EC'
  c.fillText("DON'T KNOCK", 540, 265)
  c.restore()
}

// Shot 6 Animated Title over living scene ("He Waited Downstairs")
export function drawSceneTitle(c, tLocal) {
  // Shot 6 is 6.0s (38s..44s). Reveal 0.6..2.2s, hold 2.2..4.8s, dissolve 4.8..5.7s
  const fadeOut = 1 - ease(tLocal, 4.8, 5.7)
  if (fadeOut <= 0.005) return
  const text = 'He Waited Downstairs'
  c.save()
  c.font = '400 78px Baskerville, Georgia, serif'
  c.textAlign = 'left'
  c.textBaseline = 'alphabetic'
  const chars = [...text]
  const widths = chars.map(ch => c.measureText(ch).width)
  const tracking = 2.5
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1)
  let x = 540 - totalW / 2
  const baseY = 1525

  // Subtle dark gradient readability band under lower title
  const bgAlpha = ease(tLocal, 0.4, 1.1) * fadeOut * 0.45
  const grad = c.createLinearGradient(0, 1410, 0, 1630)
  grad.addColorStop(0, 'rgba(8, 10, 16, 0)')
  grad.addColorStop(0.5, `rgba(8, 10, 16, ${bgAlpha})`)
  grad.addColorStop(1, 'rgba(8, 10, 16, 0)')
  c.fillStyle = grad
  c.fillRect(0, 1410, 1080, 220)

  // Thin warm gold rule above title
  const ruleW = 280 * ease(tLocal, 0.5, 1.5)
  c.globalAlpha = 0.85 * ease(tLocal, 0.5, 1.2) * fadeOut
  c.fillStyle = AMBER
  c.fillRect(540 - ruleW / 2, baseY - 82, ruleW, 2.5)

  for (let i = 0; i < chars.length; i++) {
    const u = ease(tLocal, 0.65 + i * 0.045, 1.35 + i * 0.045)
    c.globalAlpha = u * fadeOut
    const dy = 14 * (1 - u)
    c.lineWidth = 5
    c.strokeStyle = 'rgba(12, 10, 14, 0.72)'
    c.strokeText(chars[i], x, baseY + dy)
    c.fillStyle = '#FFF4DD'
    c.fillText(chars[i], x, baseY + dy)
    x += widths[i] + tracking
  }
  c.restore()
}

// Shorts Open Captions (STYLE_SHEET.md §10: 64px bold, #FFF8EC, #241916 6px stroke, #FFC400 active/hero word, safe band x=90..900, y=1250..1450)
export function drawCaption(c, f) {
  const t = f / tl.fps
  const grp = tl.captions.find(g => g[0][1] - 0.04 <= t && g[g.length - 1][2] + 0.14 > t)
  if (!grp) return

  const tStart = grp[0][1]
  const tEnd = grp[grp.length - 1][2]
  const enterU = easeOut((t - (tStart - 0.04)) / 0.10) // 6 frames @ 60fps
  const exitU = 1 - ease(t, tEnd + 0.06, tEnd + 0.14)
  const alpha = (0.80 + 0.20 * enterU) * exitU
  const yOff = 10 * (1 - enterU)
  const blockScale = 0.98 + 0.02 * enterU

  c.save()
  c.font = '800 62px "Avenir Next", "Helvetica Neue", sans-serif'
  c.textBaseline = 'alphabetic'
  c.textAlign = 'left'
  c.lineJoin = 'round'

  // Wrap into at most 2 lines fitting inside maxW = 790 px (x=90..900 centered at 495)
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
