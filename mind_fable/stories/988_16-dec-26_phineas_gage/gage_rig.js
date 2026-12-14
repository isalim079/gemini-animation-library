/**
 * MindFable (@mindFable079) — 1848 Phineas Gage & Railroad Worker Rig
 * Matches zico_rig.js & leo_rig.js flat 2D chibi ink style (#2B2B2B ink, soft cel shading, no gore, no blood):
 * - Adult 1848 railroad worker (distinct from Zico: swept-back warm chestnut hair, brown wool vest,
 *   cream rolled-sleeve work shirt, brass buttons, dark charcoal trousers, NO gold hoodie, NO beard, NO glasses)
 * - Supports: calm, smile, focused, angry, surprised, bandage, lip-sync mouth, tamping pose,
 *   cart seated pose, waving kindly, shaking fist.
 * - Also exports drawWorker() for 1848 railroad crew & friends (gasping, smiling, recoiling).
 */
(function (global) {
  const GCOL = {
    ink: '#2B2B2B',
    skin: '#FFFDF8',
    skinShade: '#E6DFD3',
    hair: '#5A3A24',
    hairHi: '#7C5336',
    shirt: '#F3EAD8',
    shirtShade: '#DFD2BC',
    vest: '#6B4932',
    vestShade: '#4F3422',
    pants: '#363A42',
    pantsShade: '#252830',
    boots: '#3B281E',
    brass: '#C99E4E',
    bandage: '#FFFFFF',
    bandageShade: '#DDE3EC',
    mouthDark: '#6B191C',
    tongue: '#EA6958',
  };

  function drawArm(ctx, sx, sy, hand, sleeveCol, cuffCol, flip = 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const cx = (sx + hand.dx) * 0.5 + 8 * flip;
    const cy = (sy + hand.dy) * 0.5 + 12;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, hand.dx, hand.dy);
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 25;
    ctx.stroke();

    ctx.strokeStyle = sleeveCol;
    ctx.lineWidth = 16;
    ctx.stroke();

    if (cuffCol) {
      const tx = hand.dx - (hand.dx - cx) * 0.18;
      const ty = hand.dy - (hand.dy - cy) * 0.18;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(hand.dx, hand.dy);
      ctx.strokeStyle = cuffCol;
      ctx.lineWidth = 16;
      ctx.stroke();
    }

    // Mitten hand or fist
    ctx.beginPath();
    ctx.arc(hand.dx, hand.dy, hand.fist ? 13.5 : 12, 0, Math.PI * 2);
    ctx.fillStyle = GCOL.skin;
    ctx.fill();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = GCOL.ink;
    ctx.stroke();
    ctx.restore();
  }

  function drawGageHair(ctx) {
    ctx.save();
    ctx.fillStyle = GCOL.hair;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';

    // Neat 1848 parted/swept adult hair (distinct from Zico's spiky hair & Leo's buzz cut)
    ctx.beginPath();
    ctx.moveTo(-58, -4);
    ctx.bezierCurveTo(-64, -46, -42, -78, 0, -78);
    ctx.bezierCurveTo(42, -78, 64, -46, 58, -4);
    ctx.quadraticCurveTo(50, -18, 38, -24);
    // Side part sweep
    ctx.quadraticCurveTo(18, -36, -6, -24);
    ctx.quadraticCurveTo(-24, -36, -44, -22);
    ctx.quadraticCurveTo(-54, -14, -58, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle hair sheen arcs
    ctx.strokeStyle = GCOL.hairHi;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -58);
    ctx.quadraticCurveTo(0, -68, 28, -54);
    ctx.stroke();
    ctx.restore();
  }

  function drawBandageWrap(ctx) {
    ctx.save();
    ctx.fillStyle = GCOL.bandage;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.2;
    ctx.lineJoin = 'round';

    // Clean white wrap across upper forehead/crown (no gore, no blood)
    ctx.beginPath();
    ctx.moveTo(-56, -28);
    ctx.quadraticCurveTo(0, -44, 56, -28);
    ctx.quadraticCurveTo(59, -56, 36, -74);
    ctx.quadraticCurveTo(0, -82, -36, -74);
    ctx.quadraticCurveTo(-59, -56, -56, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fold lines
    ctx.strokeStyle = GCOL.bandageShade;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-48, -42);
    ctx.quadraticCurveTo(0, -54, 48, -42);
    ctx.moveTo(-36, -58);
    ctx.quadraticCurveTo(0, -68, 36, -58);
    ctx.stroke();

    // Neat knot on right side
    ctx.fillStyle = GCOL.bandage;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.ellipse(54, -36, 9, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawFace(ctx, expr, mouthOpen, blink, gazeX, gazeY) {
    ctx.save();
    const ex = gazeX * 5;
    const ey = gazeY * 3;

    // Eyes
    ctx.fillStyle = GCOL.ink;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineCap = 'round';
    if (blink) {
      ctx.lineWidth = 4.2;
      for (const sx of [-22, 22]) {
        ctx.beginPath();
        ctx.moveTo(sx - 7 + ex, 6 + ey);
        ctx.quadraticCurveTo(sx + ex, 10 + ey, sx + 7 + ex, 6 + ey);
        ctx.stroke();
      }
    } else if (expr === 'smile') {
      ctx.lineWidth = 4.4;
      for (const sx of [-22, 22]) {
        ctx.beginPath();
        ctx.moveTo(sx - 7 + ex, 8 + ey);
        ctx.quadraticCurveTo(sx + ex, 0 + ey, sx + 7 + ex, 8 + ey);
        ctx.stroke();
      }
    } else {
      const r = expr === 'surprised' ? 6.8 : 5.4;
      for (const sx of [-22, 22]) {
        ctx.beginPath();
        ctx.arc(sx + ex, 6 + ey, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Brows
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.4;
    if (expr === 'angry') {
      ctx.beginPath();
      ctx.moveTo(-34 + ex, -12 + ey);
      ctx.lineTo(-10 + ex, -3 + ey);
      ctx.moveTo(34 + ex, -12 + ey);
      ctx.lineTo(10 + ex, -3 + ey);
      ctx.stroke();
    } else if (expr === 'surprised') {
      ctx.beginPath();
      ctx.moveTo(-31 + ex, -14 + ey);
      ctx.quadraticCurveTo(-22 + ex, -22 + ey, -13 + ex, -14 + ey);
      ctx.moveTo(13 + ex, -14 + ey);
      ctx.quadraticCurveTo(22 + ex, -22 + ey, 31 + ex, -14 + ey);
      ctx.stroke();
    } else if (expr === 'focused') {
      ctx.beginPath();
      ctx.moveTo(-32 + ex, -9 + ey);
      ctx.lineTo(-12 + ex, -7 + ey);
      ctx.moveTo(12 + ex, -7 + ey);
      ctx.lineTo(32 + ex, -9 + ey);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-30 + ex, -10 + ey);
      ctx.quadraticCurveTo(-22 + ex, -14 + ey, -14 + ex, -10 + ey);
      ctx.moveTo(14 + ex, -10 + ey);
      ctx.quadraticCurveTo(22 + ex, -14 + ey, 30 + ex, -10 + ey);
      ctx.stroke();
    }

    // Mouth
    const mo = Math.max(0, Math.min(1, mouthOpen || 0));
    if (mo > 0.08) {
      const w = 10 + mo * 10;
      const h = 6 + mo * 13;
      ctx.fillStyle = GCOL.mouthDark;
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.ellipse(ex * 0.5, 29, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (mo > 0.35) {
        ctx.fillStyle = GCOL.tongue;
        ctx.beginPath();
        ctx.ellipse(ex * 0.5, 29 + h * 0.42, w * 0.55, h * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (expr === 'angry') {
      // Shouting / scowling open mouth
      ctx.fillStyle = GCOL.mouthDark;
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.roundRect(-16, 22, 32, 16, 8);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'surprised') {
      ctx.fillStyle = GCOL.mouthDark;
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.ellipse(0, 30, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'calm' || expr === 'smile') {
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-12, 27);
      ctx.quadraticCurveTo(0, expr === 'smile' ? 37 : 33, 12, 27);
      ctx.stroke();
    } else {
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-10, 29);
      ctx.lineTo(10, 29);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGage(ctx, opts = {}) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      facing = 1,
      expr = 'calm',
      mouthOpen = 0,
      blink = false,
      gazeX = 0,
      gazeY = 0,
      headTilt = 0,
      squash = 1,
      bandage = false,
      seated = false,
      leftHand = { dx: -56, dy: 72 },
      rightHand = { dx: 56, dy: 72 },
      angerCross = false,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale / Math.sqrt(squash), scale * squash);

    // Legs (unless seated inside cart)
    if (!seated) {
      ctx.fillStyle = GCOL.pants;
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.6;
      ctx.lineJoin = 'round';
      for (const lx of [-18, 18]) {
        ctx.beginPath();
        ctx.roundRect(lx - 13, 86, 26, 48, 10);
        ctx.fill();
        ctx.stroke();
        // Work boot
        ctx.fillStyle = GCOL.boots;
        ctx.beginPath();
        ctx.roundRect(lx - 15, 124, 32, 16, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = GCOL.pants;
      }
    }

    // Back arm (left)
    drawArm(ctx, -38, 28, leftHand, GCOL.shirt, GCOL.shirtShade, -1);

    // Torso (1848 work shirt + brown wool vest)
    ctx.save();
    ctx.fillStyle = GCOL.shirt;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.roundRect(-42, 14, 84, 80, 22);
    ctx.fill();
    ctx.stroke();

    // Brown vest panels
    ctx.fillStyle = GCOL.vest;
    ctx.beginPath();
    ctx.roundRect(-40, 16, 36, 76, [18, 4, 4, 16]);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(4, 16, 36, 76, [4, 18, 16, 4]);
    ctx.fill();
    ctx.stroke();

    // Brass vest buttons
    ctx.fillStyle = GCOL.brass;
    for (const by of [44, 62, 78]) {
      ctx.beginPath();
      ctx.arc(-8, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Front arm (right)
    drawArm(ctx, 38, 28, rightHand, GCOL.shirt, GCOL.shirtShade, 1);

    // Head
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(headTilt);

    // Cute side ears
    ctx.fillStyle = GCOL.skin;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.2;
    for (const ex of [-58, 58]) {
      ctx.beginPath();
      ctx.arc(ex, 6, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Dome head
    ctx.fillStyle = GCOL.skin;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crescent rim shade
    ctx.save();
    ctx.clip();
    ctx.fillStyle = GCOL.skinShade;
    ctx.beginPath();
    ctx.ellipse(-18, 4, 58, 52, 0, 0, Math.PI * 2);
    ctx.rect(-70, -60, 140, 120);
    ctx.fill('evenodd');
    ctx.restore();

    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 52, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawFace(ctx, expr, mouthOpen, blink, gazeX, gazeY);
    drawGageHair(ctx);
    if (bandage) drawBandageWrap(ctx);

    if (angerCross) {
      ctx.save();
      ctx.translate(42, -32);
      ctx.strokeStyle = '#C83737';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, -2); ctx.quadraticCurveTo(-2, -2, -2, -8);
      ctx.moveTo(8, -2); ctx.quadraticCurveTo(2, -2, 2, -8);
      ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-2, 4, -2, 10);
      ctx.moveTo(8, 4); ctx.quadraticCurveTo(2, 4, 2, 10);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  /**
   * Simpler 1848 background worker / friend (muted slate/clay coat, flat cap or hair)
   */
  function drawWorker(ctx, opts = {}) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      facing = 1,
      expr = 'surprised',
      coat = '#566475',
      hat = true,
      handsToMouth = false,
      recoil = false,
      wave = false,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

    // Legs
    ctx.fillStyle = '#333842';
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.4;
    for (const lx of [-15, 15]) {
      ctx.beginPath();
      ctx.roundRect(lx - 11, 80, 22, 46, 8);
      ctx.fill();
      ctx.stroke();
    }

    // Body coat
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.roundRect(-36, 16, 72, 74, 20);
    ctx.fill();
    ctx.stroke();

    // Arms
    const lh = handsToMouth
      ? { dx: -16, dy: -6 }
      : recoil
        ? { dx: -58, dy: 2 }
        : wave
          ? { dx: -52, dy: 64 }
          : { dx: -48, dy: 66 };
    const rh = handsToMouth
      ? { dx: 16, dy: -6 }
      : recoil
        ? { dx: 54, dy: -10 }
        : wave
          ? { dx: 56, dy: -22 }
          : { dx: 48, dy: 66 };
    drawArm(ctx, -32, 30, lh, coat, null, -1);
    drawArm(ctx, 32, 30, rh, coat, null, 1);

    // Head
    ctx.save();
    ctx.translate(0, -30);
    ctx.fillStyle = GCOL.skin;
    ctx.strokeStyle = GCOL.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 50, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawFace(ctx, expr, 0, false, 0, 0);

    // Flat worker cap or hair
    if (hat) {
      ctx.fillStyle = '#4A3F35';
      ctx.strokeStyle = GCOL.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.ellipse(0, -34, 52, 20, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-52, -36, 108, 12, 6);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4E3B2B';
      ctx.beginPath();
      ctx.arc(0, -14, 48, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  global.MindFableGage = { drawGage, drawWorker };
})(window);
