/**
 * Canonical C1 Capacitor Character Rig (Tiny Transistor Ep. 4)
 * Matches tiny_transistor/characters/C1 Capacitor Character Design Sheet.png:
 * - #2F6FED electrolytic blue cylindrical body (or empty slate #7B889E when charge = 0)
 * - #5B9BFF vertical "-" polarity stripe on left face
 * - #C8CCD2 metallic slotted top plate / vent & silver arms + stub legs/boots
 * - #2D3139 bottom insulator ring & #151820 thick cartoon ink outlines
 * - Side/torso vertical glowing segmented battery charge meter: 0% -> 50% -> 100% -> overcharge RED/WHITE -> 0%
 */
(function (global) {
  const C1_COL = {
    ink: '#151820',
    blue: '#2F6FED',
    blueHi: '#5B9BFF',
    blueLo: '#1B49AC',
    empty: '#8894A8',
    emptyHi: '#AAB4C6',
    emptyLo: '#616C80',
    metal: '#C8CCD2',
    metalLo: '#969CA6',
    dark: '#2D3139',
    cyan: '#6EE7FF',
    white: '#FFFFFF',
    red: '#FF3B3B',
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function drawLimb(ctx, x0, y0, xm, ym, x1, y1, thickness, fill, outline) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(xm, ym, x1, y1);
    ctx.strokeStyle = outline;
    ctx.lineWidth = thickness + 8;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = thickness;
    ctx.stroke();
    ctx.restore();
  }

  function drawGlove(ctx, x, y, angleDeg, scale, flip = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(flip * scale, scale);
    ctx.fillStyle = C1_COL.metal;
    ctx.strokeStyle = C1_COL.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 2, 13, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawFoot(ctx, x, y, angleDeg, facing = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(facing, 1);
    ctx.fillStyle = C1_COL.metalLo;
    ctx.strokeStyle = C1_COL.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-14, -6, 26, 14, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C1_COL.dark;
    ctx.beginPath(); ctx.roundRect(-18, 4, 34, 8, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawC1(ctx, state) {
    const {
      px, py,
      scale = 1.0,
      rot = 0,
      sx = 1.0, sy = 1.0,
      facing = -1,
      lookX = 0, lookY = 0,
      expr = 'proud',        // proud, calm, determined, evilGrin, empty, shocked
      blink = 0,
      mouthOpen = 0,
      charge = 0.5,          // 0..1+ (1.0 = full, >1.0 = overcharged red/white)
      glow = 1.0,            // 0 = snapped dead off (Shot 4!)
      showMeter = true,
      overchargePulse = 0,   // 0..1 red/white flash
      tapPulse = 0,          // 0..1 taps side at 18s
      footL = { dx: -26, dy: 0, ang: 0 },
      footR = { dx: 26, dy: 0, ang: 0 },
      handL = { dx: -76, dy: -66, ang: 10 },
      handR = { dx: 76, dy: -66, ang: -10 },
    } = state;

    const legLen = 36;
    const bodyW = 114;
    const bodyH = 148;
    const bodyCY = -legLen - bodyH * 0.5;
    const isEmpty = charge <= 0.04 && glow < 0.25;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(sx, sy);

    // Subtle electrical aura when glowing
    if (glow > 0.05) {
      ctx.save();
      ctx.translate(0, bodyCY);
      const rad = ctx.createRadialGradient(0, 0, 28, 0, 0, 140 + overchargePulse * 35);
      const col = overchargePulse > 0.35
        ? `rgba(255, ${Math.round(lerp(90, 240, overchargePulse))}, ${Math.round(lerp(80, 255, overchargePulse))}, ${0.52 * glow})`
        : `rgba(70, 185, 255, ${0.44 * glow})`;
      rad.addColorStop(0, col);
      rad.addColorStop(1, 'rgba(70, 185, 255, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const shoulderY = bodyCY - 6;
    const hipY = bodyCY + bodyH * 0.5 - 8;

    // Legs & feet
    for (const [side, foot] of [[-1, footL], [1, footR]]) {
      const lx0 = side * 26;
      const fx = foot.dx;
      const fy = foot.dy - 10;
      drawLimb(ctx, lx0, hipY, (lx0 + fx) * 0.5, (hipY + fy) * 0.5, fx, fy, 11, C1_COL.metal, C1_COL.ink);
      drawFoot(ctx, fx, fy + 2, foot.ang, facing >= 0 ? 1 : -1);
    }

    // Back arm
    const drawArm = (side, hand) => {
      const sx0 = side * (bodyW * 0.5 - 4);
      const sy0 = shoulderY;
      const ex = (sx0 + hand.dx) * 0.5 + side * 14;
      const ey = (sy0 + hand.dy) * 0.5 + 14;
      drawLimb(ctx, sx0, sy0, ex, ey, hand.dx, hand.dy, 10, C1_COL.metal, C1_COL.ink);
      drawGlove(ctx, hand.dx, hand.dy, hand.ang, 1.0, side);
    };
    if (facing < 0) drawArm(1, handR);
    else drawArm(-1, handL);

    // Cylinder Body
    ctx.save();
    ctx.translate(0, bodyCY);
    const bx = -bodyW / 2;
    const by = -bodyH / 2;

    // Cylinder fill
    const bodyCol = isEmpty ? C1_COL.empty : C1_COL.blue;
    const bodyHi = isEmpty ? C1_COL.emptyHi : C1_COL.blueHi;
    const bodyLo = isEmpty ? C1_COL.emptyLo : C1_COL.blueLo;

    ctx.fillStyle = bodyCol;
    ctx.beginPath(); ctx.roundRect(bx, by, bodyW, bodyH, 24); ctx.fill();

    // Right cylindrical shade band + left glossy highlight
    ctx.fillStyle = bodyLo;
    ctx.beginPath(); ctx.roundRect(bx + bodyW - 22, by + 4, 20, bodyH - 8, 12); ctx.fill();

    // Polarity stripe (-) along left side per C1 design sheet
    ctx.fillStyle = isEmpty ? '#C6CEDB' : C1_COL.blueHi;
    ctx.fillRect(bx + 14, by + 18, 13, bodyH - 36);
    ctx.fillStyle = C1_COL.white;
    ctx.fillRect(bx + 17, by + 24, 6, bodyH - 48);

    // Dark rubber insulating neck/skirt ring at bottom
    ctx.fillStyle = C1_COL.dark;
    ctx.beginPath(); ctx.roundRect(bx + 4, by + bodyH - 18, bodyW - 8, 14, 7); ctx.fill();

    // Outer ink outline (with subtle glow pulse when active)
    ctx.strokeStyle = glow > 0.35 ? (overchargePulse > 0.4 ? '#FFFFFF' : '#7AE8FF') : C1_COL.ink;
    ctx.lineWidth = glow > 0.35 ? 6 : 5;
    ctx.beginPath(); ctx.roundRect(bx, by, bodyW, bodyH, 24); ctx.stroke();
    ctx.strokeStyle = C1_COL.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(bx, by, bodyW, bodyH, 24); ctx.stroke();

    // Top metallic vent disc with "X" score lines
    ctx.save();
    ctx.translate(0, by + 7);
    ctx.fillStyle = C1_COL.metal;
    ctx.strokeStyle = C1_COL.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, bodyW * 0.44, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5F6672';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-24, -6); ctx.lineTo(24, 6);
    ctx.moveTo(-24, 6); ctx.lineTo(24, -6);
    ctx.stroke();
    ctx.restore();

    // C1 label moved slightly left so chest-flank charge meter fits crisply inside body silhouette
    ctx.fillStyle = C1_COL.white;
    ctx.font = '800 18px "Avenir Next", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('C1', -14, bodyH * 0.31);

    // Prominent Vertical Battery Charge Meter (Animator note #2 — inset cleanly on right chest flank)
    if (showMeter) {
      const mx = bx + bodyW - 34;
      const my = by + 32;
      const mw = 26;
      const mh = 84;
      ctx.fillStyle = '#151820';
      ctx.strokeStyle = '#151820';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 7); ctx.fill(); ctx.stroke();
      // Top battery nub
      ctx.fillStyle = '#C8CCD2';
      ctx.beginPath(); ctx.roundRect(mx + 7, my - 6, mw - 14, 6, 2); ctx.fill(); ctx.stroke();

      const segs = 5;
      const fillRatio = clamp(charge, 0, 1);
      for (let i = 0; i < segs; i++) {
        const segThreshold = (i + 0.15) / segs;
        const lit = fillRatio >= segThreshold && (glow > 0.05 || charge > 0.9);
        const syPos = my + mh - 14 - i * 15;
        let segCol = '#2C3440';
        if (lit) {
          if (overchargePulse > 0.25) {
            segCol = overchargePulse > 0.65 ? '#FFFFFF' : '#FF3B3B';
          } else if (glow <= 0.05) {
            // 6.5s snap-off: dim internal dark blue bars (outer glow off!)
            segCol = '#1F3A68';
          } else if (charge > 0.92) {
            segCol = '#9EF8FF';
          } else {
            segCol = '#47D7FF';
          }
        }
        ctx.fillStyle = segCol;
        ctx.beginPath(); ctx.roundRect(mx + 4, syPos, mw - 8, 11, 3); ctx.fill();
      }
    }

    // Expressive Face on C1
    ctx.save();
    ctx.translate(-8, -14);
    const drawEye = (ex, ey, side) => {
      ctx.save();
      ctx.translate(ex, ey);
      const eh = Math.max(2, 13 * (1 - blink * 0.85));
      const isChargedEyes = glow > 0.45 && (expr === 'determined' || expr === 'evilGrin' || charge >= 0.75);
      ctx.fillStyle = isChargedEyes ? (overchargePulse > 0.4 ? '#FFF2F2' : '#7AF4FF') : C1_COL.white;
      ctx.strokeStyle = C1_COL.ink;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 11.5, eh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (blink < 0.7) {
        ctx.fillStyle = C1_COL.ink;
        ctx.beginPath(); ctx.arc(clamp(lookX, -1, 1) * 4, clamp(lookY, -1, 1) * 4, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C1_COL.white;
        ctx.beginPath(); ctx.arc(clamp(lookX, -1, 1) * 4 - 1.5, clamp(lookY, -1, 1) * 4 - 1.5, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      // Brows
      if (expr === 'determined' || expr === 'evilGrin') {
        ctx.strokeStyle = C1_COL.ink;
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-11, side < 0 ? -15 : -8);
        ctx.lineTo(11, side < 0 ? -8 : -15);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawEye(-17, -6, -1);
    drawEye(17, -6, 1);

    // Mouth
    ctx.save();
    ctx.translate(0, 16);
    if (mouthOpen > 0.2) {
      ctx.fillStyle = '#4B0E17';
      ctx.strokeStyle = C1_COL.white;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 5 + mouthOpen * 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'evilGrin' || expr === 'proud' || expr === 'determined') {
      ctx.fillStyle = C1_COL.white;
      ctx.strokeStyle = C1_COL.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(0, 14, 14, -2);
      ctx.quadraticCurveTo(0, 3, -14, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = C1_COL.white;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -4, 9, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    ctx.restore();

    if (tapPulse > 0.05) {
      ctx.strokeStyle = '#FFE66D';
      ctx.lineWidth = 4;
      for (const a of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(bx + bodyW + 10, Math.sin(a) * 20);
        ctx.lineTo(bx + bodyW + 24, Math.sin(a) * 32);
        ctx.stroke();
      }
    }

    ctx.restore(); // face
    ctx.restore(); // cylinder body

    // Front arm
    if (facing < 0) drawArm(-1, handL);
    else drawArm(1, handR);

    ctx.restore();
  }

  global.TinyC1Rig = { drawC1, C1_COL };
})(window);
