// Painterly 2D Gouache Hero Props — Big Brother: The Empty Chair (Let's Eat Style Study Upgrade)
// 1. Hero Empty Chair (warm #C28E69/#DECCB3 wood grain + golden rail highlight, seat brightens in Shot 7)
// 2. Phone on Stand (non-branded clean video call UI)
// 3. Painterly Steaming Dinner Table Settings (rice, warm braised dish, ceramic plates, steel dome, water glasses)
(function () {
  const INK = '#26232B';

  function drawEmptyChair(ctx, opts = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const { seatLit = false, caneHooked = false, facing = -1 } = opts;
    const cx = W * 0.5;
    const baseY = H * 0.94;
    const s = H / 640;
    ctx.translate(cx, baseY);
    ctx.scale(s * facing, s);

    const woodG = ctx.createLinearGradient(-95, -420, 85, 0);
    woodG.addColorStop(0, '#B37E58');
    woodG.addColorStop(0.5, '#7E5134');
    woodG.addColorStop(1, '#462A1B');

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;

    // Back post
    ctx.fillStyle = woodG;
    ctx.beginPath();
    ctx.roundRect(-92, -420, 24, 412, 8);
    ctx.fill();
    ctx.stroke();

    // Front leg
    ctx.fillStyle = '#4A2D1C';
    ctx.beginPath();
    ctx.roundRect(62, -200, 22, 192, 7);
    ctx.fill();
    ctx.stroke();

    // Backrest slats
    ctx.fillStyle = '#A8734C';
    ctx.beginPath();
    ctx.roundRect(-84, -408, 38, 44, 6);
    ctx.roundRect(-84, -338, 32, 32, 6);
    ctx.fill();
    ctx.stroke();

    // Warm golden highlight on top rail (catches warmest light in every wide shot!)
    ctx.strokeStyle = '#FFE4AD';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-88, -414);
    ctx.lineTo(-48, -414);
    ctx.stroke();

    // Seat plane (deep plum-umber shade in Shots 1-6 -> bright golden hearth light in Shot 7+)
    const seatG = ctx.createLinearGradient(-94, -214, 92, -186);
    if (seatLit) {
      seatG.addColorStop(0, '#DECCB3');
      seatG.addColorStop(0.45, '#C28E69');
      seatG.addColorStop(1, '#7E594A');
    } else {
      seatG.addColorStop(0, '#50392E');
      seatG.addColorStop(1, '#261B1A');
    }
    ctx.fillStyle = seatG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.roundRect(-94, -214, 186, 28, 8);
    ctx.fill();
    ctx.stroke();
    if (seatLit) {
      ctx.strokeStyle = '#FFF0CC';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-82, -208);
      ctx.lineTo(78, -208);
      ctx.stroke();
    }

    // Stretcher
    ctx.fillStyle = '#4A2D1C';
    ctx.beginPath();
    ctx.roundRect(-72, -92, 138, 16, 4);
    ctx.fill();
    ctx.stroke();

    if (caneHooked) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-82, -395);
      ctx.quadraticCurveTo(-110, -420, -112, -380);
      ctx.lineTo(-104, -14);
      ctx.stroke();
      ctx.strokeStyle = '#8F603E';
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

    const { screenState = 'frozen_son', shimmer = 0 } = opts;
    const cx = W * 0.5;
    const cy = H * 0.52;
    const s = Math.min(W, H) / 420;
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    ctx.strokeStyle = '#2B2830';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.quadraticCurveTo(38, 168, 135, 175);
    ctx.stroke();

    ctx.fillStyle = '#7A4E31';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-76, 118, 152, 26, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1D1D24';
    ctx.beginPath();
    ctx.roundRect(-92, -155, 184, 286, 22);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-80, -140, 160, 254, 14);
    ctx.clip();

    if (screenState === 'off' || screenState === 'dead') {
      ctx.fillStyle = '#111216';
      ctx.fillRect(-80, -140, 160, 254);
      ctx.fillStyle = 'rgba(255, 226, 175, 0.55)';
      ctx.beginPath();
      ctx.arc(-28, -76, 8, 0, Math.PI * 2);
      ctx.fill();
      if (screenState === 'dead') {
        ctx.fillStyle = 'rgba(210, 218, 232, 0.78)';
        ctx.font = '700 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Call ended', 0, 10);
      }
    } else if (screenState === 'ringing') {
      const rg = ctx.createLinearGradient(-80, -140, 80, 114);
      rg.addColorStop(0, '#1E3145');
      rg.addColorStop(1, '#121D2B');
      ctx.fillStyle = rg;
      ctx.fillRect(-80, -140, 160, 254);
      const pulse = 36 + Math.sin(shimmer * 8) * 8;
      ctx.strokeStyle = 'rgba(145, 212, 255, 0.65)';
      ctx.lineWidth = 3.5;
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
      ctx.fillStyle = '#536A82';
      ctx.fillRect(-80, -140, 160, 254);
      ctx.fillStyle = '#334254';
      ctx.beginPath();
      ctx.roundRect(-58, 34, 116, 95, 26);
      ctx.fill();
      ctx.fillStyle = '#EAB88E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, -22, 42, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#241B18';
      ctx.beginPath();
      ctx.ellipse(0, -54, 44, 24, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-15, -24, 4.5, 0, Math.PI * 2);
      ctx.arc(15, -24, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(0, 12, 14, -2);
      ctx.stroke();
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

    const { covered = false, halfGlass = false, equalGlasses = false, steamPhase = 0, eaten = false } = opts;
    const s = W / 720;
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;

    const drawMealPlate = (px, isCovered) => {
      // Soft contact shadow under plate
      ctx.fillStyle = 'rgba(20, 15, 18, 0.36)';
      ctx.beginPath();
      ctx.ellipse(px + 6, 188, 90, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ceramic plate with warm rim
      const pg = ctx.createLinearGradient(px - 86, 160, px + 86, 198);
      pg.addColorStop(0, '#FFF8EC');
      pg.addColorStop(0.65, '#E4D8C6');
      pg.addColorStop(1, '#B8AA98');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(px, 180, 86, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isCovered) {
        const dg = ctx.createRadialGradient(px - 28, 136, 10, px, 165, 86);
        dg.addColorStop(0, '#DCE4EE');
        dg.addColorStop(0.45, '#8F9AA8');
        dg.addColorStop(1, '#4C5462');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.ellipse(px, 176, 78, 24, 0, 0, Math.PI);
        ctx.arc(px, 176, 78, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Specular streak
        ctx.strokeStyle = '#FFF9E8';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(px, 174, 58, Math.PI * 1.15, Math.PI * 1.48);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.8;
      } else if (!eaten) {
        // Warm gouache rice mound + braised curry & greens (inspired by Let's Eat's painted food!)
        ctx.fillStyle = '#FAF4E8';
        ctx.beginPath();
        ctx.ellipse(px - 22, 174, 34, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#B86438';
        ctx.beginPath();
        ctx.ellipse(px + 22, 176, 28, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5D7D54';
        ctx.beginPath();
        ctx.ellipse(px + 4, 168, 20, 7, -0.2, 0, Math.PI * 2);
        ctx.fill();
        // Rising soft gouache steam curls
        ctx.strokeStyle = 'rgba(255, 232, 184, 0.65)';
        ctx.lineWidth = 3.8;
        for (let i = -1; i <= 1; i++) {
          const wob = Math.sin(steamPhase * 2.1 + i * 1.7) * 9;
          ctx.beginPath();
          ctx.moveTo(px + i * 24, 148);
          ctx.quadraticCurveTo(px + i * 24 + wob, 112, px + i * 24 - wob * 0.6, 74);
          ctx.stroke();
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.8;
      }
    };

    drawMealPlate(150, false);
    drawMealPlate(540, covered);

    // Steel spoons
    ctx.strokeStyle = '#DCE2EA';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(248, 168); ctx.lineTo(266, 198);
    ctx.moveTo(436, 168); ctx.lineTo(454, 198);
    ctx.stroke();

    // Two glasses of water catching cool blue window reflection
    const drawGlass = (gx, fillFrac) => {
      ctx.fillStyle = 'rgba(215, 232, 245, 0.32)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.roundRect(gx - 18, 102, 36, 56, 5);
      ctx.fill();
      ctx.stroke();
      const wh = Math.round(44 * fillFrac);
      const wg = ctx.createLinearGradient(gx - 14, 154 - wh, gx + 14, 154);
      wg.addColorStop(0, 'rgba(150, 202, 238, 0.72)');
      wg.addColorStop(1, 'rgba(90, 140, 185, 0.65)');
      ctx.fillStyle = wg;
      ctx.fillRect(gx - 14, 154 - wh, 28, wh);
      ctx.strokeStyle = '#EEF7FF';
      ctx.lineWidth = 2.8;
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
