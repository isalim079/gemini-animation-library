/**
 * Sam (11-year-old son) — 2D Drawn Character Rig for Big Brother 990 (Father's Shoes)
 * Slim build, messy black hair, white school shirt, navy pants, scuffed school shoes,
 * old torn navy bag (strap tied with white string) or new clean navy bag (Shot 12).
 * Expressive eyes do the acting; directional cel shading matches the scene key light.
 */
(function (global) {
  const SC = {
    ink: '#1C120F',
    hair: '#1E1A19',
    hairHi: '#3D3532',
    skin: '#F7BD8A',
    skinShade: '#D68956',
    shirt: '#FFF8EE',
    shirtShade: '#C8C5C2',
    navy: '#1E2C47',
    navyShade: '#111A2B',
    newBag: '#224477',
    string: '#F5F4F0',
    shoe: '#262322',
  };

  function drawSam(ctx, opts = {}) {
    const {
      x = 0, y = 0, scale = 1, facing = 1,
      view = 'front',           // front | 3q | side | back
      pose = 'stand',           // stand | sit | crouch | walk
      expr = 'neutral',         // neutral | shame | guilt | quiet_proud | sleepy
      mouthOpen = 0,
      blink = 0,
      walkPhase = 0,
      headTilt = 0,
      lightSide = 'right',      // left | right | top | back | both | shadow
      bagType = 'old',          // none | old | new
      gripStrap = false,
      showLegs = true,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const bodyShiftY = pose === 'sit' ? 20 : pose === 'crouch' ? 52 : 0;
    ctx.translate(0, bodyShiftY);

    // Old or new navy school bag on back (visible in stand/walk/back)
    if (bagType !== 'none' && view !== 'front') {
      ctx.save();
      const bx = view === 'back' ? 0 : -26;
      const bw = view === 'back' ? 58 : 34;
      ctx.fillStyle = bagType === 'new' ? SC.newBag : SC.navy;
      ctx.strokeStyle = SC.ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.roundRect(bx - bw * 0.5, -158, bw, 66, 12);
      ctx.fill();
      ctx.stroke();
      // Bag flap line
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.45, -134);
      ctx.lineTo(bx + bw * 0.45, -134);
      ctx.stroke();
      // Torn strap repaired with WHITE STRING on old bag
      if (bagType === 'old') {
        ctx.strokeStyle = SC.string;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(bx + 10, -152);
        ctx.lineTo(bx + 18, -142);
        ctx.moveTo(bx + 18, -152);
        ctx.lineTo(bx + 10, -142);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Legs (navy school pants + scuffed school shoes)
    if (showLegs) {
      ctx.fillStyle = SC.navy;
      ctx.strokeStyle = SC.ink;
      ctx.lineWidth = 4.6;
      const sw = pose === 'walk' ? Math.sin(walkPhase) * 14 : 0;
      for (const [idx, lx] of [[0, -19], [1, 3]]) {
        const ang = idx === 0 ? sw : -sw;
        ctx.save();
        ctx.translate(lx + 8, -82);
        ctx.rotate((ang * Math.PI) / 180);
        ctx.beginPath();
        ctx.roundRect(-9, 0, 18, 72, 7);
        ctx.fill();
        ctx.stroke();
        // Scuffed school shoe
        ctx.fillStyle = SC.shoe;
        ctx.beginPath();
        ctx.roundRect(-10, 68, 26, 12, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Torso: White school shirt
    ctx.save();
    ctx.fillStyle = lightSide === 'shadow' ? SC.shirtShade : SC.shirt;
    ctx.strokeStyle = SC.ink;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-30, -162);
    ctx.quadraticCurveTo(0, -168, 30, -162);
    ctx.lineTo(28, -80);
    ctx.lineTo(-28, -80);
    ctx.closePath();
    ctx.fill();

    // Directional cel shading on shirt
    ctx.save();
    ctx.clip();
    ctx.fillStyle = SC.shirtShade;
    if (lightSide === 'right') ctx.fillRect(-35, -170, 36, 95);
    else if (lightSide === 'left') ctx.fillRect(2, -170, 35, 95);
    else if (lightSide === 'back') ctx.fillRect(-35, -170, 70, 95);
    ctx.restore();
    ctx.stroke();

    // School bag strap across front shoulder + white string highlight
    if (bagType !== 'none' && view !== 'back') {
      ctx.strokeStyle = bagType === 'new' ? SC.newBag : SC.navy;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-22, -162);
      ctx.lineTo(-18, -104);
      ctx.stroke();
      if (bagType === 'old') {
        // White string knot repairing torn strap
        ctx.strokeStyle = SC.string;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-24, -134); ctx.lineTo(-12, -126);
        ctx.moveTo(-12, -134); ctx.lineTo(-24, -126);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Arms
    for (const side of [-1, 1]) {
      const sx = side * 29, sy = -152;
      let ex = side * 36, ey = -88;
      if (gripStrap && side === -1) { ex = -16; ey = -126; }
      else if (pose === 'crouch') { ex = side * 16; ey = -52; }
      ctx.strokeStyle = SC.ink;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = lightSide === 'shadow' ? SC.skinShade : SC.skin;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = lightSide === 'shadow' ? SC.skinShade : SC.skin;
      ctx.fill();
      ctx.strokeStyle = SC.ink;
      ctx.lineWidth = 3.6;
      ctx.stroke();
    }

    // Head
    ctx.save();
    ctx.translate(0, -202);
    const tiltRad = ((headTilt + (expr === 'shame' ? 10 : expr === 'guilt' ? 7 : 0)) * Math.PI) / 180;
    ctx.rotate(tiltRad);

    if (view === 'back') {
      ctx.fillStyle = SC.hair;
      ctx.strokeStyle = SC.ink;
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.arc(0, -2, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (lightSide === 'back') {
        ctx.strokeStyle = 'rgba(255, 224, 150, 0.9)';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(0, -2, 36, Math.PI * 1.1, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    // Face
    ctx.beginPath();
    ctx.ellipse(0, 2, 37, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = lightSide === 'shadow' || lightSide === 'back' ? SC.skinShade : SC.skin;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = SC.skinShade;
    if (lightSide === 'right') ctx.fillRect(-40, -40, 38, 84);
    else if (lightSide === 'left') ctx.fillRect(4, -40, 38, 84);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 2, 37, 38, 0, 0, Math.PI * 2);
    ctx.strokeStyle = SC.ink;
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // Messy black hair
    ctx.fillStyle = SC.hair;
    ctx.strokeStyle = SC.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-38, -2);
    ctx.quadraticCurveTo(-44, -28, -26, -42);
    ctx.lineTo(-18, -50);
    ctx.quadraticCurveTo(4, -52, 22, -44);
    ctx.lineTo(34, -36);
    ctx.quadraticCurveTo(44, -22, 38, -2);
    ctx.quadraticCurveTo(18, -18, 2, -12);
    ctx.quadraticCurveTo(-16, -20, -38, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Expressive eyes (carry the emotion)
    const eyeY = 4;
    for (const sx of [-13, 13]) {
      if (blink > 0.5) {
        ctx.strokeStyle = SC.ink;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(sx - 6, eyeY); ctx.lineTo(sx + 6, eyeY);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = SC.ink;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(sx, eyeY, 7.5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const py = expr === 'shame' ? eyeY + 3 : expr === 'guilt' ? eyeY + 2 : eyeY;
        ctx.fillStyle = SC.ink;
        ctx.beginPath();
        ctx.arc(sx, py, 4.0, 0, Math.PI * 2);
        ctx.fill();
        // Shop light or warm catchlight in eyes
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(sx - 1.8, py - 2.4, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Brows
      ctx.strokeStyle = SC.ink;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      if (expr === 'shame' || expr === 'guilt') {
        ctx.moveTo(sx - 7, eyeY - (sx < 0 ? 11 : 15));
        ctx.lineTo(sx + 7, eyeY - (sx < 0 ? 15 : 11));
      } else {
        ctx.moveTo(sx - 7, eyeY - 13);
        ctx.lineTo(sx + 7, eyeY - 13);
      }
      ctx.stroke();
    }

    // Mouth
    const my = 22;
    ctx.strokeStyle = SC.ink;
    ctx.lineWidth = 3.2;
    if (mouthOpen > 0.12) {
      ctx.fillStyle = '#6B1F1B';
      ctx.beginPath();
      ctx.ellipse(0, my, 6 + mouthOpen * 4, 3 + mouthOpen * 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'quiet_proud') {
      ctx.beginPath();
      ctx.moveTo(-7, my - 1);
      ctx.quadraticCurveTo(0, my + 4, 7, my - 1);
      ctx.stroke();
    } else if (expr === 'guilt') {
      // Slight trembling small line
      ctx.beginPath();
      ctx.moveTo(-6, my + 2);
      ctx.quadraticCurveTo(0, my - 2, 6, my + 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-6, my + 1);
      ctx.lineTo(6, my + 1);
      ctx.stroke();
    }

    ctx.restore(); // head
    ctx.restore(); // root
  }

  global.SamRig = { drawSam, SC };
})(window);
