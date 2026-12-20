/**
 * MindFable (@mindFable079) — Maya Character Rig (story 986, original 2D rig)
 * Simple chibi in the same ink-and-marshmallow style as zico_rig.js:
 * - White dome head with dark-brown (#38261E) side ponytail + rust tie (#C4553A)
 * - Teal top (#2F9C95) over a pale collar, slate trousers (#263043), white shoes
 * - Poses: rest, phone raised, wave. Expressions: ask | smile | bright | calm
 * - Same coordinate scale as zico_rig.js (feet at y = 0, head centre ~ y = -172)
 */
(function (global) {
  const MCOL = {
    ink: '#2B2B2B',
    white: '#FFFFFF',
    cheekShade: '#E3E8F0',
    hair: '#38261E',
    hairHi: '#5C4033',
    teal: '#2F9C95',
    tealShade: '#1F7A74',
    collar: '#EFE9DD',
    pants: '#263043',
    pantsShade: '#182030',
    tie: '#C4553A',
    mouthDark: '#6B191C',
    tongue: '#EA6958',
    screen: '#CBE7FF',
  };

  function drawMayaArm(ctx, sx, sy, hand, raised) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // ink outline
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hand.dx, hand.dy);
    ctx.stroke();
    // teal sleeve
    ctx.strokeStyle = MCOL.teal;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(lerp(sx, hand.dx, 0.78), lerp(sy, hand.dy, 0.78));
    ctx.stroke();
    // hand
    ctx.fillStyle = MCOL.white;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(hand.dx, hand.dy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function lerp(a, b, k) {
    return a + (b - a) * k;
  }

  function drawPhone(ctx, hx, hy, tilt) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt);
    ctx.fillStyle = '#263043';
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.roundRect(-11, -26, 22, 40, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = MCOL.screen;
    ctx.beginPath();
    ctx.roundRect(-7, -21, 14, 28, 3);
    ctx.fill();
    ctx.restore();
  }

  function drawMaya(ctx, opts = {}) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      facing = 1,
      expr = 'smile',        // ask | smile | bright | calm
      mouthOpen = 0,         // 0..1 lip-sync (Maya's own lines only)
      phone = 0,             // 0..1 raise phone hand
      wave = 0,              // 0..1 waving hand
      wavePhase = 0,
      blink = 0,
      headTilt = 0,
      bob = 0,
      armL = null,
      armR = null,
      squash = 1,
    } = opts;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale((scale / Math.sqrt(Math.max(0.8, squash))) * facing, scale * squash);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Soft ground shadow
    ctx.fillStyle = 'rgba(21, 24, 32, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 48, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Legs (slate trousers) + white shoes
    for (const side of [-1, 1]) {
      ctx.fillStyle = MCOL.pants;
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.roundRect(side * 15 - 11, -48, 22, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = MCOL.white;
      ctx.beginPath();
      ctx.roundRect(side * 16 - 14, -15, 30, 17, 8);
      ctx.fill();
      ctx.stroke();
    }

    // 3. Teal top over pale collar (chibi A-line silhouette)
    ctx.save();
    ctx.fillStyle = MCOL.teal;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-36, -124);
    ctx.quadraticCurveTo(0, -132, 36, -124);
    ctx.quadraticCurveTo(48, -86, 50, -46);
    ctx.quadraticCurveTo(0, -36, -50, -46);
    ctx.quadraticCurveTo(-48, -86, -36, -124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // shade crescent on the left side away from key
    ctx.fillStyle = MCOL.tealShade;
    ctx.beginPath();
    ctx.moveTo(-36, -124);
    ctx.quadraticCurveTo(-48, -86, -50, -46);
    ctx.quadraticCurveTo(-36, -43, -32, -46);
    ctx.quadraticCurveTo(-34, -86, -26, -124);
    ctx.closePath();
    ctx.fill();
    // pale collar V
    ctx.fillStyle = MCOL.collar;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-19, -124);
    ctx.lineTo(0, -104);
    ctx.lineTo(19, -124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // hem line
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-46, -54);
    ctx.quadraticCurveTo(0, -45, 46, -54);
    ctx.stroke();
    ctx.restore();

    // 4. Arms
    const restL = armL || { dx: -52, dy: -58 };
    let rightHand;
    let rightRaised = false;
    if (armR) {
      rightHand = armR;
      rightRaised = true;
    } else if (wave > 0.05) {
      const swing = Math.sin(wavePhase) * 16 * wave;
      rightHand = { dx: lerp(52, 70, wave) + swing, dy: lerp(-58, -196, wave) };
      rightRaised = true;
    } else if (phone > 0.05) {
      rightHand = { dx: lerp(52, 58, phone), dy: lerp(-58, -128, phone) };
      rightRaised = true;
    } else {
      rightHand = { dx: 52, dy: -58 };
    }
    drawMayaArm(ctx, -38, -112, restL, false);
    if (phone > 0.05 && !armR && wave <= 0.05) {
      drawPhone(ctx, rightHand.dx + 2, rightHand.dy - 14, -0.12);
    }
    drawMayaArm(ctx, 38, -112, rightHand, rightRaised);

    // 5. Head
    ctx.save();
    ctx.translate(0, -170);
    ctx.rotate(headTilt);

    // ears
    for (const side of [-1, 1]) {
      ctx.fillStyle = MCOL.white;
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.ellipse(side * 58, 8, 8, 10, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // marshmallow dome head
    ctx.fillStyle = MCOL.white;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 60, 49, 0, 0, Math.PI * 2);
    ctx.fill();
    // cheek shade crescent
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = MCOL.cheekShade;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(-3, 4, 59, 48, 0, 0.15, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 60, 49, 0, 0, Math.PI * 2);
    ctx.stroke();

    // hair cap with swept bangs
    ctx.save();
    ctx.fillStyle = MCOL.hair;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-60, -6);
    ctx.quadraticCurveTo(-66, -52, -24, -58);
    ctx.quadraticCurveTo(6, -64, 36, -54);
    ctx.quadraticCurveTo(64, -44, 60, -4);
    ctx.quadraticCurveTo(52, -22, 36, -28);
    ctx.quadraticCurveTo(24, -12, 6, -26);
    ctx.quadraticCurveTo(-14, -8, -32, -26);
    ctx.quadraticCurveTo(-48, -20, -60, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // highlight wisp
    ctx.strokeStyle = MCOL.hairHi;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-30, -46);
    ctx.quadraticCurveTo(-6, -54, 18, -48);
    ctx.stroke();
    ctx.restore();

    // side ponytail (right side), sways with tilt
    ctx.save();
    ctx.translate(56, -34);
    ctx.rotate(0.25 + headTilt * 1.4);
    ctx.fillStyle = MCOL.hair;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.quadraticCurveTo(34, 2, 36, 42);
    ctx.quadraticCurveTo(30, 70, 8, 84);
    ctx.quadraticCurveTo(20, 50, 4, 26);
    ctx.quadraticCurveTo(-8, 12, -6, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // tie
    ctx.fillStyle = MCOL.tie;
    ctx.strokeStyle = MCOL.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.ellipse(1, 4, 9, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // face: dot eyes, brows, mouth
    const eyeY = 2;
    const eyeX = 22;
    for (const side of [-1, 1]) {
      const ex = side * eyeX;
      if (blink > 0.5) {
        ctx.strokeStyle = MCOL.ink;
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(ex - 6, eyeY);
        ctx.lineTo(ex + 6, eyeY);
        ctx.stroke();
      } else {
        ctx.fillStyle = MCOL.ink;
        ctx.beginPath();
        ctx.arc(ex, eyeY, expr === 'ask' ? 6.2 : 5.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // brows (carry emotion first)
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      if (expr === 'ask' || expr === 'bright') {
        ctx.moveTo(ex - 8, eyeY - 17);
        ctx.quadraticCurveTo(ex, eyeY - 22, ex + 8, eyeY - 17);
      } else if (expr === 'calm') {
        ctx.moveTo(ex - 8, eyeY - 15);
        ctx.lineTo(ex + 8, eyeY - 15);
      } else {
        ctx.moveTo(ex - 8, eyeY - 16);
        ctx.quadraticCurveTo(ex, eyeY - 19, ex + 8, eyeY - 16);
      }
      ctx.stroke();
    }

    // mouth
    ctx.save();
    ctx.translate(0, 25);
    if (mouthOpen > 0.06) {
      const mw = 11 + 4 * mouthOpen;
      const mh = 5 + 10 * Math.min(1, mouthOpen);
      ctx.fillStyle = MCOL.mouthDark;
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, mw, mh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (mh > 9) {
        ctx.fillStyle = MCOL.tongue;
        ctx.beginPath();
        ctx.ellipse(0, mh * 0.42, mw * 0.62, mh * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (expr === 'ask') {
      // small open ask smile
      ctx.fillStyle = MCOL.mouthDark;
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.ellipse(0, 1, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'bright') {
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, -3, 13, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      ctx.strokeStyle = MCOL.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.quadraticCurveTo(0, 8, 10, 0);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore(); // head
    ctx.restore();
  }

  global.MindFableMaya = { drawMaya };
})(window);
