/**
 * Canonical Big Brother (@bigBrother079) 2D Character Rig
 * Matches big_brother/characters/Big_Brother_Character_Design_Sheet.jpg
 * Usage: window.BigBrotherRig.drawBigBrother(ctx, opts)
 */
(function (root) {
  'use strict';

  const C = {
    ink: '#120906',
    hair: '#2E221F',
    hairHi: '#544237',
    skin: '#F6C68C',
    skinSh: '#AD8161',
    skinCheek: '#E69F78',
    lens: '#FBD941',
    shirt: '#FCF5EE',
    shirtSh: '#DDD4C8',
    pants: '#39302D',
    pantsSh: '#251E1C',
    shoe: '#FBF8F3',
    shoeSole: '#CFC7BC',
    watchStrap: '#2B2421',
    watchFace: '#45403E',
    tongue: '#EA6B58',
    throat: '#6B191C',
    hoodie: '#2A2524',
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function strokeFill(ctx, fill, lw = 3.8, stroke = C.ink) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (lw > 0 && stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function drawArm(ctx, side, angle, opts) {
    // side: -1 = character's right arm (viewer left), +1 = character's left arm (viewer right, smartwatch!)
    const { hoodie = false, elbowBend = 0 } = opts;
    ctx.save();
    // Smooth shoulder socket tucked inside torso silhouette
    const sx = side * 38;
    const sy = -226;
    ctx.translate(sx, sy);
    ctx.rotate(angle);

    const sleeveCol = hoodie ? C.hoodie : C.shirt;
    const sleeveSh = hoodie ? C.pantsSh : C.shirtSh;

    // Rounded shoulder + upper sleeve ending at mid-forearm (rolled sleeves)
    ctx.beginPath();
    ctx.moveTo(-side * 8, -10);
    ctx.quadraticCurveTo(side * 16, -8, side * 15, 16);
    ctx.lineTo(side * 13, 52);
    ctx.quadraticCurveTo(0, 56, -side * 11, 52);
    ctx.quadraticCurveTo(-side * 13, 18, -side * 8, -10);
    ctx.closePath();
    strokeFill(ctx, sleeveCol, 3.8);

    // Rolled sleeve cuff band
    rr(ctx, -13, 45, 26, 12, 6);
    strokeFill(ctx, sleeveSh, 3.2);
    rr(ctx, -12, 44, 24, 8, 4);
    strokeFill(ctx, sleeveCol, 2.8);

    // Elbow pivot for natural forearm bend (crucial for holding tray / gesturing / resting on table)
    ctx.translate(0, 54);
    ctx.rotate(elbowBend);

    // Forearm skin
    ctx.beginPath();
    ctx.moveTo(-8.5, 0);
    ctx.lineTo(8.5, 0);
    ctx.lineTo(7, 42);
    ctx.lineTo(-7, 42);
    ctx.closePath();
    strokeFill(ctx, C.skin, 3.6);

    // Smartwatch on LEFT wrist (side === +1)
    if (side === 1) {
      ctx.save();
      ctx.translate(0, 30);
      rr(ctx, -9.5, -4, 19, 8.5, 3.5);
      strokeFill(ctx, C.watchStrap, 2.8);
      rr(ctx, -5.5, -6, 12, 12, 3);
      strokeFill(ctx, C.watchFace, 2.8);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(-3, -3.5, 4, 2.5);
      ctx.restore();
    }

    // Natural stylized hand
    ctx.save();
    ctx.translate(0, 46);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 11.5, 0, 0, Math.PI * 2);
    strokeFill(ctx, C.skin, 3.5);
    ctx.beginPath();
    ctx.ellipse(-side * 6.5, -2.5, 4.2, 5.2, side * 0.35, 0, Math.PI * 2);
    strokeFill(ctx, C.skin, 2.8);
    ctx.restore();

    ctx.restore();
  }

  /**
   * Draw Big Brother anchored at feet-center (x, y).
   * At scale=1.0, full standing height is ~368 px (feet at y=0, crown at y=-368)
   * matching the tall, approachable adult turnaround on Big_Brother_Character_Design_Sheet.jpg.
   */
  function drawBigBrother(ctx, opts = {}) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      facing = 1,
      view = 'front',      // 'front' | 'threeQuarter' | 'seated' | 'bust'
      expr = 'warmSmile',  // 'neutral' | 'happy' | 'warmSmile' | 'laugh' | 'curious' | 'sad' | 'surprised' | 'empathetic'
      mouthOpen = 0,
      blink = 0,
      headTilt = 0,
      bob = 0,
      walkPhase = 0,
      armL = 0.08,
      armR = -0.08,
      elbowL = 0,
      elbowR = 0,
      lookX = 0,
      lookY = 0,
      outfit = 'default',
      prop = null,         // null | 'tray' | 'mug'
      alpha = 1,
    } = opts;

    const isSeated = view === 'seated';
    const isBust = view === 'bust';
    const is3Q = view === 'threeQuarter' || view === 'seated';
    const hoodie = outfit === 'hoodie';

    // When seated, lower hips so thighs rest cleanly on bench height (~-95px)
    const upperOffsetY = isSeated ? 28 : 0;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + bob);
    ctx.scale(scale * facing, scale);

    // Subtle ground shadow when standing
    if (!isBust && !isSeated) {
      ctx.fillStyle = 'rgba(18, 9, 6, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 48, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // === LEGS & SNEAKERS ===
    if (!isBust) {
      if (isSeated) {
        // Seated pose: hips around y=-108, knees forward at x=+42, sneakers planted at y=0
        for (const [ox, oy, col, shoeCol] of [
          [10, -4, C.pantsSh, '#E2DBD0'],
          [0, 0, C.pants, C.shoe],
        ]) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(-26 + ox, -108 + oy);
          ctx.lineTo(36 + ox, -106 + oy);
          ctx.quadraticCurveTo(54 + ox, -105 + oy, 54 + ox, -84 + oy);
          ctx.lineTo(52 + ox, -12);
          ctx.lineTo(26 + ox, -12);
          ctx.lineTo(24 + ox, -78 + oy);
          ctx.lineTo(-26 + ox, -78 + oy);
          ctx.closePath();
          strokeFill(ctx, col, 3.8);

          // Seated sneaker planted flat
          const sx = 24 + ox;
          ctx.beginPath();
          ctx.moveTo(sx, -13);
          ctx.lineTo(sx + 28, -13);
          ctx.quadraticCurveTo(sx + 44, -8, sx + 44, 0);
          ctx.lineTo(sx - 3, 0);
          ctx.quadraticCurveTo(sx - 4, -7, sx, -13);
          ctx.closePath();
          strokeFill(ctx, shoeCol, 3.8);
          ctx.beginPath();
          ctx.moveTo(sx - 1, -3.5);
          ctx.lineTo(sx + 42, -3.5);
          strokeFill(ctx, null, 2.4);
          ctx.restore();
        }
      } else {
        const stride = Math.sin(walkPhase) * 20;
        const liftL = Math.max(0, Math.cos(walkPhase)) * 7;
        const liftR = Math.max(0, -Math.cos(walkPhase)) * 7;

        const drawLeg = (hipX, dx, lift, col) => {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(hipX - 15, -132);
          ctx.lineTo(hipX + 15, -132);
          ctx.lineTo(hipX + 13 + dx, -13 - lift);
          ctx.lineTo(hipX - 13 + dx, -13 - lift);
          ctx.closePath();
          strokeFill(ctx, col, 4);

          // Subtle knee & cuff fold
          ctx.beginPath();
          ctx.moveTo(hipX - 6 + dx * 0.45, -72 - lift * 0.5);
          ctx.lineTo(hipX + 7 + dx * 0.45, -69 - lift * 0.5);
          ctx.moveTo(hipX - 7 + dx * 0.85, -24 - lift);
          ctx.lineTo(hipX + 7 + dx * 0.85, -22 - lift);
          strokeFill(ctx, null, 2.5);

          // Clean white sneaker
          const fx = hipX + dx;
          const fy = -13 - lift;
          ctx.beginPath();
          ctx.moveTo(fx - 13, fy);
          ctx.lineTo(fx + 14, fy);
          ctx.quadraticCurveTo(fx + 27, fy + 4, fx + 27, fy + 13);
          ctx.lineTo(fx - 15, fy + 13);
          ctx.quadraticCurveTo(fx - 16, fy + 6, fx - 13, fy);
          ctx.closePath();
          strokeFill(ctx, C.shoe, 3.8);
          ctx.beginPath();
          ctx.moveTo(fx - 13, fy + 9);
          ctx.lineTo(fx + 25, fy + 9);
          strokeFill(ctx, null, 2.4);
          ctx.restore();
        };

        drawLeg(-17, -stride, liftL, stride > 0 ? C.pantsSh : C.pants);
        drawLeg(17, stride, liftR, stride > 0 ? C.pants : C.pantsSh);
      }
    }

    // === UPPER BODY GROUP ===
    ctx.save();
    ctx.translate(0, upperOffsetY);

    // Back arm (unless carrying tray, where it reaches forward subtly)
    const useArmR = prop === 'tray' ? -0.35 : armR;
    const useElbowR = prop === 'tray' ? -0.95 : elbowR;
    const useArmL = prop === 'tray' ? -0.22 : armL;
    const useElbowL = prop === 'tray' ? -1.05 : elbowL;

    if (!isBust) {
      drawArm(ctx, -1, useArmR, { hoodie, elbowBend: useElbowR });
    }

    // === TORSO (Tailored Cream Crewneck #FCF5EE) ===
    ctx.save();
    const torsoCol = hoodie ? C.hoodie : C.shirt;
    const torsoSh = hoodie ? C.pantsSh : C.shirtSh;
    ctx.beginPath();
    ctx.moveTo(-38, -234);
    ctx.quadraticCurveTo(-45, -184, -37, -128);
    ctx.quadraticCurveTo(0, -120, 37, -128);
    ctx.quadraticCurveTo(45, -184, 38, -234);
    ctx.quadraticCurveTo(20, -245, 0, -245);
    ctx.quadraticCurveTo(-20, -245, -38, -234);
    ctx.closePath();
    strokeFill(ctx, torsoCol, 4.2);

    // Clean cel-shade band on back/left side
    ctx.beginPath();
    ctx.moveTo(-37, -233);
    ctx.quadraticCurveTo(-43, -184, -35, -129);
    ctx.lineTo(-21, -127);
    ctx.quadraticCurveTo(-27, -184, -22, -236);
    ctx.closePath();
    ctx.fillStyle = torsoSh;
    ctx.fill();

    // Crewneck collar rib
    ctx.beginPath();
    ctx.ellipse(is3Q ? 3 : 0, -242, 18, 8, 0, 0, Math.PI);
    strokeFill(ctx, C.skin, 3.4);
    ctx.beginPath();
    ctx.ellipse(is3Q ? 3 : 0, -240, 21, 10, 0, 0.15, Math.PI - 0.15);
    strokeFill(ctx, null, 3.6);

    // Subtle hem / side-drape crease (clean, never odd tummy rings)
    ctx.beginPath();
    ctx.moveTo(-26, -135); ctx.quadraticCurveTo(0, -130, 28, -135);
    ctx.moveTo(14, -186); ctx.quadraticCurveTo(26, -181, 33, -172);
    strokeFill(ctx, null, 2.4, '#B9AFA2');
    ctx.restore();

    // === NECK & HEAD ===
    ctx.save();
    ctx.translate(is3Q ? 3 : 0, -248);
    ctx.rotate(headTilt);

    // Neck
    rr(ctx, -14, -18, 28, 25, 9);
    strokeFill(ctx, C.skinSh, 3.8);

    // Ear(s)
    const earOffsetX = is3Q ? -39 : -43;
    ctx.beginPath();
    ctx.ellipse(earOffsetX, -38, 9, 13, -0.08, 0, Math.PI * 2);
    strokeFill(ctx, C.skin, 3.8);
    ctx.beginPath();
    ctx.arc(earOffsetX + 1, -38, 4, -1.2, 1.5);
    strokeFill(ctx, null, 2.4);
    if (!is3Q) {
      ctx.beginPath();
      ctx.ellipse(43, -38, 9, 13, 0.08, 0, Math.PI * 2);
      strokeFill(ctx, C.skin, 3.8);
    }

    // Back hair / nape tuft
    ctx.beginPath();
    ctx.ellipse(is3Q ? -4 : 0, -64, 47, 45, 0, Math.PI * 0.85, Math.PI * 2.15);
    strokeFill(ctx, C.hair, 4.2);

    // Head silhouette
    const hx = is3Q ? 7 : 0;
    ctx.beginPath();
    ctx.moveTo(-38, -54);
    ctx.quadraticCurveTo(-41, -10, 0, -3);
    ctx.quadraticCurveTo(42, -10, 40, -54);
    ctx.quadraticCurveTo(40, -90, 0, -90);
    ctx.quadraticCurveTo(-38, -90, -38, -54);
    ctx.closePath();
    strokeFill(ctx, C.skin, 4);

    // Cel shadow crescent along back cheek
    ctx.beginPath();
    ctx.moveTo(-36, -60);
    ctx.quadraticCurveTo(-38, -24, -16, -14);
    ctx.lineTo(-22, -28);
    ctx.quadraticCurveTo(-27, -48, -25, -70);
    ctx.closePath();
    ctx.fillStyle = C.skinSh;
    ctx.fill();

    // === FULL CURLY BEARD (#2E221F) ===
    ctx.beginPath();
    ctx.moveTo(-39, -42);
    ctx.quadraticCurveTo(-42, -22, -32, -10);
    ctx.quadraticCurveTo(-20, 4, -6, 4);
    ctx.quadraticCurveTo(4, 7, 17, 3);
    ctx.quadraticCurveTo(33, 0, 39, -14);
    ctx.quadraticCurveTo(43, -27, 40, -42);
    ctx.quadraticCurveTo(30, -21, 14, -23);
    ctx.quadraticCurveTo(3, -25, -8, -23);
    ctx.quadraticCurveTo(-25, -21, -39, -42);
    ctx.closePath();
    strokeFill(ctx, C.hair, 3.8);

    ctx.beginPath();
    ctx.moveTo(-22, -7); ctx.quadraticCurveTo(-16, -2, -10, -7);
    ctx.moveTo(8, -5); ctx.quadraticCurveTo(14, -1, 20, -6);
    strokeFill(ctx, null, 2.2, C.hairHi);

    // Warm nose
    ctx.beginPath();
    ctx.moveTo(hx - 1, -46);
    ctx.quadraticCurveTo(hx + 7, -39, hx + 1, -34);
    ctx.quadraticCurveTo(hx - 4, -33, hx - 6, -37);
    strokeFill(ctx, C.skinCheek, 2.8);

    // Mustache & Dynamic Mouth
    const my = -23;
    const mx = hx - 1;
    ctx.beginPath();
    ctx.moveTo(mx - 18, my + 2);
    ctx.quadraticCurveTo(mx - 7, my - 8, mx, my - 4);
    ctx.quadraticCurveTo(mx + 9, my - 8, mx + 20, my + 2);
    ctx.quadraticCurveTo(mx + 9, my - 2, mx, my - 1);
    ctx.quadraticCurveTo(mx - 9, my - 2, mx - 18, my + 2);
    ctx.closePath();
    strokeFill(ctx, C.hair, 2.8);

    const openAmt = Math.max(mouthOpen, expr === 'laugh' ? 0.85 : expr === 'surprised' ? 0.65 : 0);
    if (openAmt > 0.08) {
      const mw = expr === 'surprised' ? 9.5 : 15;
      const mh = 4.5 + openAmt * 10.5;
      ctx.save();
      ctx.beginPath();
      if (expr === 'surprised') {
        ctx.ellipse(mx + 1, my + 4.5, 6.5, 7.5, 0, 0, Math.PI * 2);
      } else {
        ctx.moveTo(mx - mw, my + 1);
        ctx.quadraticCurveTo(mx, my + 2, mx + mw, my + 1);
        ctx.quadraticCurveTo(mx + mw * 0.8, my + 3 + mh, mx, my + 4 + mh);
        ctx.quadraticCurveTo(mx - mw * 0.8, my + 3 + mh, mx - mw, my + 1);
      }
      ctx.closePath();
      ctx.fillStyle = C.throat;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(mx - mw, my, mw * 2, 4.5);
      ctx.fillStyle = C.tongue;
      ctx.beginPath();
      ctx.ellipse(mx, my + 4 + mh * 0.72, mw * 0.6, mh * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();
    } else if (expr === 'sad' || expr === 'empathetic') {
      ctx.beginPath();
      ctx.moveTo(mx - 10, my + 4);
      ctx.quadraticCurveTo(mx, my + (expr === 'sad' ? 0.5 : 6), mx + 10, my + 4);
      strokeFill(ctx, null, 3.0, C.ink);
    } else if (expr === 'happy' || expr === 'warmSmile') {
      ctx.beginPath();
      ctx.moveTo(mx - 12, my + 1);
      ctx.quadraticCurveTo(mx, my + 2.5, mx + 12, my + 1);
      ctx.quadraticCurveTo(mx + 9, my + 8, mx, my + 8);
      ctx.quadraticCurveTo(mx - 9, my + 8, mx - 12, my + 1);
      ctx.closePath();
      strokeFill(ctx, expr === 'happy' ? '#FFFFFF' : C.skinCheek, 2.8);
    } else {
      ctx.beginPath();
      ctx.moveTo(mx - 10, my + 2.5);
      ctx.quadraticCurveTo(mx, my + 4.5, mx + 10, my + 2);
      strokeFill(ctx, null, 3.0);
    }

    // === EYES & EYEBROWS ===
    const eyeY = -54;
    const eyeLX = hx - 17;
    const eyeRX = hx + 16;

    const drawEye = (ex) => {
      if (blink > 0.5 || expr === 'laugh') {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 2, 7, Math.PI * 1.05, Math.PI * 1.95);
        strokeFill(ctx, null, 3.6);
        return;
      }
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 9, 11, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#FFFFFF', 2.4);
      ctx.beginPath();
      const px = ex + lookX * 3;
      const py = eyeY + lookY * 2;
      ctx.ellipse(px, py, 4.2, 5.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = C.ink;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px - 1.4, py - 2.0, 1.6, 0, Math.PI * 2);
      ctx.fill();
    };
    drawEye(eyeLX);
    drawEye(eyeRX);

    // Eyebrows
    const browY = eyeY - 16.5;
    const browSlope = expr === 'sad' || expr === 'empathetic' ? -3.0 : expr === 'curious' ? 2.4 : 0;
    ctx.beginPath();
    ctx.moveTo(eyeLX - 9, browY - browSlope);
    ctx.quadraticCurveTo(eyeLX, browY - 3.5, eyeLX + 8, browY + browSlope * 0.4);
    ctx.moveTo(eyeRX - 8, browY + browSlope * 0.4);
    ctx.quadraticCurveTo(eyeRX, browY - 3.5, eyeRX + 9, browY - browSlope);
    strokeFill(ctx, null, 4.2, C.hair);

    // === YELLOW-TINTED RECTANGULAR GLASSES (#FBD941, Eyes Clear!) ===
    const drawLens = (lx, lw, lh) => {
      ctx.save();
      rr(ctx, lx, eyeY - lh / 2, lw, lh, 6);
      ctx.fillStyle = 'rgba(251, 217, 65, 0.38)';
      ctx.fill();
      // Crisp top-corner specular gleam clear of pupils
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 253, 235, 0.55)';
      ctx.beginPath();
      ctx.moveTo(lx + 3, eyeY - lh / 2 + 2);
      ctx.lineTo(lx + 8, eyeY - lh / 2 + 2);
      ctx.lineTo(lx + 4, eyeY - lh / 2 + 9);
      ctx.lineTo(lx + 1, eyeY - lh / 2 + 9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx + 1.5, eyeY - lh / 2 + 1.2);
      ctx.lineTo(lx + lw - 1.5, eyeY - lh / 2 + 1.2);
      ctx.lineWidth = 4.8;
      ctx.stroke();
      ctx.restore();
    };

    const gLW = 27, gLH = 23;
    drawLens(eyeLX - 13.5, gLW, gLH);
    drawLens(eyeRX - 13.5, gLW, gLH);
    ctx.beginPath();
    ctx.moveTo(eyeLX + 13.5, eyeY - 4);
    ctx.lineTo(eyeRX - 13.5, eyeY - 4);
    ctx.moveTo(eyeLX - 13.5, eyeY - 5);
    ctx.lineTo(-38, eyeY - 1);
    strokeFill(ctx, null, 4.0, C.ink);

    // === THICK WAVY SWEPT HAIR CROWN (#2E221F) ===
    ctx.beginPath();
    ctx.moveTo(-39, -50);
    ctx.quadraticCurveTo(-50, -72, -38, -90);
    ctx.quadraticCurveTo(-40, -112, -14, -110);
    ctx.quadraticCurveTo(2, -128, 26, -122);
    ctx.quadraticCurveTo(18, -106, 35, -110);
    ctx.quadraticCurveTo(49, -97, 42, -79);
    ctx.quadraticCurveTo(51, -64, 39, -50);
    ctx.quadraticCurveTo(34, -72, 16, -78);
    ctx.quadraticCurveTo(3, -68, -11, -79);
    ctx.quadraticCurveTo(-27, -77, -34, -54);
    ctx.closePath();
    strokeFill(ctx, C.hair, 4.0);

    ctx.beginPath();
    ctx.moveTo(-20, -97); ctx.quadraticCurveTo(4, -108, 20, -99);
    ctx.moveTo(-8, -86); ctx.quadraticCurveTo(9, -91, 24, -82);
    strokeFill(ctx, null, 2.8, C.hairHi);

    ctx.restore(); // end head

    // === FRONT ARM & PROPS (Smartwatch on left wrist) ===
    if (!isBust) {
      drawArm(ctx, 1, useArmL, { hoodie, elbowBend: useElbowL });
      if (prop === 'tray') {
        ctx.save();
        ctx.translate(42, -148);
        rr(ctx, -38, -5, 84, 11, 5);
        strokeFill(ctx, '#4C6B8A', 3.4);
        rr(ctx, -22, -20, 32, 15, 4);
        strokeFill(ctx, '#E5A95E', 2.8);
        rr(ctx, 14, -24, 17, 19, 3);
        strokeFill(ctx, '#D95F59', 2.8);
        // Far-side fingers gripping front edge of tray
        ctx.beginPath();
        ctx.ellipse(38, -1, 7, 8, 0, 0, Math.PI * 2);
        strokeFill(ctx, C.skin, 3.0);
        ctx.restore();
      }
    }

    ctx.restore(); // end upperOffsetY
    ctx.restore();
  }

  root.BigBrotherRig = { drawBigBrother, C };
})(typeof window !== 'undefined' ? window : globalThis);
