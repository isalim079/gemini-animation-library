/**
 * Big Brother (@bigBrother079) — On-Model 2D Character Rig (Father's Shoes)
 * Faithfully matches big_brother/characters/Big Brother Character Sheet(2).png:
 * - Ink #1C120F, Hair/Beard #302521, Curl highlight #65463A
 * - Skin light #FFC08A, Skin cel shadow #E48A52
 * - Cream rolled-sleeve shirt #FFF2E4, Dark charcoal pants #302826
 * - Softly squared dark glasses with translucent #FFC400 yellow lenses + tall readable eyes behind glass
 * - Black smartwatch on anatomical LEFT wrist
 * - HERO PROP old torn brown shoes (worn thin sole, visible stitching on left toe)
 * - Directional cel shading: lightSide = 'left' | 'right' | 'top' | 'back' | 'both'
 */
(function (global) {
  const BB = {
    ink: '#1C120F',
    hair: '#302521',
    hairHi: '#65463A',
    skin: '#FFC08A',
    skinShade: '#E48A52',
    cream: '#FFF2E4',
    creamShade: '#D7C7B8',
    pants: '#302826',
    pantsShade: '#1D1817',
    yellow: '#FFC400',
    shoe: '#5C3B24',
    shoeShade: '#3A2314',
    shoeShine: '#A67856',
    watch: '#1A1C22',
    mouthDark: '#6B1F1B',
    tongue: '#D86A5B',
  };

  function drawOldShoe(ctx, x, y, sc = 1, polished = false, dirty = false, isLeft = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Thin worn sole
    ctx.fillStyle = '#241812';
    ctx.strokeStyle = BB.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-24, 6, 52, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Shoe upper
    ctx.fillStyle = dirty ? '#4A3425' : BB.shoe;
    ctx.beginPath();
    ctx.moveTo(-22, 6);
    ctx.lineTo(-20, -10);
    ctx.quadraticCurveTo(2, -14, 24, -2);
    ctx.quadraticCurveTo(30, 4, 26, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner shade
    ctx.fillStyle = BB.shoeShade;
    ctx.beginPath();
    ctx.moveTo(-20, 2);
    ctx.lineTo(24, 2);
    ctx.lineTo(24, 7);
    ctx.lineTo(-20, 7);
    ctx.closePath();
    ctx.fill();

    // Polished specular highlight (Shots 10 & 12)
    if (polished) {
      ctx.fillStyle = 'rgba(255, 242, 210, 0.72)';
      ctx.beginPath();
      ctx.ellipse(11, -3, 10, 3.5, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Laces
    ctx.strokeStyle = '#2A1D16';
    ctx.lineWidth = 2.6;
    for (const lx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(lx, -8);
      ctx.lineTo(lx + 4, -3);
      ctx.stroke();
    }

    // Hero tear & visible stitching on LEFT toe
    if (isLeft) {
      ctx.strokeStyle = '#D9C8B2';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(14, 0); ctx.lineTo(23, 3);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(15 + i * 2.4, -2);
        ctx.lineTo(14 + i * 2.4, 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBigBrother(ctx, opts = {}) {
    const {
      x = 0, y = 0, scale = 1, facing = 1,
      view = 'front',           // front | 3q | side | back
      pose = 'stand',           // stand | sit | kneel | walk
      expr = 'calm',            // calm | smile_tired | serious | sad | warm_eyes
      mouthOpen = 0,            // 0..1 lip-sync RMS
      blink = 0,                // 0..1
      walkPhase = 0,
      headTilt = 0,             // degrees
      lightSide = 'right',      // left | right | top | back | both
      polishedShoes = false,
      dirtyShoes = false,
      sweat = false,
      handInPocket = false,
      armReach = 0,             // 0..1 reaching forward (egg/bag/shoe)
      showLegs = true,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const bodyShiftY = pose === 'sit' ? 24 : pose === 'kneel' ? 56 : 0;
    ctx.translate(0, bodyShiftY);

    // --- LEGS & HERO PROP OLD BROWN SHOES ---
    if (showLegs) {
      ctx.fillStyle = BB.pants;
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 5.2;
      if (pose === 'kneel') {
        // Kneeling posture tying shoes
        ctx.beginPath();
        ctx.roundRect(-34, -95, 30, 58, 10);
        ctx.roundRect(6, -86, 30, 68, 10);
        ctx.fill();
        ctx.stroke();
        drawOldShoe(ctx, -20, -24, 0.95, polishedShoes, dirtyShoes, true);
        drawOldShoe(ctx, 22, -14, 0.95, polishedShoes, dirtyShoes, false);
      } else if (pose === 'sit') {
        ctx.beginPath();
        ctx.roundRect(-30, -82, 26, 62, 10);
        ctx.roundRect(6, -82, 26, 62, 10);
        ctx.fill();
        ctx.stroke();
      } else {
        const sw = pose === 'walk' ? Math.sin(walkPhase) * 16 : 0;
        for (const [idx, lx] of [[0, -28], [1, 4]]) {
          const ang = idx === 0 ? sw : -sw;
          ctx.save();
          ctx.translate(lx + 12, -110);
          ctx.rotate((ang * Math.PI) / 180);
          ctx.fillStyle = BB.pants;
          ctx.beginPath();
          ctx.roundRect(-13, 0, 26, 98, 10);
          ctx.fill();
          ctx.stroke();
          // Cel shadow side on trousers
          if (lightSide === 'left' || lightSide === 'right') {
            ctx.fillStyle = BB.pantsShade;
            ctx.fillRect(lightSide === 'left' ? 2 : -12, 4, 10, 90);
          }
          drawOldShoe(ctx, 2, 100, 0.85, polishedShoes, dirtyShoes, idx === 0);
          ctx.restore();
        }
      }
    }

    // --- TORSO: Cream rolled-sleeve shirt (#FFF2E4) ---
    ctx.save();
    ctx.fillStyle = BB.cream;
    ctx.strokeStyle = BB.ink;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-46, -214);
    ctx.quadraticCurveTo(0, -224, 46, -214);
    ctx.quadraticCurveTo(54, -162, 44, -106);
    ctx.lineTo(-44, -106);
    ctx.quadraticCurveTo(-54, -162, -46, -214);
    ctx.closePath();
    ctx.fill();

    // Directional cel shading on shirt
    ctx.save();
    ctx.clip();
    ctx.fillStyle = BB.creamShade;
    if (lightSide === 'right') {
      ctx.fillRect(-56, -225, 58, 125);
    } else if (lightSide === 'left') {
      ctx.fillRect(4, -225, 56, 125);
    } else if (lightSide === 'top') {
      ctx.fillRect(-56, -155, 112, 55);
    } else if (lightSide === 'back') {
      ctx.fillRect(-56, -225, 112, 125);
      // Warm gold rim highlight on top/shoulder edge
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.85)';
      ctx.lineWidth = 9;
      ctx.strokeRect(-44, -216, 88, 106);
    }
    ctx.restore();
    ctx.stroke();

    // Crew neckline
    if (view !== 'back') {
      ctx.beginPath();
      ctx.arc(0, -212, 18, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 4.2;
      ctx.stroke();
    }
    ctx.restore();

    // --- ARMS (rolled sleeves + black smartwatch on anatomical LEFT wrist) ---
    const drawArm = (side, isAnatomicalLeft) => {
      const sx = side * 44;
      const sy = -202;
      let ex = side * 56;
      let ey = -114;
      if (handInPocket && side === 1) { ex = 30; ey = -104; }
      else if (pose === 'kneel') { ex = side * 26; ey = -58; }
      else if (armReach > 0.1 && side === 1) { ex = 56 + armReach * 42; ey = -114 - armReach * 34; }
      else if (pose === 'walk') { ex = side * 50 + Math.sin(walkPhase) * (side * 12); ey = -112; }

      // Rolled cream upper sleeve
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo((sx + ex) * 0.52, (sy + ey) * 0.52);
      ctx.stroke();
      ctx.strokeStyle = (lightSide === 'right' && side < 0) || (lightSide === 'left' && side > 0) ? BB.creamShade : BB.cream;
      ctx.lineWidth = 19;
      ctx.stroke();

      // Bare forearm (skin)
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo((sx + ex) * 0.52, (sy + ey) * 0.52);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = BB.skin;
      ctx.lineWidth = 14;
      ctx.stroke();

      // Black smartwatch ALWAYS on anatomical LEFT wrist
      if (isAnatomicalLeft) {
        ctx.save();
        ctx.translate((sx + ex * 3) * 0.25, (sy + ey * 3) * 0.25);
        ctx.fillStyle = BB.watch;
        ctx.strokeStyle = BB.ink;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.roundRect(-8, -6, 16, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Rounded hand
      ctx.beginPath();
      ctx.arc(ex, ey, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = BB.skin;
      ctx.fill();
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 4.2;
      ctx.stroke();
    };
    // Facing right (1): screen-right arm (side=1) is anatomical LEFT in front view; in back view screen-left (-1) is anatomical LEFT
    drawArm(-1, view === 'back');
    drawArm(1, view !== 'back');

    // --- HEAD ---
    ctx.save();
    ctx.translate(0, -264);
    ctx.rotate((headTilt * Math.PI) / 180);

    if (view === 'back') {
      // Back of head: full thick wavy dark hair mass + subtle ears + gold backlight rim
      for (const ex of [-44, 44]) {
        ctx.fillStyle = BB.skinShade;
        ctx.strokeStyle = BB.ink;
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.arc(ex, 6, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = BB.hair;
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-46, 32);
      ctx.quadraticCurveTo(-56, -24, -28, -56);
      ctx.quadraticCurveTo(8, -76, 44, -44);
      ctx.quadraticCurveTo(58, -10, 44, 32);
      ctx.quadraticCurveTo(0, 42, -46, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (lightSide === 'back') {
        ctx.strokeStyle = 'rgba(255, 224, 150, 0.9)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-42, -16);
        ctx.quadraticCurveTo(-10, -68, 36, -42);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    // Ears
    for (const ex of [-46, 46]) {
      ctx.fillStyle = (lightSide === 'right' && ex < 0) || (lightSide === 'left' && ex > 0) ? BB.skinShade : BB.skin;
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.arc(ex, 6, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Face shape
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 50, 0, 0, Math.PI * 2);
    ctx.fillStyle = BB.skin;
    ctx.fill();

    // Directional cel shadow on face
    ctx.save();
    ctx.clip();
    ctx.fillStyle = BB.skinShade;
    if (lightSide === 'right') ctx.fillRect(-50, -54, 48, 110);
    else if (lightSide === 'left') ctx.fillRect(4, -54, 48, 110);
    else if (lightSide === 'top') ctx.fillRect(-50, 6, 100, 52);
    else if (lightSide === 'back') ctx.fillRect(-50, -54, 100, 110);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 50, 0, 0, Math.PI * 2);
    ctx.strokeStyle = BB.ink;
    ctx.lineWidth = 5.2;
    ctx.stroke();

    // Full curly beard & connected mustache (#302521, neat professional edge)
    ctx.fillStyle = BB.hair;
    ctx.strokeStyle = BB.ink;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-45, 4);
    ctx.quadraticCurveTo(-48, 42, -24, 54);
    ctx.quadraticCurveTo(0, 62, 24, 54);
    ctx.quadraticCurveTo(48, 42, 45, 4);
    ctx.quadraticCurveTo(36, 22, 16, 22);
    ctx.quadraticCurveTo(0, 18, -16, 22);
    ctx.quadraticCurveTo(-36, 22, -45, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mustache arch over mouth
    ctx.beginPath();
    ctx.moveTo(-22, 24);
    ctx.quadraticCurveTo(0, 14, 22, 24);
    ctx.quadraticCurveTo(14, 30, 0, 26);
    ctx.quadraticCurveTo(-14, 30, -22, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle beard curl highlights (#65463A)
    ctx.strokeStyle = BB.hairHi;
    ctx.lineWidth = 2.6;
    for (const [bx, by] of [[-24, 38], [0, 46], [24, 38]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0.2, Math.PI * 1.1);
      ctx.stroke();
    }

    // Thick asymmetric wavy dark hair sweep (#302521)
    ctx.fillStyle = BB.hair;
    ctx.strokeStyle = BB.ink;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(-46, -6);
    ctx.quadraticCurveTo(-58, -32, -40, -52);
    ctx.quadraticCurveTo(-24, -74, 14, -76);
    ctx.quadraticCurveTo(54, -74, 56, -40);
    ctx.quadraticCurveTo(58, -18, 46, -6);
    ctx.quadraticCurveTo(26, -26, 4, -22);
    ctx.quadraticCurveTo(-24, -24, -46, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hair curl highlight wisps (#65463A)
    ctx.strokeStyle = BB.hairHi;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-22, -48); ctx.quadraticCurveTo(4, -64, 32, -46);
    ctx.moveTo(-10, -34); ctx.quadraticCurveTo(14, -44, 36, -30);
    ctx.stroke();

    // Tall readable eyes + dark pupils (visible THROUGH the translucent yellow glasses)
    const eyeY = -4;
    for (const sx of [-17, 17]) {
      if (blink > 0.5) {
        ctx.strokeStyle = BB.ink;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(sx - 8, eyeY);
        ctx.lineTo(sx + 8, eyeY);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = BB.ink;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(sx, eyeY, 9, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Dark pupil
        ctx.fillStyle = BB.ink;
        ctx.beginPath();
        ctx.arc(sx + (view === '3q' ? 2 : 0), eyeY + (expr === 'sad' ? 2 : 0), 4.6, 0, Math.PI * 2);
        ctx.fill();
        // Small warm catchlight
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(sx - 2, eyeY - 3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Brows
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      if (expr === 'sad' || expr === 'warm_eyes') {
        ctx.moveTo(sx - 9, eyeY - (sx < 0 ? 15 : 18));
        ctx.lineTo(sx + 9, eyeY - (sx < 0 ? 18 : 15));
      } else if (expr === 'serious') {
        ctx.moveTo(sx - 9, eyeY - 15);
        ctx.lineTo(sx + 9, eyeY - 15);
      } else {
        ctx.moveTo(sx - 9, eyeY - 16);
        ctx.quadraticCurveTo(sx, eyeY - 19, sx + 9, eyeY - 16);
      }
      ctx.stroke();
    }

    // Softly squared dark glasses with translucent YELLOW tint (#FFC400)
    for (const gx of [-18, 18]) {
      ctx.fillStyle = 'rgba(255, 196, 0, 0.36)';
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.roundRect(gx - 15, eyeY - 11, 30, 22, 6);
      ctx.fill();
      ctx.stroke();
      // Small diagonal lens highlight off the pupil
      ctx.strokeStyle = 'rgba(255, 255, 240, 0.58)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(gx - 10, eyeY - 6);
      ctx.lineTo(gx - 4, eyeY - 8);
      ctx.stroke();
    }
    // Bridge & temples
    ctx.strokeStyle = BB.ink;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(-3, eyeY - 2); ctx.lineTo(3, eyeY - 2);
    ctx.moveTo(-33, eyeY - 2); ctx.lineTo(-46, eyeY + 1);
    ctx.moveTo(33, eyeY - 2); ctx.lineTo(46, eyeY + 1);
    ctx.stroke();

    // Mouth (lip-synced via mouthOpen)
    const my = 32;
    if (mouthOpen > 0.12) {
      ctx.fillStyle = BB.mouthDark;
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(0, my, 10 + mouthOpen * 4, 4 + mouthOpen * 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'smile_tired' || expr === 'warm_eyes') {
      ctx.strokeStyle = '#FFF8EE';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-11, my - 1);
      ctx.quadraticCurveTo(0, my + 6, 11, my - 1);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#65463A';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-9, my);
      ctx.lineTo(9, my);
      ctx.stroke();
    }

    // Sweat drops for Shot 4 midday work
    if (sweat) {
      ctx.fillStyle = 'rgba(255, 252, 240, 0.85)';
      ctx.strokeStyle = BB.ink;
      ctx.lineWidth = 2.0;
      for (const [swx, swy] of [[28, -20], [34, -4]]) {
        ctx.beginPath();
        ctx.ellipse(swx, swy, 2.8, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore(); // head
    ctx.restore(); // root
  }

  global.BigBrotherRig = { drawBigBrother, drawOldShoe, BB };
})(window);
