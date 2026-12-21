/**
 * Big Brother (@bigBrother079) — DAD'S NUMBER (1:1 2048x2048 30fps) — UPGRADED CINEMATIC 2.5D RIGS
 * - Full anatomical characters (head, neck, shoulders, arms, elbows, hands with thumbs, torso, legs, feet/shoes)
 * - Motivated directional lighting (lightDir: +1 key from right/east window & lamp, -1 left, 0 top)
 * - Directional cel-shadows + rim highlights on face, nose, chin, neck, torso, arms, hands, legs
 * - Ground contact shadows + directional cast shadows on floor, bed, desk, and pavement
 * - Realistic glass-depth smartphone UI (status bar, signal/wifi/battery, dual Decline/Answer call UI, realistic grip)
 */
(function (global) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;

  const COL = {
    ink: '#1C120F',
    hair: '#1A1A22',
    skin: '#E6AE84',
    skinShade: '#B27650',
    eye: '#342016',
    charcoal: '#2C3440',
    blueShirt: '#7D9BB8',
    officeShirt: '#AEB4BC',
    creamPanjabi: '#F2E7D3',
    trousers: '#1B212E',
    shoe: '#262324',
  };

  function outfitColor(wardrobe) {
    if (wardrobe === 'blue_shirt') return { fill: COL.blueShirt, shade: '#526E8A', collar: true, shortSleeve: false };
    if (wardrobe === 'office_shirt') return { fill: COL.officeShirt, shade: '#7E8590', collar: true, shortSleeve: false };
    if (wardrobe === 'cream_panjabi') return { fill: COL.creamPanjabi, shade: '#CFC0A4', panjabi: true, shortSleeve: false };
    return { fill: COL.charcoal, shade: '#1A2029', collar: false, shortSleeve: true };
  }

  // Helper: Draw articulated arm + rounded hand with thumb + directional cel shadow
  function drawArm(ctx, sx, sy, ex, ey, hx, hy, opts) {
    const { sleeveCol, sleeveShade, skinCol, shortSleeve, lightDir = 1, handRot = 0, gripPhone = false } = opts;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Upper arm (shoulder -> elbow)
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 62;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = sleeveCol; ctx.lineWidth = 48;
    ctx.stroke();
    // Cel shadow on opposite side of lightDir
    ctx.strokeStyle = sleeveShade; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(sx - lightDir * 14, sy + 6); ctx.lineTo(ex - lightDir * 14, ey + 6); ctx.stroke();

    // Forearm (elbow -> wrist)
    const foreCol = shortSleeve ? skinCol : sleeveCol;
    const foreShade = shortSleeve ? COL.skinShade : sleeveShade;
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 52;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = foreCol; ctx.lineWidth = 38;
    ctx.stroke();
    ctx.strokeStyle = foreShade; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(ex - lightDir * 11, ey + 5); ctx.lineTo(hx - lightDir * 11, hy + 5); ctx.stroke();

    // Articulated rounded hand + thumb
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(handRot);
    ctx.fillStyle = skinCol;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 5.5;
    // Palm
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Thumb
    ctx.beginPath();
    ctx.ellipse(-14, -14, 13, 8, -0.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Subtle fingers crease
    if (!gripPhone) {
      ctx.strokeStyle = 'rgba(28, 18, 15, 0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(22, -8); ctx.moveTo(12, 2); ctx.lineTo(24, 2); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 1. ARIF (Full Body: Head, Torso, Arms, Hands, Legs, Feet/Shoes, Cast Shadows)
  // =========================================================================
  function drawArif(ctx, opts = {}) {
    const {
      x = 1024, y = 1080, scale = 1.0,
      wardrobe = 'charcoal_tee',
      pose = 'seated_bed', // seated_bed | standing | walking | seated_desk | closeup | lying
      lightDir = 1,        // +1 = key from right (east window/lamp), -1 = left, 0 = overhead
      eyesClosed = 0, blink = 0, lookX = 0, lookY = 4,
      browKnit = 0.2, browRaise = 0, wetGloss = 0.1,
      tearR = 0, mouthOpen = 0, smile = 0,
      breath = 0, shoulderDrop = 0, headTilt = 0,
      nightMode = true, phoneGlow = 0.7, warmth = 0.0,
      holdingPhone = false, phoneAtEar = false, backpack = false,
      walkPhase = 0,
    } = opts;

    const wf = outfitColor(wardrobe);
    const closed = Math.max(eyesClosed, blink);

    ctx.save();
    ctx.translate(x, y + breath * 4 + shoulderDrop * 12);
    if (pose === 'lying') ctx.rotate(-Math.PI * 0.42);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // --- GROUND CONTACT SHADOW & DIRECTIONAL CAST SHADOW ---
    if (pose === 'seated_bed' || pose === 'standing' || pose === 'walking') {
      const footY = pose === 'seated_bed' ? 655 : 695;
      // Directional cast shadow away from key light
      ctx.fillStyle = nightMode ? 'rgba(8, 10, 18, 0.55)' : 'rgba(22, 28, 40, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-lightDir * 70, footY + 14, 185, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tight contact shadows directly under each foot
      ctx.fillStyle = 'rgba(8, 10, 16, 0.58)';
      ctx.beginPath();
      ctx.ellipse(-56, footY + 6, 44, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(56, footY + 6, 44, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- LEGS & FEET (NEVER MISSING!) ---
    if (pose === 'seated_bed') {
      // Thighs on bed + bent shins + bare feet planted on tiles
      ctx.fillStyle = COL.trousers;
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 7.5;
      // Left & right thighs/knees
      for (const lx of [-62, 62]) {
        ctx.beginPath();
        ctx.roundRect(lx - 42, 375, 84, 125, 28);
        ctx.fill(); ctx.stroke();
        // Lower shin hanging to floor
        ctx.beginPath();
        ctx.roundRect(lx - 34, 465, 68, 175, 22);
        ctx.fill(); ctx.stroke();
        // Directional shadow on trousers
        ctx.fillStyle = 'rgba(8, 10, 18, 0.35)';
        ctx.fillRect(lx - (lightDir > 0 ? 32 : -4), 470, 28, 162);
        ctx.fillStyle = COL.trousers;
        // Bare foot planted flat on floor
        ctx.fillStyle = COL.skin;
        ctx.beginPath();
        ctx.ellipse(lx + (lx < 0 ? -8 : 8), 648, 40, 18, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = COL.trousers;
      }
    } else if (pose === 'standing' || pose === 'walking') {
      const sw = pose === 'walking' ? Math.sin(walkPhase) * 34 : 0;
      const liftL = pose === 'walking' ? Math.max(0, Math.cos(walkPhase)) * 18 : 0;
      const liftR = pose === 'walking' ? Math.max(0, -Math.cos(walkPhase)) * 18 : 0;
      const legs = [[-56 + sw, 686 - liftL], [56 - sw, 686 - liftR]];
      for (const [lx, fy] of legs) {
        ctx.fillStyle = COL.trousers; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.roundRect(lx - 38, 390, 76, fy - 390, 22); ctx.fill(); ctx.stroke();
        // Leg cel shadow
        ctx.fillStyle = 'rgba(8, 10, 18, 0.32)';
        ctx.fillRect(lx - (lightDir > 0 ? 34 : -6), 398, 28, fy - 410);
        // Everyday shoe (or bare foot indoors in morning)
        if (wardrobe === 'charcoal_tee') {
          ctx.fillStyle = COL.skin;
          ctx.beginPath(); ctx.ellipse(lx + 6, fy + 4, 40, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = COL.shoe;
          ctx.beginPath(); ctx.roundRect(lx - 36, fy - 12, 84, 34, [12, 22, 8, 8]); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#D8D4CC'; ctx.fillRect(lx - 32, fy + 14, 76, 8); // sole
        }
      }
    }

    // Backpack behind torso if commuting
    if (backpack) {
      ctx.fillStyle = '#222834'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.roundRect(-158, 130, 316, 280, 44); ctx.fill(); ctx.stroke();
    }

    // --- TORSO (with real directional cel-shadow + rim highlight + fabric creases) ---
    const shY = 128 + shoulderDrop * 12;
    ctx.fillStyle = wf.fill;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-136, 415);
    ctx.quadraticCurveTo(-148, shY + 55, -108, shY);
    ctx.quadraticCurveTo(0, shY - 14, 108, shY);
    ctx.quadraticCurveTo(148, shY + 55, 136, 415);
    ctx.closePath();
    ctx.fill();

    // Directional cel-shadow + lit rim inside torso clip
    ctx.save();
    ctx.clip();
    // Half-body shadow opposite to key light
    ctx.fillStyle = nightMode ? 'rgba(10, 14, 26, 0.42)' : 'rgba(28, 36, 52, 0.22)';
    if (lightDir >= 0) {
      ctx.fillRect(-160, shY - 20, 165, 460);
    } else {
      ctx.fillRect(-5, shY - 20, 165, 460);
    }
    // Soft rim highlight on lit shoulder edge
    const rimGrad = ctx.createLinearGradient(lightDir * 145, shY, lightDir * 40, shY + 120);
    rimGrad.addColorStop(0, nightMode ? 'rgba(255, 206, 136, 0.34)' : 'rgba(255, 250, 232, 0.42)');
    rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(-160, shY - 20, 320, 460);
    // Subtle chest phone bounce glow at night
    if (nightMode && phoneGlow > 0.1) {
      const pg = ctx.createRadialGradient(0, 310, 20, 0, 310, 190);
      pg.addColorStop(0, warmth > 0.5 ? `rgba(255, 198, 120, ${0.32 * phoneGlow})` : `rgba(146, 202, 255, ${0.28 * phoneGlow})`);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(-160, shY, 320, 320);
    }
    ctx.restore();

    // Re-stroke torso outline
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-136, 415); ctx.quadraticCurveTo(-148, shY + 55, -108, shY);
    ctx.quadraticCurveTo(0, shY - 14, 108, shY); ctx.quadraticCurveTo(148, shY + 55, 136, 415);
    ctx.closePath(); ctx.stroke();

    // Fabric fold creases at waist
    ctx.strokeStyle = 'rgba(28, 18, 15, 0.25)'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-78, 345); ctx.quadraticCurveTo(-18, 360, 32, 348);
    ctx.moveTo(-54, 382); ctx.quadraticCurveTo(10, 392, 76, 378);
    ctx.stroke();

    // Collar / Panjabi placket
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
    if (wf.panjabi) {
      ctx.beginPath();
      ctx.moveTo(-44, shY); ctx.quadraticCurveTo(0, shY + 26, 44, shY);
      ctx.moveTo(0, shY + 14); ctx.lineTo(0, shY + 140); ctx.stroke();
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle = '#B8A68C'; ctx.beginPath(); ctx.arc(0, shY + 46 + b * 32, 5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (wf.collar) {
      ctx.beginPath();
      ctx.moveTo(-54, shY); ctx.lineTo(-14, shY + 52); ctx.lineTo(0, shY + 24);
      ctx.lineTo(14, shY + 52); ctx.lineTo(54, shY); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, shY + 2, 46, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
    }

    if (backpack) {
      ctx.strokeStyle = '#181D26'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(-92, shY + 8); ctx.lineTo(-104, 360);
      ctx.moveTo(92, shY + 8); ctx.lineTo(104, 360); ctx.stroke();
    }

    // --- NECK + CAST CHIN SHADOW ---
    ctx.fillStyle = COL.skin; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(-29, 72, 58, 74, 16); ctx.fill(); ctx.stroke();
    // Cast shadow from chin onto upper neck
    ctx.fillStyle = 'rgba(42, 24, 18, 0.36)';
    ctx.beginPath(); ctx.ellipse(0, 96, 26, 16, 0, 0, Math.PI * 2); ctx.fill();

    // --- ARMS & HANDS (ALWAYS PRESENT & POSED FOR THE SCENE!) ---
    const armOpts = { sleeveCol: wf.fill, sleeveShade: wf.shade, skinCol: COL.skin, shortSleeve: wf.shortSleeve, lightDir };
    if (holdingPhone) {
      // Left arm resting on thigh, right arm holding phone naturally in front
      drawArm(ctx, -118, shY + 38, -148, 285, -86, 378, { ...armOpts, handRot: 0.3 });
      drawArm(ctx, 118, shY + 38, 152, 285, 86, 275, { ...armOpts, handRot: -0.3, gripPhone: true });
      // Physical phone in right hand
      ctx.save();
      ctx.translate(64, 250);
      ctx.rotate(-0.16);
      ctx.fillStyle = '#141822'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-38, -68, 76, 136, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = warmth > 0.5 ? '#FFCA84' : '#94C4F8';
      ctx.fillRect(-30, -56, 60, 112);
      ctx.restore();
    } else if (phoneAtEar) {
      // Left arm relaxed down, right arm raised holding phone to ear
      drawArm(ctx, -118, shY + 38, -146, 285, -108, 390, { ...armOpts, handRot: 0.4 });
      drawArm(ctx, 118, shY + 38, 178, 200, 122, 34, { ...armOpts, handRot: -0.8, gripPhone: true });
    } else if (pose === 'seated_desk') {
      // Both forearms angled forward resting on desk surface!
      drawArm(ctx, -118, shY + 38, -148, 250, -76, 310, { ...armOpts, handRot: 0.15 });
      drawArm(ctx, 118, shY + 38, 148, 250, 76, 310, { ...armOpts, handRot: -0.15 });
    } else if (pose === 'walking') {
      const aSw = Math.sin(walkPhase) * 32;
      drawArm(ctx, -118, shY + 38, -148, 265 - aSw * 0.5, -132, 385 - aSw, { ...armOpts, handRot: 0.2 });
      drawArm(ctx, 118, shY + 38, 148, 265 + aSw * 0.5, 132, 385 + aSw, { ...armOpts, handRot: -0.2 });
    } else if (pose !== 'closeup') {
      // Natural relaxed seated/standing arms
      drawArm(ctx, -118, shY + 38, -148, 275, -102, 388, { ...armOpts, handRot: 0.35 });
      drawArm(ctx, 118, shY + 38, 148, 275, 102, 388, { ...armOpts, handRot: -0.35 });
    }

    // --- HEAD GROUP (with directional cel-shadow + lit rim + nose shadow) ---
    ctx.save();
    ctx.rotate(headTilt);

    for (const dir of [-1, 1]) {
      ctx.fillStyle = dir === lightDir ? COL.skin : COL.skinShade;
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(dir * 96, -6, 16, 26, dir * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(-92, -34);
    ctx.bezierCurveTo(-96, 40, -66, 94, 0, 104);
    ctx.bezierCurveTo(66, 94, 96, 40, 92, -34);
    ctx.bezierCurveTo(92, -108, -92, -108, -92, -34);
    ctx.closePath();
    ctx.fillStyle = COL.skin;
    ctx.fill();

    // Directional cel lighting inside face clip
    ctx.save();
    ctx.clip();
    // 1. Form shadow on opposite side of lightDir
    ctx.fillStyle = nightMode ? 'rgba(18, 22, 38, 0.44)' : 'rgba(54, 42, 38, 0.20)';
    ctx.beginPath();
    if (lightDir >= 0) {
      ctx.moveTo(-110, -120); ctx.lineTo(-10, -120);
      ctx.quadraticCurveTo(-34, 0, -4, 115); ctx.lineTo(-110, 115);
    } else {
      ctx.moveTo(110, -120); ctx.lineTo(10, -120);
      ctx.quadraticCurveTo(34, 0, 4, 115); ctx.lineTo(110, 115);
    }
    ctx.closePath(); ctx.fill();

    // 2. Key light highlight crescent on lit cheek & forehead edge
    const kGrad = ctx.createLinearGradient(lightDir * 95, -50, lightDir * 15, 20);
    kGrad.addColorStop(0, nightMode ? 'rgba(255, 214, 152, 0.42)' : 'rgba(255, 252, 236, 0.38)');
    kGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = kGrad;
    ctx.fillRect(-110, -120, 220, 240);

    // 3. Phone glow from below at night
    if (nightMode && phoneGlow > 0.1) {
      const fg = ctx.createLinearGradient(0, 105, 0, -20);
      fg.addColorStop(0, warmth > 0.5 ? `rgba(255, 208, 142, ${0.42 * phoneGlow})` : `rgba(166, 212, 255, ${0.38 * phoneGlow})`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(-110, -30, 220, 145);
    }

    // 4. Nose cast shadow opposite to lightDir
    ctx.fillStyle = 'rgba(48, 28, 22, 0.24)';
    ctx.beginPath();
    ctx.ellipse(-lightDir * 9, 8, 9, 16, lightDir * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // 5. Hair cast shadow along upper forehead
    ctx.fillStyle = 'rgba(24, 18, 22, 0.26)';
    ctx.fillRect(-100, -78, 200, 28);

    // 6. Subtle natural stubble (clipped, NEVER stroked!)
    ctx.fillStyle = 'rgba(26, 20, 20, 0.15)';
    ctx.beginPath();
    ctx.moveTo(-74, 42); ctx.quadraticCurveTo(-54, 86, 0, 98);
    ctx.quadraticCurveTo(54, 86, 74, 42); ctx.quadraticCurveTo(0, 66, -74, 42);
    ctx.fill();
    ctx.restore();

    // Re-trace crisp outer face contour
    ctx.beginPath();
    ctx.moveTo(-92, -34);
    ctx.bezierCurveTo(-96, 40, -66, 94, 0, 104);
    ctx.bezierCurveTo(66, 94, 96, 40, 92, -34);
    ctx.bezierCurveTo(92, -108, -92, -108, -92, -34);
    ctx.closePath();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.stroke();

    // Eyes
    for (const [idx, ex] of [[-35, -35], [1, 35]]) {
      const side = idx === -35 ? -1 : 1;
      const ey = -14;
      if (closed > 0.72) {
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(ex - 19, ey + 2); ctx.quadraticCurveTo(ex, ey + 10, ex + 19, ey + 2); ctx.stroke();
      } else {
        const oh = (1 - closed * 0.85) * 13.5;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(ex, ey, 18.5, Math.max(2.5, oh), 0, 0, Math.PI * 2);
        ctx.fillStyle = '#F7F4F0'; ctx.fill(); ctx.clip();
        ctx.fillStyle = COL.eye; ctx.beginPath(); ctx.arc(ex + lookX, ey + lookY * 0.55, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#120C0A'; ctx.beginPath(); ctx.arc(ex + lookX, ey + lookY * 0.55, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = warmth > 0.5 ? '#FFE8C4' : '#DCEEFF';
        ctx.beginPath(); ctx.arc(ex + lookX + lightDir * 3, ey + lookY * 0.55 - 2, 2.8 + wetGloss * 1.3, 0, Math.PI * 2); ctx.fill();
        if (wetGloss > 0.25) {
          ctx.fillStyle = `rgba(230, 245, 255, ${wetGloss * 0.7})`;
          ctx.beginPath(); ctx.ellipse(ex, ey + oh - 2, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(ex, ey, 18.5, Math.max(2.5, oh), 0, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(ex, ey, 18.5, Math.max(2.5, oh), 0, 0, Math.PI); ctx.stroke();
      }
      const by = ey - 24 - browRaise * 7 + browKnit * 4;
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(ex - side * 19, by - browKnit * 8); ctx.quadraticCurveTo(ex, by - 3, ex + side * 20, by + browKnit * 4); ctx.stroke();
    }

    if (tearR > 0.02) {
      const ty = -2 + tearR * 72;
      ctx.fillStyle = 'rgba(225, 244, 255, 0.90)';
      ctx.beginPath(); ctx.moveTo(-32, ty - 10); ctx.quadraticCurveTo(-26, ty + 2, -32, ty + 6); ctx.quadraticCurveTo(-38, ty + 2, -32, ty - 10); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-33.5, ty + 1, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // Nose & Mouth
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-3, -10); ctx.quadraticCurveTo(-6, 15, 2, 19); ctx.quadraticCurveTo(9, 18, 10, 13); ctx.stroke();

    ctx.lineWidth = 4.8;
    if (mouthOpen > 0.14) {
      ctx.fillStyle = '#5A2224';
      ctx.beginPath(); ctx.ellipse(0, 50, 15 + mouthOpen * 6, 4 + mouthOpen * 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-22, 50 - smile * 4); ctx.quadraticCurveTo(0, 50 + smile * 13 - browKnit * 3, 22, 50 - smile * 4); ctx.stroke();
    }

    // Hair + lit rim highlight
    ctx.fillStyle = COL.hair; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-94, -22); ctx.bezierCurveTo(-104, -76, -74, -122, 0, -126);
    ctx.bezierCurveTo(74, -122, 104, -76, 94, -22); ctx.quadraticCurveTo(70, -60, 42, -56);
    ctx.quadraticCurveTo(18, -70, -8, -54); ctx.quadraticCurveTo(-48, -68, -74, -44); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = nightMode ? 'rgba(255, 210, 150, 0.45)' : 'rgba(220, 232, 248, 0.42)';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(0, -34, 88, lightDir >= 0 ? -Math.PI * 0.45 : -Math.PI * 0.85, lightDir >= 0 ? -Math.PI * 0.12 : -Math.PI * 0.52); ctx.stroke();

    // Phone held against ear (S12)
    if (phoneAtEar) {
      ctx.save(); ctx.translate(104, 16); ctx.rotate(0.18);
      ctx.fillStyle = '#181C24'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-18, -56, 36, 112, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end head
    ctx.restore();
  }

  // Secondary character (Supervisor / Interviewer — FULL ARMS, HANDS, DIRECTIONAL SHADING!)
  function drawColleague(ctx, opts = {}) {
    const { x = 1480, y = 1120, scale = 1.0, shirt = '#6E7A88', shirtShade = '#4B5562', glasses = false, smile = 0.4, mouthOpen = 0, lightDir = -1, pose = 'seated_desk' } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // Torso with directional cel-shadow
    ctx.fillStyle = shirt; ctx.strokeStyle = COL.ink; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-132, 415); ctx.quadraticCurveTo(-144, 180, -104, 128);
    ctx.quadraticCurveTo(0, 114, 104, 128); ctx.quadraticCurveTo(144, 180, 132, 415);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(24, 30, 42, 0.24)';
    ctx.fillRect(lightDir >= 0 ? -150 : 0, 110, 150, 320);
    ctx.restore();
    ctx.stroke();

    // Arms & hands (resting on desk or gesturing warmly!)
    const aOpts = { sleeveCol: shirt, sleeveShade: shirtShade, skinCol: '#DFA57C', shortSleeve: false, lightDir };
    if (pose === 'standing_side') {
      drawArm(ctx, -112, 165, -148, 275, -110, 330, { ...aOpts, handRot: 0.2 });
      drawArm(ctx, 112, 165, 145, 275, 115, 365, { ...aOpts, handRot: -0.2 });
    } else {
      drawArm(ctx, -112, 165, -142, 245, -72, 308, { ...aOpts, handRot: 0.15 });
      drawArm(ctx, 112, 165, 142, 245, 72, 308, { ...aOpts, handRot: -0.15 });
    }

    // Neck + chin cast shadow
    ctx.fillStyle = '#DFA57C'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(-28, 72, 56, 70, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(42, 24, 18, 0.32)'; ctx.beginPath(); ctx.ellipse(0, 94, 24, 14, 0, 0, Math.PI * 2); ctx.fill();

    // Head with directional cel-shadow
    ctx.beginPath();
    ctx.moveTo(-88, -32); ctx.bezierCurveTo(-92, 42, -62, 92, 0, 100);
    ctx.bezierCurveTo(62, 92, 92, 42, 88, -32); ctx.bezierCurveTo(88, -104, -88, -104, -88, -32);
    ctx.closePath(); ctx.fillStyle = '#DFA57C'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(48, 34, 28, 0.20)';
    ctx.fillRect(lightDir >= 0 ? -96 : 0, -110, 96, 220);
    ctx.restore();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.stroke();

    // Eyes & optional glasses
    for (const ex of [-32, 32]) {
      ctx.fillStyle = '#F7F4F0'; ctx.beginPath(); ctx.ellipse(ex, -12, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1C120F'; ctx.beginPath(); ctx.arc(ex - 2, -12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(ex, -12, 15, 11, 0, 0, Math.PI * 2); ctx.stroke();
      if (glasses) { ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4.5; ctx.strokeRect(ex - 22, -26, 44, 28); }
    }
    if (glasses) { ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(10, -12); ctx.stroke(); }

    // Nose & Mouth
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-3, 16); ctx.lineTo(6, 16); ctx.stroke();
    ctx.lineWidth = 4.5;
    if (mouthOpen > 0.15) {
      ctx.fillStyle = '#5A2224'; ctx.beginPath(); ctx.ellipse(0, 48, 16, 4 + mouthOpen * 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-20, 48); ctx.quadraticCurveTo(0, 48 + smile * 14, 20, 48); ctx.stroke();
    }
    // Hair
    ctx.fillStyle = '#26242A'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-90, -24); ctx.bezierCurveTo(-94, -82, -52, -120, 0, -122);
    ctx.bezierCurveTo(56, -120, 94, -82, 90, -24); ctx.quadraticCurveTo(44, -64, -22, -56);
    ctx.quadraticCurveTo(-68, -50, -90, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // 2. CINEMATIC 2.5D DHAKA ENVIRONMENTS WITH MOTIVATED LIGHT SHAFTS & CAST SHADOWS
  // =========================================================================
  function drawArifRoom(ctx, opts = {}) {
    const { mode = 'night', fanAngle = 0, curtainSway = 0, peaceful = false } = opts;
    const W = 2048, H = 2048;

    // Back wall with directional light falloff (brighter near east window/lamp on right, deeper shadow left!)
    const wg = ctx.createLinearGradient(W, 380, 0, 1500);
    if (mode === 'night') {
      wg.addColorStop(0.0, peaceful ? '#352B26' : '#26242C');
      wg.addColorStop(0.55, '#171C2A');
      wg.addColorStop(1.0, '#0C101A');
    } else if (mode === 'eid') {
      wg.addColorStop(0.0, '#FFF2D2');
      wg.addColorStop(0.55, '#E4D0AE');
      wg.addColorStop(1.0, '#BFA98A');
    } else if (mode === 'evening') {
      wg.addColorStop(0.0, '#4A3830');
      wg.addColorStop(0.6, '#272936');
      wg.addColorStop(1.0, '#161822');
    } else {
      wg.addColorStop(0.0, '#EDF2F7');
      wg.addColorStop(0.55, '#CED7E2');
      wg.addColorStop(1.0, '#A5B0BE');
    }
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, H);

    // Architectural corner depth & baseboard trim
    ctx.fillStyle = 'rgba(10, 14, 24, 0.14)';
    ctx.fillRect(0, 0, 140, 1580);
    ctx.fillStyle = mode === 'night' ? '#1E222E' : '#8A8278';
    ctx.fillRect(0, 1554, W, 28);

    // Perspective ceramic tile floor
    const fg = ctx.createLinearGradient(W, 1580, 0, H);
    if (mode === 'night') { fg.addColorStop(0, '#27242A'); fg.addColorStop(1, '#10131C'); }
    else if (mode === 'eid') { fg.addColorStop(0, '#DECBA8'); fg.addColorStop(1, '#AE9A7C'); }
    else { fg.addColorStop(0, '#C5CDD6'); fg.addColorStop(1, '#939CA8'); }
    ctx.fillStyle = fg; ctx.fillRect(0, 1580, W, 468);
    ctx.strokeStyle = 'rgba(20, 22, 30, 0.24)'; ctx.lineWidth = 4;
    for (let x = -256; x <= W + 256; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 1580); ctx.lineTo(x + (x - 1024) * 0.45, H); ctx.stroke();
    }
    for (const fy of [1690, 1840]) {
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();
    }

    // East grilled window (right) — PRIMARY LIGHT SOURCE!
    ctx.fillStyle = mode === 'night' ? '#264066' : (mode === 'eid' ? '#FFF6CC' : (mode === 'evening' ? '#586484' : '#DCEEFF'));
    ctx.strokeStyle = '#241F1E'; ctx.lineWidth = 14;
    ctx.fillRect(1360, 420, 460, 560); ctx.strokeRect(1360, 420, 460, 560);
    ctx.strokeStyle = '#1B191C'; ctx.lineWidth = 8;
    for (let gx = 1452; gx < 1820; gx += 92) { ctx.beginPath(); ctx.moveTo(gx, 420); ctx.lineTo(gx, 980); ctx.stroke(); }
    for (let gy = 560; gy < 980; gy += 140) { ctx.beginPath(); ctx.moveTo(1360, gy); ctx.lineTo(1820, gy); ctx.stroke(); }

    // VISIBLE DIAGONAL WINDOW LIGHT SHAFT angled down-left across room & floor!
    ctx.save();
    const shaft = ctx.createLinearGradient(1620, 480, 420, 1880);
    if (mode === 'night') {
      shaft.addColorStop(0.0, 'rgba(110, 162, 225, 0.22)');
      shaft.addColorStop(0.7, 'rgba(110, 162, 225, 0.06)');
      shaft.addColorStop(1.0, 'rgba(110, 162, 225, 0.0)');
    } else if (mode === 'eid') {
      shaft.addColorStop(0.0, 'rgba(255, 232, 168, 0.44)');
      shaft.addColorStop(0.75, 'rgba(255, 226, 152, 0.14)');
      shaft.addColorStop(1.0, 'rgba(255, 226, 152, 0.0)');
    } else if (mode === 'morning') {
      shaft.addColorStop(0.0, 'rgba(235, 245, 255, 0.36)');
      shaft.addColorStop(0.75, 'rgba(235, 245, 255, 0.10)');
      shaft.addColorStop(1.0, 'rgba(235, 245, 255, 0.0)');
    } else {
      shaft.addColorStop(0.0, 'rgba(140, 158, 200, 0.18)');
      shaft.addColorStop(1.0, 'rgba(140, 158, 200, 0.0)');
    }
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(1360, 420); ctx.lineTo(1820, 420);
    ctx.lineTo(980, 1980); ctx.lineTo(180, 1980);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // Faded curtain swaying
    ctx.fillStyle = mode === 'night' ? 'rgba(130, 146, 170, 0.45)' : 'rgba(244, 238, 224, 0.72)';
    ctx.beginPath();
    ctx.moveTo(1710, 412); ctx.lineTo(1835, 412);
    ctx.quadraticCurveTo(1825 + curtainSway * 22, 700, 1840 + curtainSway * 30, 1020);
    ctx.lineTo(1715 + curtainSway * 18, 1020); ctx.closePath(); ctx.fill();

    // Desk cast shadow on floor (angled left!)
    ctx.fillStyle = mode === 'night' ? 'rgba(8, 10, 16, 0.56)' : 'rgba(30, 34, 46, 0.24)';
    ctx.beginPath(); ctx.moveTo(1320, 1584); ctx.lineTo(1854, 1584); ctx.lineTo(1720, 1695); ctx.lineTo(1160, 1695); ctx.closePath(); ctx.fill();

    // Narrow wooden desk + 2700K lamp + books + water bottle
    ctx.fillStyle = mode === 'night' ? '#362A22' : '#6A503E';
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 8;
    ctx.fillRect(1280, 1180, 620, 44); ctx.strokeRect(1280, 1180, 620, 44);
    ctx.fillRect(1320, 1224, 34, 360); ctx.fillRect(1820, 1224, 34, 360);
    // Books & water bottle on desk
    ctx.fillStyle = '#4A6278'; ctx.fillRect(1360, 1138, 115, 42); ctx.strokeRect(1360, 1138, 115, 42);
    ctx.fillStyle = '#8C5242'; ctx.fillRect(1372, 1106, 98, 32); ctx.strokeRect(1372, 1106, 98, 32);
    ctx.fillStyle = 'rgba(180, 218, 245, 0.65)'; ctx.beginPath(); ctx.roundRect(1520, 1076, 46, 104, 10); ctx.fill(); ctx.stroke();

    // Warm 2700K Desk Lamp + visible light cone
    ctx.fillStyle = '#4B3E36'; ctx.fillRect(1660, 1020, 14, 160);
    ctx.beginPath(); ctx.moveTo(1610, 1030); ctx.lineTo(1725, 1030); ctx.lineTo(1695, 965); ctx.lineTo(1640, 965); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (mode === 'night' || mode === 'evening') {
      const cone = ctx.createRadialGradient(1668, 1040, 18, 1620, 1180, 620);
      cone.addColorStop(0.0, peaceful ? 'rgba(255, 206, 128, 0.56)' : 'rgba(255, 196, 116, 0.46)');
      cone.addColorStop(0.55, 'rgba(255, 188, 108, 0.16)');
      cone.addColorStop(1.0, 'rgba(255, 188, 108, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(960, 560, 1088, 1160);
    }

    // Bed cast shadow underneath bedframe onto floor!
    ctx.fillStyle = mode === 'night' ? 'rgba(6, 8, 14, 0.64)' : 'rgba(28, 32, 44, 0.30)';
    ctx.beginPath(); ctx.moveTo(140, 1584); ctx.lineTo(1172, 1584); ctx.lineTo(1040, 1710); ctx.lineTo(40, 1710); ctx.closePath(); ctx.fill();

    // West bed + wrinkled sheet + pillow
    ctx.fillStyle = mode === 'night' ? '#2A3446' : (mode === 'eid' ? '#E4D8C4' : '#8A96A8');
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.roundRect(140, 1240, 1040, 240, 28); ctx.fill(); ctx.stroke();
    // Bed directional shadow on left side
    ctx.fillStyle = 'rgba(10, 14, 24, 0.24)'; ctx.fillRect(144, 1244, 340, 232);
    ctx.fillStyle = '#3E2B1E';
    ctx.fillRect(120, 1460, 1080, 48); ctx.strokeRect(120, 1460, 1080, 48);
    ctx.fillRect(140, 1508, 42, 110); ctx.fillRect(1130, 1508, 42, 110);
    // Pillow + contact shadow under pillow
    ctx.fillStyle = 'rgba(10, 14, 24, 0.28)'; ctx.beginPath(); ctx.ellipse(320, 1262, 150, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mode === 'night' ? '#3A465C' : '#F4EFE6';
    ctx.beginPath(); ctx.roundRect(185, 1170, 290, 96, 36); ctx.fill(); ctx.stroke();

    // Ceiling fan
    ctx.save(); ctx.translate(1024, 210);
    ctx.fillStyle = '#2B2F3A'; ctx.fillRect(-10, -210, 20, 210);
    for (let i = 0; i < 3; i++) {
      const a = fanAngle + (i * Math.PI * 2) / 3;
      ctx.strokeStyle = '#353B48'; ctx.lineWidth = 26;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 340, Math.sin(a) * 44); ctx.stroke();
    }
    ctx.fillStyle = '#424856'; ctx.beginPath(); ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDhakaStreet(ctx, t) {
    const W = 2048, H = 2048;
    const sky = ctx.createLinearGradient(0, 0, 0, 1150);
    sky.addColorStop(0, '#89ACC9'); sky.addColorStop(1, '#DFE7EE');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const bldgs = [
      [0, 320, 420, 940, '#B5A99B'], [400, 220, 460, 1040, '#9FA8B2'],
      [840, 380, 440, 880, '#C4B39E'], [1260, 260, 460, 1000, '#A59E96'], [1700, 340, 380, 920, '#9EA6AD'],
    ];
    for (const [bx, by, bw, bh, col] of bldgs) {
      ctx.fillStyle = col; ctx.strokeStyle = '#2D2A28'; ctx.lineWidth = 6;
      ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
      // Directional building shadow strip on left edge (morning sun from right!)
      ctx.fillStyle = 'rgba(20, 26, 38, 0.18)'; ctx.fillRect(bx, by, 54, bh);
      ctx.fillStyle = '#3B4654';
      for (let wy = by + 70; wy < by + bh - 120; wy += 120) {
        for (let wx = bx + 66; wx < bx + bw - 70; wx += 110) ctx.fillRect(wx, wy, 52, 66);
      }
    }
    ctx.strokeStyle = '#1E2026'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(0, 520 + i * 26); ctx.quadraticCurveTo(1024, 620 + i * 30, W, 500 + i * 22); ctx.stroke();
    }
    // Sidewalk & road with morning shadow from buildings
    ctx.fillStyle = '#565A62'; ctx.fillRect(0, 1260, W, 788);
    ctx.fillStyle = '#9A948B'; ctx.fillRect(0, 1210, W, 76);
    ctx.fillStyle = 'rgba(20, 24, 34, 0.22)'; ctx.fillRect(0, 1286, W, 90);

    // CNG with real ground cast shadow
    const cngX = ((t * 280) % 2600) - 320;
    ctx.save(); ctx.translate(cngX, 1340);
    ctx.fillStyle = 'rgba(12, 16, 24, 0.42)'; ctx.beginPath(); ctx.ellipse(125, 206, 165, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2D7A4F'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(0, 0, 290, 180, 42); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B8D4E8'; ctx.fillRect(185, 36, 82, 74);
    ctx.fillStyle = '#181A20'; ctx.beginPath(); ctx.arc(62, 182, 34, 0, Math.PI * 2); ctx.arc(230, 182, 34, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const rickX = 2250 - ((t * 170 + 600) % 2600);
    ctx.save(); ctx.translate(rickX, 1460);
    ctx.fillStyle = 'rgba(12, 16, 24, 0.42)'; ctx.beginPath(); ctx.ellipse(115, 202, 125, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C44536'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(40, -10, 180, 150, [60, 20, 12, 12]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#EAB64D'; ctx.fillRect(60, 80, 140, 45);
    ctx.strokeStyle = '#181A20'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(130, 160, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawBusInterior(ctx, t) {
    const W = 2048, H = 2048;
    const vib = Math.sin(t * 24) * 3.5;
    ctx.save(); ctx.translate(0, vib);
    ctx.fillStyle = '#C9D9E8'; ctx.fillRect(0, 0, W, H);
    const shift = (t * 420) % 600;
    for (let i = -1; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#A69E95' : '#96A1AC';
      ctx.fillRect(i * 600 - shift, 280, 520, 960);
    }
    ctx.fillStyle = '#38404C'; ctx.fillRect(0, 0, W, 320); ctx.fillRect(0, 1180, W, 868);
    ctx.fillStyle = '#262C36'; ctx.fillRect(0, 320, 160, 860); ctx.fillRect(1888, 320, 160, 860);
    // Warm window sunlight shaft entering bus
    const bs = ctx.createLinearGradient(1024, 320, 620, 1600);
    bs.addColorStop(0, 'rgba(255, 248, 224, 0.24)'); bs.addColorStop(1, 'rgba(255, 248, 224, 0)');
    ctx.fillStyle = bs; ctx.fillRect(160, 320, 1728, 1200);
    ctx.fillStyle = '#B8C0C8'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
    ctx.fillRect(0, 430, W, 24); ctx.strokeRect(0, 430, W, 24);
    ctx.fillStyle = '#2B425E'; ctx.beginPath(); ctx.roundRect(140, 1100, 740, 720, 44); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Office split into BACKGROUND (behind characters) + FOREGROUND DESK (in front of characters so nobody floats!)
  function drawOfficeBack(ctx, isInterview = false) {
    const W = 2048, H = 2048;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, isInterview ? '#E6E2DA' : '#DCE2E8');
    bg.addColorStop(1, isInterview ? '#BDB7AD' : '#B2BAC4');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Overhead 4000K fluorescent light fixture + visible downward light pool
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(540, 96, 968, 56);
    const pool = ctx.createRadialGradient(1024, 150, 80, 1024, 620, 1100);
    pool.addColorStop(0, 'rgba(248, 252, 255, 0.42)'); pool.addColorStop(1, 'rgba(248, 252, 255, 0)');
    ctx.fillStyle = pool; ctx.fillRect(0, 100, W, 1300);
    // Frosted glass partition with soft blinds
    ctx.fillStyle = 'rgba(176, 198, 218, 0.38)'; ctx.strokeStyle = '#687280'; ctx.lineWidth = 10;
    ctx.fillRect(160, 320, 1728, 780); ctx.strokeRect(160, 320, 1728, 780);
    ctx.strokeStyle = 'rgba(104, 114, 128, 0.20)'; ctx.lineWidth = 4;
    for (let gy = 390; gy < 1080; gy += 64) { ctx.beginPath(); ctx.moveTo(170, gy); ctx.lineTo(1878, gy); ctx.stroke(); }
    // Office chair backs behind characters
    for (const cx of [740, 1380]) {
      ctx.fillStyle = '#2B303A'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.roundRect(cx - 170, 960, 340, 440, 44); ctx.fill(); ctx.stroke();
    }
  }

  function drawOfficeDeskFront(ctx, isInterview = false) {
    const W = 2048, H = 2048;
    // Perspective wooden desk top plane in foreground (characters sit BEHIND it!)
    ctx.fillStyle = isInterview ? '#7A6350' : '#8A7664';
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 1440); ctx.lineTo(W, 1440); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Subtle desk surface light gradient
    const dg = ctx.createLinearGradient(0, 1440, 0, H);
    dg.addColorStop(0, 'rgba(255, 250, 240, 0.16)'); dg.addColorStop(1, 'rgba(18, 16, 14, 0.34)');
    ctx.fillStyle = dg; ctx.fillRect(0, 1440, W, H - 1440);

    // Contact shadows under monitor, keyboard, notebook, mug!
    ctx.fillStyle = 'rgba(16, 14, 12, 0.34)';
    ctx.beginPath(); ctx.ellipse(1580, 1515, 195, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(760, 1565, 200, 26, 0, 0, Math.PI * 2); ctx.fill();

    // Monitor / Laptop + Keyboard + Notebook on foreground desk
    ctx.fillStyle = '#242A34'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(1380, 1140, 400, 270, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D4E4F5'; ctx.fillRect(1402, 1162, 356, 220);
    ctx.fillStyle = '#38404E'; ctx.fillRect(1552, 1410, 56, 95); ctx.strokeRect(1552, 1410, 56, 95);
    ctx.fillStyle = '#2B303A'; ctx.beginPath(); ctx.roundRect(1485, 1495, 190, 26, 8); ctx.fill(); ctx.stroke();
    // Keyboard & notebook in front of Arif
    ctx.fillStyle = '#2E3440'; ctx.beginPath(); ctx.roundRect(570, 1520, 380, 74, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F2ECE0'; ctx.beginPath(); ctx.roundRect(1020, 1515, 220, 140, 8); ctx.fill(); ctx.stroke();
  }

  // =========================================================================
  // 3. REALISTIC GLASS-DEPTH SMARTPHONE UI (Status Bar, Signal/WiFi/Battery, Dual Call Buttons)
  // =========================================================================
  function drawStatusBar(ctx, sx, sy, sw, timeStr) {
    ctx.save();
    ctx.fillStyle = 'rgba(236, 242, 250, 0.86)';
    ctx.font = '800 28px Nunito, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(timeStr, sx + 44, sy + 40);
    // Signal bars (right)
    const rx = sx + sw - 165;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < 3 ? 'rgba(236,242,250,0.88)' : 'rgba(236,242,250,0.35)';
      ctx.fillRect(rx + i * 11, sy + 44 - (i + 1) * 5, 7, (i + 1) * 5);
    }
    // Wi-Fi arc
    ctx.strokeStyle = 'rgba(236,242,250,0.85)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(rx + 68, sy + 44, 12, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
    // Battery icon
    ctx.strokeStyle = 'rgba(236,242,250,0.85)'; ctx.lineWidth = 3;
    ctx.strokeRect(rx + 94, sy + 29, 36, 20);
    ctx.fillStyle = 'rgba(236,242,250,0.85)'; ctx.fillRect(rx + 98, sy + 33, 24, 12);
    ctx.fillRect(rx + 131, sy + 35, 4, 8);
    ctx.restore();
  }

  function drawPhoneClose(ctx, opts = {}) {
    const {
      cx = 1024, cy = 1024, scale = 1.0,
      screen = 'storage_full',
      waveAmp = 0, tearDrop = 0, cancelPress = 0,
      typedChars = 0, houseIcon = 0, warmth = 0,
      thumbX = null, thumbY = null, thumbPress = 0,
      t = 0,
    } = opts;

    const PW = 780, PH = 1460;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Physical cast shadow onto room/bed behind phone (offset left-down from right key!)
    ctx.fillStyle = 'rgba(6, 8, 16, 0.56)';
    ctx.beginPath(); ctx.roundRect(-PW / 2 - 42, -PH / 2 + 48, PW + 20, PH + 16, 72); ctx.fill();

    // Soft motivated screen spill glow
    const glow = ctx.createRadialGradient(0, 0, 120, 0, 0, 920);
    glow.addColorStop(0, warmth > 0.5 ? `rgba(255, 188, 96, ${0.44 * warmth})` : 'rgba(130, 188, 255, 0.28)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow; ctx.fillRect(-920, -920, 1840, 1840);

    // Metallic chamfered phone body + side buttons
    ctx.fillStyle = '#222733';
    ctx.fillRect(PW / 2 - 2, -260, 10, 115); // power button
    ctx.fillRect(-PW / 2 - 8, -320, 10, 85); // volume up
    ctx.fillRect(-PW / 2 - 8, -210, 10, 85); // volume down

    const frameGrad = ctx.createLinearGradient(-PW / 2, -PH / 2, PW / 2, PH / 2);
    frameGrad.addColorStop(0, '#2C3240'); frameGrad.addColorStop(0.5, '#141820'); frameGrad.addColorStop(1, '#262C38');
    ctx.fillStyle = frameGrad; ctx.strokeStyle = '#3E4658'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-PW / 2, -PH / 2, PW, PH, 72); ctx.fill(); ctx.stroke();

    // Inner screen clip
    const sx = -PW / 2 + 26, sy = -PH / 2 + 28, sw = PW - 52, sh = PH - 56;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 50); ctx.clip();

    const bg = ctx.createLinearGradient(0, sy, 0, sy + sh);
    if (warmth > 0.25) { bg.addColorStop(0, '#1F1A18'); bg.addColorStop(1, '#2D2118'); }
    else if (screen === 'incoming_ma') { bg.addColorStop(0, '#1B2838'); bg.addColorStop(0.5, '#253142'); bg.addColorStop(1, '#141B26'); }
    else { bg.addColorStop(0, '#0F1522'); bg.addColorStop(1, '#182438'); }
    ctx.fillStyle = bg; ctx.fillRect(sx, sy, sw, sh);

    drawStatusBar(ctx, sx, sy, sw, screen === 'incoming_ma' ? '8:12' : '2:14');

    // Earpiece speaker slit + front camera dot
    ctx.fillStyle = '#0A0C12';
    ctx.beginPath(); ctx.roundRect(-54, sy + 28, 108, 16, 8); ctx.fill();

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    if (screen === 'storage_full') {
      ctx.fillStyle = 'rgba(28, 40, 62, 0.94)'; ctx.strokeStyle = '#4B668E'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-290, -200, 580, 400, 38); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E85454'; ctx.font = '900 54px Nunito, sans-serif'; ctx.fillText('Storage Full', 0, -82);
      ctx.fillStyle = '#B8C7DE'; ctx.font = '700 32px Nunito, sans-serif'; ctx.fillText('99.8% used · Free up space', 0, -10);
      // Storage bar
      ctx.fillStyle = '#141E30'; ctx.beginPath(); ctx.roundRect(-230, 38, 460, 22, 11); ctx.fill();
      ctx.fillStyle = '#E85454'; ctx.beginPath(); ctx.roundRect(-230, 38, 452, 22, 11); ctx.fill();
      ctx.fillStyle = '#3B6EB8'; ctx.beginPath(); ctx.roundRect(-180, 94, 360, 70, 20); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.font = '800 32px Nunito, sans-serif'; ctx.fillText('Manage Storage', 0, 129);
    } else if (screen.startsWith('del_')) {
      const titles = { del_game: 'Apps & Games', del_screens: 'Screenshots', del_videos: 'Old Videos', del_chats: 'Archived Chats' };
      const btn = screen === 'del_game' ? 'Uninstall' : 'Delete';
      ctx.fillStyle = '#E2ECFA'; ctx.font = '900 42px Nunito, sans-serif'; ctx.fillText(titles[screen] || 'Storage', 0, sy + 146);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i === 0 ? '#273652' : '#1A2438';
        ctx.beginPath(); ctx.roundRect(-305, sy + 224 + i * 195, 610, 158, 28); ctx.fill();
        ctx.fillStyle = '#92A8C6'; ctx.fillRect(-265, sy + 272 + i * 195, 250, 24);
        ctx.fillStyle = '#4F6584'; ctx.fillRect(-265, sy + 316 + i * 195, 190, 16);
        ctx.fillStyle = '#C93A3A'; ctx.beginPath(); ctx.roundRect(118, sy + 272 + i * 195, 154, 60, 16); ctx.fill();
        ctx.fillStyle = '#FFF'; ctx.font = '800 26px Nunito, sans-serif'; ctx.fillText(btn, 195, sy + 302 + i * 195);
      }
    } else if (screen === 'father_photos') {
      ctx.fillStyle = '#DCE6F6'; ctx.font = '900 38px Nunito, sans-serif'; ctx.fillText('Photos · Dad', 0, sy + 136);
      ctx.fillStyle = '#3B3026'; ctx.strokeStyle = '#705D4C'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-295, sy + 205, 590, 640, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5C4A3B'; ctx.fillRect(-275, sy + 225, 550, 600);
      ctx.fillStyle = '#D99E72'; ctx.beginPath(); ctx.arc(0, sy + 445, 90, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#383438'; ctx.beginPath(); ctx.arc(0, sy + 415, 90, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1C120F'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, sy + 460, 34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = '#E6E0D4'; ctx.beginPath(); ctx.roundRect(-130, sy + 535, 260, 280, [60, 60, 0, 0]); ctx.fill();
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === 0 ? '#8C745C' : '#4E463E';
        ctx.beginPath(); ctx.roundRect(-280 + i * 196, sy + 885, 170, 170, 18); ctx.fill();
      }
    } else if (screen === 'contact_dad' || screen === 'voicemail') {
      ctx.fillStyle = '#24344C'; ctx.strokeStyle = '#6A8EB8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, sy + 225, 78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DCE8F8'; ctx.font = '900 58px Nunito, sans-serif'; ctx.fillText('Dad', 0, sy + 350);
      ctx.fillStyle = '#1E2C42'; ctx.strokeStyle = '#4B6F9C'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-285, sy + 412, 570, 98, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8BC4FF'; ctx.font = '800 26px Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('▶ VOICEMAIL', -252, sy + 461);
      for (let i = 0; i < 16; i++) {
        const bh = 10 + Math.abs(Math.sin(t * 9 + i * 0.8)) * 38 * Math.max(0.15, waveAmp);
        ctx.fillStyle = waveAmp > 0.05 ? '#A2D4FF' : '#587496';
        ctx.fillRect(-44 + i * 18, sy + 461 - bh / 2, 9, bh);
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1B2538'; ctx.strokeStyle = '#3C5376'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-295, sy + 572, 590, 445, 36); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2F6FC'; ctx.font = '900 44px Nunito, sans-serif'; ctx.fillText('Delete Contact?', 0, sy + 654);
      ctx.fillStyle = '#9AA9C2'; ctx.font = '800 34px Nunito, sans-serif'; ctx.fillText('Dad', 0, sy + 716);
      ctx.fillStyle = '#C93838'; ctx.beginPath(); ctx.roundRect(-245, sy + 774, 490, 94, 24); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.font = '900 40px Nunito, sans-serif'; ctx.fillText('Delete', 0, sy + 822);
      if (tearDrop > 0.05) {
        const tr = 40 * tearDrop;
        const tg = ctx.createRadialGradient(8, sy + 814, 4, 14, sy + 820, tr);
        tg.addColorStop(0, 'rgba(255,255,255,0.90)'); tg.addColorStop(0.5, 'rgba(255,130,130,0.48)'); tg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(14, sy + 820, tr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = cancelPress > 0.1 ? '#3E5478' : '#26344C';
      ctx.beginPath(); ctx.roundRect(-245, sy + 892, 490, 86, 24); ctx.fill();
      ctx.fillStyle = '#E0E8F5'; ctx.font = '800 38px Nunito, sans-serif'; ctx.fillText('Cancel', 0, sy + 936);
    } else if (screen === 'almost_call') {
      ctx.fillStyle = '#24344C'; ctx.strokeStyle = '#6A8EB8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, sy + 280, 92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DCE8F8'; ctx.font = '900 72px Nunito, sans-serif'; ctx.fillText('D', 0, sy + 286);
      ctx.fillStyle = '#F2F6FC'; ctx.font = '900 62px Nunito, sans-serif'; ctx.fillText('Dad', 0, sy + 430);
      ctx.fillStyle = '#8FA4C2'; ctx.font = '700 30px Nunito, sans-serif'; ctx.fillText('Mobile', 0, sy + 492);
      ctx.fillStyle = '#2E825B'; ctx.beginPath(); ctx.roundRect(-220, sy + 575, 440, 102, 51); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.font = '900 42px Nunito, sans-serif'; ctx.fillText('Call', 0, sy + 627);
    } else if (screen === 'rejection') {
      ctx.fillStyle = '#1D2534'; ctx.strokeStyle = '#3E4B62'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-300, sy + 320, 600, 390, 30); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8FA0B8'; ctx.font = '800 28px Nunito, sans-serif'; ctx.fillText('APPLICATION UPDATE', 0, sy + 402);
      ctx.fillStyle = '#F2F5FA'; ctx.font = '800 36px Nunito, sans-serif';
      ctx.fillText('We have decided to move', 0, sy + 494);
      ctx.fillText('forward with another', 0, sy + 546);
      ctx.fillText('candidate.', 0, sy + 598);
    } else if (screen === 'incoming_ma') {
      // Realistic Incoming Call Screen: pulsing warm ring, "M" avatar, dual Decline (red) + Answer (green)
      const pulse = 1 + Math.sin(t * 6) * 0.08;
      ctx.strokeStyle = 'rgba(255, 208, 138, 0.28)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, sy + 310, 118 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#344256'; ctx.strokeStyle = '#E8BE82'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, sy + 310, 96, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF4E0'; ctx.font = '900 76px Nunito, sans-serif'; ctx.fillText('M', 0, sy + 316);
      ctx.fillStyle = '#FFF6E8'; ctx.font = '900 68px Nunito, sans-serif'; ctx.fillText('Ma', 0, sy + 470);
      ctx.fillStyle = '#A8B8CC'; ctx.font = '700 32px Nunito, sans-serif'; ctx.fillText('Mobile · Incoming call...', 0, sy + 536);

      // Dual realistic Decline (left red) & Answer (right green) buttons
      ctx.fillStyle = '#C93838'; ctx.beginPath(); ctx.arc(-165, sy + 1020, 72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2E8A5E'; ctx.beginPath(); ctx.arc(165, sy + 1020, 72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.font = '900 28px Nunito, sans-serif';
      ctx.fillText('Decline', -165, sy + 1126); ctx.fillText('Answer', 165, sy + 1126);
      // Simple phone handset glyphs inside circles
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-165, sy + 1038, 28, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(165, sy + 1012, 28, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    } else if (screen === 'rename_home' || screen === 'pillow_home') {
      const suf = 'Home'.slice(0, typedChars);
      ctx.fillStyle = '#2D241C'; ctx.strokeStyle = '#FFB85C'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, sy + 295, 96, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (houseIcon > 0.1) {
        ctx.save(); ctx.translate(0, sy + 295); ctx.scale(houseIcon, houseIcon);
        ctx.strokeStyle = '#FFC266'; ctx.lineWidth = 8; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(48, -4); ctx.lineTo(34, -4); ctx.lineTo(34, 42);
        ctx.lineTo(-34, 42); ctx.lineTo(-34, -4); ctx.lineTo(-48, -4); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-11, 10, 22, 32, [6, 6, 0, 0]); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#261E18'; ctx.strokeStyle = '#FFB85C'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(-288, sy + 445, 576, 122, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF6E8'; ctx.font = '900 54px Nunito, sans-serif';
      ctx.fillText(suf ? `Dad — ${suf}` : 'Dad — ', 0, sy + 507);

      if (screen === 'rename_home') {
        ctx.fillStyle = '#141822'; ctx.fillRect(sx, sy + 835, sw, 540);
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
        for (let r = 0; r < rows.length; r++) {
          const str = rows[r], kw = 64, gap = 8;
          let kx = -(str.length * (kw + gap) - gap) / 2;
          for (const ch of str) {
            const act = (typedChars === 1 && ch === 'H') || (typedChars === 2 && ch === 'O') || (typedChars === 3 && ch === 'M') || (typedChars === 4 && ch === 'E');
            ctx.fillStyle = act ? '#FFB85C' : '#263042';
            ctx.beginPath(); ctx.roundRect(kx, sy + 875 + r * 102, kw, 78, 12); ctx.fill();
            ctx.fillStyle = act ? '#181412' : '#DCE4F0'; ctx.font = '800 30px Nunito, sans-serif';
            ctx.fillText(ch, kx + kw / 2, sy + 915 + r * 102);
            kx += kw + gap;
          }
        }
      } else {
        ctx.fillStyle = 'rgba(255, 224, 178, 0.78)'; ctx.font = '800 32px Nunito, sans-serif';
        ctx.fillText('1 saved voicemail', 0, sy + 648);
      }
    }

    // Home gesture indicator pill at bottom
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath(); ctx.roundRect(-110, sy + sh - 24, 220, 8, 4); ctx.fill();

    // Diagonal glass specular reflection streak (kept subtle off text!)
    const streak = ctx.createLinearGradient(sx, sy, sx + sw * 0.7, sy + sh * 0.45);
    streak.addColorStop(0, 'rgba(255,255,255,0.08)');
    streak.addColorStop(0.45, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = streak; ctx.fillRect(sx, sy, sw, sh);

    ctx.restore(); // end screen clip

    // Foreground thumb interacting with glass
    if (thumbX !== null && thumbY !== null) {
      ctx.save(); ctx.translate(thumbX, thumbY); ctx.rotate(-0.34);
      const shOff = (1 - thumbPress) * 28 + 6;
      ctx.fillStyle = `rgba(8, 12, 22, ${0.28 + thumbPress * 0.24})`;
      ctx.beginPath(); ctx.ellipse(-shOff * 0.5, shOff, 64, 125, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COL.skin; ctx.strokeStyle = COL.ink; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-66, 920); ctx.quadraticCurveTo(-72, 240, -52, -48);
      ctx.bezierCurveTo(-48, -118, 48, -118, 52, -48);
      ctx.quadraticCurveTo(78, 240, 84, 920); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F2C9AA'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.roundRect(-34, -92, 68, 56, [28, 28, 12, 12]); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // =========================================================================
  // 4. BIG BROTHER SIGNATURE HAND-WRITTEN BRUSH-STROKE TITLE ("DAD'S NUMBER")
  // =========================================================================
  const STROKES = {
    D: [[[0.18, 0.94], [0.18, 0.10]], [[0.18, 0.10], [0.58, 0.12], [0.84, 0.34], [0.84, 0.68], [0.58, 0.92], [0.18, 0.94]]],
    A: [[[0.10, 0.94], [0.48, 0.08], [0.88, 0.94]], [[0.25, 0.64], [0.73, 0.62]]],
    "'": [[[0.52, 0.06], [0.44, 0.34]]],
    S: [[[0.82, 0.20], [0.58, 0.08], [0.24, 0.18], [0.20, 0.40], [0.52, 0.52], [0.84, 0.66], [0.78, 0.88], [0.42, 0.94], [0.16, 0.82]]],
    N: [[[0.16, 0.94], [0.16, 0.10], [0.84, 0.94], [0.84, 0.10]]],
    U: [[[0.16, 0.10], [0.18, 0.74], [0.38, 0.94], [0.64, 0.94], [0.84, 0.74], [0.84, 0.10]]],
    M: [[[0.08, 0.94], [0.14, 0.10], [0.50, 0.62], [0.84, 0.10], [0.92, 0.94]]],
    B: [[[0.18, 0.94], [0.18, 0.10]], [[0.18, 0.10], [0.64, 0.10], [0.82, 0.26], [0.64, 0.48], [0.18, 0.50]], [[0.18, 0.50], [0.70, 0.52], [0.86, 0.72], [0.68, 0.94], [0.18, 0.94]]],
    E: [[[0.78, 0.08], [0.16, 0.08], [0.12, 0.50], [0.16, 0.92], [0.80, 0.92]], [[0.15, 0.50], [0.66, 0.48]]],
    R: [[[0.18, 0.94], [0.18, 0.10]], [[0.18, 0.12], [0.60, 0.10], [0.82, 0.24], [0.78, 0.44], [0.54, 0.54], [0.18, 0.54]], [[0.48, 0.54], [0.86, 0.94]]],
  };

  function strokePartial(ctx, pts, frac, seed) {
    if (frac <= 0 || pts.length < 2) return;
    let total = 0; const lens = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
    const target = total * clamp(frac, 0, 1); let acc = 0;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + Math.sin(seed * 12.7) * 1.8, pts[0][1] + Math.cos(seed * 9.3) * 1.8);
    for (let i = 1; i < pts.length; i++) {
      const d = lens[i - 1];
      if (acc + d <= target) { ctx.lineTo(pts[i][0] + Math.sin((seed + i) * 11.3) * 1.6, pts[i][1] + Math.cos((seed + i) * 7.9) * 1.6); acc += d; }
      else { const u = d > 1e-4 ? (target - acc) / d : 0; ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); break; }
    }
    ctx.stroke();
  }

  function drawBrushWord(ctx, word, cx, cy, boxW, boxH, gap, progress, opts) {
    const letters = word.split(''); const n = letters.length;
    const startX = cx - (n * boxW + (n - 1) * gap) * 0.5;
    for (let li = 0; li < n; li++) {
      const strokes = STROKES[letters[li]]; if (!strokes) continue;
      const lp = clamp((progress * n - li * 0.72) / (1.0 + (n - 1) * 0.28), 0, 1); if (lp <= 0) continue;
      const ox = startX + li * (boxW + gap), oy = cy - boxH * 0.5 + Math.sin(li * 1.7) * 6;
      const mapped = strokes.map((st) => st.map(([u, v]) => [ox + u * boxW, oy + v * boxH]));
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = opts.outerColor; ctx.lineWidth = opts.outerWidth; ctx.shadowColor = opts.glowColor; ctx.shadowBlur = opts.glowBlur;
      for (let si = 0; si < mapped.length; si++) strokePartial(ctx, mapped[si], clamp(lp * mapped.length - si, 0, 1), opts.boil + li * 7 + si * 3);
      ctx.strokeStyle = opts.fillColor; ctx.lineWidth = opts.innerWidth; ctx.shadowColor = opts.innerGlow; ctx.shadowBlur = opts.innerGlowBlur;
      for (let si = 0; si < mapped.length; si++) strokePartial(ctx, mapped[si], clamp(lp * mapped.length - si, 0, 1), opts.boil + li * 7 + si * 3);
      ctx.restore();
    }
  }

  function drawAnimatedTitle(ctx, dt, dur, T) {
    const a = clamp(dt / 0.65) * (1.0 - clamp((dt - (dur - 0.85)) / 0.85));
    const boil = Math.floor(T * 15);
    ctx.fillStyle = '#0D0B0E'; ctx.fillRect(0, 0, 2048, 2048);
    const rg = ctx.createRadialGradient(1024, 980, 60, 1024, 980, 820);
    rg.addColorStop(0, `rgba(255, 194, 114, ${(0.22 * a).toFixed(3)})`); rg.addColorStop(1, 'rgba(13, 11, 14, 0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, 2048, 2048);
    ctx.save(); ctx.globalAlpha = a;
    drawBrushWord(ctx, "DAD'S", 1024, 830, 150, 210, 28, clamp((dt - 0.25) / 1.45), {
      outerColor: '#1C120F', outerWidth: 28, glowColor: 'rgba(255,196,108,0.32)', glowBlur: 24,
      fillColor: '#FFF5E4', innerWidth: 16, innerGlow: 'rgba(255,220,164,0.25)', innerGlowBlur: 12, boil,
    });
    drawBrushWord(ctx, 'NUMBER', 1024, 1110, 165, 225, 26, clamp((dt - 1.35) / 1.75), {
      outerColor: '#1C120F', outerWidth: 30, glowColor: 'rgba(255,196,0,0.35)', glowBlur: 28,
      fillColor: '#FFC857', innerWidth: 18, innerGlow: 'rgba(255,214,120,0.30)', innerGlowBlur: 14, boil: boil + 11,
    });
    ctx.globalAlpha = clamp((dt - 2.85) / 0.70) * a;
    ctx.fillStyle = '#E8DCC8'; ctx.font = '800 44px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.letterSpacing = '10px';
    ctx.fillText('A BIG BROTHER FILM', 1024, 1340);
    ctx.restore();
  }

  global.DadsNumberRigs = {
    drawArif, drawColleague, drawArifRoom, drawDhakaStreet, drawBusInterior,
    drawOfficeBack, drawOfficeDeskFront, drawPhoneClose, drawAnimatedTitle,
  };
})(window);
