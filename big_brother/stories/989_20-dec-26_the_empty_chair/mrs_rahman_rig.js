// Mrs. Rahman (70s widow next door) 2D Drawn Character Rig — Big Brother: The Empty Chair
// Taller, white hair, plain cream shawl over dark dress, wooden cane, optional tray with two steaming tea cups.
(function () {
  const INK = '#1C120F';

  function drawRahman(ctx, opts = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const {
      pose = 'stand', // stand | sit | walk_away | silhouette
      expr = 'dry_calm', // dry_calm | wry_warm | listening
      lightSide = 'left', // left | top | right | back
      mouthOpen = 0,
      blink = 0,
      facing = -1, // -1 faces left toward Mother, 1 faces right
      holdingTray = false,
      wetRain = false,
      steamPhase = 0,
      showCane = true,
    } = opts;

    const cx = W * 0.5;
    const baseY = H * 0.94;
    const scale = H / 960;
    ctx.translate(cx, baseY);
    ctx.scale(scale * facing, scale);

    if (pose === 'silhouette') {
      ctx.fillStyle = '#181416';
      ctx.strokeStyle = '#FFD38A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -455, 56, 0, Math.PI * 2);
      ctx.roundRect(-64, -390, 128, 360, 32);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    const lw = 7.5;
    const skinLit = lightSide === 'top' ? '#D6A47E' : '#E2AC82';
    const skinShade = '#A86E4A';
    const shawlLit = '#EFE7D6';
    const shawlShade = '#B4A995';
    const dressCol = '#262933';
    const hairCol = '#F2F4F7';
    const hairShade = '#B5BCC6';

    const sitDrop = pose === 'sit' ? 92 : 0;
    const torsoY = -395 + sitDrop;

    // Dark dress lower
    ctx.fillStyle = dressCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-66, torsoY + 150);
    ctx.lineTo(-58, -14);
    ctx.lineTo(58, -14);
    ctx.lineTo(66, torsoY + 150);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream shawl draped over shoulders and torso
    ctx.fillStyle = shawlLit;
    ctx.beginPath();
    ctx.moveTo(-76, torsoY + 16);
    ctx.quadraticCurveTo(0, torsoY - 12, 76, torsoY + 16);
    ctx.lineTo(84, torsoY + 195);
    ctx.quadraticCurveTo(0, torsoY + 215, -84, torsoY + 195);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = shawlShade;
    if (lightSide === 'left') ctx.fillRect(6, torsoY - 20, 100, 260);
    else if (lightSide === 'top') ctx.fillRect(-95, torsoY + 65, 190, 175);
    else if (lightSide === 'right') ctx.fillRect(-100, torsoY - 20, 100, 260);
    else ctx.fillRect(-100, torsoY - 20, 200, 260);
    // Raindrop highlights on shawl if wet
    if (wetRain) {
      ctx.fillStyle = 'rgba(225, 240, 255, 0.72)';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * 19, torsoY + 24 + (Math.abs(i) % 2) * 14, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();

    // Wooden cane (when standing or walking)
    if (showCane && pose !== 'sit') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.moveTo(-92, torsoY + 140);
      ctx.lineTo(-98, -12);
      ctx.moveTo(-110, torsoY + 140);
      ctx.quadraticCurveTo(-92, torsoY + 122, -74, torsoY + 140);
      ctx.stroke();
      ctx.strokeStyle = '#7A5033';
      ctx.lineWidth = 9;
      ctx.stroke();
    }

    // Tray with two steaming cups (Shot 6)
    if (holdingTray) {
      const tx = 86;
      const ty = torsoY + 135;
      // Steel tray
      ctx.fillStyle = '#B8C0CC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(tx - 64, ty, 128, 16, 6);
      ctx.fill();
      ctx.stroke();
      // Two warm ceramic cups
      for (const cxOff of [-28, 28]) {
        ctx.fillStyle = '#F7EFE2';
        ctx.beginPath();
        ctx.roundRect(tx + cxOff - 16, ty - 34, 32, 34, 6);
        ctx.fill();
        ctx.stroke();
        // Tea surface
        ctx.fillStyle = '#7A4220';
        ctx.fillRect(tx + cxOff - 12, ty - 31, 24, 6);
        // Gold lit steam wisps
        ctx.strokeStyle = 'rgba(255, 224, 162, 0.72)';
        ctx.lineWidth = 3.5;
        for (let s = 0; s < 2; s++) {
          const wob = Math.sin(steamPhase * 2.5 + s * 2 + cxOff) * 5;
          ctx.beginPath();
          ctx.moveTo(tx + cxOff - 4 + s * 8, ty - 40);
          ctx.quadraticCurveTo(tx + cxOff - 4 + s * 8 + wob, ty - 62, tx + cxOff - 4 + s * 8 - wob * 0.6, ty - 84);
          ctx.stroke();
        }
      }
      // Hand under tray
      ctx.fillStyle = skinLit;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(tx - 16, ty + 18, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Head (taller, angular dignity, white hair)
    ctx.save();
    ctx.translate(0, torsoY - 56);

    ctx.fillStyle = skinLit;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = skinShade;
    if (lightSide === 'left') ctx.fillRect(8, -80, 75, 170);
    else if (lightSide === 'top') ctx.fillRect(-75, 14, 150, 80);
    else if (lightSide === 'right') ctx.fillRect(-83, -80, 75, 170);
    else ctx.fillRect(-80, -80, 160, 170);

    // White hair swept neatly back
    ctx.fillStyle = hairCol;
    ctx.beginPath();
    ctx.ellipse(0, -48, 66, 42, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(64, -10);
    ctx.quadraticCurveTo(0, -34, -64, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hairShade;
    ctx.fillRect(10, -90, 62, 72);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 68, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (pose !== 'walk_away') {
      const eyeY = -4;
      const drawEye = (ex) => {
        if (blink > 0.5) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(ex - 10, eyeY);
          ctx.lineTo(ex + 10, eyeY);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FFFDF8';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.ellipse(ex, eyeY, 11, 11.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(ex, eyeY, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF9E8';
          ctx.beginPath();
          ctx.arc(ex - 2, eyeY - 2.5, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawEye(-21);
      drawEye(21);

      // Calm horizontal white brows
      ctx.strokeStyle = '#9EA6B2';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-33, eyeY - 17);
      ctx.lineTo(-10, eyeY - 17);
      ctx.moveTo(10, eyeY - 17);
      ctx.lineTo(33, eyeY - 17);
      ctx.stroke();

      // Mouth (dry wry warmth)
      const my = 32;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      const mo = Math.min(1, Math.max(0, mouthOpen));
      if (mo > 0.14) {
        ctx.fillStyle = '#6E2B2B';
        ctx.beginPath();
        ctx.ellipse(0, my, 11 + mo * 5, 4 + mo * 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (expr === 'wry_warm') {
        ctx.beginPath();
        ctx.moveTo(-14, my + 1);
        ctx.quadraticCurveTo(2, my + 7, 15, my - 3);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-13, my);
        ctx.lineTo(13, my - 1);
        ctx.stroke();
      }
    }

    ctx.restore();
    ctx.restore();
  }

  window.EmptyChairRahman = { drawRahman };
})();
