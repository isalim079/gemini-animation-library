/**
 * MindFable (@mindFable079) — Leo Character Rig (Zico's roommate)
 * Same 2D ink-outlined style as zico_rig.js (#2B2B2B ink, dome head), identity-locked:
 * - Warm tan skin (#D7A985 / shade #B88661), world-space left-lit / right-shaded
 * - Buzz cut dark hair (#2D2420) with subtle stubble texture
 * - Red bomber jacket (#C83737 / shade #9B2323) with dark ribbed collar & cuffs
 * - Black crew-neck shirt underneath (#1E2128), dark slate jeans (#263043)
 * - Supports deadpan, smug, mocking, stunned, awe expressions + lip-sync mouth + finger counting
 */
(function (global) {
  const LCOL = {
    ink: '#2B2B2B',
    skin: '#D7A985',
    skinShade: '#B88661',
    tee: '#1E2128',
    hair: '#2D2420',
    hairHi: '#4A3C36',
    bomber: '#C83737',
    bomberShade: '#9B2323',
    rib: '#161920',
    jeans: '#263043',
    mouthDark: '#6B191C',
    tongue: '#EA6958',
    sweat: '#A8DCCF',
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

  function drawLeoArm(ctx, sx, sy, hand, flip = 1, bomberCol = LCOL.bomber) {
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

    ctx.strokeStyle = bomberCol;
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

    // Cartoon mitten hand (skin swatch, never white) or 1..4 counting fingers
    const nFingers = hand.countFingers || (hand.threeFingers > 0.5 ? 3 : 0);
    if (nFingers > 0) {
      ctx.save();
      ctx.translate(hand.dx, hand.dy);
      ctx.fillStyle = LCOL.skin;
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 3.8;
      // Palm
      ctx.beginPath();
      ctx.ellipse(0, 3, 13.5, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 1..4 raised counting fingers (for 1 finger, offset to index side + thumb tuck so it reads clearly as #1)
      const spacing = nFingers >= 4 ? 6.6 : 7.8;
      const startX = nFingers === 1 ? -4.5 : -((nFingers - 1) * spacing) / 2;
      for (let fi = 0; fi < nFingers; fi++) {
        const fx = startX + fi * spacing;
        const fh = 19 + (fi === 1 || fi === 2 ? 2.5 : 0);
        ctx.beginPath();
        ctx.roundRect(fx - 3.1, -fh - 2, 6.2, fh, 3.1);
        ctx.fill();
        ctx.stroke();
      }
      if (nFingers === 1) {
        // Small tucked thumb on outer side for unmistakable index-finger #1
        ctx.beginPath();
        ctx.ellipse(9, 0, 5.5, 4.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(hand.dx, hand.dy, 12.5, 0, Math.PI * 2);
      ctx.fillStyle = LCOL.skin;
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
      expression = 'neutral', // neutral | shock | hopeful | doubt | dread | afraid | awe | relief | deadpan | stunned
      eyebrowRaise = 0,       // 0..1 extra right brow lift
      mouthOpen = 0,          // 0..1 lip-sync RMS
      handOnChest = 0,        // 0..1
      handsOnHead = 0,        // 0..1
      armsUp = 0,             // 0..1
      armsFolded = 0,         // 0..1
      seated = 0,             // 0..1
      walkPhase = 0,          // radians for run/walk leg cycle
      squash = 1,             // volume-preserving squash/stretch
      eyeLookX = 0,           // -4..4 px
      sweat = 0,              // 0..1 comic extra
      holdPhone = 0,          // 0..1
      threeFingers = 0,       // 0..1
      holdMug = 0,            // 0..1
      mugColor = '#3A6EA5',
      slideCheck = 0,         // 0..1
      blink = 0,              // 0..1
      showLegs = true,
      armL = null,
      armR = null,
      bomberColor = LCOL.bomber,
      bomberShade = LCOL.bomberShade,
      coverMouthCard = 0,     // 0..1 paper card covering Leo's mouth in S05
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    const sx = (scale / Math.sqrt(Math.max(0.7, squash))) * facing;
    const sy = scale * squash;
    ctx.scale(sx, sy);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // --- LEGS (slate jeans #263043) ---
    if (showLegs) {
      ctx.fillStyle = LCOL.jeans;
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.6;
      if (seated > 0.5) {
        // Seated bent legs
        ctx.beginPath();
        ctx.roundRect(-24, 84, 22, 24, 8);
        ctx.roundRect(6, 84, 22, 24, 8);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-28, 100, 18, 28, 7);
        ctx.roundRect(14, 100, 18, 28, 7);
        ctx.fill();
        ctx.stroke();
      } else {
        const legSwing = Math.sin(walkPhase) * 14;
        for (const [idx, lx] of [[-20, -20], [1, 12]]) {
          const swing = idx === 0 ? legSwing : -legSwing;
          ctx.save();
          ctx.translate(lx + 9, 86);
          ctx.rotate((swing * Math.PI) / 180);
          ctx.beginPath();
          ctx.roundRect(-9, -2, 18, 44, 8);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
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
    ctx.fillStyle = bomberColor;
    ctx.fill();
    ctx.strokeStyle = LCOL.ink;
    ctx.lineWidth = 5;
    ctx.stroke();

    // World-space shade side: screen-RIGHT is +facing in local space (left lit, right shade)
    const sd = facing >= 0 ? 1 : -1;

    // Subtle screen-right shade on bomber
    ctx.beginPath();
    ctx.moveTo(sd * 22, 8);
    ctx.quadraticCurveTo(sd * 38, 46, sd * 36, 86);
    ctx.lineTo(sd * 40, 86);
    ctx.quadraticCurveTo(sd * 46, 48, sd * 40, 10);
    ctx.closePath();
    ctx.fillStyle = bomberShade;
    ctx.fill();

    // Inner sand crew-neck tee panel (#BFA98A — supporting cast neutral)
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-12, 86);
    ctx.lineTo(12, 86);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fillStyle = LCOL.tee;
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
    const leftHand = armL || (handsOnHead > 0.1
      ? { dx: -50 + (-60 - -50) * handsOnHead, dy: 64 + (-62 - 64) * handsOnHead }
      : armsUp > 0.1
        ? { dx: -50 + (-66 - -50) * armsUp, dy: 64 + (-44 - 64) * armsUp }
        : armsFolded > 0.1
          ? { dx: -50 + (12 - -50) * armsFolded, dy: 64 + (44 - 64) * armsFolded }
          : holdPhone > 0.5
            ? { dx: -52, dy: 26 }
            : threeFingers > 0.5
              ? { dx: -68, dy: -54, threeFingers: 1 }
              : holdMug > 0.05
                ? { dx: -50 + (-32 - -50) * holdMug, dy: 64 + (-24 - 64) * holdMug }
                : slideCheck > 0.05
                  ? { dx: -50 + (-74 - -50) * slideCheck, dy: 64 + (38 - 64) * slideCheck }
                  : { dx: -50, dy: 64 });
    const rightHand = armR || (handsOnHead > 0.1
      ? { dx: 50 + (60 - 50) * handsOnHead, dy: 64 + (-62 - 64) * handsOnHead }
      : armsUp > 0.1
        ? { dx: 50 + (66 - 50) * armsUp, dy: 64 + (-44 - 64) * armsUp }
        : armsFolded > 0.1
          ? { dx: 50 + (-12 - 50) * armsFolded, dy: 64 + (48 - 64) * armsFolded }
          : handOnChest > 0.1
            ? { dx: 50 + (-6 - 50) * handOnChest, dy: 64 + (38 - 64) * handOnChest }
            : { dx: 50, dy: 64 });

    drawLeoArm(ctx, -38, 22, leftHand, -1, bomberColor);
    drawLeoArm(ctx, 38, 22, rightHand, 1, bomberColor);

    // --- HEAD ---
    ctx.save();
    ctx.translate(0, -48);
    ctx.rotate((headTilt * Math.PI) / 180);

    // Ears (left ear lit, right ear shaded)
    for (const ex of [-62, 62]) {
      ctx.beginPath();
      ctx.arc(ex, 8, 12, 0, Math.PI * 2);
      ctx.fillStyle = (ex * sd > 0) ? LCOL.skinShade : LCOL.skin;
      ctx.fill();
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }

    // Dome head (warm tan skin, screen-LEFT lit / screen-RIGHT crescent shade)
    ctx.beginPath();
    ctx.ellipse(0, 2, 62, 56, 0, 0, Math.PI * 2);
    ctx.fillStyle = LCOL.skinShade;
    ctx.fill();

    // Lit left-side inner ellipse leaves a clean crescent shade on screen-RIGHT!
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(-sd * 15, -3, 57, 52, 0, 0, Math.PI * 2);
    ctx.fillStyle = LCOL.skin;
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
    const isStunned = expression === 'stunned' || expression === 'shock' || expression === 'awe';
    const isDeadpan = expression === 'deadpan' || expression === 'doubt';
    const isSmug = expression === 'smug' || expression === 'mocking';
    const isLaughing = expression === 'laughing';
    const isDread = expression === 'dread' || expression === 'afraid';
    const isHopeful = expression === 'hopeful' || expression === 'relief';

    for (const side of [-1, 1]) {
      const ex = side * eyeSpread + eyeLookX;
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
        const er = isStunned ? 7.0 : isDread ? 5.0 : 5.6;
        ctx.beginPath();
        ctx.arc(ex, eyeY, er, 0, Math.PI * 2);
        ctx.fillStyle = LCOL.ink;
        ctx.fill();

        // Half-lidded deadpan / doubt eyelids
        if (isDeadpan || (isSmug && !isStunned)) {
          ctx.fillStyle = LCOL.skin;
          ctx.fillRect(ex - 9, eyeY - 10, 18, isDeadpan ? 8 : 7);
          ctx.beginPath();
          ctx.moveTo(ex - 9, eyeY - (isDeadpan ? 2 : 3));
          ctx.lineTo(ex + 9, eyeY - (isDeadpan ? 2 : 3));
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
      if (isStunned || isLaughing || isHopeful) {
        ctx.moveTo(ex - 9, eyeY - 16 - raise);
        ctx.quadraticCurveTo(ex, eyeY - 22 - raise, ex + 9, eyeY - 16 - raise);
      } else if (isDread) {
        // Inner brows angled up in worry/dread
        ctx.moveTo(ex - 9, eyeY - (side === -1 ? 10 : 17));
        ctx.lineTo(ex + 9, eyeY - (side === -1 ? 17 : 10));
      } else if (isSmug) {
        ctx.moveTo(ex - 9, eyeY - 12 - raise + (side === 1 ? -4 : 1));
        ctx.lineTo(ex + 9, eyeY - 13 - raise + (side === 1 ? -2 : 2));
      } else {
        ctx.moveTo(ex - 9, eyeY - 11 - raise);
        ctx.lineTo(ex + 9, eyeY - 11 - raise);
      }
      ctx.stroke();
    }

    // Comic sweat drop extra (one extra at a time)
    if (sweat > 0.1) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, sweat);
      ctx.translate(46, -12);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(9, 2, 0, 10);
      ctx.quadraticCurveTo(-9, 2, 0, -14);
      ctx.closePath();
      ctx.fillStyle = LCOL.sweat;
      ctx.fill();
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 3.6;
      ctx.stroke();
      ctx.restore();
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
    } else if (isHopeful) {
      ctx.beginPath();
      ctx.moveTo(-10, my);
      ctx.quadraticCurveTo(0, my + 9, 10, my);
      ctx.stroke();
    } else if (isDread) {
      ctx.beginPath();
      ctx.moveTo(-10, my + 5);
      ctx.quadraticCurveTo(0, my - 2, 10, my + 5);
      ctx.stroke();
    } else if (isSmug) {
      ctx.beginPath();
      ctx.moveTo(-11, my + 2);
      ctx.quadraticCurveTo(2, my + 5, 13, my - 3);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-11, my + 2);
      ctx.lineTo(11, my + 2);
      ctx.stroke();
    }

    ctx.restore(); // head

    // Paper card covering Leo's mouth in S05 (Phonemic Restoration test)
    if (coverMouthCard > 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, coverMouthCard);
      const cy = -18 + (1 - coverMouthCard) * 32;
      // Soft cast shadow on lower face
      ctx.fillStyle = 'rgba(21, 24, 32, 0.24)';
      ctx.beginPath();
      ctx.roundRect(-42, cy - 12, 84, 48, 8);
      ctx.fill();
      // Matte cream paper card
      ctx.fillStyle = '#EFE9DD';
      ctx.strokeStyle = LCOL.ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.roundRect(-44, cy - 16, 84, 46, 8);
      ctx.fill();
      ctx.stroke();
      // Little question mark / sound icon on card (un-mirrored when facing=-1!)
      ctx.save();
      ctx.translate(-2, cy + 7);
      ctx.scale(facing, 1);
      ctx.fillStyle = '#C4553A';
      ctx.font = '900 24px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('???', 0, 0);
      ctx.restore();
      ctx.restore();
    }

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
