// MindFable — "Why Your Wrapped Feels Like It Knows You (Barnum Effect)" · 992_12-dec-26_barnum_wrapped
// 1080x1920 · 30 fps · 32.0 s · 13-shot multiplane 2D cartoon film · deterministic window.render(t)

const TL = await (await fetch('./timeline.json')).json();
const DUR = TL.duration;
const FPS = TL.fps;
const W = 1080;
const H = 1920;

window.DUR = DUR;
await document.fonts.load('900 64px Nunito');

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');

const elTop = document.getElementById('topText');
const elSource = document.getElementById('sourceCard');
const elBadge = document.getElementById('subBadge');
const elCap = document.getElementById('cap');
const elCta = document.getElementById('ctaBox');

// Helpers
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
const easeIn = (k) => Math.pow(clamp(k), 2.4);
const easeIO = (k) => { const x = clamp(k); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

function getRms(arr, t) {
  const f = clamp(Math.floor(t * FPS), 0, arr.length - 1);
  return arr[f] || 0;
}

// ---------------------------------------------------------------------------
// Shared Drawing Components
// ---------------------------------------------------------------------------
function drawNightRoomBg(c, offsetX = 0) {
  c.save();
  // Deep night wall gradient
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#121B2E');
  g.addColorStop(0.55, '#1B2740');
  g.addColorStop(1, '#0F1624');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  // Wall wainscot strip
  c.fillStyle = '#151F33';
  c.fillRect(0, 1180, W, 740);
  c.strokeStyle = '#263554';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, 1180);
  c.lineTo(W, 1180);
  c.stroke();

  // Center night window with blue streetlight glow
  const wx = 540 + offsetX;
  const wy = 360;
  const ww = 340;
  const wh = 420;

  // Blue streetlight beam onto wall
  const beam = c.createRadialGradient(wx, wy + 180, 40, wx, wy + 280, 620);
  beam.addColorStop(0, 'rgba(94, 152, 232, 0.28)');
  beam.addColorStop(0.6, 'rgba(54, 102, 180, 0.10)');
  beam.addColorStop(1, 'rgba(20, 32, 58, 0)');
  c.fillStyle = beam;
  c.fillRect(0, 0, W, H);

  // Window sky
  c.fillStyle = '#1C3561';
  c.fillRect(wx - ww / 2, wy, ww, wh);
  // Subtle moon & streetlight halo outside
  const moonG = c.createRadialGradient(wx + 70, wy + 95, 10, wx + 70, wy + 95, 130);
  moonG.addColorStop(0, 'rgba(220, 238, 255, 0.92)');
  moonG.addColorStop(0.3, 'rgba(130, 182, 255, 0.35)');
  moonG.addColorStop(1, 'rgba(28, 53, 97, 0)');
  c.fillStyle = moonG;
  c.fillRect(wx - ww / 2, wy, ww, wh);
  c.beginPath();
  c.arc(wx + 70, wy + 95, 24, 0, Math.PI * 2);
  c.fillStyle = '#E8F2FF';
  c.fill();

  // Window frame & mullions
  c.strokeStyle = '#2B2B2B';
  c.lineWidth = 10;
  c.strokeRect(wx - ww / 2, wy, ww, wh);
  c.beginPath();
  c.moveTo(wx, wy);
  c.lineTo(wx, wy + wh);
  c.moveTo(wx - ww / 2, wy + wh * 0.52);
  c.lineTo(wx + ww / 2, wy + wh * 0.52);
  c.stroke();
  c.restore();
}

function drawPhoneGlow(c, x, y, r = 440, alpha = 0.34) {
  c.save();
  const g = c.createRadialGradient(x, y, 20, x, y, r);
  g.addColorStop(0, `rgba(247, 232, 198, ${alpha})`);
  g.addColorStop(0.5, `rgba(244, 180, 0, ${alpha * 0.38})`);
  g.addColorStop(1, 'rgba(247, 232, 198, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawSparkles(c, cx, cy, t, spread = 240, count = 9) {
  c.save();
  for (let i = 0; i < count; i++) {
    const phase = (t * 0.65 + i * 0.27) % 1;
    const ang = i * 2.1 + Math.sin(t + i) * 0.3;
    const dist = 60 + phase * spread;
    const sx = cx + Math.cos(ang) * dist * 0.9;
    const sy = cy - phase * 180 + Math.sin(ang) * dist * 0.45;
    const sz = (1 - Math.abs(phase - 0.5) * 2) * (10 + (i % 3) * 5);
    if (sz <= 1) continue;
    c.save();
    c.translate(sx, sy);
    c.fillStyle = i % 2 === 0 ? '#F4B400' : '#F7E8C6';
    c.globalAlpha = clamp((1 - phase) * 1.4, 0, 0.95);
    c.beginPath();
    c.moveTo(0, -sz);
    c.quadraticCurveTo(sz * 0.18, -sz * 0.18, sz, 0);
    c.quadraticCurveTo(sz * 0.18, sz * 0.18, 0, sz);
    c.quadraticCurveTo(-sz * 0.18, sz * 0.18, -sz, 0);
    c.quadraticCurveTo(-sz * 0.18, -sz * 0.18, 0, -sz);
    c.closePath();
    c.fill();
    c.restore();
  }
  c.restore();
}

/**
 * Custom made-up card ("MY YEAR IN SOUND") — ZERO Spotify logo, green, or real app UI.
 */
function drawWrappedCard(c, cx, cy, w, h, opts = {}) {
  const { scroll = 0, highlight = 0, tiltDeg = 0 } = opts;
  c.save();
  c.translate(cx, cy);
  c.rotate((tiltDeg * Math.PI) / 180);

  // Outer phone body
  const pad = Math.round(w * 0.045);
  c.fillStyle = '#181C24';
  c.strokeStyle = '#2B2B2B';
  c.lineWidth = 8;
  c.beginPath();
  c.roundRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2, 42);
  c.fill();
  c.stroke();

  // Inner rounded navy card
  c.save();
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 30);
  c.clip();

  const grad = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  grad.addColorStop(0, '#1D2E54');
  grad.addColorStop(1, '#121E38');
  c.fillStyle = grad;
  c.fillRect(-w / 2, -h / 2, w, h);

  // Subtle decorative cream border inset
  c.strokeStyle = 'rgba(247, 232, 198, 0.25)';
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 20);
  c.stroke();

  // Scrollable inner content
  const scrollPx = scroll * h * 0.62;
  c.translate(0, -scrollPx);

  // Small yellow sparkle icon top-center
  c.save();
  c.translate(0, -h * 0.34);
  const sp = w * 0.065;
  c.fillStyle = '#F4B400';
  c.beginPath();
  c.moveTo(0, -sp);
  c.quadraticCurveTo(sp * 0.2, -sp * 0.2, sp, 0);
  c.quadraticCurveTo(sp * 0.2, sp * 0.2, 0, sp);
  c.quadraticCurveTo(-sp * 0.2, sp * 0.2, -sp, 0);
  c.quadraticCurveTo(-sp * 0.2, -sp * 0.2, 0, -sp);
  c.closePath();
  c.fill();
  c.restore();

  // Line 1 (small): MY YEAR IN SOUND
  c.fillStyle = '#F7E8C6';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `900 ${Math.round(w * 0.056)}px Nunito, sans-serif`;
  c.fillText('MY YEAR IN SOUND', 0, -h * 0.22);

  // Divider accent
  c.fillStyle = '#F4B400';
  c.fillRect(-w * 0.18, -h * 0.16, w * 0.36, 5);

  // Line 2 (big): YOU ARE: THE QUIET DREAMER
  c.fillStyle = '#F7E8C6';
  c.font = `900 ${Math.round(w * 0.068)}px Nunito, sans-serif`;
  c.fillText('YOU ARE:', 0, -h * 0.06);
  c.fillStyle = '#F4B400';
  c.font = `900 ${Math.round(w * 0.092)}px Nunito, sans-serif`;
  c.fillText('THE QUIET', 0, h * 0.06);
  c.fillText('DREAMER', 0, h * 0.165);

  // Line 3 (revealed ONLY on scroll in S2): "Deep down, you feel like nobody really gets you."
  const l3y = h * 0.66;
  if (highlight > 0.01) {
    const hw = (w * 0.84) * clamp(highlight);
    c.fillStyle = 'rgba(244, 180, 0, 0.28)';
    c.beginPath();
    c.roundRect(-w * 0.42, l3y - h * 0.09, hw, h * 0.22, 16);
    c.fill();
  }
  c.fillStyle = '#F7E8C6';
  c.font = `900 ${Math.round(w * 0.062)}px Nunito, sans-serif`;
  c.fillText('"Deep down, you feel', 0, l3y - h * 0.02);
  c.fillText('like nobody really', 0, l3y + h * 0.045);
  c.fillText('gets you."', 0, l3y + h * 0.11);

  c.restore(); // clip
  c.restore(); // root
}

// ---------------------------------------------------------------------------
// 1948 Sepia Classroom Renderer (shared by S5 phone screen & S6 full screen)
// ---------------------------------------------------------------------------
function draw1948Classroom(c, tLocal, slideFrac = 0) {
  c.save();
  // Warm sepia paper background
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#D8C39E');
  g.addColorStop(0.5, '#C9B086');
  g.addColorStop(1, '#A68B62');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  c.translate(-slideFrac * W * 0.06, 0);

  // Blackboard at front
  c.fillStyle = '#3B352B';
  c.strokeStyle = '#5C4630';
  c.lineWidth = 14;
  c.fillRect(140, 390, 800, 310);
  c.strokeRect(140, 390, 800, 310);

  // Chalk header on blackboard
  c.fillStyle = 'rgba(245, 236, 214, 0.72)';
  c.font = '900 42px Nunito, sans-serif';
  c.textAlign = 'center';
  c.fillText('INTRO PSYCHOLOGY · 1948', 540, 485);
  c.strokeStyle = 'rgba(245, 236, 214, 0.45)';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(270, 520);
  c.lineTo(810, 520);
  c.stroke();

  // Big wall clock above right of blackboard
  const ckX = 870, ckY = 300;
  c.beginPath();
  c.arc(ckX, ckY, 64, 0, Math.PI * 2);
  c.fillStyle = '#F2E6CC';
  c.fill();
  c.strokeStyle = '#3A2C1E';
  c.lineWidth = 8;
  c.stroke();
  const secAng = Math.floor(tLocal * 2) * 0.25;
  c.beginPath();
  c.moveTo(ckX, ckY);
  c.lineTo(ckX + Math.cos(secAng - 1.57) * 44, ckY + Math.sin(secAng - 1.57) * 44);
  c.moveTo(ckX, ckY);
  c.lineTo(ckX + 26, ckY - 12);
  c.strokeStyle = '#3A2C1E';
  c.lineWidth = 6;
  c.stroke();

  // Rows of wooden desks & retro cartoon students seen from behind
  const rows = [
    { y: 840, scale: 0.72, cols: [-280, -95, 95, 280] },
    { y: 1080, scale: 0.90, cols: [-310, -105, 105, 310] },
    { y: 1360, scale: 1.12, cols: [-330, -110, 110, 330] },
  ];
  const shirtCols = ['#6E5846', '#7A6B55', '#5C4D3E', '#8A7356'];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let ci = 0; ci < row.cols.length; ci++) {
      const dx = 540 + row.cols[ci];
      const dy = row.y;
      const sc = row.scale;
      c.save();
      c.translate(dx, dy);
      c.scale(sc, sc);

      // Wooden desk top
      c.fillStyle = '#7D5C3B';
      c.strokeStyle = '#2E2216';
      c.lineWidth = 5;
      c.beginPath();
      c.roundRect(-84, 10, 168, 54, 8);
      c.fill();
      c.stroke();

      // Test paper on desk
      c.fillStyle = '#F2E5C9';
      c.fillRect(-44, 18, 88, 34);

      // Student shoulders & back of head
      const bob = Math.sin(tLocal * 7 + r * 2 + ci) * 3;
      c.fillStyle = shirtCols[(r + ci) % shirtCols.length];
      c.beginPath();
      c.roundRect(-52, 42, 104, 72, 26);
      c.fill();
      c.stroke();

      c.beginPath();
      c.arc(0, 14 + bob, 36, 0, Math.PI * 2);
      c.fillStyle = '#4B3A2C';
      c.fill();
      c.stroke();

      // Moving pencil on right hand
      const px = 22 + Math.sin(tLocal * 14 + ci * 1.7) * 8;
      c.strokeStyle = '#2E2216';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(px, 34);
      c.lineTo(px + 18, 12);
      c.stroke();
      c.restore();
    }
  }

  // Subtle vintage sepia paper vignette
  const vig = c.createRadialGradient(540, 960, 320, 540, 960, 1100);
  vig.addColorStop(0, 'rgba(60, 42, 20, 0)');
  vig.addColorStop(1, 'rgba(48, 32, 14, 0.36)');
  c.fillStyle = vig;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ---------------------------------------------------------------------------
// S1 / S12 Mirror Shot Renderer (Zico in S1, Leo in S12)
// ---------------------------------------------------------------------------
function drawMirrorBedShot(c, opts) {
  const { character, t, pushScale, cardBlur, charBlur, expression, mouthOpen, handOnChest, showTear = false, showSparkles = true } = opts;
  c.save();
  c.translate(W / 2, H / 2);
  c.scale(pushScale, pushScale);
  c.translate(-W / 2, -H / 2);

  drawNightRoomBg(c, -180);
  drawPhoneGlow(c, 330, 1260, 540, 0.38);

  // Character in upper-right third under grey blanket
  c.save();
  if (charBlur > 0.2) c.filter = `blur(${charBlur.toFixed(1)}px)`;

  // Pillow & bed headboard behind character
  c.fillStyle = '#2A344B';
  c.strokeStyle = '#141A28';
  c.lineWidth = 8;
  c.beginPath();
  c.roundRect(470, 520, 560, 740, 40);
  c.fill();
  c.stroke();
  c.fillStyle = '#C9CFD8';
  c.beginPath();
  c.ellipse(735, 760, 210, 115, -0.06, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  if (character === 'Zico') {
    window.MindFableZico.drawZico(c, {
      x: 735,
      y: 1275,
      scale: 2.35,
      facing: -1,
      headTilt: -0.06,
      expr: expression || 'curious',
      mouthOpen,
      lookX: -6,
    });
    if (showTear) {
      c.fillStyle = '#9CD8FF';
      c.strokeStyle = '#2B2B2B';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(672, 770, 9, 14, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  } else {
    window.MindFableLeo.drawLeo(c, {
      x: 735,
      y: 960,
      scale: 2.55,
      facing: -1,
      headTilt: expression === 'stunned' ? -4 : 3,
      expression: expression || 'mocking',
      mouthOpen,
      handOnChest,
      showLegs: false,
    });
  }

  // Grey blanket over lower torso
  c.fillStyle = '#6C7587';
  c.strokeStyle = '#2B2B2B';
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(430, 1080);
  c.quadraticCurveTo(730, 1010, 1080, 1070);
  c.lineTo(1080, 1920);
  c.lineTo(400, 1920);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();

  // Phone card in lower-left third
  c.save();
  if (cardBlur > 0.2) c.filter = `blur(${cardBlur.toFixed(1)}px)`;
  drawWrappedCard(c, 325, 1185, 420, 620, { tiltDeg: -5 });
  if (showSparkles) drawSparkles(c, 325, 1140, t, 220, 9);
  c.restore();

  c.restore();
}

// ---------------------------------------------------------------------------
// Main 13-Shot Deterministic Render Function
// ---------------------------------------------------------------------------
function renderScene(t) {
  ctx.clearRect(0, 0, W, H);
  const zMouth = getRms(TL.zico_rms, t);
  const lMouth = getRms(TL.leo_rms, t);

  if (t < 2.60) {
    // S1 (0.00 - 2.60): Hook — Zico + glowing card + rack focus + slow push 100->104%
    const k = easeOut(seg(t, 0, 2.60));
    const rack = easeIO(seg(t, 1.20, 1.50));
    drawMirrorBedShot(ctx, {
      character: 'Zico',
      t,
      pushScale: lerp(1.0, 1.04, k),
      cardBlur: lerp(0, 5.5, rack),
      charBlur: lerp(2.5, 0, rack),
      expression: 'awe',
      mouthOpen: zMouth,
      handOnChest: 0,
      showSparkles: true,
    });
  } else if (t < 5.10) {
    // S2 (2.60 - 5.10): Phone screen insert POV, locked camera, thumb scrolls to line 3 + highlight sweep
    drawNightRoomBg(ctx, 100);
    drawPhoneGlow(ctx, 540, 920, 680, 0.35);

    const scroll = easeOut(seg(t, 2.65, 3.25));
    const hl = easeIO(seg(t, 3.35, 4.75));
    drawWrappedCard(ctx, 540, 880, 680, 1040, { scroll, highlight: hl, tiltDeg: -1.5 });

    // Zico's thumb scrolling up on lower-right of phone
    const thumbY = lerp(1280, 1070, easeOut(seg(t, 2.65, 3.15)));
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(815, thumbY, 62, 108, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Soft blurred gold hoodie shoulder in lower-right foreground
    ctx.save();
    ctx.filter = 'blur(12px)';
    ctx.fillStyle = '#F4B400';
    ctx.beginPath();
    ctx.ellipse(980, 1780, 320, 260, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (t < 7.00) {
    // S3 (5.10 - 7.00): Zico close-up, glossy eyes, one tear forming, hand on chest, push 100->103%
    const k = easeOut(seg(t, 5.10, 7.00));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(lerp(1.0, 1.03, k), lerp(1.0, 1.03, k));
    ctx.translate(-W / 2, -H / 2);

    drawNightRoomBg(ctx, -120);
    drawPhoneGlow(ctx, 420, 1380, 620, 0.34);

    window.MindFableZico.drawZico(ctx, {
      x: 540,
      y: 1680,
      scale: 4.10,
      facing: 1,
      headTilt: 0.04,
      expr: 'curious',
      mouthOpen: zMouth,
    });

    // Glossy eye highlights + one tear forming
    const tearGrow = easeOut(seg(t, 5.45, 6.60));
    ctx.fillStyle = 'rgba(255,255,255,0.90)';
    ctx.beginPath();
    ctx.arc(468, 748, 10, 0, Math.PI * 2);
    ctx.arc(620, 748, 10, 0, Math.PI * 2);
    ctx.fill();
    if (tearGrow > 0.05) {
      ctx.fillStyle = '#9CD8FF';
      ctx.strokeStyle = '#2B2B2B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(455, 796 + tearGrow * 28, 11 * tearGrow, 18 * tearGrow, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (t < 9.20) {
    // S4 (7.00 - 9.20): Wide locked-off two-shot of dorm room (Zico left, Leo right, window center top)
    drawNightRoomBg(ctx, 0);
    drawPhoneGlow(ctx, 240, 1260, 290, 0.28);
    drawPhoneGlow(ctx, 840, 1260, 270, 0.24);

    // Left bed (Zico)
    ctx.fillStyle = '#2A344B';
    ctx.strokeStyle = '#141A28';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(45, 1180, 390, 290, 24);
    ctx.fill();
    ctx.stroke();
    window.MindFableZico.drawZico(ctx, {
      x: 235, y: 1390, scale: 1.50, facing: 1, expr: 'curious', mouthOpen: 0,
    });
    ctx.fillStyle = '#6C7587';
    ctx.beginPath();
    ctx.roundRect(50, 1255, 380, 210, 20);
    ctx.fill();
    ctx.stroke();

    // Right bed (Leo, deadpan, phone glowing on chest)
    ctx.fillStyle = '#2A344B';
    ctx.beginPath();
    ctx.roundRect(645, 1180, 390, 290, 24);
    ctx.fill();
    ctx.stroke();
    window.MindFableLeo.drawLeo(ctx, {
      x: 845, y: 1120, scale: 1.55, facing: -1, expression: 'deadpan', mouthOpen: lMouth, showLegs: false,
    });
    ctx.fillStyle = '#536076';
    ctx.beginPath();
    ctx.roundRect(650, 1255, 380, 210, 20);
    ctx.fill();
    ctx.stroke();
    // Glowing phone resting on Leo's blanket/chest
    ctx.fillStyle = '#F7E8C6';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(790, 1245, 92, 54, 10);
    ctx.fill();
    ctx.stroke();
  } else if (t < 11.20) {
    // S5 (9.20 - 11.20): Leo holds phone up showing sepia 1948 classroom; 10.40-11.20 fast zoom 100%->600% into screen!
    const zK = easeIn(seg(t, 10.40, 11.20));
    const scale = lerp(1.0, 6.2, zK);
    const phoneCx = 540, phoneCy = 1040;

    ctx.save();
    ctx.translate(phoneCx, phoneCy);
    ctx.scale(scale, scale);
    ctx.translate(-phoneCx, -phoneCy);

    drawNightRoomBg(ctx, 180);
    window.MindFableLeo.drawLeo(ctx, {
      x: 610, y: 860, scale: 2.35, facing: -1, expression: 'smug', mouthOpen: lMouth, holdPhone: 1, showLegs: false,
    });

    // Leo's phone held in center showing sepia 1948 classroom (no real video app UI!)
    const pw = 210, ph = 365;
    ctx.fillStyle = '#181C24';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(phoneCx - pw / 2 - 12, phoneCy - ph / 2 - 12, pw + 24, ph + 24, 24);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(phoneCx - pw / 2, phoneCy - ph / 2, pw, ph, 16);
    ctx.clip();
    ctx.translate(phoneCx - pw / 2, phoneCy - ph / 2);
    ctx.scale(pw / W, ph / H);
    draw1948Classroom(ctx, 0, 0);
    ctx.restore();

    ctx.restore();
  } else if (t < 13.90) {
    // S6 (11.20 - 13.90): Flashback 1 — 1948 sepia classroom, slow lateral slide L->R
    draw1948Classroom(ctx, t - 11.20, seg(t, 11.20, 13.90));
  } else if (t < 16.40) {
    // S7 (13.90 - 16.40): Flashback 2 — brown sleeve sliding sealed envelopes onto 3 diagonal desks
    const k = seg(t, 13.90, 16.40);
    ctx.fillStyle = '#C6AC82';
    ctx.fillRect(0, 0, W, H);

    // Soft background classroom
    ctx.save();
    ctx.filter = 'blur(8px)';
    draw1948Classroom(ctx, t - 11.20, 0.5);
    ctx.restore();

    const names = ['M. Vance', 'E. Brooks', 'R. Carter'];
    const trackX = lerp(80, -140, k);
    ctx.save();
    ctx.translate(trackX, 0);

    for (let i = 0; i < 3; i++) {
      const dx = 220 + i * 330;
      const dy = 740 + i * 250;
      // Desk surface
      ctx.fillStyle = '#7D5C3B';
      ctx.strokeStyle = '#2E2216';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(dx - 165, dy - 75, 330, 175, 16);
      ctx.fill();
      ctx.stroke();

      // Envelope slides in at 14.0, 14.6, 15.2
      const slide = easeOut(seg(t, 13.95 + i * 0.60, 14.35 + i * 0.60));
      const ex = lerp(dx - 220, dx, slide);
      const ey = dy + 5;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-0.06 + i * 0.03);
      ctx.fillStyle = '#F7E8C6';
      ctx.strokeStyle = '#3A2C1E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-105, -62, 210, 124, 10);
      ctx.fill();
      ctx.stroke();
      // Envelope flap
      ctx.beginPath();
      ctx.moveTo(-105, -62);
      ctx.lineTo(0, 6);
      ctx.lineTo(105, -62);
      ctx.stroke();
      // Made-up student name
      ctx.fillStyle = '#3A2C1E';
      ctx.font = '900 30px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(names[i], 0, 42);
      ctx.restore();
    }

    // Teacher's hand in brown sleeve (NO face/body above sleeve!)
    const activeIdx = t < 14.55 ? 0 : (t < 15.15 ? 1 : 2);
    const armSlide = easeOut(seg(t, 13.95 + activeIdx * 0.60, 14.40 + activeIdx * 0.60));
    const hx = 220 + activeIdx * 330 - 110 + armSlide * 30;
    const hy = 740 + activeIdx * 250 - 30;
    ctx.strokeStyle = '#2E2216';
    ctx.lineWidth = 76;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 340, hy - 140);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.strokeStyle = '#6A472B';
    ctx.lineWidth = 62;
    ctx.stroke();
    // Hand cuff & mitten
    ctx.fillStyle = '#F5DFC4';
    ctx.strokeStyle = '#2E2216';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(hx + 24, hy + 8, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (t < 19.00) {
    // S8 (16.40 - 19.00): Flashback 3 — students nodding (soft) + big cartoon 0..5 meter filling to 4.3!
    ctx.fillStyle = '#C9B086';
    ctx.fillRect(0, 0, W, H);

    // Slightly soft nodding cartoon students facing front
    ctx.save();
    ctx.filter = 'blur(3.5px)';
    const stuX = [200, 430, 650, 880];
    for (let i = 0; i < stuX.length; i++) {
      const nod = Math.sin(t * 6.5 + i * 1.3) * 10;
      const sx = stuX[i], sy = 1280;
      ctx.fillStyle = i % 2 === 0 ? '#6E5846' : '#584B3C';
      ctx.strokeStyle = '#2E2216';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(sx - 75, sy, 150, 260, 34);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy - 65 + nod, 64, 0, Math.PI * 2);
      ctx.fillStyle = '#F5E5CC';
      ctx.fill();
      ctx.stroke();
      // Happy nodding eyes
      ctx.fillStyle = '#2E2216';
      ctx.beginPath();
      ctx.arc(sx - 20, sy - 70 + nod, 6, 0, Math.PI * 2);
      ctx.arc(sx + 20, sy - 70 + nod, 6, 0, Math.PI * 2);
      ctx.fill();
      // Holding / hugging report
      ctx.fillStyle = '#F7E8C6';
      ctx.fillRect(sx - 44, sy + 40, 88, 108);
      ctx.strokeRect(sx - 44, sy + 40, 88, 108);
    }
    ctx.restore();

    // Big crisp cartoon meter (0 to 5), fills 17.40 -> 18.60, stops EXACTLY at 4.3!
    const fillVal = lerp(0, 4.3, easeOut(seg(t, 17.40, 18.60)));
    const mx = 140, my = 560, mw = 800, mh = 110;

    // Meter housing
    ctx.fillStyle = '#2B231A';
    ctx.strokeStyle = '#F7E8C6';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(mx - 24, my - 90, mw + 48, mh + 220, 32);
    ctx.fill();
    ctx.stroke();

    // Bar track
    ctx.fillStyle = '#4A3D2E';
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 24);
    ctx.fill();

    // Yellow fill up to fillVal / 5.0
    const fw = Math.max(24, (fillVal / 5.0) * mw);
    ctx.fillStyle = '#F4B400';
    ctx.beginPath();
    ctx.roundRect(mx, my, fw, mh, 24);
    ctx.fill();

    // Tick marks 0..5
    ctx.fillStyle = '#F7E8C6';
    ctx.font = '900 38px Nunito, sans-serif';
    ctx.textAlign = 'center';
    for (let n = 0; n <= 5; n++) {
      const tx = mx + (n / 5) * mw;
      ctx.fillText(String(n), tx, my + mh + 54);
    }

    // Numeric readout (clamped <= 4.3)
    ctx.fillStyle = '#F4B400';
    ctx.font = '900 84px Nunito, sans-serif';
    ctx.fillText(`${fillVal.toFixed(1)} / 5`, 540, my - 22);
  } else if (t < 21.60) {
    // S9 (19.00 - 21.60): Overhead 90° desk — 39 reports slide in -> fan out -> 6f punch-in at 20.40 -> red SAME stamp at 20.60
    const punch = lerp(1.0, 1.08, easeOut(seg(t, 20.40, 20.60)));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(punch, punch);
    ctx.translate(-W / 2, -H / 2);

    // Overhead wooden desk
    ctx.fillStyle = '#6E5236';
    ctx.fillRect(0, 0, W, H);

    const gather = easeIO(seg(t, 19.30, 20.25));
    const fan = easeOut(seg(t, 20.30, 20.65));

    // Draw 39 pages sliding in from edges into stack, then fanning out showing identical blur-lines + highlight bar
    for (let i = 0; i < 39; i++) {
      const ang0 = (i / 39) * Math.PI * 2;
      const sx = 540 + Math.cos(ang0) * 760;
      const sy = 960 + Math.sin(ang0) * 960;
      const px = lerp(sx, 540 + (i - 19) * 1.4, gather);
      const py = lerp(sy, 960 + (i - 19) * 0.8, gather);
      const fanAng = i >= 34 ? (i - 36) * 0.16 * fan : 0;
      const fanDx = i >= 34 ? (i - 36) * 78 * fan : 0;

      ctx.save();
      ctx.translate(px + fanDx, py);
      ctx.rotate(lerp((i % 7 - 3) * 0.18, fanAng, gather));
      ctx.fillStyle = '#F7EBD2';
      ctx.strokeStyle = '#3B2D1E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-165, -225, 330, 450, 10);
      ctx.fill();
      ctx.stroke();

      // Identical made-up blur-lines + one yellow highlight bar (NO real Forer quote!)
      if (i >= 34) {
        ctx.fillStyle = '#A89B86';
        for (let ln = 0; ln < 8; ln++) {
          ctx.fillRect(-125, -165 + ln * 42, 250 - (ln % 3) * 35, 14);
        }
        ctx.fillStyle = '#F4B400';
        ctx.fillRect(-125, 5, 240, 26);
      }
      ctx.restore();
    }

    // Red rubber stamp "SAME" hits at 20.60
    if (t >= 20.60) {
      const st = easeOut(seg(t, 20.60, 20.76));
      const sc = lerp(1.75, 1.0, st);
      ctx.save();
      ctx.translate(540, 960);
      ctx.rotate(-0.18);
      ctx.scale(sc, sc);
      ctx.strokeStyle = '#C82828';
      ctx.lineWidth = 14;
      ctx.fillStyle = 'rgba(200, 40, 40, 0.14)';
      ctx.beginPath();
      ctx.roundRect(-220, -86, 440, 172, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C82828';
      ctx.font = '900 118px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SAME', 0, 6);
      ctx.restore();
    }
    ctx.restore();
  } else if (t < 23.60) {
    // S10 (21.60 - 23.60): Reverse pull-out (21.60-22.10), then Zico sits up shocked + 6f snap push 100->112% at 22.20
    const snap = lerp(1.0, 1.12, easeOut(seg(t, 22.20, 22.40)));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(snap, snap);
    ctx.translate(-W / 2, -H / 2);

    drawNightRoomBg(ctx, -160);
    const sitUp = easeOut(seg(t, 21.85, 22.25));
    const zy = lerp(1620, 1480, sitUp);
    window.MindFableZico.drawZico(ctx, {
      x: 540, y: zy, scale: 3.1, facing: 1, headTilt: -0.06, expr: 'surprised', badge: '!', mouthOpen: zMouth,
    });
    // Grey blanket falling off
    const blY = lerp(1100, 1340, sitUp);
    ctx.fillStyle = '#6C7587';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(120, blY, 840, 650, 40);
    ctx.fill();
    ctx.stroke();

    // Fast reverse pull-out overlay from sepia screen (21.60-22.10)
    if (t < 22.10) {
      const pk = easeOut(seg(t, 21.60, 22.10));
      ctx.save();
      ctx.globalAlpha = 1 - pk;
      const sc = lerp(1.0, 0.16, pk);
      ctx.translate(540, 960);
      ctx.scale(sc, sc);
      ctx.translate(-540, -960);
      draw1948Classroom(ctx, 2.0, 0.5);
      ctx.restore();
    }
    ctx.restore();
  } else if (t < 26.80) {
    // S11 (23.60 - 26.80): Leo MCU, calm/smug, eyebrow raise on "YOU", slow push 100->102%
    const k = seg(t, 23.60, 26.80);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(lerp(1.0, 1.02, k), lerp(1.0, 1.02, k));
    ctx.translate(-W / 2, -H / 2);

    ctx.save();
    ctx.filter = 'blur(6px)';
    drawNightRoomBg(ctx, 140);
    ctx.restore();

    const brow = easeOut(seg(t, 25.70, 26.10));
    window.MindFableLeo.drawLeo(ctx, {
      x: 540, y: 1010, scale: 3.35, facing: -1, headTilt: 2, expression: 'smug',
      eyebrowRaise: brow, mouthOpen: lMouth, holdPhone: 1, showLegs: false,
    });
    ctx.restore();
  } else if (t < 30.10) {
    // S12 (26.80 - 30.10): TWIST — Exact mirror of S1! Leo reads Zico's phone, shifts mocking -> stunned, hand on chest
    const k = easeOut(seg(t, 26.80, 30.10));
    const rack = easeIO(seg(t, 28.80, 29.10));
    const stunned = t >= 28.85;
    drawMirrorBedShot(ctx, {
      character: 'Leo',
      t,
      pushScale: lerp(1.0, 1.04, k),
      cardBlur: lerp(0, 5.5, rack),
      charBlur: lerp(2.5, 0, rack),
      expression: stunned ? 'stunned' : 'mocking',
      mouthOpen: lMouth,
      handOnChest: easeOut(seg(t, 29.20, 29.75)),
      showSparkles: true,
    });
  } else {
    // S13 (30.10 - 32.00): 30.10-31.10 Leo holds chest; 31.10-31.90 whip-pan left with motion blur back to S1 frame 0!
    if (t < 31.10) {
      drawMirrorBedShot(ctx, {
        character: 'Leo',
        t,
        pushScale: 1.04,
        cardBlur: 5.5,
        charBlur: 0,
        expression: 'stunned',
        mouthOpen: 0,
        handOnChest: 1,
        showSparkles: true,
      });
    } else if (t < 31.90) {
      const wk = easeIO(seg(t, 31.10, 31.90));
      const speed = Math.sin(wk * Math.PI); // peaks mid-whip
      const blurPx = speed * 28;
      ctx.save();
      if (blurPx > 0.5) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;

      // Slide Leo out right, slide S1 Zico in from left
      ctx.save();
      ctx.translate(wk * W, 0);
      drawMirrorBedShot(ctx, {
        character: 'Leo', t, pushScale: lerp(1.04, 1.0, wk), cardBlur: 5.5, charBlur: 0,
        expression: 'stunned', mouthOpen: 0, handOnChest: 1, showSparkles: false,
      });
      ctx.restore();

      ctx.save();
      ctx.translate((wk - 1) * W, 0);
      drawMirrorBedShot(ctx, {
        character: 'Zico', t: 0, pushScale: 1.0, cardBlur: 0, charBlur: 2.5,
        expression: 'awe', mouthOpen: 0, handOnChest: 0, showSparkles: true,
      });
      ctx.restore();
      ctx.restore();
    } else {
      // 31.90 - 32.00: Dead still on exact S1 Frame 0 landing!
      drawMirrorBedShot(ctx, {
        character: 'Zico',
        t: 0,
        pushScale: 1.0,
        cardBlur: 0,
        charBlur: 2.5,
        expression: 'awe',
        mouthOpen: 0,
        handOnChest: 0,
        showSparkles: true,
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Text & Captions Layer (strictly above bottom 20%, y < 1536)
// ---------------------------------------------------------------------------
function renderUI(t) {
  elTop.style.display = 'none';
  elTop.className = 'top-text';
  elSource.style.display = 'none';
  elBadge.style.display = 'none';
  elCap.style.display = 'none';
  elCta.style.display = 'none';

  // Top text per beat map
  if (t < 2.50 || t >= 31.90) {
    elTop.innerHTML = 'IT <span class="y">KNOWS ME</span>??';
    elTop.style.display = 'block';
  } else if (t >= 11.30 && t < 12.60) {
    elTop.className = 'top-text cream';
    elTop.innerHTML = '1948. 39 STUDENTS.';
    elTop.style.display = 'block';
    elSource.style.display = 'block';
  } else if (t >= 12.60 && t < 13.90) {
    elTop.className = 'top-text cream';
    elTop.innerHTML = 'A PERSONALITY TEST.';
    elTop.style.display = 'block';
    elSource.style.display = 'block';
  } else if (t >= 14.00 && t < 14.80) {
    elTop.className = 'top-text cream';
    elTop.innerHTML = 'A WEEK LATER:';
    elTop.style.display = 'block';
  } else if (t >= 14.80 && t < 16.30) {
    elTop.className = 'top-text cream med';
    elTop.innerHTML = 'YOUR <span class="y">PERSONAL</span> REPORT';
    elTop.style.display = 'block';
  } else if (t >= 16.50 && t < 17.40) {
    elTop.className = 'top-text cream';
    elTop.innerHTML = 'HOW TRUE? 0 TO 5';
    elTop.style.display = 'block';
  } else if (t >= 18.60 && t < 19.00) {
    elTop.className = 'top-text cream';
    elTop.innerHTML = '<span class="y">4.3</span> OUT OF 5!';
    elTop.style.display = 'block';
  } else if (t >= 19.00 && t < 19.80) {
    elTop.className = 'top-text cream';
    elTop.innerHTML = 'THE WEIRD PART:';
    elTop.style.display = 'block';
  } else if (t >= 19.80 && t < 21.00) {
    elTop.className = 'top-text cream med';
    elTop.innerHTML = 'EVERYONE GOT THE <span class="y">SAME</span> REPORT.';
    elTop.style.display = 'block';
  } else if (t >= 21.00 && t < 21.60) {
    elTop.className = 'top-text cream med';
    elTop.innerHTML = 'Taken from horoscopes.';
    elTop.style.display = 'block';
    elBadge.style.display = 'block';
  } else if (t >= 24.20 && t < 26.80) {
    elTop.className = 'top-text honesty';
    elTop.innerHTML = 'Wrapped uses your real listening.<br>The <span class="y">“IT KNOWS ME”</span> feeling? Partly your brain.';
    elTop.style.display = 'block';
  }

  // S13 comment CTA (30.10 - 31.10, removed cleanly before whip pan!)
  if (t >= 30.10 && t < 31.10) {
    elCta.style.display = 'block';
  }

  // Dialogue captions (never cover S1 card -> shift right/up only if needed; stay strictly above y=1536)
  for (const d of TL.dialogue) {
    if (t >= d.start && t <= d.end + 0.08) {
      for (const ch of d.chunks) {
        if (t >= ch.t0 && t <= ch.t1 + 0.08) {
          const words = ch.text.split(' ').map((w) => {
            const isKey = ch.key && w.toUpperCase().includes(ch.key.toUpperCase());
            return `<span class="w${isKey ? ' y' : ''}">${w}</span>`;
          }).join('');
          elCap.innerHTML = words;
          // In S1 (0-2.6) and S12 (26.8-30.1), place captions cleanly below the card at y=1515?
          // Wait: safe zone rule says NOTHING in bottom 20% (y >= 1536)!
          // Card bottom in S1/S12 is around y=1495, so place S1/S12 captions cleanly at y=1430 on right half or y=1395!
          elCap.style.top = (t < 2.60 || (t >= 26.80 && t < 30.10)) ? '1410px' : '1370px';
          elCap.style.display = 'block';
          break;
        }
      }
      break;
    }
  }
}

window.render = function render(t) {
  renderScene(t);
  renderUI(t);
};

window.render(0);
window.READY = true;
