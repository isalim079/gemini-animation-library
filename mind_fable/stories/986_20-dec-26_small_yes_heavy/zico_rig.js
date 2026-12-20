/**
 * Canonical MindFable (@mindFable079) Zico Character Rig
 * Matches Zico_Character_Design_Sheet.jpg & channel videos (snake_01, desk_03, uhoh_04):
 * - Swept spiky coffee-brown hair (#38261E) with highlight wisps (#5A4032)
 * - Wide marshmallow white head (#FFFFFF) with subtle #E3E8F0 rim shading & cute side ears
 * - Open #F4B400 yellow zip hoodie over white crew-neck T-shirt, rolled neck hood,
 *   white tipped drawstrings, pocket slits, and #2A3F6F navy backpack.
 */
(function (global) {
  const ZCOL = {
    ink: '#2B2B2B',
    white: '#FFFFFF',
    cheekShade: '#E3E8F0',
    hair: '#38261E',
    hairHi: '#5C4033',
    hoodie: '#F4B400',
    hoodieShade: '#DE9800',
    navy: '#2A3F6F',
    navyShade: '#1D2D52',
    mouthDark: '#6B191C',
    tongue: '#EA6958',
    sweat: '#CBE7FF',
    red: '#E8343F',
    yellow: '#F4B400',
  };

  function drawZicoHair(ctx) {
    ctx.save();
    ctx.fillStyle = ZCOL.hair;
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 4.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Sharp, dynamic swept-right cartoon spikes (matching snake_01.jpg & desk_03.jpg)
    // Pairs of quadratic curves meet at crisp cusp points so tufts taper to true pointed tips!
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    // 1. Left lower sideburn pointing out-left
    ctx.quadraticCurveTo(-70, -8, -76, -15);
    ctx.quadraticCurveTo(-65, -22, -57, -23);
    // 2. Left temple spike pointing out-left-up
    ctx.quadraticCurveTo(-72, -31, -78, -42);
    ctx.quadraticCurveTo(-62, -45, -50, -43);
    // 3. Upper-left diagonal tuft
    ctx.quadraticCurveTo(-62, -58, -56, -70);
    ctx.quadraticCurveTo(-40, -64, -30, -56);
    // 4. Mid-upper swept lock
    ctx.quadraticCurveTo(-30, -76, -15, -86);
    ctx.quadraticCurveTo(-6, -72, -2, -64);
    // 5. Big signature top crest sweeping to the right!
    ctx.quadraticCurveTo(16, -92, 42, -88);
    ctx.quadraticCurveTo(32, -68, 24, -60);
    // 6. Upper-right swept spike
    ctx.quadraticCurveTo(50, -74, 68, -63);
    ctx.quadraticCurveTo(56, -48, 46, -42);
    // 7. Right temple spike
    ctx.quadraticCurveTo(70, -40, 77, -25);
    ctx.quadraticCurveTo(64, -18, 56, -14);
    // 8. Right lower sideburn
    ctx.quadraticCurveTo(68, -8, 66, 3);
    ctx.quadraticCurveTo(58, 2, 54, -2);
    // Forehead bangs (3 sleek tapered bangs sweeping above brow line)
    ctx.quadraticCurveTo(46, -21, 31, -29);
    ctx.quadraticCurveTo(33, -17, 22, -13);
    ctx.quadraticCurveTo(17, -23, 8, -32);
    ctx.quadraticCurveTo(-4, -17, -21, -13);
    ctx.quadraticCurveTo(-22, -22, -24, -30);
    ctx.quadraticCurveTo(-41, -18, -58, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle wispy hair texture streaks (clean diagonal zigzags from @mindFable079 frames)
    ctx.strokeStyle = ZCOL.hairHi;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-28, -50);
    ctx.lineTo(-22, -45);
    ctx.lineTo(-17, -51);
    ctx.lineTo(-12, -46);
    ctx.moveTo(8, -56);
    ctx.lineTo(13, -49);
    ctx.lineTo(18, -55);
    ctx.lineTo(23, -48);
    ctx.stroke();
    ctx.restore();
  }

  function drawZicoArm(ctx, sx, sy, hand, scaleFlip = 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = (sx + hand.dx) * 0.5 + 8 * scaleFlip;
    const cy = (sy + hand.dy) * 0.5 + 14;

    // Hoodie sleeve (thick ink outline + yellow body + cuff seam)
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, hand.dx, hand.dy);
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 26;
    ctx.stroke();

    ctx.strokeStyle = ZCOL.hoodie;
    ctx.lineWidth = 17;
    ctx.stroke();

    // Subtle sleeve inner fold shade
    ctx.beginPath();
    ctx.moveTo(sx, sy + 2);
    ctx.quadraticCurveTo(cx, cy + 2, (cx + hand.dx) * 0.5, (cy + hand.dy) * 0.5 + 2);
    ctx.strokeStyle = ZCOL.hoodieShade;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Rounded white cartoon mitten hand + thumb bump
    const angle = Math.atan2(hand.dy - cy, hand.dx - cx);
    ctx.save();
    ctx.translate(hand.dx, hand.dy);
    ctx.rotate(angle);
    ctx.fillStyle = ZCOL.white;
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 4.4;
    // Main mitten
    ctx.beginPath();
    ctx.ellipse(3, 0, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute thumb
    ctx.beginPath();
    ctx.ellipse(2, -10 * scaleFlip, 6.5, 5, -0.4 * scaleFlip, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawZico(ctx, opts) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      expr = 'happy',      // happy | confident | curious | thinking | surprised | excited
      mouthOpen = 0,
      armL = { dx: -56, dy: -66 },
      armR = { dx: 64, dy: -88 },
      bob = 0,
      headTilt = 0,
      blink = 0,
      badge = null,        // '!' | '?' | null
      lookX = 2,           // slight gaze toward right/board
      lookY = 0,
      backpack = true,
    } = opts || {};

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // 1. Soft ground shadow
    ctx.fillStyle = 'rgba(21, 24, 32, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Navy Backpack behind torso (#2A3F6F)
    if (backpack) {
      ctx.save();
      ctx.fillStyle = ZCOL.navy;
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 4.8;
      // Main rounded pack silhouette on left-back
      ctx.beginPath();
      ctx.roundRect(-62, -126, 34, 72, 14);
      ctx.fill();
      ctx.stroke();
      // Subtle lower pocket shading on backpack
      ctx.fillStyle = ZCOL.navyShade;
      ctx.beginPath();
      ctx.roundRect(-59, -90, 24, 30, 9);
      ctx.fill();
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Back Arm (left)
    drawZicoArm(ctx, -38, -110, armL, -1);

    // 4. Short Stubby White Legs & Marshmallow Shoes
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.fillStyle = ZCOL.white;
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 4.8;
      // Inner leg shadow near crotch
      ctx.beginPath();
      ctx.roundRect(side * 17 - 13, -44, 26, 34, 9);
      ctx.fill();
      ctx.stroke();
      // Marshmallow shoe
      ctx.beginPath();
      ctx.roundRect(side * 18 - 14, -16, 36, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. Open Yellow Hoodie over White T-Shirt (Canonical MindFable Zico Torso!)
    ctx.save();
    // Base hoodie silhouette (chubby trapezoid/rounded torso)
    ctx.fillStyle = ZCOL.hoodie;
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, -124);
    ctx.quadraticCurveTo(0, -130, 40, -124);
    ctx.quadraticCurveTo(50, -82, 46, -42);
    ctx.quadraticCurveTo(0, -34, -46, -42);
    ctx.quadraticCurveTo(-50, -82, -40, -124);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner White T-Shirt opening down center chest (visible in all MindFable refs!)
    ctx.fillStyle = ZCOL.white;
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-17, -126);
    ctx.lineTo(17, -126);
    ctx.lineTo(15, -39);
    ctx.lineTo(-15, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crew-neck T-shirt collar curve + subtle chest fold
    ctx.beginPath();
    ctx.arc(0, -124, 14, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Subtle pocket curves & hoodie fold shadows on yellow panels
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-37, -72);
    ctx.quadraticCurveTo(-24, -66, -21, -46);
    ctx.moveTo(37, -72);
    ctx.quadraticCurveTo(24, -66, 21, -46);
    ctx.stroke();

    // Plush Rolled Hoodie Collar around neck (#F4B400 + #DE9800 shadow)
    ctx.fillStyle = ZCOL.hoodie;
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.ellipse(-25, -122, 16, 9, -0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(25, -122, 16, 9, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Backpack straps peeking right next to collar edges (#2A3F6F)
    if (backpack) {
      ctx.fillStyle = ZCOL.navy;
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-36, -124, 9, 34, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(27, -124, 9, 34, 4);
      ctx.fill();
      ctx.stroke();
    }

    // White Hoodie Drawstrings with rounded aglet tips (exact signature detail from desk_03/snake_01)
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    for (const dx of [-13, 13]) {
      ctx.beginPath();
      ctx.moveTo(dx * 1.15, -118);
      ctx.lineTo(dx * 1.15, -88);
      ctx.stroke();
      ctx.strokeStyle = ZCOL.white;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 5.5;
      // Tip bead
      ctx.fillStyle = ZCOL.white;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(dx * 1.15, -86, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 5.5;
    }
    ctx.restore();

    // 6. Big Wide Marshmallow Head + Side Ears + Facial Expressions
    ctx.save();
    ctx.translate(0, -172);
    ctx.rotate(headTilt);

    // Subtle tiny white ears under lower sideburns
    for (const side of [-1, 1]) {
      ctx.fillStyle = ZCOL.white;
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.ellipse(side * 59, 6, 8, 10, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Wide plush marshmallow head oval
    ctx.fillStyle = ZCOL.white;
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 61, 49, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle soft lower-left rim cheek shading (#E3E8F0) clipped inside head
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = ZCOL.cheekShade;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(3, -3, 61, 49, 0, 0.2, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();

    // Crisp outer head contour
    ctx.strokeStyle = ZCOL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 61, 49, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Swept Coffee-Brown Spiky Hair
    drawZicoHair(ctx);

    // Eyes & Expressive Eyebrows
    const eyeX = 24;
    const eyeY = -1 + lookY;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * eyeX + lookX, eyeY);

      if (expr === 'surprised') {
        // Big wide cartoon panic eyes inspired by uhoh_04.jpg!
        ctx.fillStyle = ZCOL.white;
        ctx.strokeStyle = ZCOL.ink;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12.5, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny pinpoint pupil looking slightly right/at subject
        ctx.fillStyle = ZCOL.ink;
        ctx.beginPath();
        ctx.arc(lookX * 0.6, 1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        // Worried curved brow above eye
        ctx.strokeStyle = ZCOL.ink;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-9, -18);
        ctx.quadraticCurveTo(0, side < 0 ? -23 : -20, 9, side < 0 ? -15 : -21);
        ctx.stroke();
      } else if (expr === 'happy' || expr === 'excited') {
        // Cheerful arched happy eyes
        ctx.strokeStyle = ZCOL.ink;
        ctx.lineWidth = 4.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 4, 8, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        // Iconic MindFable cute ink eyes + arched brows
        ctx.fillStyle = ZCOL.ink;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.2, Math.max(1.5, 6.6 * (1 - blink * 0.85)), 0, 0, Math.PI * 2);
        ctx.fill();

        if (expr === 'thinking' || expr === 'curious') {
          ctx.strokeStyle = ZCOL.ink;
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-7, side < 0 ? -13 : -10);
          ctx.quadraticCurveTo(0, side < 0 ? -17 : -13, 7, side < 0 ? -10 : -16);
          ctx.stroke();
        } else if (expr === 'confident') {
          ctx.strokeStyle = ZCOL.ink;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, -10, 7, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Sweat drop on forehead/cheek during shock/worry (uhoh_04 style)
    if (expr === 'surprised') {
      ctx.save();
      ctx.translate(-46, 8);
      ctx.fillStyle = ZCOL.sweat;
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.quadraticCurveTo(6.5, 2, 0, 7);
      ctx.quadraticCurveTo(-6.5, 2, 0, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Expressive Mouth using Path2D so tongue clip never corrupts outer mouth stroke!
    ctx.save();
    ctx.translate(lookX, 19);
    const fillMouthWithTongue = (mPath, tX, tY, tRX, tRY) => {
      ctx.fillStyle = ZCOL.mouthDark;
      ctx.fill(mPath);
      ctx.save();
      ctx.clip(mPath);
      ctx.fillStyle = ZCOL.tongue;
      ctx.beginPath();
      ctx.ellipse(tX, tY, tRX, tRY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 3.8;
      ctx.lineJoin = 'round';
      ctx.stroke(mPath);
    };

    if (mouthOpen > 0.10) {
      const mw = 15 + mouthOpen * 4;
      const mh = 7 + mouthOpen * 9;
      const mp = new Path2D();
      mp.moveTo(-mw, -mh * 0.28);
      mp.quadraticCurveTo(0, -mh * 0.42, mw, -mh * 0.28);
      mp.quadraticCurveTo(mw * 0.9, mh * 1.15, 0, mh * 1.15);
      mp.quadraticCurveTo(-mw * 0.9, mh * 1.15, -mw, -mh * 0.28);
      mp.closePath();
      fillMouthWithTongue(mp, 2, mh * 0.92, mw * 0.72, mh * 0.65);
    } else if (expr === 'happy' || expr === 'excited' || expr === 'confident') {
      const mp = new Path2D();
      mp.moveTo(-20, -4);
      mp.quadraticCurveTo(0, -2, 20, -4);
      mp.quadraticCurveTo(18, 18, 0, 18);
      mp.quadraticCurveTo(-18, 18, -20, -4);
      mp.closePath();
      fillMouthWithTongue(mp, 3, 14, 13, 9);
    } else if (expr === 'surprised') {
      const mp = new Path2D();
      mp.ellipse(0, 4, 11.5, 13, 0, 0, Math.PI * 2);
      fillMouthWithTongue(mp, 0, 14, 9, 6.5);
    } else {
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, 2);
      ctx.quadraticCurveTo(0, -2, 9, 2);
      ctx.stroke();
    }
    ctx.restore();

    // Floating Comic Reaction Mark (! or ?)
    if (badge) {
      ctx.save();
      ctx.translate(64, -56);
      ctx.font = '900 44px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.fillStyle = badge === '!' ? ZCOL.red : ZCOL.yellow;
      ctx.strokeStyle = ZCOL.ink;
      ctx.lineWidth = 5.5;
      ctx.strokeText(badge, 0, 0);
      ctx.fillText(badge, 0, 0);
      ctx.restore();
    }

    ctx.restore(); // end head

    // 7. Front Arm (right)
    drawZicoArm(ctx, 41, -110, armR, 1);
    ctx.restore();
  }

  global.MindFableZico = { drawZico, ZCOL };
})(window);
