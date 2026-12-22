import { loadImage } from '@napi-rs/canvas'
import fs from 'node:fs'
import { tl, ease, title, caption } from './type.mjs'
import { display } from './screen.mjs'
import { animate, handset, pillowHandset } from './acting.mjs'

export { tl }

const plan = JSON.parse(fs.readFileSync('lenses.json', 'utf8'))
export const pillowCfg = fs.existsSync('pillow_screen.json')
  ? JSON.parse(fs.readFileSync('pillow_screen.json', 'utf8'))
  : { a: 0.44, b: 0, c: 0, d: 0.44, e: 560, f: 112 }

export const stills = {}
for (const name of new Set([...Object.values(plan).map((v) => v[0]), 'dad'])) {
  const p = 'assets/' + name + '.png'
  if (fs.existsSync(p)) {
    stills[name] = await loadImage(p)
  }
}

export function draw(cv, f, subs = false) {
  const c = cv.getContext('2d')
  c.resetTransform()
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.scale(cv.width / 1920, cv.height / 1080)

  const s = tl.shots.find((v) => f >= v.in_frame && f < v.out_frame)
  if (!s) throw Error('Frame ' + f)
  if (s.name === 'title') {
    title(c, f, s)
    return
  }

  const name = s.name
  const [id, from, to, px, py] = plan[name]
  const img = stills[id]
  if (!img) throw Error('Missing plate: ' + id)

  const u = (f - s.in_frame) / (s.out_frame - s.in_frame)
  const t = (f - s.in_frame) / 30
  const k = ease(u, -0.1, 1.12)
  const zoom = from + (to - from) * k

  c.save()
  c.scale(1920 / img.width, 1080 / img.height)
  c.translate(px, py)
  c.scale(zoom, zoom)
  c.translate(-px, -py)
  c.drawImage(img, 0, 0)

  if (id === 'phone' || id === 'phone_day' || id === 'phone_office') {
    handset(c, (ctx) => display(ctx, f, name, stills.dad))
  } else if (id === 'pillow') {
    pillowHandset(c, (ctx) => display(ctx, f, 'pillow', stills.dad), pillowCfg)
  }

  animate(c, { name, id, f, t, u, stills, img })
  c.restore()

  // Motivated transitions: fade to black before title, fade in from title, fade to black at end
  if (name === 'chest' && f >= 2108) {
    c.fillStyle = `rgba(5,7,9,${ease(f, 2108, 2144)})`
    c.fillRect(0, 0, 1920, 1080)
  } else if (name === 'day_ext' && f < 2328) {
    c.fillStyle = `rgba(5,7,9,${1 - ease(f, 2310, 2328)})`
    c.fillRect(0, 0, 1920, 1080)
  } else if (name === 'pillow' && f >= 6435) {
    c.fillStyle = `rgba(5,7,9,${ease(f, 6435, 6480)})`
    c.fillRect(0, 0, 1920, 1080)
  }

  if (subs) caption(c, f)
}
