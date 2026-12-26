import { loadImage } from '@napi-rs/canvas'
import { tl, clamp, ease, drawCaption } from './type.mjs'
import { drawSunShafts, drawBagSeatShadow, drawGlassesRim, drawLidShadow, drawGrade } from './overlays.mjs'

export { tl }

const PLATE_NAMES = [
  's01a_approach', 's01b_land', 's01c_hand',
  's02a_stepback', 's02b_water',
  's03a_leanin', 's03b_ben_gaze',
  's04a_apron', 's04b_box_table',
  's05a_box_open', 's05b_eyeline', 's05c_boy_aisle',
  's06a_wave_lift', 's06b_place_chair', 's06c_sit',
  's07a_cut_push', 's07b_smile',
]

export const stills = {}
for (const name of PLATE_NAMES) {
  stills[name] = await loadImage(new URL(`./assets/${name}.png`, import.meta.url))
}

function drawPlate(c, img, zoom, px = 0.5, py = 0.5, panX = 0, panY = 0, alpha = 1, scaleX = 1, scaleY = 1) {
  c.save()
  c.globalAlpha = alpha
  const cx = 1080 * px
  const cy = 1920 * py
  c.translate(cx + panX, cy + panY)
  c.scale(zoom * scaleX, zoom * scaleY)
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
  const fLocal = clampedF - s.in_frame
  const u = fLocal / Math.max(1, s.out_frame - s.in_frame)
  const tLocal = fLocal / tl.fps
  const tGlobal = clampedF / tl.fps

  c.fillStyle = '#0D1117'
  c.fillRect(0, 0, 1080, 1920)

  switch (s.name) {
    case 's01_bag': {
      // Shot 01 [0, 120) (0:00–0:04): approach [0, 30), bag lands firmly at frame 30 with base compression + strap settle [30, 78), stopped open hand insert [78, 120)
      if (fLocal < 30) {
        const su = fLocal / 30
        drawPlate(c, stills.s01a_approach, 1.01 + 0.025 * su, 0.52, 0.54)
      } else if (fLocal < 78) {
        const dt = fLocal - 30
        const squash = dt < 4 ? Math.sin((dt / 4) * Math.PI) * 0.018 : 0
        const settleY = dt < 7 ? Math.sin((dt / 7) * Math.PI) * 8 : 0
        const su = dt / 48
        drawPlate(c, stills.s01b_land, 1.02 + 0.015 * su, 0.52, 0.58, 0, settleY, 1, 1 + squash * 0.6, 1 - squash)
        drawBagSeatShadow(c, fLocal - 12)
      } else {
        const su = (fLocal - 78) / 42
        drawPlate(c, stills.s01c_hand, 1.01 + 0.025 * su, 0.48, 0.50)
      }
      drawSunShafts(c, tGlobal, 0.14)
      drawGrade(c, 0.18, 0.18)
      break
    }

    case 's02_retreat': {
      // Shot 02 [120, 240) (0:04–0:08): boy in profile on left stepping back [0, 62), stopped by water station as eyes drop [62, 120)
      if (fLocal < 62) {
        const su = fLocal / 62
        drawPlate(c, stills.s02a_stepback, 1.01 + 0.02 * su, 0.36, 0.46, -12 * su, 0)
      } else {
        const su = (fLocal - 62) / 58
        drawPlate(c, stills.s02b_water, 1.01 + 0.03 * su, 0.36, 0.44)
      }
      drawSunShafts(c, tGlobal, 0.12)
      drawGrade(c, -0.06, 0.21)
      break
    }

    case 's03_question': {
      // Shot 03 [240, 390) (0:08–0:13): OTS Big Brother leaning in [0, 96), cut on Ben's gaze toward serving counter [96, 150)
      if (fLocal < 96) {
        const su = fLocal / 96
        drawPlate(c, stills.s03a_leanin, 1.01 + 0.035 * su, 0.56, 0.45)
        drawGlassesRim(c, tLocal)
      } else {
        const su = (fLocal - 96) / 54
        drawPlate(c, stills.s03b_ben_gaze, 1.01 + 0.03 * su, 0.56, 0.44)
      }
      drawSunShafts(c, tGlobal, 0.15)
      drawGrade(c, 0.22, 0.19)
      break
    }

    case 's04_break': {
      // Shot 04 [390, 540) (0:13–0:18): Mom untying apron at counter + Ben lowering bag [0, 88), Mom setting closed bakery box onto table [88, 150)
      if (fLocal < 88) {
        const su = fLocal / 88
        drawPlate(c, stills.s04a_apron, 1.01 + 0.03 * su, 0.50, 0.44, 0, -10 * su)
      } else {
        const su = (fLocal - 88) / 62
        drawPlate(c, stills.s04b_box_table, 1.02 + 0.025 * su, 0.50, 0.48)
      }
      drawSunShafts(c, tGlobal, 0.16)
      drawGrade(c, 0.30, 0.18)
      break
    }

    case 's05_minutes': {
      // Shot 05 [540, 690) (0:18–0:23): Mom opens cupcake box [0, 88), Ben's eyes turn thoughtful [88, 118), match cut to new boy across aisle [118, 150)
      if (fLocal < 88) {
        const su = fLocal / 88
        drawPlate(c, stills.s05a_box_open, 1.01 + 0.035 * su, 0.50, 0.54)
        drawLidShadow(c, tLocal)
      } else if (fLocal < 118) {
        const su = (fLocal - 88) / 30
        drawPlate(c, stills.s05b_eyeline, 1.01 + 0.025 * su, 0.48, 0.42)
      } else {
        const su = (fLocal - 118) / 32
        drawPlate(c, stills.s05c_boy_aisle, 1.01 + 0.025 * su, 0.50, 0.46)
      }
      drawSunShafts(c, tGlobal, 0.15)
      drawGrade(c, 0.26, 0.19)
      break
    }

    case 's06_chair': {
      // Shot 06 [690, 870) (0:23–0:29): Wide readable aisle: Ben waves & Big Brother lifts chair [0, 82), lowers chair onto 4 contact shadows [82, 144), boy sits [144, 180)
      if (fLocal < 82) {
        const su = fLocal / 82
        drawPlate(c, stills.s06a_wave_lift, 1.01 + 0.02 * su, 0.48, 0.50, 10 * su, 0)
      } else if (fLocal < 144) {
        const su = (fLocal - 82) / 62
        drawPlate(c, stills.s06b_place_chair, 1.01 + 0.025 * su, 0.50, 0.52)
      } else {
        const su = (fLocal - 144) / 36
        drawPlate(c, stills.s06c_sit, 1.01 + 0.02 * su, 0.50, 0.46)
      }
      drawSunShafts(c, tGlobal, 0.16)
      drawGrade(c, 0.30, 0.18)
      break
    }

    case 's07_flower': {
      // Shot 07 [870, 1080) (0:29–0:36): Table insert (Mom divides cupcake, Ben pushes frosting-rose piece) -> cut to new boy's face on "You sure?" (frame ~903) -> hold warm smile through frame 1079 -> gentle soft fade at very end (no logo, no end card)
      const faceCut = tl.face_cut_frame || 903
      if (clampedF < faceCut) {
        const su = (clampedF - s.in_frame) / Math.max(1, faceCut - s.in_frame)
        drawPlate(c, stills.s07a_cut_push, 1.01 + 0.028 * su, 0.50, 0.52)
      } else {
        const su = (clampedF - faceCut) / Math.max(1, s.out_frame - faceCut)
        drawPlate(c, stills.s07b_smile, 1.005 + 0.028 * ease(su, 0, 1), 0.50, 0.44)
      }
      drawSunShafts(c, tGlobal, 0.18)
      drawGrade(c, 0.38, 0.15)
      break
    }
  }

  if (subs) drawCaption(c, clampedF)

  // Gentle soft fade-out over the final 10 frames (1070..1079) per Director's Master Version §4 Shot 07
  if (clampedF >= 1070) {
    const fadeU = ease(clampedF, 1070, 1079) * 0.85
    c.fillStyle = `rgba(10, 12, 16, ${fadeU})`
    c.fillRect(0, 0, 1080, 1920)
  }
}
