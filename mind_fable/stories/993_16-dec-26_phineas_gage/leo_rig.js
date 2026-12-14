/**
 * MindFable (@mindFable079) — Leo Character Rig (Zico's roommate)
 * Same 2D ink-outlined style as zico_rig.js (#2B2B2B ink, marshmallow white dome head):
 * - Buzz cut dark hair (#2D2420) with subtle stubble texture
 * - Red bomber jacket (#C83737 / shade #9E2626) with dark-navy ribbed collar & cuffs
 * - White crew-neck tee underneath, dark denim jeans (#2B3B58)
 * - Supports deadpan, smug, mocking, stunned, awe expressions + lip-sync mouth + chest hand
 */
(function (global) {
  const LCOL = {
    ink: '#2B2B2B',
    white: '#FFFFFF',
    cheekShade: '#E3E8F0',
    hair: '#2D2420',
    hairHi: '#4A3C36',
    bomber: '#C83737',
    bomberShade: '#9B2323',
    rib: '#1E2533',
    jeans: '#2B3B58',
    mouthDark: '#6B191C',
    tongue: '#EA6958',
  };

  function drawBuzzCut(ctx) {
    ctx.save();
    ctx.fillStyle = LCOL.hair;
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 4.6;
    ctx.lineJoin = 'round';

    // Tight, clean buzz-cut cap hugging top of dome head
    ctx.beginPath();
    ctx.moveTo(-58, -8);
    ctx.bezierCurveTo(-62, -52, -36, -74, 0, -74);
    ctx.bezierCurveTo(36, -74, 62, -52, 58, -8);
    ctx.quadraticCurveTo(46, -24, 24, -29);
    ctx.quadraticCurveTo(0, -33, -24, -29);
    ctx.quadraticCurveTo(-46, -24, -58, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle buzz-cut short hatch highlights
    ctx.strokeStyle = LCOL.hairHi;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = -32; i <= 32; i += 14) {
      const yTop = -62 + Math.abs(i) * 0.25;
      ctx.beginPath();
      ctx.moveTo(i, yTop);
      ctx.lineTo(i + 2, yTop + 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLeoArm(ctx, sx, sy, hand, flip = 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const cx = (sx + hand.dx) * 0.5 + 8 * flip;
    const cy = (sy + hand.dy) * 0.5 + 14;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, hand.dx, hand.dy);
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 26;
    ctx.stroke();

    ctx.strokeStyle = LCOL.bomber;
    ctx.lineWidth = 17;
    ctx.stroke();

    // Ribbed cuff near wrist
    const tx = hand.dx - (hand.dx - cx) * 0.16;
    const ty = hand.dy - (hand.dy - cy) * 0.16;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hand.dx, hand.dy);
    ctx.strokeStyle = LCOL.rib;
    ctx.lineWidth = 17;
    ctx.stroke();

    // White cartoon mitten hand (or 3 fingers raised)
    if (hand.threeFingers > 0.5) {
      ctx.save();
      ctx.translate(hand.dx, hand.dy);
      ctx.fillStyle = LCOL.white;
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.0;
      // Palm
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Three distinct raised fingers
      for (const fx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.roundRect(fx - 3.6, -24, 7.2, 22, 3.6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(hand.dx, hand.dy, 12.5, 0, Math.PI * 2);
      ctx.fillStyle = LCOL.white;
      ctx.fill();
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = LCOL.ink;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLeo(ctx, opts = {}) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      facing = 1,
      headTilt = 0,
      expression = 'deadpan', // deadpan | smug | mocking | laughing | stunned | awe
      eyebrowRaise = 0,       // 0..1 extra right brow lift
      mouthOpen = 0,          // 0..1 lip-sync RMS
      handOnChest = 0,        // 0..1
      holdPhone = 0,          // 0..1
      threeFingers = 0,       // 0..1
      holdMug = 0,            // 0..1
      mugColor = '#3A6EA5',
      slideCheck = 0,         // 0..1
      blink = 0,              // 0..1
      showLegs = true,
      armL = null,
      armR = null,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // --- LEGS (jeans) ---
    if (showLegs) {
      ctx.fillStyle = LCOL.jeans;
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.6;
      for (const lx of [-20, 12]) {
        ctx.beginPath();
        ctx.roundRect(lx, 84, 18, 44, 8);
        ctx.fill();
        ctx.stroke();
      }
    }

    // --- TORSO: White tee + Red Bomber Jacket ---
    ctx.save();
    // Outer bomber silhouette
    ctx.beginPath();
    ctx.moveTo(-42, 8);
    ctx.quadraticCurveTo(-48, 52, -40, 88);
    ctx.lineTo(40, 88);
    ctx.quadraticCurveTo(48, 52, 42, 8);
    ctx.quadraticCurveTo(0, -2, -42, 8);
    ctx.closePath();
    ctx.fillStyle = LCOL.bomber;
    ctx.fill();
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Subtle right-side shade on bomber
    ctx.beginPath();
    ctx.moveTo(22, 8);
    ctx.quadraticCurveTo(38, 46, 36, 86);
    ctx.lineTo(40, 86);
    ctx.quadraticCurveTo(46, 48, 40, 10);
    ctx.closePath();
    ctx.fillStyle = LCOL.bomberShade;
    ctx.fill();

    // Inner white crew-neck tee V/panel
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-12, 86);
    ctx.lineTo(12, 86);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fillStyle = LCOL.white;
    ctx.fill();
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Dark ribbed bomber collar & bottom waistband
    ctx.fillStyle = LCOL.rib;
    ctx.beginPath();
    ctx.roundRect(-41, 78, 82, 12, 5);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 6, 17, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = LCOL.rib;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();

    // --- ARMS ---
    const leftHand = armL || (holdPhone > 0.5
      ? { dx: -52, dy: 26 }
      : threeFingers > 0.5
        ? { dx: -68, dy: -54, threeFingers: 1 }
        : holdMug > 0.05
          ? {
              dx: -50 + (-32 - -50) * holdMug,
              dy: 64 + (-24 - 64) * holdMug,
            }
          : slideCheck > 0.05
            ? {
                dx: -50 + (-74 - -50) * slideCheck,
                dy: 64 + (38 - 64) * slideCheck,
              }
            : { dx: -50, dy: 64 });
    const rightHand = armR || (handOnChest > 0.1
      ? {
          dx: 50 + (-6 - 50) * handOnChest,
          dy: 64 + (38 - 64) * handOnChest,
        }
      : { dx: 50, dy: 64 });

    drawLeoArm(ctx, -38, 22, leftHand, -1);
    drawLeoArm(ctx, 38, 22, rightHand, 1);

    // --- HEAD ---
    ctx.save();
    ctx.translate(0, -48);
    ctx.rotate((headTilt * Math.PI) / 180);

    // Ears
    for (const ex of [-62, 62]) {
      ctx.beginPath();
      ctx.arc(ex, 8, 12, 0, Math.PI * 2);
      ctx.fillStyle = LCOL.white;
      ctx.fill();
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }

    // Marshmallow dome head
    ctx.beginPath();
    ctx.ellipse(0, 2, 62, 56, 0, 0, Math.PI * 2);
    ctx.fillStyle = LCOL.white;
    ctx.fill();

    // Crescent cheek shade
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(22, 14, 58, 52, 0, 0, Math.PI * 2);
    ctx.fillStyle = LCOL.cheekShade;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(10, 6, 56, 52, 0, 0, Math.PI * 2);
    ctx.fillStyle = LCOL.white;
    ctx.fill();
    ctx.restore();

    // Head outline
    ctx.beginPath();
    ctx.ellipse(0, 2, 62, 56, 0, 0, Math.PI * 2);
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Buzz cut
    drawBuzzCut(ctx);

    // --- EYES & BROWS ---
    const eyeY = 6;
    const eyeSpread = 22;
    const isStunned = expression === 'stunned' || expression === 'awe';
    const isDeadpan = expression === 'deadpan';
    const isSmug = expression === 'smug' || expression === 'mocking';
    const isLaughing = expression === 'laughing';

    for (const side of [-1, 1]) {
      const ex = side * eyeSpread;
      if (isLaughing) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 2, 9, Math.PI * 1.1, Math.PI * 1.9);
        ctx.strokeStyle = LCOL.ink;
        ctx.lineWidth = 4.6;
        ctx.stroke();
      } else if (blink > 0.5) {
        ctx.beginPath();
        ctx.moveTo(ex - 7, eyeY);
        ctx.lineTo(ex + 7, eyeY);
        ctx.strokeStyle = LCOL.ink;
        ctx.lineWidth = 4.5;
        ctx.stroke();
      } else {
        const er = isStunned ? 7.2 : 5.4;
        ctx.beginPath();
        ctx.arc(ex, eyeY, er, 0, Math.PI * 2);
        ctx.fillStyle = LCOL.ink;
        ctx.fill();

        // Half-lidded deadpan / smug eyelids
        if (isDeadpan || (isSmug && !isStunned)) {
          ctx.fillStyle = LCOL.white;
          ctx.fillRect(ex - 9, eyeY - 10, 18, isDeadpan ? 9 : 7);
          ctx.beginPath();
          ctx.moveTo(ex - 9, eyeY - (isDeadpan ? 1 : 3));
          ctx.lineTo(ex + 9, eyeY - (isDeadpan ? 1 : 3));
          ctx.strokeStyle = LCOL.ink;
          ctx.lineWidth = 3.8;
          ctx.stroke();
        }
      }

      // Eyebrows
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      const raise = side === 1 ? eyebrowRaise * 11 : 0;
      if (isStunned || isLaughing) {
        ctx.moveTo(ex - 9, eyeY - 16 - raise);
        ctx.quadraticCurveTo(ex, eyeY - 22 - raise, ex + 9, eyeY - 16 - raise);
      } else if (isSmug) {
        ctx.moveTo(ex - 9, eyeY - 12 - raise + (side === 1 ? -4 : 1));
        ctx.lineTo(ex + 9, eyeY - 13 - raise + (side === 1 ? -2 : 2));
      } else {
        // Deadpan flat brows
        ctx.moveTo(ex - 9, eyeY - 11 - raise);
        ctx.lineTo(ex + 9, eyeY - 11 - raise);
      }
      ctx.stroke();
    }

    // --- MOUTH (lip-synced via mouthOpen) ---
    const my = 28;
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 4.2;
    if (mouthOpen > 0.12 || isLaughing) {
      const openAmt = isLaughing ? Math.max(0.65, mouthOpen) : mouthOpen;
      const mh = 6 + openAmt * 13;
      const mw = isStunned ? 11 : isLaughing ? 17 : 15;
      ctx.beginPath();
      ctx.ellipse(0, my + 2, mw, mh * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = LCOL.mouthDark;
      ctx.fill();
      ctx.stroke();
      if (mh > 10) {
        ctx.beginPath();
        ctx.ellipse(0, my + mh * 0.25, mw * 0.6, mh * 0.24, 0, 0, Math.PI * 2);
        ctx.fillStyle = LCOL.tongue;
        ctx.fill();
      }
    } else if (isStunned) {
      ctx.beginPath();
      ctx.ellipse(0, my + 2, 7.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = LCOL.mouthDark;
      ctx.fill();
      ctx.stroke();
    } else if (isSmug) {
      // Slight cocky smirk
      ctx.beginPath();
      ctx.moveTo(-11, my + 2);
      ctx.quadraticCurveTo(2, my + 5, 13, my - 3);
      ctx.stroke();
    } else {
      // Deadpan flat mouth
      ctx.beginPath();
      ctx.moveTo(-11, my + 2);
      ctx.lineTo(11, my + 2);
      ctx.stroke();
    }

    ctx.restore(); // head

    // Held mug in Leo's left hand (drawn to the left of his cheek near chin level)
    if (holdMug > 0.05) {
      const mx = leftHand.dx - 26;
      const my = leftHand.dy + 6;
      ctx.save();
      ctx.translate(mx, my);
      ctx.beginPath();
      ctx.arc(13, 0, 8, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.fillStyle = mugColor;
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.roundRect(-14, -14, 26, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EFE9DD';
      ctx.beginPath();
      ctx.roundRect(-14, -15, 26, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // root
  }

  global.MindFableLeo = { drawLeo, LCOL };
})(window);
