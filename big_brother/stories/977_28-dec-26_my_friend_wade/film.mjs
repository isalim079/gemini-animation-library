import { loadImage } from '@napi-rs/canvas'
import { tl, clamp, ease, drawCaption } from './type.mjs'
import {
  drawMorningSun,
  drawCurtainBreeze,
  drawRainOnWindow,
  drawDrawingText,
  drawSunsetGlow,
  drawGrade,
} from './overlays.mjs'

export { tl }

const PLATE_NAMES = [
  's01a_street', 's01b_woman', 's01c_dog_mom',
  's02a_wade_window', 's02b_roman_wave', 's02c_wade_confused', 's02d_wade_waveback',
  's03a_morning_both', 's03b_wade_waiting', 's03c_curtains_watch',
  's04a_rain_window', 's04b_umbrella_pass', 's04c_wade_quiet',
  's05a_sun_returns', 's05b_front_gate', 's05c_drawing_cu', 's05d_wade_kneels',
  's06a_framed', 's06b_steps_out', 's06c_neighbors', 's06d_gathering',
  's07a_sunset_wave', 's07b_wade_friends', 's07c_neighborhood_pull',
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
  const fLocal = clampedF - s.in_frame
  const tGlobal = clampedF / tl.fps

  c.fillStyle = '#0D1117'
  c.fillRect(0, 0, 1080, 1920)

  switch (s.name) {
    case 's01_waves': {
      // Scene 01 [0, 600) (00:00–00:20): Establishing street [0, 180), woman watering flowers [180, 390), dog walker + mom [390, 600)
      if (fLocal < 180) {
        const su = fLocal / 180
        drawPlate(c, stills.s01a_street, 1.01 + 0.03 * su, 0.50, 0.52, -10 * su, 0)
      } else if (fLocal < 390) {
        const su = (fLocal - 180) / 210
        drawPlate(c, stills.s01b_woman, 1.01 + 0.03 * su, 0.48, 0.48)
      } else {
        const su = (fLocal - 390) / 210
        drawPlate(c, stills.s01c_dog_mom, 1.01 + 0.03 * su, 0.50, 0.44)
      }
      drawMorningSun(c, tGlobal, 0.20)
      drawGrade(c, 0.30, 0.16)
      break
    }

    case 's02_old_man': {
      // Scene 02 [600, 1260) (00:20–00:42): Wade at dim window [0, 210), Roman waves [210, 360), Wade checks behind [360, 480), Wade slowly waves back [480, 660)
      if (fLocal < 210) {
        const su = fLocal / 210
        drawPlate(c, stills.s02a_wade_window, 1.01 + 0.035 * su, 0.42, 0.46)
        drawCurtainBreeze(c, tGlobal, 0.06)
        drawGrade(c, -0.22, 0.24)
      } else if (fLocal < 360) {
        const su = (fLocal - 210) / 150
        drawPlate(c, stills.s02b_roman_wave, 1.01 + 0.03 * su, 0.50, 0.45)
        drawMorningSun(c, tGlobal, 0.18)
        drawGrade(c, 0.28, 0.15)
      } else if (fLocal < 480) {
        const su = (fLocal - 360) / 120
        drawPlate(c, stills.s02c_wade_confused, 1.01 + 0.02 * su, 0.50, 0.45)
        drawCurtainBreeze(c, tGlobal, 0.07)
        drawGrade(c, -0.18, 0.23)
      } else {
        const su = (fLocal - 480) / 180
        drawPlate(c, stills.s02d_wade_waveback, 1.01 + 0.035 * ease(su, 0, 1), 0.48, 0.44)
        drawCurtainBreeze(c, tGlobal, 0.12)
        drawGrade(c, 0.06, 0.20)
      }
      break
    }

    case 's03_routine': {
      // Scene 03 [1260, 1950) (00:42–01:05): Match cuts across mornings
      // Morning 2 both hands [0, 210), Morning 3 Wade waiting [210, 450), Morning 4 curtains + watch [450, 690)
      if (fLocal < 210) {
        const su = fLocal / 210
        drawPlate(c, stills.s03a_morning_both, 1.01 + 0.025 * su, 0.50, 0.46)
        drawMorningSun(c, tGlobal, 0.20)
        drawGrade(c, 0.28, 0.16)
      } else if (fLocal < 450) {
        const su = (fLocal - 210) / 240
        drawPlate(c, stills.s03b_wade_waiting, 1.01 + 0.025 * su, 0.46, 0.46)
        drawCurtainBreeze(c, tGlobal, 0.14)
        drawGrade(c, 0.18, 0.18)
      } else {
        const su = (fLocal - 450) / 240
        drawPlate(c, stills.s03c_curtains_watch, 1.01 + 0.03 * su, 0.48, 0.45)
        drawCurtainBreeze(c, tGlobal, 0.16)
        drawGrade(c, 0.22, 0.18)
      }
      break
    }

    case 's04_empty': {
      // Scene 04 [1950, 2640) (01:05–01:28): Rainy morning — Wade at window [0, 240), umbrella passes [240, 450), quiet disappointment [450, 690)
      if (fLocal < 240) {
        const su = fLocal / 240
        drawPlate(c, stills.s04a_rain_window, 1.005 + 0.02 * su, 0.46, 0.46)
        drawRainOnWindow(c, tGlobal, 1.0)
      } else if (fLocal < 450) {
        const su = (fLocal - 240) / 210
        drawPlate(c, stills.s04b_umbrella_pass, 1.01 + 0.025 * su, 0.50, 0.48)
        drawRainOnWindow(c, tGlobal, 1.15)
      } else {
        const su = (fLocal - 450) / 240
        drawPlate(c, stills.s04c_wade_quiet, 1.005 + 0.025 * ease(su, 0, 1), 0.50, 0.44)
        drawRainOnWindow(c, tGlobal, 0.85)
      }
      drawGrade(c, -0.42, 0.26)
      break
    }

    case 's05_surprise': {
      // Scene 05 [2640, 3450) (01:28–01:55): Sunlight returns [0, 180), front gate [180, 360), drawing close-up [360, 570), Wade kneels [570, 810)
      if (fLocal < 180) {
        const su = fLocal / 180
        drawPlate(c, stills.s05a_sun_returns, 1.01 + 0.03 * su, 0.50, 0.48)
        drawMorningSun(c, tGlobal, 0.24)
        drawGrade(c, 0.34, 0.14)
      } else if (fLocal < 360) {
        const su = (fLocal - 180) / 180
        drawPlate(c, stills.s05b_front_gate, 1.01 + 0.025 * su, 0.50, 0.48)
        drawMorningSun(c, tGlobal, 0.22)
        drawGrade(c, 0.32, 0.15)
      } else if (fLocal < 570) {
        // Hold drawing close-up for 7 full seconds so audience reads "MY FRIEND WADE."
        const su = (fLocal - 360) / 210
        const z = 1.005 + 0.03 * ease(su, 0, 1)
        drawPlate(c, stills.s05c_drawing_cu, z, 0.50, 0.48)
        drawDrawingText(c, z, 0.50, 0.48, 1.0)
        drawMorningSun(c, tGlobal, 0.14)
        drawGrade(c, 0.24, 0.14)
      } else {
        const su = (fLocal - 570) / 240
        drawPlate(c, stills.s05d_wade_kneels, 1.008 + 0.035 * ease(su, 0, 1), 0.48, 0.44)
        drawMorningSun(c, tGlobal, 0.22)
        drawGrade(c, 0.36, 0.15)
      }
      break
    }

    case 's06_family': {
      // Scene 06 [3450, 4350) (01:55–02:25): Framed drawing [0, 210), Wade steps out [210, 420), vegetables & kids [420, 630), garden gathering [630, 900)
      if (fLocal < 210) {
        const su = fLocal / 210
        drawPlate(c, stills.s06a_framed, 1.01 + 0.025 * su, 0.50, 0.46)
        drawMorningSun(c, tGlobal, 0.20)
        drawGrade(c, 0.30, 0.16)
      } else if (fLocal < 420) {
        const su = (fLocal - 210) / 210
        drawPlate(c, stills.s06b_steps_out, 1.01 + 0.03 * su, 0.50, 0.48)
        drawMorningSun(c, tGlobal, 0.22)
        drawGrade(c, 0.34, 0.15)
      } else if (fLocal < 630) {
        const su = (fLocal - 420) / 210
        drawPlate(c, stills.s06c_neighbors, 1.01 + 0.025 * su, 0.50, 0.46)
        drawMorningSun(c, tGlobal, 0.22)
        drawGrade(c, 0.36, 0.15)
      } else {
        const su = (fLocal - 630) / 270
        drawPlate(c, stills.s06d_gathering, 1.01 + 0.035 * su, 0.50, 0.48)
        drawSunsetGlow(c, tGlobal, 0.20)
        drawGrade(c, 0.42, 0.15)
      }
      break
    }

    case 's07_final': {
      // Scene 07 [4350, 4950) (02:25–02:45): Sunset wave [0, 180), Wade & friends wave back [180, 390), upward pull & fade to warm sunlight [390, 600)
      if (fLocal < 180) {
        const su = fLocal / 180
        drawPlate(c, stills.s07a_sunset_wave, 1.01 + 0.025 * su, 0.50, 0.46)
        drawSunsetGlow(c, tGlobal, 0.26)
        drawGrade(c, 0.46, 0.14)
      } else if (fLocal < 390) {
        const su = (fLocal - 180) / 210
        drawPlate(c, stills.s07b_wade_friends, 1.01 + 0.03 * ease(su, 0, 1), 0.50, 0.44)
        drawSunsetGlow(c, tGlobal, 0.28)
        drawGrade(c, 0.48, 0.14)
      } else {
        // Slow upward pull revealing the peaceful glowing neighborhood
        const su = (fLocal - 390) / 210
        drawPlate(c, stills.s07c_neighborhood_pull, 1.05 - 0.04 * ease(su, 0, 1), 0.50, 0.42, 0, 24 * ease(su, 0, 1))
        drawSunsetGlow(c, tGlobal, 0.32 + 0.12 * su)
        drawGrade(c, 0.52, 0.12)
      }
      break
    }
  }

  if (subs) drawCaption(c, clampedF)

  // Fade to warm golden sunlight over final 36 frames (4914..4949) per Script Scene 07
  if (clampedF >= tl.frames - 36) {
    const fadeU = ease(clampedF, tl.frames - 36, tl.frames - 1)
    c.fillStyle = `rgba(255, 242, 214, ${fadeU})`
    c.fillRect(0, 0, 1080, 1920)
  }
}
