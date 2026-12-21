/**
 * Big Brother (@bigBrother079) — Arif Character & Hand Rig (2D hand-drawn cel-shaded style)
 * Early 20s: messy black hair, light stubble, tired brown eyes with subtle red lower lids,
 * navy sweater with pushed-up sleeves, dark trousers, bare feet on bed.
 * Motivated 2:14 AM lighting: cool blue (or warm amber) phone glow from below-front,
 * dark upper forehead, moonlight fill from left, red digital clock rim from right,
 * upward nose/lip shadows, wet eye gloss, tear physics (right then left).
 */
(function (global) {
  const COL = {
    ink: '#1C120F',
    hair: '#1D1D24',
    hairHi: '#425370',
    skin: '#F3B88C',
    skinDark: '#B87856',
    skinBlue: '#CFE3FF',
    skinAmber: '#FFD8A4',
    redLid: '#C46C6A',
    redRim: '#E04444',
    moonRim: '#7DA4D6',
    eyeBrown: '#3A2319',
    sweater: '#1C2942',
    sweaterShade: '#111A2B',
    trousers: '#151923',
    lip: '#9A5A4E',
    tear: '#E2F2FF',
  };

  function drawArifFront(ctx, opts = {}) {
    const {
      x = 540,
      y = 760,
      scale = 1.0,
      view = 'mcu',        // 'mcu' | 'cu'
      eyesClosed = 0,      // 0..1
      blink = 0,           // 0..1
      lookX = 0,           // -8..8
      lookY = 5,           // -6..10 (positive = downcast toward phone)
      browKnit = 0.25,     // 0..1
      browRaise = 0.0,     // 0..1
      wetGloss = 0.2,      // 0..1
      tearR = 0.0,         // 0..1 tear progress down right cheek (viewer's left)
      tearL = 0.0,         // 0..1 tear progress down left cheek (viewer's right)
      mouthOpen = 0.0,     // 0..1
      lipTremble = 0.0,    // 0..1
      jawLock = 0.0,       // 0..1
      smile = 0.0,         // 0..1
      breath = 0.0,        // -1..1
      shoulderDrop = 0.0,  // 0..1
      warmth = 0.0,        // 0 = cold blue phone glow, 1 = warm amber Home glow
      phoneGlow = 0.85,    // 0..1 intensity
      headNod = 0.0,       // vertical subtle nod
      headTilt = 0.0,      // radians
      phase = 0.0,
    } = opts;

    ctx.save();
    ctx.translate(x, y + breath * 4 + shoulderDrop * 12);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const glowCol = warmth > 0.5 ? COL.skinAmber : COL.skinBlue;
    const closedAmt = Math.max(eyesClosed, blink);

    // --- TORSO: Navy Sweater (with pushed-up sleeves if MCU) ---
    ctx.save();
    const shY = 128 + shoulderDrop * 14;
    ctx.fillStyle = COL.sweater;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-165, 380);
    ctx.quadraticCurveTo(-175, shY + 40, -112, shY);
    ctx.quadraticCurveTo(0, shY - 14, 112, shY);
    ctx.quadraticCurveTo(175, shY + 40, 165, 380);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sweater directional dark shadow on top-back & chest phone glow below
    const swGrad = ctx.createLinearGradient(0, 340, 0, shY);
    swGrad.addColorStop(0.0, warmth > 0.5 ? `rgba(255,186,102,${0.32 * phoneGlow})` : `rgba(130,192,255,${0.28 * phoneGlow})`);
    swGrad.addColorStop(0.6, 'rgba(17,26,43,0.18)');
    swGrad.addColorStop(1.0, 'rgba(12,16,28,0.52)');
    ctx.fillStyle = swGrad;
    ctx.fill();

    // Red clock rim along right shoulder edge (viewer's right)
    ctx.strokeStyle = `rgba(224, 68, 68, ${0.42 + (1 - warmth) * 0.18})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(112, shY + 4);
    ctx.quadraticCurveTo(166, shY + 44, 162, 260);
    ctx.stroke();

    // Moon blue fill along left shoulder edge (viewer's left)
    ctx.strokeStyle = 'rgba(125, 164, 214, 0.36)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-112, shY + 4);
    ctx.quadraticCurveTo(-166, shY + 44, -162, 260);
    ctx.stroke();

    // Sweater ribbed collar
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, shY + 2, 46, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();

    // If MCU, draw crossed dark trousers & bare feet tucked on bed at bottom
    if (view === 'mcu') {
      ctx.fillStyle = COL.trousers;
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(-70, 390, 95, 44, 0.15, 0, Math.PI * 2);
      ctx.ellipse(70, 390, 95, 44, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // --- NECK ---
    ctx.save();
    ctx.fillStyle = COL.skinDark;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-28, 72, 56, 72, 16);
    ctx.fill();
    ctx.stroke();
    // Upward phone glow on throat / Adam's apple
    ctx.fillStyle = warmth > 0.5 ? `rgba(255,205,140,${0.32 * phoneGlow})` : `rgba(175,216,255,${0.26 * phoneGlow})`;
    ctx.beginPath();
    ctx.ellipse(0, 118, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- HEAD GROUP ---
    ctx.save();
    ctx.translate(0, headNod * 10);
    ctx.rotate(headTilt);

    // Ears
    for (const dir of [-1, 1]) {
      ctx.fillStyle = dir < 0 ? COL.skin : COL.skinDark;
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(dir * 96, -8, 16, 26, dir * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Face shape (early-20s young man, slightly gaunt/tired jawline)
    ctx.beginPath();
    ctx.moveTo(-92, -36);
    ctx.bezierCurveTo(-96, 38, -68, 92, 0, 102 + jawLock * 2);
    ctx.bezierCurveTo(68, 92, 96, 38, 92, -36);
    ctx.bezierCurveTo(92, -108, -92, -108, -92, -36);
    ctx.closePath();
    ctx.fillStyle = COL.skin;
    ctx.fill();

    // Clip interior face lighting & shading!
    ctx.save();
    ctx.clip();

    // 1. Dark upper forehead / ambient bedroom night shade
    const faceGrad = ctx.createLinearGradient(0, -110, 0, 105);
    faceGrad.addColorStop(0.0, 'rgba(14, 20, 36, 0.72)');
    faceGrad.addColorStop(0.42, 'rgba(20, 26, 42, 0.28)');
    faceGrad.addColorStop(0.72, warmth > 0.5 ? `rgba(255, 204, 134, ${0.32 * phoneGlow})` : `rgba(146, 202, 255, ${0.28 * phoneGlow})`);
    faceGrad.addColorStop(1.0, warmth > 0.5 ? `rgba(255, 218, 160, ${0.46 * phoneGlow})` : `rgba(182, 222, 255, ${0.42 * phoneGlow})`);
    ctx.fillStyle = faceGrad;
    ctx.fillRect(-110, -120, 220, 240);

    // 2. Left cheek cool moon fill (viewer's left)
    const moonGrad = ctx.createLinearGradient(-100, 0, -30, 0);
    moonGrad.addColorStop(0, 'rgba(116, 160, 216, 0.36)');
    moonGrad.addColorStop(1, 'rgba(116, 160, 216, 0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(-105, -90, 80, 195);

    // 3. Right cheek red digital clock rim (viewer's right)
    const redGrad = ctx.createLinearGradient(98, 0, 48, 0);
    redGrad.addColorStop(0, 'rgba(224, 64, 64, 0.45)');
    redGrad.addColorStop(1, 'rgba(224, 64, 64, 0)');
    ctx.fillStyle = redGrad;
    ctx.fillRect(42, -80, 62, 185);

    // 4. Light stubble along lower jaw & chin
    ctx.fillStyle = 'rgba(28, 22, 24, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-76, 36);
    ctx.quadraticCurveTo(-56, 86, 0, 98);
    ctx.quadraticCurveTo(56, 86, 76, 36);
    ctx.quadraticCurveTo(42, 58, 0, 60);
    ctx.quadraticCurveTo(-42, 58, -76, 36);
    ctx.closePath();
    ctx.fill();

    // 5. Upward nose shadow (key from below-front!)
    ctx.fillStyle = 'rgba(28, 18, 18, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, -10, 11, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6. Subtle upward shadow above upper lip
    ctx.fillStyle = 'rgba(28, 18, 18, 0.20)';
    ctx.beginPath();
    ctx.ellipse(0, 40, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // end face clip

    // Face outer ink contour
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-92, -36);
    ctx.bezierCurveTo(-96, 38, -68, 92, 0, 102 + jawLock * 2);
    ctx.bezierCurveTo(68, 92, 96, 38, 92, -36);
    ctx.bezierCurveTo(92, -108, -92, -108, -92, -36);
    ctx.closePath();
    ctx.stroke();

    // --- EYES (tired brown eyes, subtle red lower lids, wet gloss) ---
    for (const [idx, ex] of [[-36, -36], [1, 36]]) {
      const side = idx === -36 ? -1 : 1;
      const ey = -14;

      // Tired red lower lid tint
      ctx.strokeStyle = `rgba(196, 108, 106, ${0.42 + wetGloss * 0.28})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(ex, ey + 5, 19, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();

      if (closedAmt > 0.72) {
        // Closed eyes (gentle downward curve, slight tension if browKnit high)
        ctx.strokeStyle = COL.ink;
        ctx.lineWidth = 5.2;
        ctx.beginPath();
        ctx.moveTo(ex - 20, ey + 2);
        ctx.quadraticCurveTo(ex, ey + 11 + browKnit * 3, ex + 20, ey + 2);
        ctx.stroke();
      } else {
        // Open tired eye
        const openH = (1 - closedAmt * 0.85) * 14;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ex, ey, 19, Math.max(2.5, openH), 0, 0, Math.PI * 2);
        ctx.fillStyle = '#F7F4F0';
        ctx.fill();
        ctx.clip();

        // Brown iris & dark pupil
        ctx.fillStyle = COL.eyeBrown;
        ctx.beginPath();
        ctx.arc(ex + lookX, ey + lookY * 0.6, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#140E0C';
        ctx.beginPath();
        ctx.arc(ex + lookX, ey + lookY * 0.6, 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Phone glow catchlight in lower eye + wet gloss shimmer
        ctx.fillStyle = glowCol;
        ctx.beginPath();
        ctx.arc(ex + lookX - 3, ey + lookY * 0.6 + 3, 2.8 + wetGloss * 1.4, 0, Math.PI * 2);
        ctx.fill();
        if (wetGloss > 0.25) {
          ctx.fillStyle = `rgba(235, 246, 255, ${wetGloss * 0.75})`;
          ctx.beginPath();
          ctx.ellipse(ex, ey + openH - 2, 13, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Upper heavy tired eyelid line
        ctx.strokeStyle = COL.ink;
        ctx.lineWidth = 5.2;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 19, Math.max(2.5, openH), 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 19, Math.max(2.5, openH), 0, 0, Math.PI);
        ctx.stroke();
      }

      // Eyebrows (knit inward with grief, lift on hope/relax)
      const by = ey - 25 - browRaise * 7 + browKnit * 4;
      const innerY = by - browKnit * 9 + browRaise * 2;
      const outerY = by + browKnit * 5;
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(ex - side * 19, innerY);
      ctx.quadraticCurveTo(ex, (innerY + outerY) * 0.5 - 3, ex + side * 21, outerY);
      ctx.stroke();
    }

    // --- TEAR PHYSICS (right eye first, then left eye, specular catchlight) ---
    function drawTear(ex, prog) {
      if (prog <= 0.02) return;
      const ty = -2 + prog * 68;
      const alpha = prog < 0.85 ? 0.86 : (1 - (prog - 0.85) / 0.15) * 0.86;
      ctx.save();
      // Wet trail
      ctx.strokeStyle = `rgba(220, 242, 255, ${alpha * 0.38})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex, -2);
      ctx.lineTo(ex, ty);
      ctx.stroke();
      // Tear droplet + bright catchlight
      ctx.fillStyle = `rgba(226, 244, 255, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(ex, ty - 10);
      ctx.quadraticCurveTo(ex + 6, ty + 2, ex, ty + 6);
      ctx.quadraticCurveTo(ex - 6, ty + 2, ex, ty - 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 1.5, ty + 1, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawTear(-32, tearR); // Arif's right eye (viewer's left)
    drawTear(32, tearL);  // Arif's left eye (viewer's right)

    // --- NOSE (simple Big Brother drawn bridge & tip lit from below) ---
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.quadraticCurveTo(-7, 16, 1, 20);
    ctx.quadraticCurveTo(9, 19, 10, 14);
    ctx.stroke();

    // --- MOUTH (lip tremble, whisper open, soft hopeful smile) ---
    const trem = lipTremble > 0.05 ? Math.sin(phase * 34) * 2.2 * lipTremble : 0;
    const my = 50 + trem;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 4.8;
    if (mouthOpen > 0.12) {
      ctx.fillStyle = '#5C2224';
      ctx.beginPath();
      ctx.ellipse(0, my + 2, 16 + mouthOpen * 6, 4 + mouthOpen * 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-22, my - smile * 4);
      ctx.quadraticCurveTo(0, my + smile * 11 - browKnit * 3, 22, my - smile * 4);
      ctx.stroke();
    }

    // --- MESSY BLACK HAIR ---
    ctx.save();
    ctx.fillStyle = COL.hair;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-96, -24);
    ctx.bezierCurveTo(-112, -74, -84, -124, -36, -132);
    ctx.quadraticCurveTo(-16, -148, 12, -134);
    ctx.bezierCurveTo(68, -132, 110, -90, 96, -24);
    // Messy bangs sweeping across forehead
    ctx.quadraticCurveTo(78, -62, 54, -56);
    ctx.quadraticCurveTo(38, -74, 16, -50);
    ctx.quadraticCurveTo(-4, -76, -28, -52);
    ctx.quadraticCurveTo(-56, -72, -74, -46);
    ctx.quadraticCurveTo(-86, -42, -96, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cool moonlight hair wisps on left crown
    ctx.strokeStyle = COL.hairHi;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-64, -96);
    ctx.quadraticCurveTo(-36, -116, -8, -108);
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // end head group
    ctx.restore();
  }

  // Profile Medium View (S9: Almost Call — thumb hovers Call, lowers phone to pillow)
  function drawArifProfile(ctx, opts = {}) {
    const {
      x = 460,
      y = 760,
      scale = 1.0,
      phoneLower = 0.0, // 0 = held up reading, 1 = lowered onto pillow
      warmth = 0.9,
      breath = 0.0,
    } = opts;

    ctx.save();
    ctx.translate(x, y + breath * 4);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const glowAmt = 1.0 - phoneLower * 0.72;

    // Torso (navy sweater, seated profile facing right)
    ctx.fillStyle = COL.sweater;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-110, 360);
    ctx.quadraticCurveTo(-115, 160, -40, 118);
    ctx.quadraticCurveTo(55, 114, 96, 175);
    ctx.lineTo(108, 360);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arm reaching right toward phone / pillow
    const handX = 185 + phoneLower * 35;
    const handY = 205 + phoneLower * 105;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.moveTo(-10, 175);
    ctx.quadraticCurveTo(75, 225, handX - 24, handY);
    ctx.stroke();
    ctx.strokeStyle = COL.sweater;
    ctx.lineWidth = 34;
    ctx.stroke();

    // Hand
    ctx.fillStyle = COL.skin;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(handX, handY, 26, 17, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head in profile facing right
    ctx.save();
    ctx.translate(10, 10 + phoneLower * 18);
    ctx.rotate(0.14 + phoneLower * 0.14);

    // Face silhouette
    ctx.fillStyle = COL.skin;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-20, -96);
    ctx.quadraticCurveTo(64, -94, 72, -32);
    ctx.lineTo(86, -4); // nose tip
    ctx.lineTo(72, 12);
    ctx.quadraticCurveTo(74, 38, 66, 56); // lips & chin
    ctx.quadraticCurveTo(46, 86, -8, 84);
    ctx.quadraticCurveTo(-72, 76, -78, -6);
    ctx.quadraticCurveTo(-78, -94, -20, -96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm amber edge on nose & lip profile
    ctx.strokeStyle = `rgba(255, 198, 126, ${0.72 * glowAmt})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(72, -26);
    ctx.lineTo(85, -4);
    ctx.lineTo(71, 14);
    ctx.quadraticCurveTo(72, 34, 65, 52);
    ctx.stroke();

    // Profile tired eye looking down at phone
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(32, -24);
    ctx.quadraticCurveTo(46, -18, 56, -24);
    ctx.stroke();

    // Messy black hair with cool moon rim on back/crown
    ctx.fillStyle = COL.hair;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-78, 12);
    ctx.bezierCurveTo(-102, -46, -78, -112, -12, -120);
    ctx.bezierCurveTo(44, -124, 86, -88, 76, -46);
    ctx.quadraticCurveTo(46, -68, 12, -48);
    ctx.quadraticCurveTo(-18, -32, -28, 18);
    ctx.quadraticCurveTo(-56, 32, -78, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cool moonlight rim on hair back
    ctx.strokeStyle = 'rgba(130, 172, 224, 0.58)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-84, -28);
    ctx.bezierCurveTo(-90, -78, -56, -114, -8, -116);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // Top-down Macro & ECU Hand/Thumb (for S1, S3, S4, S5, S6, S8)
  function drawThumbOverlay(ctx, opts = {}) {
    const {
      x = 760,
      y = 1140,
      scale = 1.0,
      press = 0.0,       // 0 = hovering high, 1 = touching glass
      tremorX = 0,
      tremorY = 0,
      rot = -0.35,
      warmth = 0.0,
      redGlow = 0.0,     // 0..1 red Delete button glow on skin
    } = opts;

    const tx = x + tremorX;
    const ty = y + tremorY;
    const shadowOff = (1 - press) * 28 + 6;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Cast shadow onto phone glass (merges with thumb as press -> 1!)
    ctx.fillStyle = `rgba(10, 14, 24, ${0.26 + press * 0.24})`;
    ctx.beginPath();
    ctx.ellipse(-shadowOff * 0.6, shadowOff, 62, 118, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Thumb body extending cleanly off-screen bottom-right
    ctx.fillStyle = COL.skin;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-64, 820);
    ctx.quadraticCurveTo(-72, 220, -52, -48);
    ctx.bezierCurveTo(-48, -118, 48, -118, 52, -48);
    ctx.quadraticCurveTo(78, 220, 82, 820);
    ctx.closePath();
    ctx.fill();

    // Directional skin lighting: phone glow on tip + red Delete glow + cool side shade
    ctx.save();
    ctx.clip();
    const g = ctx.createLinearGradient(-60, -100, 60, 120);
    g.addColorStop(0.0, warmth > 0.5 ? 'rgba(255, 206, 134, 0.42)' : 'rgba(156, 208, 255, 0.34)');
    g.addColorStop(0.5, 'rgba(243, 184, 140, 0)');
    g.addColorStop(1.0, 'rgba(22, 20, 32, 0.46)');
    ctx.fillStyle = g;
    ctx.fillRect(-80, -130, 160, 400);

    if (redGlow > 0.05) {
      const rg = ctx.createRadialGradient(-10, -82, 8, -10, -82, 95);
      rg.addColorStop(0, `rgba(235, 68, 68, ${0.46 * redGlow})`);
      rg.addColorStop(1, 'rgba(235, 68, 68, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-80, -130, 160, 220);
    }
    ctx.restore();

    ctx.stroke(); // re-stroke crisp contour

    // Nail + crisp nail highlight
    ctx.fillStyle = '#F8D4BA';
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.roundRect(-34, -92, 68, 56, [28, 28, 12, 12]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.beginPath();
    ctx.ellipse(-10, -72, 14, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Knuckle crease lines
    ctx.strokeStyle = 'rgba(28, 18, 15, 0.32)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-26, 32); ctx.quadraticCurveTo(0, 26, 26, 32);
    ctx.moveTo(-22, 46); ctx.quadraticCurveTo(0, 42, 22, 46);
    ctx.stroke();

    ctx.restore();
  }

  global.BigBrotherArif = { drawArifFront, drawArifProfile, drawThumbOverlay };
})(window);
