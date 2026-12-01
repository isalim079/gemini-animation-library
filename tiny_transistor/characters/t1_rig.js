/**
 * Canonical T1 MOSFET Character Rig (Tiny Transistor)
 * Matches tiny_transistor/characters/T1 Transistor Character Design Sheet.png:
 * - #2D3139 silicon body with subtle bevel highlights (#3F4550 / #1C1F26)
 * - #C8CCD2 mounting tab & silver limbs
 * - #FFC400 golden gloves, boots & glowing ON state (Current Flow)
 * - #151820 thick cartoon ink outlines
 */
(function (global) {
  const T1_COL = {
    white: '#FFFFFF',
    ink: '#151820',
    body: '#2D3139',
    bodyHi: '#3F4550',
    bodyLo: '#1C1F26',
    metal: '#C8CCD2',
    metalLo: '#9EA4AE',
    yellow: '#FFC400',
    yellowLo: '#D99E00',
    yellowGlow: '#FFE66D',
    red: '#E8343F',
    pink: '#FF6B7D',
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
    ctx.fillStyle = T1_COL.yellowLo;
    ctx.strokeStyle = T1_COL.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-12, -8, 24, 10, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = T1_COL.yellow;
    ctx.beginPath(); ctx.ellipse(0, 5, 14, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(11, 1, 6, 8, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawBoot(ctx, x, y, angleDeg, scale, facing = 1, redFlash = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(facing * scale, scale);
    const bootFill = redFlash > 0
      ? `rgb(${Math.round(lerp(255, 238, redFlash))}, ${Math.round(lerp(196, 62, redFlash))}, ${Math.round(lerp(0, 62, redFlash))})`
      : T1_COL.yellow;
    ctx.strokeStyle = T1_COL.ink;
    ctx.lineWidth = 4.2;
    ctx.lineJoin = 'round';
    ctx.fillStyle = bootFill;
    ctx.beginPath();
    ctx.moveTo(-13, -18); ctx.lineTo(10, -18); ctx.lineTo(12, -3);
    ctx.quadraticCurveTo(28, -2, 28, 9); ctx.lineTo(28, 13); ctx.lineTo(-15, 13); ctx.lineTo(-15, -18);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = redFlash > 0 ? '#A8222B' : T1_COL.yellowLo;
    ctx.beginPath(); ctx.roundRect(-14, 7, 41, 6, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawT1(ctx, state) {
    const {
      px, py,
      scale = 1.0,
      rot = 0,
      sx = 1.0, sy = 1.0,
      chestPuff = 0,
      facing = 1,
      headShift = 0,
      lookX = 0, lookY = 0,
      expr = 'happy',   // happy, alarmed, dazed, curious, thinking, angry, scream, breath, wink, mock, whistle, onGlow, evilLaugh, hero
      blink = 0,
      screamOpen = 0,
      tongueWiggle = 0,
      onEnergy = 0,     // 0..1 glowing golden ON state
      footL = { dx: -22, dy: 0, ang: 0 },
      footR = { dx: 22, dy: 0, ang: 0 },
      handL = { dx: -70, dy: -66, ang: 15 },
      handR = { dx: 70, dy: -66, ang: -15 },
      bootFlashR = 0,
      angerGlow = 0,
      crouch = 0,
      tabLag = 0,
      pivotCenter = false,
    } = state;

    const legLen = lerp(46, 26, crouch);
    const bodyH = 104 * (1 + chestPuff * 0.12);
    const bodyW = 102 * (1 + chestPuff * 0.20);
    const bodyCY = -legLen - bodyH * 0.5;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);

    const pivotY = pivotCenter ? bodyCY : 0;
    ctx.translate(0, pivotY);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(sx, sy);
    ctx.translate(0, -pivotY);

    // Optional golden ON aura behind body
    if (onEnergy > 0.05) {
      ctx.save();
      ctx.translate(0, bodyCY);
      const rad = ctx.createRadialGradient(0, 0, 20, 0, 0, 125);
      rad.addColorStop(0, `rgba(255, 196, 0, ${0.42 * onEnergy})`);
      rad.addColorStop(1, 'rgba(255, 196, 0, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath(); ctx.arc(0, 0, 125, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const shoulderY = bodyCY - 12;
    const hipY = bodyCY + bodyH * 0.5 - 8;

    const drawArm = (side, hand) => {
      const sx0 = side * (bodyW * 0.5 - 4);
      const sy0 = shoulderY;
      const ex = (sx0 + hand.dx) * 0.5 + side * 14;
      const ey = (sy0 + hand.dy) * 0.5 + 14;
      drawLimb(ctx, sx0, sy0, ex, ey, hand.dx, hand.dy, 10, T1_COL.metal, T1_COL.ink);
      drawGlove(ctx, hand.dx, hand.dy, hand.ang, 1.0, side);
    };

    const drawLeg = (side, foot, isRight) => {
      const lx0 = side * 23;
      const ly0 = hipY;
      const fx = foot.dx;
      const fy = foot.dy - 12;
      const kneeBend = clamp(1 - Math.hypot(fx - lx0, fy - ly0) / 56, 0, 1);
      const kx = (lx0 + fx) * 0.5 + facing * (6 + kneeBend * 22);
      const ky = (ly0 + fy) * 0.5 - kneeBend * 6;
      drawLimb(ctx, lx0, ly0, kx, ky, fx, fy, 11, T1_COL.metal, T1_COL.ink);
      drawBoot(ctx, fx, fy + 2, foot.ang, 1.0, facing, isRight ? bootFlashR : 0);
    };

    if (facing >= 0) drawArm(-1, handL);
    else drawArm(1, handR);

    drawLeg(-1, footL, false);
    drawLeg(1, footR, true);

    // Silver Mounting Tab
    ctx.save();
    ctx.translate(0, bodyCY - bodyH * 0.5 + 4);
    ctx.rotate((tabLag * Math.PI) / 180);
    const tabW = 68, tabH = 38;
    ctx.fillStyle = T1_COL.metal;
    ctx.strokeStyle = T1_COL.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-tabW / 2, -tabH, tabW, tabH + 8, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = T1_COL.metalLo;
    ctx.beginPath(); ctx.roundRect(-tabW / 2 + 5, -tabH + 4, tabW - 10, 6, 3); ctx.fill();
    ctx.fillStyle = T1_COL.white;
    ctx.beginPath(); ctx.ellipse(headShift * 5, -tabH * 0.52, 11, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // MOSFET Body
    ctx.save();
    ctx.translate(0, bodyCY);
    const bx = -bodyW / 2, by = -bodyH / 2;
    ctx.fillStyle = T1_COL.body;
    ctx.beginPath(); ctx.roundRect(bx, by, bodyW, bodyH, 16); ctx.fill();
    ctx.fillStyle = T1_COL.bodyHi;
    ctx.beginPath(); ctx.roundRect(bx + 7, by + 5, bodyW - 14, 14, 8); ctx.fill();
    ctx.fillStyle = T1_COL.bodyLo;
    ctx.beginPath(); ctx.roundRect(bx + 6, by + bodyH - 14, bodyW - 12, 9, 5); ctx.fill();

    if (angerGlow > 0) {
      ctx.fillStyle = `rgba(232, 52, 63, ${0.22 * angerGlow})`;
      ctx.beginPath(); ctx.roundRect(bx, by, bodyW, bodyH, 16); ctx.fill();
    }
    ctx.strokeStyle = onEnergy > 0.35 ? T1_COL.yellow : T1_COL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(bx, by, bodyW, bodyH, 16); ctx.stroke();
    if (onEnergy > 0.35) {
      ctx.strokeStyle = T1_COL.ink;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }

    ctx.fillStyle = onEnergy > 0.4 ? T1_COL.yellow : T1_COL.white;
    ctx.font = '800 20px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('T1', headShift * 10, bodyH * 0.35);

    // Expressive Face
    ctx.save();
    ctx.translate(headShift * 16, -12);

    const drawEye = (ex, ey, side) => {
      ctx.save();
      ctx.translate(ex, ey);
      if (expr === 'onGlow') {
        // Sheet's "ON (Current Flow)" glowing golden determined eyes!
        ctx.shadowColor = T1_COL.yellow;
        ctx.shadowBlur = 14 * onEnergy;
        ctx.fillStyle = T1_COL.yellow;
        ctx.strokeStyle = T1_COL.ink;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(side < 0 ? -13 : -10, side < 0 ? -10 : -4);
        ctx.quadraticCurveTo(0, -14, side < 0 ? 10 : 13, side < 0 ? -4 : -10);
        ctx.quadraticCurveTo(10, 12, 0, 12);
        ctx.quadraticCurveTo(-10, 12, side < 0 ? -13 : -10, side < 0 ? -10 : -4);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.fillStyle = '#FFF9D6';
        ctx.beginPath(); ctx.arc(clamp(lookX, -1, 1) * 3, 2, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (expr === 'evilLaugh') {
        // Wicked mischievous squinted crescent eyes
        ctx.strokeStyle = T1_COL.yellow;
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 4, 9.5, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        // Slanted cocky brow
        ctx.strokeStyle = T1_COL.white;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-11, side < 0 ? -13 : -8);
        ctx.lineTo(11, side < 0 ? -8 : -13);
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (expr === 'whistle' || expr === 'joy') {
        ctx.strokeStyle = T1_COL.white;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 4, 8.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.restore();
        return;
      }

      let ew = 12, eh = 15;
      if (expr === 'alarmed') { ew = 14.5; eh = 18; }
      if (expr === 'curious' || expr === 'thinking') { eh = side > 0 ? 14.5 : 12.5; }
      eh *= (1 - blink * 0.88);

      ctx.fillStyle = T1_COL.white;
      ctx.strokeStyle = T1_COL.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 0, ew, Math.max(2, eh), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      if (blink < 0.7) {
        const pr = expr === 'alarmed' ? 4.2 : 5.4;
        const pxOff = clamp(lookX, -1, 1) * 5.2;
        const pyOff = clamp(lookY, -1, 1) * 5.5;
        ctx.fillStyle = T1_COL.ink;
        ctx.beginPath(); ctx.ellipse(pxOff, pyOff, pr, pr * (1 - blink * 0.7), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = T1_COL.white;
        ctx.beginPath(); ctx.arc(pxOff - 1.8, pyOff - 1.8, 1.7, 0, Math.PI * 2); ctx.fill();
      }

      // Expressive Brows
      ctx.strokeStyle = T1_COL.white;
      ctx.lineWidth = 3.6;
      ctx.lineCap = 'round';
      if (expr === 'thinking' || expr === 'hero') {
        ctx.beginPath();
        ctx.moveTo(-11, side < 0 ? -14 : -10);
        ctx.lineTo(11, side < 0 ? -10 : -15);
        ctx.stroke();
      } else if (expr === 'alarmed') {
        ctx.beginPath();
        ctx.moveTo(-10, -20);
        ctx.quadraticCurveTo(0, -24, 10, -20);
        ctx.stroke();
      }
      ctx.restore();
    };

    drawEye(-20, -6, -1);
    drawEye(20, -6, 1);

    // Mouth
    ctx.save();
    ctx.translate(0, 15);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (expr === 'evilLaugh') {
      const mh = 11 + screamOpen * 5;
      const mp = new Path2D();
      mp.moveTo(-18, -5);
      mp.quadraticCurveTo(0, -2, 18, -5);
      mp.quadraticCurveTo(16, mh, 0, mh);
      mp.quadraticCurveTo(-16, mh, -18, -5);
      mp.closePath();
      ctx.fillStyle = '#4B0E17';
      ctx.fill(mp);
      ctx.save(); ctx.clip(mp);
      ctx.fillStyle = T1_COL.pink;
      ctx.beginPath(); ctx.ellipse(2, mh * 0.72, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = T1_COL.white;
      ctx.lineWidth = 3;
      ctx.stroke(mp);
    } else if (expr === 'happy' || expr === 'wink' || expr === 'joy' || expr === 'hero') {
      ctx.strokeStyle = T1_COL.white;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -4, 12, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke();
    } else if (expr === 'onGlow') {
      // Determined smirk
      ctx.strokeStyle = T1_COL.yellow;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(2, 6, 12, -2); ctx.stroke();
    } else if (expr === 'alarmed') {
      ctx.fillStyle = T1_COL.ink;
      ctx.strokeStyle = T1_COL.white;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, 3, 9, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (expr === 'whistle') {
      ctx.fillStyle = T1_COL.ink;
      ctx.strokeStyle = T1_COL.white;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(4, 1, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = T1_COL.white;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-8, 2); ctx.quadraticCurveTo(0, -1, 8, 3); ctx.stroke();
    }
    ctx.restore();

    ctx.restore(); // end face
    ctx.restore(); // end body

    if (facing >= 0) drawArm(1, handR);
    else drawArm(-1, handL);

    ctx.restore();
  }

  global.TinyT1Rig = { drawT1, T1_COL };
})(window);
