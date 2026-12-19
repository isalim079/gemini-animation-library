// Hero Props 2D Drawn Rigs — Big Brother: The Empty Chair
// 1. Hero Empty Chair (top rail gold highlight, seat shaded in Shots 1-6, brightens in Shot 7)
// 2. Phone on Stand (off | ringing | frozen_son | dead — clean non-branded UI per STYLE_SHEET §14)
// 3. Table Settings (covered steel bowl vs steaming dinner, two plates, spoons, two water glasses)
(function () {
  const INK = '#1C120F';

  function drawEmptyChair(ctx, opts = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const {
      seatLit = false, // false = absence in shade (Shots 1-6), true = pulled into warm key light (Shot 7+)
      caneHooked = false,
      facing = -1, // -1 = faces left toward table center
    } = opts;

    const cx = W * 0.5;
    const baseY = H * 0.94;
    const s = H / 640;
    ctx.translate(cx, baseY);
    ctx.scale(s * facing, s);

    const woodLit = '#9A6339';
    const woodMid = '#6B4123';
    const woodDark = '#3E2312';
    const railGold = '#FFD58C';

    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;

    // Back legs & tall backrest posts
    ctx.fillStyle = woodMid;
    ctx.beginPath();
    ctx.roundRect(-92, -420, 24, 412, 8);
    ctx.fill();
    ctx.stroke();

    // Front leg
    ctx.fillStyle = woodDark;
    ctx.beginPath();
    ctx.roundRect(62, -200, 22, 192, 7);
    ctx.fill();
    ctx.stroke();

    // Backrest horizontal slats
    ctx.fillStyle = woodLit;
    ctx.beginPath();
    ctx.roundRect(-84, -408, 36, 44, 6);
    ctx.roundRect(-84, -338, 30, 32, 6);
    ctx.fill();
    ctx.stroke();

    // Warm gold highlight on top rail (catches warmest light in every wide shot!)
    ctx.strokeStyle = railGold;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-88, -414);
    ctx.lineTo(-50, -414);
    ctx.stroke();

    // Seat plane (shaded when empty, brightens warmly in Shot 7!)
    ctx.fillStyle = seatLit ? '#B07544' : woodDark;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-94, -214, 186, 28, 8);
    ctx.fill();
    ctx.stroke();
    if (seatLit) {
      ctx.strokeStyle = '#FFE2A8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-82, -208);
      ctx.lineTo(78, -208);
      ctx.stroke();
    }

    // Stretcher bar
    ctx.fillStyle = woodDark;
    ctx.beginPath();
    ctx.roundRect(-72, -92, 138, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Hooked wooden cane (Shot 7+)
    if (caneHooked) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-82, -395);
      ctx.quadraticCurveTo(-110, -420, -112, -380);
      ctx.lineTo(-104, -14);
      ctx.stroke();
      ctx.strokeStyle = '#855838';
      ctx.lineWidth = 7;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPhoneStand(ctx, opts = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const {
      screenState = 'frozen_son', // off | ringing | frozen_son | dead
      shimmer = 0,
    } = opts;

    const cx = W * 0.5;
    const cy = H * 0.52;
    const s = Math.min(W, H) / 420;
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    // Charging cable
    ctx.strokeStyle = '#2B2B30';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.quadraticCurveTo(38, 168, 135, 175);
    ctx.stroke();

    // Small wooden phone stand
    ctx.fillStyle = '#6E4528';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-76, 118, 152, 26, 8);
    ctx.fill();
    ctx.stroke();

    // Phone body (clean non-branded)
    ctx.fillStyle = '#1E2128';
    ctx.beginPath();
    ctx.roundRect(-92, -155, 184, 286, 22);
    ctx.fill();
    ctx.stroke();

    // Screen rect
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-80, -140, 160, 254, 14);
    ctx.clip();

    if (screenState === 'off' || screenState === 'dead') {
      ctx.fillStyle = '#11141B';
      ctx.fillRect(-80, -140, 160, 254);
      // Small tungsten bulb reflection dot
      ctx.fillStyle = 'rgba(255, 226, 175, 0.55)';
      ctx.beginPath();
      ctx.arc(-28, -76, 8, 0, Math.PI * 2);
      ctx.fill();
      if (screenState === 'dead') {
        ctx.fillStyle = 'rgba(200, 210, 224, 0.72)';
        ctx.font = '700 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Call ended', 0, 10);
      }
    } else if (screenState === 'ringing') {
      ctx.fillStyle = '#1A2B3C';
      ctx.fillRect(-80, -140, 160, 254);
      const pulse = 36 + Math.sin(shimmer * 8) * 8;
      ctx.strokeStyle = 'rgba(130, 210, 255, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -25, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#EAF4FF';
      ctx.font = '700 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Son', 0, -18);
      ctx.fillStyle = '#9BC2DF';
      ctx.font = '600 15px sans-serif';
      ctx.fillText('Incoming video...', 0, 36);
    } else if (screenState === 'frozen_son') {
      // Cool bright foreign room background
      ctx.fillStyle = '#536A82';
      ctx.fillRect(-80, -140, 160, 254);
      // Son (30s, smiling, flat frozen lighting)
      ctx.fillStyle = '#334254';
      ctx.beginPath();
      ctx.roundRect(-58, 34, 116, 95, 26);
      ctx.fill();
      ctx.fillStyle = '#EAB58A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, -22, 42, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Short dark hair
      ctx.fillStyle = '#241B18';
      ctx.beginPath();
      ctx.ellipse(0, -54, 44, 24, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      // Smiling eyes & mouth (frozen still)
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-15, -24, 4.5, 0, Math.PI * 2);
      ctx.arc(15, -24, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(0, 12, 14, -2);
      ctx.stroke();
      // Connecting shimmer overlay
      const a = 0.25 + 0.2 * Math.sin(shimmer * 10);
      ctx.fillStyle = `rgba(180, 220, 255, ${a.toFixed(2)})`;
      ctx.fillRect(-80, 74, 160, 40);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Reconnecting...', 0, 98);
    }
    ctx.restore();
    ctx.restore();
  }

  function drawTableSettings(ctx, opts = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const {
      covered = false,
      halfGlass = false,
      equalGlasses = false,
      steamPhase = 0,
      eaten = false,
    } = opts;

    const s = W / 720;
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;

    // Mother's plate (left)
    ctx.fillStyle = '#F5EEE2';
    ctx.beginPath();
    ctx.ellipse(150, 180, 86, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!eaten) {
      ctx.fillStyle = '#D9A76A';
      ctx.beginPath();
      ctx.ellipse(145, 176, 46, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Son's / Guest's plate (right)
    ctx.fillStyle = '#F5EEE2';
    ctx.beginPath();
    ctx.ellipse(540, 180, 86, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (covered) {
      // Steel dome cover over his plate with bright specular streak
      ctx.fillStyle = '#8C96A4';
      ctx.beginPath();
      ctx.ellipse(540, 176, 78, 24, 0, 0, Math.PI);
      ctx.arc(540, 176, 78, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFF7E2';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(540, 174, 58, Math.PI * 1.15, Math.PI * 1.48);
      ctx.stroke();
    } else if (!eaten) {
      ctx.fillStyle = '#D48A4C';
      ctx.beginPath();
      ctx.ellipse(540, 175, 50, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rising warm steam
      ctx.strokeStyle = 'rgba(255, 228, 170, 0.72)';
      ctx.lineWidth = 4;
      for (let i = -1; i <= 1; i++) {
        const wob = Math.sin(steamPhase * 2.4 + i * 1.7) * 8;
        ctx.beginPath();
        ctx.moveTo(540 + i * 24, 152);
        ctx.quadraticCurveTo(540 + i * 24 + wob, 118, 540 + i * 24 - wob * 0.5, 84);
        ctx.stroke();
      }
    }

    // Steel spoons beside plates
    ctx.strokeStyle = '#CBD3DE';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(248, 168);
    ctx.lineTo(266, 198);
    ctx.moveTo(436, 168);
    ctx.lineTo(454, 198);
    ctx.stroke();

    // Two glasses of water
    const drawGlass = (gx, fillFrac) => {
      ctx.fillStyle = 'rgba(215, 232, 245, 0.35)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(gx - 18, 102, 36, 56, 5);
      ctx.fill();
      ctx.stroke();
      const wh = Math.round(44 * fillFrac);
      ctx.fillStyle = 'rgba(130, 185, 224, 0.65)';
      ctx.fillRect(gx - 14, 154 - wh, 28, wh);
      ctx.strokeStyle = '#E8F5FF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx - 11, 108);
      ctx.lineTo(gx - 11, 148);
      ctx.stroke();
    };
    drawGlass(290, equalGlasses ? 0.78 : 0.75);
    drawGlass(410, equalGlasses ? 0.78 : (halfGlass ? 0.45 : 0.75));

    ctx.restore();
  }

  window.EmptyChairProps = { drawEmptyChair, drawPhoneStand, drawTableSettings };
})();
