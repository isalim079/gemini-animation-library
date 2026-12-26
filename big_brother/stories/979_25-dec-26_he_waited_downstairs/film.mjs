import { loadImage } from '@napi-rs/canvas'
import { tl, clamp, ease, drawHookTitle, drawSceneTitle, drawCaption } from './type.mjs'
import { drawSnow, drawSteam, drawBreathPuff, drawPhoneMessage, drawWatchFace, drawPhotoFrame, drawGrade } from './overlays.mjs'

export { tl }

const PLATE_NAMES = [
  's01_incident', 's02_rule',
  's03_mem1', 's03_mem2', 's03_mem3', 's03_mem4', 's03_mem5',
  's04_watch', 's05_eli_wakes', 's06_title',
  's07_knob_in', 's07_knob_out',
  's08_door_opens', 's09_bare_feet', 's10_hug_sarah',
  's11_threshold', 's12_kitchen', 's13_photo', 's14_ending',
]

export const stills = {}
for (const name of PLATE_NAMES) {
  stills[name] = await loadImage(new URL(`./assets/${name}.png`, import.meta.url))
}

function drawPlate(c, img, zoom, px = 0.5, py = 0.5, panX = 0, panY = 0, alpha = 1) {
  c.save()
  c.globalAlpha = alpha
  const cx = 1080 * px
  const cy = 1920 * py
  c.translate(cx + panX, cy + panY)
  c.scale(zoom, zoom)
  c.translate(-cx, -cy)
  c.drawImage(img, 0, 0, 1080, 1920)
  c.restore()
}

export function draw(cv, f, subs = false) {
  const c = cv.getContext('2d')
  c.resetTransform()
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.scale(cv.width / 1080, cv.height / 1920)

  const clampedF = Math.min(f, tl.frames - 1)
  const s = tl.shots.find(v => clampedF >= v.in_frame && clampedF < v.out_frame) || tl.shots[tl.shots.length - 1]
  const u = (clampedF - s.in_frame) / Math.max(1, s.out_frame - s.in_frame)
  const tLocal = (clampedF - s.in_frame) / tl.fps
  const tGlobal = clampedF / tl.fps
  const k = ease(u, 0, 1)

  c.fillStyle = '#080B12'
  c.fillRect(0, 0, 1080, 1920)

  switch (s.name) {
    case 's01_incident': {
      // Locked 9:16 with gentle breathing settle
      drawPlate(c, stills.s01_incident, 1.0 + 0.015 * k, 0.45, 0.45)
      drawSteam(c, 815, 1340, tGlobal, 0.9, 0.34)
      drawBreathPuff(c, tLocal)
      drawSnow(c, tGlobal, 0.95)
      drawGrade(c, -0.4, 0.24)
      drawHookTitle(c, 1 - ease(tLocal, 4.5, 5.0))
      break
    }
    case 's02_rule': {
      drawPlate(c, stills.s02_rule, 1.02 + 0.045 * k, 0.50, 0.54)
      drawPhoneMessage(c, tLocal)
      drawSnow(c, tGlobal, 0.70)
      drawGrade(c, -0.35, 0.26)
      break
    }
    case 's03_memories': {
      // 5 photo-like frames cross-dissolving ~2.2s each across 11s
      const mems = [stills.s03_mem1, stills.s03_mem2, stills.s03_mem3, stills.s03_mem4, stills.s03_mem5]
      const seg = 11.0 / 5.0
      const idx = Math.min(4, Math.floor(tLocal / seg))
      const subU = (tLocal - idx * seg) / seg
      drawPlate(c, mems[idx], 1.01 + 0.015 * subU, 0.5, 0.48)
      if (idx < 4 && subU > 0.72) {
        const blend = ease(subU, 0.72, 1.0)
        drawPlate(c, mems[idx + 1], 1.01, 0.5, 0.48, 0, 0, blend)
      }
      drawGrade(c, 0.35, 0.30)
      break
    }
    case 's04_watch': {
      drawPlate(c, stills.s04_watch, 1.01 + 0.035 * k, 0.48, 0.50)
      drawWatchFace(c, tLocal)
      drawSteam(c, 840, 1280, tGlobal, 0.65, 0.22)
      drawSnow(c, tGlobal, 0.65)
      drawGrade(c, -0.30, 0.26)
      break
    }
    case 's05_eli_wakes': {
      drawPlate(c, stills.s05_eli_wakes, 1.06 - 0.05 * k, 0.50, 0.48)
      drawSteam(c, 580, 620, tGlobal, 0.5, 0.18)
      drawGrade(c, 0.45, 0.25)
      break
    }
    case 's06_title': {
      drawPlate(c, stills.s06_title, 1.01 + 0.05 * k, 0.50, 0.42)
      drawGrade(c, 0.30, 0.28)
      drawSceneTitle(c, tLocal)
      break
    }
    case 's07_knob': {
      // Matched cuts: Eli hand knob inside (0-2.0s) -> Mark hears latch outside (2.0-4.8s) -> door opening (4.8-8.0s)
      if (tLocal < 2.0) {
        const su = tLocal / 2.0
        drawPlate(c, stills.s07_knob_in, 1.02 + 0.03 * su, 0.52, 0.52)
        drawGrade(c, 0.45, 0.24)
      } else if (tLocal < 4.8) {
        const su = (tLocal - 2.0) / 2.8
        drawPlate(c, stills.s07_knob_out, 1.01 + 0.04 * su, 0.50, 0.42)
        // Warm doorway light beam widening across Mark's right cheek at 0:46
        const beam = ease(su, 0.0, 0.85) * 0.26
        const g = c.createLinearGradient(1080, 0, 320, 0)
        g.addColorStop(0, `rgba(255, 200, 90, ${beam})`)
        g.addColorStop(1, 'rgba(255, 200, 90, 0)')
        c.fillStyle = g
        c.fillRect(0, 0, 1080, 1920)
        drawSnow(c, tGlobal, 0.80)
        drawGrade(c, -0.15 + 0.35 * su, 0.24)
      } else {
        const su = (tLocal - 4.8) / 3.2
        drawPlate(c, stills.s08_door_opens, 1.08 - 0.06 * su, 0.50, 0.46)
        drawSnow(c, tGlobal, 0.45, 760)
        drawGrade(c, 0.20, 0.22)
      }
      break
    }
    case 's08_door_opens': {
      drawPlate(c, stills.s08_door_opens, 1.02 - 0.015 * k, 0.50, 0.46)
      drawSteam(c, 220, 1320, tGlobal, 0.7, 0.25)
      drawSnow(c, tGlobal, 0.50, 820)
      drawGrade(c, 0.15, 0.22)
      break
    }
    case 's09_bare_feet': {
      drawPlate(c, stills.s09_bare_feet, 1.00 + 0.065 * k, 0.50, 0.52)
      drawSteam(c, 860, 1280, tGlobal, 0.75, 0.24)
      drawSnow(c, tGlobal, 0.55)
      drawGrade(c, 0.45, 0.20)
      break
    }
    case 's10_hug_sarah': {
      // Held hug peak with gentle slow drift
      drawPlate(c, stills.s10_hug_sarah, 1.02 + 0.03 * k, 0.50, 0.44, -14 * k, -8 * k)
      drawSteam(c, 540, 820, tGlobal, 0.8, 0.26)
      drawSnow(c, tGlobal, 0.35)
      drawGrade(c, 0.55, 0.20)
      break
    }
    case 's11_threshold': {
      drawPlate(c, stills.s11_threshold, 1.02 + 0.025 * k, 0.52, 0.48, 18 * k, 0)
      drawGrade(c, 0.50, 0.22)
      break
    }
    case 's12_kitchen': {
      drawPlate(c, stills.s12_kitchen, 1.00 + 0.045 * k, 0.52, 0.48)
      drawSteam(c, 560, 1240, tGlobal, 0.8, 0.28)
      drawGrade(c, 0.60, 0.18)
      break
    }
    case 's13_photo': {
      drawPlate(c, stills.s13_photo, 1.02 + 0.02 * clamp(tLocal / 1.55), 0.50, 0.46)
      drawGrade(c, 0.55, 0.20)
      drawPhotoFrame(c, stills.s13_photo, tLocal)
      break
    }
    case 's14_ending': {
      // Hold final 12 frames steady (6.8..7.0s)
      const pullU = ease(tLocal, 0, 6.8)
      drawPlate(c, stills.s14_ending, 1.055 - 0.055 * pullU, 0.50, 0.50)
      drawSteam(c, 740, 290, tGlobal, 1.1, 0.24, '235, 240, 250') // chimney smoke
      drawSnow(c, tGlobal, 0.28)
      drawGrade(c, 0.25, 0.22)
      break
    }
  }

  if (subs) drawCaption(c, clampedF)
}
