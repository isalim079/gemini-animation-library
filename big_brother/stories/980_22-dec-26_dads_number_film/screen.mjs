import { round, label, ease, clamp, waveform, houseIcon, amber, ivory } from './type.mjs'

function symbol(c, k, x, y, color) {
  c.save()
  c.translate(x, y)
  c.lineWidth = 3
  c.strokeStyle = color
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  if (k === 0) {
    c.roundRect(-17, -14, 34, 28, 5)
    c.moveTo(-16, 9); c.lineTo(-5, -3); c.lineTo(3, 4); c.lineTo(8, -1); c.lineTo(17, 9)
    c.moveTo(10, -6); c.arc(7, -6, 3, 0, Math.PI * 2)
  } else if (k === 1) {
    c.moveTo(-14, 17); c.lineTo(-12, 8)
    c.bezierCurveTo(-36, -26, 24, -21, 16, 1)
    c.quadraticCurveTo(11, 13, -5, 12); c.closePath()
    for (let i = -1; i <= 1; i++) { c.moveTo(i * 6, -1); c.lineTo(i * 6, 0.01) }
  } else {
    for (let i = 0; i < 5; i++) {
      const a = [5, 12, 17, 9, 4][i]
      c.moveTo(i * 7 - 14, -a); c.lineTo(i * 7 - 14, a)
    }
  }
  c.stroke()
  c.restore()
}

function phoneIcon(c, cx, cy, r, color) {
  c.save()
  c.translate(cx, cy)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(-r * 0.65, -r * 0.55)
  c.quadraticCurveTo(-r * 0.72, r * 0.35, r * 0.55, r * 0.72)
  c.lineTo(r * 0.72, r * 0.38)
  c.lineTo(r * 0.32, r * 0.16)
  c.lineTo(r * 0.16, r * 0.32)
  c.quadraticCurveTo(-r * 0.18, r * 0.15, -r * 0.32, -r * 0.16)
  c.lineTo(-r * 0.16, -r * 0.32)
  c.lineTo(-r * 0.38, -r * 0.72)
  c.closePath()
  c.fill()
  c.restore()
}

function statusBar(c, timeStr, soft, dark, lightMode = false) {
  const fg = lightMode ? '#142030' : ivory
  label(c, timeStr, 54, 42, 20, fg, 600)
  round(c, 328, 28, 32, 15, 3, lightMode ? '#52657a' : soft)
  round(c, 332, 31, 24, 9, 1, lightMode ? '#dce4ee' : dark)
  round(c, 362, 32, 3, 7, 1, lightMode ? '#52657a' : soft)
}

function avatar(c, photo, cx, cy, r) {
  c.beginPath()
  c.arc(cx, cy, r + 4, 0, Math.PI * 2)
  c.strokeStyle = '#f1c68a'
  c.lineWidth = 2
  c.stroke()
  c.save()
  c.beginPath()
  c.arc(cx, cy, r, 0, Math.PI * 2)
  c.clip()
  const size = Math.min(photo.width, photo.height)
  c.drawImage(photo, (photo.width - size) / 2, 0, size, size, cx - r, cy - r, r * 2, r * 2)
  c.restore()
}

function navBack(c, rightText = '', rightHot = false) {
  c.strokeStyle = '#a7c5d9'
  c.lineWidth = 3
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(48, 80); c.lineTo(36, 92); c.lineTo(48, 104)
  c.stroke()
  if (rightText) {
    label(c, rightText, 364, 99, 24, rightHot ? '#ffd08b' : '#a7c5d9', 600, 'Avenir Next', 'right')
  } else {
    for (let i = -1; i < 2; i++) round(c, 349 + 10 * i, 90, 5, 5, 2, '#c2d6e5')
  }
}

// Device glass is 400 x 800. All phone text belongs strictly to this layer.
export function display(c, f, key, photo) {
  c.save()
  const warm = '#ffd08b'
  const soft = '#cad4e5'
  const dark = '#0e1b29'

  const panel = c.createLinearGradient(0, 0, 0, 800)
  panel.addColorStop(0, '#283c53')
  panel.addColorStop(0.58, dark)
  panel.addColorStop(1, '#101926')
  c.fillStyle = panel
  c.fillRect(0, 0, 400, 800)

  const timeMap = {
    storage: '2:14', cleanup: '2:14', phone_photo: '2:14',
    pictures: '2:14', messages: '2:14', notes: '2:14',
    hover_delete: '2:14', play_vm: '2:14', tear_drop: '2:14', cancel: '2:14',
    wake_check: '7:18', office_phone: '2:42', mail: '6:48', loss_phone: '6:51',
    mom_ring: '9:24', mom_dad: '9:26',
    open_edit: '11:42', edit_name: '11:42', save_home: '11:43', pillow: '11:46'
  }
  statusBar(c, timeMap[key] || '2:14', soft, dark)

  if (key === 'storage') {
    label(c, 'Settings', 200, 102, 26, '#a7c5d9', 600)
    // Storage meter card
    round(c, 26, 150, 348, 160, 22, '#1c2b3b')
    label(c, 'Phone Storage', 50, 194, 24, ivory, 600, 'Avenir Next', 'left')
    label(c, '63.9 of 64 GB', 350, 194, 20, '#e38873', 600, 'Avenir Next', 'right')
    round(c, 50, 220, 300, 18, 9, '#0f1822')
    round(c, 50, 220, 294, 18, 9, '#d96954')
    round(c, 50, 220, 118, 18, 9, amber)
    label(c, 'Photos & Media · Apps · Messages', 50, 274, 18, '#9ab0c4', 500, 'Avenir Next', 'left')

    // Alert modal
    round(c, 34, 360, 332, 274, 26, '#233447')
    c.strokeStyle = 'rgba(255,208,139,0.28)'
    c.lineWidth = 1.5
    c.beginPath(); c.roundRect(34, 360, 332, 274, 26); c.stroke()
    label(c, 'Storage Full', 200, 424, 34, ivory, 700)
    label(c, 'You can manage your storage', 200, 468, 21, soft, 500)
    label(c, 'in Settings to free up space.', 200, 496, 21, soft, 500)
    const tapped = f >= 514
    round(c, 58, 536, 284, 64, 16, tapped ? '#ffd08b' : '#33485e')
    label(c, 'Manage Storage', 200, 576, 24, tapped ? dark : warm, 600)
  } else if (key === 'cleanup') {
    navBack(c)
    label(c, 'Storage', 200, 100, 28, ivory, 600)
    const tapFrames = [638, 686, 734, 782, 830]
    const items = [
      ['Old Games', '1.4 GB'],
      ['Screenshots', '840 MB'],
      ['Random Videos', '2.1 GB'],
      ['Downloads', '620 MB'],
      ['Old Messages', '410 MB'],
    ]
    const deletedCount = tapFrames.filter((tf) => f >= tf + 8).length
    const usedFrac = clamp(0.99 - deletedCount * 0.085)
    round(c, 26, 132, 348, 64, 16, '#1a2938')
    round(c, 44, 156, 312, 14, 7, '#0f1822')
    round(c, 44, 156, 312 * usedFrac, 14, 7, deletedCount < 3 ? '#d96954' : amber)

    let y = 228
    for (let i = 0; i < items.length; i++) {
      const tf = tapFrames[i]
      if (f >= tf + 12) continue
      const fadeOut = f >= tf ? 1 - ease(f, tf + 2, tf + 12) : 1
      const active = f >= tf - 4 && f < tf + 6
      c.save()
      c.globalAlpha = fadeOut
      round(c, 26, y, 348, 68, 16, active ? '#4a3538' : '#1d2c3c')
      label(c, items[i][0], 48, y + 42, 24, ivory, 600, 'Avenir Next', 'left')
      label(c, items[i][1], 296, y + 42, 20, '#9db2c6', 500, 'Avenir Next', 'right')
      round(c, 314, y + 18, 44, 32, 10, active ? '#e36454' : '#3a2c33')
      label(c, '×', 336, y + 42, 24, ivory, 700)
      c.restore()
      y += 80
    }
    // Dad stays untouched at bottom
    round(c, 26, 650, 348, 82, 18, '#26384c')
    c.strokeStyle = 'rgba(241,178,99,0.45)'
    c.lineWidth = 1.5
    c.beginPath(); c.roundRect(26, 650, 348, 82, 18); c.stroke()
    avatar(c, photo, 72, 691, 24)
    label(c, 'Dad', 114, 686, 25, ivory, 600, 'Avenir Next', 'left')
    label(c, 'Photos · Messages · Voice', 114, 712, 17, '#a8bccf', 500, 'Avenir Next', 'left')
    label(c, '4.8 GB', 354, 696, 19, warm, 600, 'Avenir Next', 'right')
  } else if (key === 'phone_photo') {
    navBack(c)
    label(c, 'July 14', 200, 96, 23, ivory, 600)
    label(c, 'Dad', 200, 122, 18, '#9cb1c4', 500)
    // Framed Dad photo
    c.save()
    c.beginPath(); c.roundRect(24, 158, 352, 470, 20); c.clip()
    const scale = Math.max(352 / photo.width, 470 / photo.height)
    const dw = photo.width * scale
    const dh = photo.height * scale
    c.drawImage(photo, 200 - dw / 2, 158 + (470 - dh) / 2, dw, dh)
    c.restore()
    round(c, 24, 654, 352, 66, 16, '#1b2938')
    label(c, 'Saved Memories · 1 of 42', 200, 694, 21, soft, 500)
  } else if (['pictures', 'messages', 'notes', 'wake_check', 'mom_dad'].includes(key)) {
    if (key === 'mom_dad') {
      round(c, 118, 22, 164, 30, 15, '#2e7d55')
      label(c, 'Mom · 01:14', 200, 43, 17, ivory, 600)
    }
    navBack(c)
    avatar(c, photo, 200, 222, 103)
    label(c, 'Dad', 200, 405, 62, ivory, 600)
    const idx = key === 'notes' ? 2 : key === 'messages' ? 1 : key === 'pictures' ? 0 : -1
    for (let i = 0; i < 3; i++) {
      const y = 477 + 76 * i
      const active = idx === i
      round(c, 28, y - 33, 344, 65, 16, active ? '#3e5163' : '#1d2c3c')
      symbol(c, i, 72, y, active ? warm : '#8ba4b9')
      label(c, ['Pictures', 'Messages', 'Voice notes'][i], 113, y + 10, 29, active ? warm : soft, 600, 'Avenir Next', 'left')
      label(c, '›', 339, y + 9, 30, active ? warm : '#8ba4b9')
    }
  } else if (key === 'hover_delete') {
    navBack(c)
    avatar(c, photo, 200, 180, 72)
    label(c, 'Dad', 200, 326, 58, ivory, 600)
    const triggered = f >= 1536
    round(c, 22, 378, 356, 168, 22, triggered ? '#33485d' : '#243547')
    label(c, 'Voicemail', 48, 424, 29, ivory, 600, 'Avenir Next', 'left')
    label(c, '0:03', 352, 424, 20, '#c6ced8', 500, 'Avenir Next', 'right')
    const p = triggered ? clamp((f - 1536) / (3.08 * 30)) : 0
    waveform(c, 200, 488, 302, 52, 1, p)
    round(c, 28, 582, 344, 68, 18, '#3b2025')
    c.strokeStyle = '#c4524b'
    c.lineWidth = 1.5
    c.beginPath(); c.roundRect(28, 582, 344, 68, 18); c.stroke()
    label(c, 'Delete Contact', 200, 625, 27, '#f28b82', 600)
    round(c, 28, 666, 344, 62, 18, '#1d2c3c')
    label(c, 'Cancel', 200, 706, 25, soft, 600)
  } else if (key === 'play_vm' || key === 'tear_drop') {
    navBack(c)
    avatar(c, photo, 200, 184, 73)
    label(c, 'Dad', 200, 334, 62, ivory, 600)
    const p = key === 'play_vm' ? clamp((f - 1538.7) / (3.081 * 30)) : 1
    const on = key === 'play_vm' && f < 1634
    round(c, 22, 394, 356, 197, 23, '#27384a')
    label(c, 'Voicemail', 49, 444, 32, ivory, 600, 'Avenir Next', 'left')
    label(c, '0:03', 353, 443, 21, '#c6ced8', 500, 'Avenir Next', 'right')
    waveform(c, 200, 507, 302, 60, 1, p)
    if (on) round(c, 49 + 302 * p - 1.4, 466, 2.8, 81, 1.4, ivory)
    round(c, 162, 612, 76, 76, 38, warm)
    if (on) {
      for (const x of [189, 203]) round(c, x, 636, 8, 28, 2, dark)
    } else {
      c.fillStyle = dark
      c.beginPath(); c.moveTo(193, 635); c.lineTo(214, 650); c.lineTo(193, 665); c.fill()
    }
    if (key === 'tear_drop' && f >= 1770) {
      // Translucent tear landing on glass at f=1772
      const u = ease(f, 1770, 1782)
      const r = 4 + 14 * u
      const dx = 228, dy = 486
      c.save()
      const grad = c.createRadialGradient(dx - r * 0.3, dy - r * 0.3, r * 0.1, dx, dy, r)
      grad.addColorStop(0, 'rgba(235,247,255,0.62)')
      grad.addColorStop(0.65, 'rgba(165,205,235,0.28)')
      grad.addColorStop(1, 'rgba(120,165,205,0.04)')
      c.fillStyle = grad
      c.beginPath(); c.ellipse(dx, dy, r * 0.92, r * 1.12, 0.15, 0, Math.PI * 2); c.fill()
      c.fillStyle = 'rgba(255,255,255,0.85)'
      c.beginPath(); c.ellipse(dx - r * 0.28, dy - r * 0.32, r * 0.22, r * 0.14, -0.5, 0, Math.PI * 2); c.fill()
      c.restore()
    }
  } else if (key === 'cancel') {
    navBack(c)
    avatar(c, photo, 200, 184, 73)
    label(c, 'Dad', 200, 334, 62, ivory, 600)
    const dismissed = f >= 1946
    if (!dismissed) {
      c.fillStyle = 'rgba(5,10,16,0.52)'
      c.fillRect(0, 0, 400, 800)
      const slide = ease(f, 1938, 1946) * 280
      c.save()
      c.translate(0, slide)
      round(c, 24, 486, 352, 138, 22, '#223244')
      label(c, 'Delete "Dad" and all saved', 200, 526, 20, soft, 500)
      label(c, 'voicemails and messages?', 200, 552, 20, soft, 500)
      label(c, 'Delete Contact', 200, 600, 26, '#f28b82', 600)
      const pressed = f >= 1936 && f < 1946
      round(c, 24, 638, 352, 74, 22, pressed ? '#ffd08b' : '#2d4156')
      label(c, 'Cancel', 200, 684, 28, pressed ? dark : ivory, 700)
      c.restore()
    } else {
      for (let i = 0; i < 3; i++) {
        const y = 456 + 76 * i
        round(c, 28, y - 33, 344, 65, 16, '#1d2c3c')
        symbol(c, i, 72, y, '#8ba4b9')
        label(c, ['Pictures', 'Messages', 'Voice notes'][i], 113, y + 10, 29, soft, 600, 'Avenir Next', 'left')
        label(c, '›', 339, y + 9, 30, '#8ba4b9')
      }
    }
  } else if (key === 'office_phone' || key === 'loss_phone') {
    navBack(c)
    avatar(c, photo, 200, 204, 86)
    label(c, 'Dad', 200, 366, 62, ivory, 600)
    label(c, 'Mobile · (555) 014-2891', 200, 412, 20, '#9cb2c6', 500)
    round(c, 156, 474, 88, 88, 44, '#2f8a5b')
    phoneIcon(c, 200, 518, 24, ivory)
    label(c, 'Call', 200, 594, 24, ivory, 600)
    round(c, 28, 638, 344, 64, 16, '#1d2c3c')
    symbol(c, 2, 72, 670, '#8ba4b9')
    label(c, 'Voicemail (1)', 113, 680, 26, soft, 600, 'Avenir Next', 'left')
  } else if (key === 'mail') {
    navBack(c)
    label(c, 'Inbox', 200, 99, 25, '#a7c5d9', 600)
    round(c, 24, 134, 352, 570, 22, '#1a2837')
    label(c, 'Hiring Team', 48, 184, 24, ivory, 700, 'Avenir Next', 'left')
    label(c, '6:48 PM', 352, 184, 18, '#8fa6ba', 500, 'Avenir Next', 'right')
    label(c, 'Application Update', 48, 220, 22, warm, 600, 'Avenir Next', 'left')
    round(c, 48, 246, 304, 2, 1, '#2b3e52')
    const lines = [
      'Hi Ethan,',
      '',
      'Thank you for taking the time',
      'to meet with us this week.',
      '',
      "We've decided to move",
      'forward with another',
      'candidate.',
      '',
      'We wish you all the best.'
    ]
    let y = 290
    for (let i = 0; i < lines.length; i++) {
      const strong = i >= 5 && i <= 7
      label(c, lines[i], 48, y, strong ? 23 : 20, strong ? ivory : soft, strong ? 600 : 500, 'Avenir Next', 'left')
      y += lines[i] === '' ? 20 : 34
    }
  } else if (key === 'mom_ring') {
    const answered = f >= 4882
    label(c, answered ? '00:01' : 'Incoming Call', 200, 148, 24, answered ? '#86dba9' : '#b2c8db', 500)
    label(c, 'Mom', 200, 228, 66, ivory, 600)
    // Soft pulsing ring
    if (!answered) {
      const pulse = ((f - 4812) % 34) / 34
      c.strokeStyle = `rgba(255,208,139,${(1 - pulse) * 0.45})`
      c.lineWidth = 3
      c.beginPath(); c.arc(200, 360, 48 + pulse * 64, 0, Math.PI * 2); c.stroke()
    }
    round(c, 152, 312, 96, 96, 48, '#2d4359')
    label(c, 'M', 200, 378, 48, warm, 600)
    if (!answered) {
      round(c, 68, 594, 82, 82, 41, '#b84842')
      label(c, 'Decline', 109, 708, 20, soft, 500)
      round(c, 250, 594, 82, 82, 41, '#2f8a5b')
      phoneIcon(c, 291, 635, 22, ivory)
      label(c, 'Accept', 291, 708, 20, ivory, 600)
    } else {
      round(c, 159, 594, 82, 82, 41, '#2f8a5b')
      phoneIcon(c, 200, 635, 22, ivory)
      label(c, 'Connected', 200, 708, 22, '#86dba9', 600)
    }
  } else if (key === 'open_edit') {
    const tapped = f >= 5646
    navBack(c, 'Edit', tapped)
    avatar(c, photo, 200, 222, 103)
    label(c, 'Dad', 200, 405, 62, ivory, 600)
    for (let i = 0; i < 3; i++) {
      const y = 477 + 76 * i
      round(c, 28, y - 33, 344, 65, 16, '#1d2c3c')
      symbol(c, i, 72, y, '#8ba4b9')
      label(c, ['Pictures', 'Messages', 'Voice notes'][i], 113, y + 10, 29, soft, 600, 'Avenir Next', 'left')
      label(c, '›', 339, y + 9, 30, '#8ba4b9')
    }
  } else if (key === 'edit_name') {
    navBack(c, 'Done', false)
    avatar(c, photo, 200, 178, 68)
    let text = 'Dad'
    if (f >= 5698) text = 'Dad — '
    if (f >= 5718) text = 'Dad — H'
    if (f >= 5736) text = 'Dad — Ho'
    if (f >= 5754) text = 'Dad — Hom'
    if (f >= 5772) text = 'Dad — Home'
    const hasHouse = f >= 5796

    label(c, 'CONTACT NAME', 36, 298, 17, '#8da4ba', 600, 'Avenir Next', 'left')
    round(c, 28, 314, 344, 72, 16, '#223447')
    c.strokeStyle = amber
    c.lineWidth = 2
    c.beginPath(); c.roundRect(28, 314, 344, 72, 16); c.stroke()
    if (hasHouse) {
      houseIcon(c, 64, 350, 28, amber)
      label(c, text, 94, 360, 32, ivory, 600, 'Avenir Next', 'left')
    } else {
      label(c, text, 48, 360, 32, ivory, 600, 'Avenir Next', 'left')
      if (Math.floor(f / 12) % 2 === 0) {
        c.font = '600 32px "Avenir Next"'
        const tw = c.measureText(text).width
        round(c, 50 + tw, 330, 3, 38, 1.5, amber)
      }
    }
    label(c, 'MOBILE', 36, 434, 17, '#8da4ba', 600, 'Avenir Next', 'left')
    round(c, 28, 450, 344, 62, 16, '#1a2938')
    label(c, '(555) 014-2891', 48, 490, 24, soft, 500, 'Avenir Next', 'left')

    // Subtle dark keyboard at bottom
    round(c, 12, 546, 376, 206, 16, '#14202d')
    const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
    rows.forEach((row, ri) => {
      const kw = 32, gap = 4
      const rw = row.length * kw + (row.length - 1) * gap
      let kx = 200 - rw / 2
      const ky = 564 + ri * 46
      for (const ch of row) {
        round(c, kx, ky, kw, 38, 7, '#27384a')
        label(c, ch, kx + kw / 2, ky + 27, 18, soft, 600)
        kx += kw + gap
      }
    })
    // House symbol key highlighted when tapped at 5796
    round(c, 298, 702, 74, 38, 8, hasHouse ? '#ffd08b' : '#2f4357')
    houseIcon(c, 335, 721, 20, hasHouse ? dark : warm)
    round(c, 108, 702, 178, 38, 8, '#27384a')
    label(c, 'space', 197, 728, 17, soft, 500)
  } else if (key === 'save_home' || key === 'pillow') {
    const saved = key === 'pillow' || f >= 5946
    if (!saved) {
      const pressing = f >= 5940
      navBack(c, 'Save', pressing)
      avatar(c, photo, 200, 198, 78)
      round(c, 28, 326, 344, 72, 16, '#223447')
      houseIcon(c, 64, 362, 28, amber)
      label(c, 'Dad — Home', 94, 372, 32, ivory, 600, 'Avenir Next', 'left')
      round(c, 28, 424, 344, 62, 16, '#1a2938')
      label(c, '(555) 014-2891', 48, 464, 24, soft, 500, 'Avenir Next', 'left')
      round(c, 110, 536, 180, 62, 18, pressing ? '#ffd08b' : '#31465c')
      label(c, 'Save', 200, 576, 26, pressing ? dark : warm, 700)
    } else {
      // Confirmed final contact card: Dad — Home with house icon
      navBack(c)
      avatar(c, photo, 200, 218, 98)
      houseIcon(c, 200, 358, 34, amber)
      label(c, 'Dad — Home', 200, 428, 48, ivory, 600)
      label(c, 'Mobile · (555) 014-2891', 200, 468, 20, '#9eb4c8', 500)
      for (let i = 0; i < 3; i++) {
        const y = 532 + 70 * i
        round(c, 28, y - 30, 344, 60, 16, '#1d2c3c')
        symbol(c, i, 72, y, i === 2 ? warm : '#8ba4b9')
        label(c, ['Pictures', 'Messages', 'Voice notes'][i], 113, y + 9, 27, soft, 600, 'Avenir Next', 'left')
        label(c, '›', 339, y + 8, 28, '#8ba4b9')
      }
    }
  }

  round(c, 137, 768, 126, 5, 2.5, '#ccd5e3')
  c.restore()
}
