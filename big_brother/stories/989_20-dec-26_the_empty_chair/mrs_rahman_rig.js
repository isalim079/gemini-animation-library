// Mrs. Rahman (70s widow next door) — Painterly 2D Gouache Rig (Let's Eat Style Study Upgrade)
// Taller, soft white hair, textured cream shawl (#D2C2AE/#EFE7D6) over deep plum-slate dress (#26232B),
// wooden cane, tray with two steaming tea cups catching gold porch rim light.
(function () {
  const INK = '#26232B';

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
      facing = -1,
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
      ctx.fillStyle = '#1E181B';
      ctx.strokeStyle = 'rgba(255, 215, 148, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -455, 56, 0, Math.PI * 2);
      ctx.roundRect(-64, -390, 128, 360, 32);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    const lw = 5.5;
    const sitDrop = pose === 'sit' ? 90 : 0;
    const torsoY = -395 + sitDrop;

    const skinGrad = ctx.createLinearGradient(-60, 0, 60, 0);
    if (lightSide === 'top') {
      skinGrad.addColorStop(0, '#C89876');
      skinGrad.addColorStop(0.5, '#D8A884');
      skinGrad.addColorStop(1, '#966549');
    } else {
      skinGrad.addColorStop(0, '#EAC098');
      skinGrad.addColorStop(0.55, '#D49E76');
      skinGrad.addColorStop(1, '#986448');
    }

    const shawlGrad = ctx.createLinearGradient(-84, torsoY, 84, torsoY + 190);
    shawlGrad.addColorStop(0, '#F2E9D9');
    shawlGrad.addColorStop(0.55, '#D5C7B2');
    shawlGrad.addColorStop(1, '#968A7B');

    // Dark dress lower
    ctx.fillStyle = '#2A2732';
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

    // Painterly cream shawl with soft drape folds & gold top rim
    ctx.fillStyle = shawlGrad;
    ctx.beginPath();
    ctx.moveTo(-76, torsoY + 16);
    ctx.quadraticCurveTo(0, torsoY - 12, 76, torsoY + 16);
    ctx.lineTo(84, torsoY + 195);
    ctx.quadraticCurveTo(0, torsoY + 216, -84, torsoY + 195);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(80, 68, 58, 0.22)';
    ctx.lineWidth = 4.5;
    for (const fx of [-42, -10, 22, 50]) {
      ctx.beginPath();
      ctx.moveTo(fx, torsoY + 10);
      ctx.quadraticCurveTo(fx - 10, torsoY + 105, fx + 4, torsoY + 205);
      ctx.stroke();
    }
    // Gold porch rim on shoulders
    ctx.strokeStyle = 'rgba(255, 228, 174, 0.78)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-72, torsoY + 18);
    ctx.quadraticCurveTo(0, torsoY - 8, 72, torsoY + 18);
    ctx.stroke();
    if (wetRain) {
      ctx.fillStyle = 'rgba(225, 240, 255, 0.78)';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * 19, torsoY + 26 + (Math.abs(i) % 2) * 14, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();

    // Wooden cane
    if (showCane && pose !== 'sit') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(-92, torsoY + 140);
      ctx.lineTo(-98, -12);
      ctx.moveTo(-110, torsoY + 140);
      ctx.quadraticCurveTo(-92, torsoY + 122, -74, torsoY + 140);
      ctx.stroke();
      ctx.strokeStyle = '#8B5B3A';
      ctx.lineWidth = 8.5;
      ctx.stroke();
    }

    // Steaming tea tray (Shot 6)
    if (holdingTray) {
      const tx = 86;
      const ty = torsoY + 135;
      const trayG = ctx.createLinearGradient(tx - 64, ty, tx + 64, ty);
      trayG.addColorStop(0, '#DCE2EC');
      trayG.addColorStop(0.5, '#A6B0BE');
      trayG.addColorStop(1, '#788292');
      ctx.fillStyle = trayG;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(tx - 64, ty, 128, 16, 6);
      ctx.fill();
      ctx.stroke();
      for (const cxOff of [-28, 28]) {
        ctx.fillStyle = '#F7EFE2';
        ctx.beginPath();
        ctx.roundRect(tx + cxOff - 16, ty - 34, 32, 34, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#804522';
        ctx.fillRect(tx + cxOff - 12, ty - 31, 24, 6);
        ctx.strokeStyle = 'rgba(255, 226, 168, 0.78)';
        ctx.lineWidth = 3.5;
        for (let s = 0; s < 2; s++) {
          const wob = Math.sin(steamPhase * 2.4 + s * 2 + cxOff) * 5.5;
          ctx.beginPath();
          ctx.moveTo(tx + cxOff - 4 + s * 8, ty - 40);
          ctx.quadraticCurveTo(tx + cxOff - 4 + s * 8 + wob, ty - 64, tx + cxOff - 4 + s * 8 - wob * 0.6, ty - 88);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#DDA880';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(tx - 16, ty + 18, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Head (taller, calm dignity, painterly white hair)
    ctx.save();
    ctx.translate(0, torsoY - 56);

    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    const hairG = ctx.createLinearGradient(-64, -70, 64, -10);
    hairG.addColorStop(0, '#F7F8FA');
    hairG.addColorStop(0.6, '#D8DDE6');
    hairG.addColorStop(1, '#9BA3B0');
    ctx.fillStyle = hairG;
    ctx.beginPath();
    ctx.ellipse(0, -48, 66, 42, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(64, -10);
    ctx.quadraticCurveTo(0, -34, -64, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 184, 0.78)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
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
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(ex - 10, eyeY);
          ctx.lineTo(ex + 10, eyeY);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FFFDF8';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(ex, eyeY, 11.5, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#36231C';
          ctx.beginPath();
          ctx.arc(ex, eyeY, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#181012';
          ctx.beginPath();
          ctx.arc(ex, eyeY, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF9E8';
          ctx.beginPath();
          ctx.arc(ex - 2.2, eyeY - 2.6, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawEye(-21);
      drawEye(21);

      ctx.strokeStyle = '#A6AEBA';
      ctx.lineWidth = 4.8;
      ctx.beginPath();
      ctx.moveTo(-33, eyeY - 17);
      ctx.lineTo(-10, eyeY - 17);
      ctx.moveTo(10, eyeY - 17);
      ctx.lineTo(33, eyeY - 17);
      ctx.stroke();

      const my = 32;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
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
        ctx.quadraticCurveTo(2, my + 7.5, 15, my - 3);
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
