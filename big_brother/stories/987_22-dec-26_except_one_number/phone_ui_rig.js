/**
 * Big Brother (@bigBrother079) — Generic Smartphone Screen UI Renderer (§14)
 * Strictly NO brand UI, carrier names, logos, or emoji.
 * Dad's contact avatar: hand resting on steering wheel (NO face).
 */
(function (global) {
  function drawSteeringAvatar(ctx, cx, cy, r, warm = false) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = warm ? '#3A2E24' : '#1E2A3A';
    ctx.fill();
    ctx.clip();

    // Warm sunlit dashboard haze
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, 4, cx, cy, r);
    g.addColorStop(0, warm ? '#A87C4F' : '#4C647E');
    g.addColorStop(1, '#141923');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Steering wheel rim arc (no face!)
    ctx.strokeStyle = '#141214';
    ctx.lineWidth = r * 0.20;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.55, r * 0.82, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Older father's warm hand resting on top of wheel
    ctx.fillStyle = '#D99E72';
    ctx.strokeStyle = '#1C120F';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.08, cy - r * 0.16, r * 0.34, r * 0.22, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fingers curled over wheel
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + r * 0.08 + i * r * 0.14, cy - r * 0.04, r * 0.08, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = warm ? '#FFB866' : '#6A89AD';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawHouseIcon(ctx, cx, cy, size, glow = 1.0) {
    ctx.save();
    ctx.translate(cx, cy);
    // Soft amber halo
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 1.6);
    g.addColorStop(0, `rgba(255, 188, 92, ${0.48 * glow})`);
    g.addColorStop(1, 'rgba(255, 188, 92, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // House silhouette
    ctx.fillStyle = '#FFB85C';
    ctx.strokeStyle = '#1C120F';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.72);
    ctx.lineTo(size * 0.78, -size * 0.06);
    ctx.lineTo(size * 0.56, -size * 0.06);
    ctx.lineTo(size * 0.56, size * 0.66);
    ctx.lineTo(-size * 0.56, size * 0.66);
    ctx.lineTo(-size * 0.56, -size * 0.06);
    ctx.lineTo(-size * 0.78, -size * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm lit doorway inside house
    ctx.fillStyle = '#FFF2D6';
    ctx.beginPath();
    ctx.roundRect(-size * 0.16, size * 0.14, size * 0.32, size * 0.52, [8, 8, 0, 0]);
    ctx.fill();
    ctx.restore();
  }

  function drawPhoneScreen(ctx, W, H, opts = {}) {
    const {
      mode = 'delete_dialog', // delete_dialog | sweep_apps | sweep_photos | sweep_chat | contacts_only | rename_home | almost_call | pillow_home
      dim = 0.0,              // 0..1 auto-dim
      waveAmp = 0.0,          // voicemail waveform amplitude
      tearDrop = 0.0,         // 0..1 tear sitting on Delete button
      cancelPress = 0.0,      // 0..1 highlight on Cancel
      typedChars = 0,         // 0..4 ("Home")
      warmth = 0.0,           // 0..1 blue -> amber shift
      reflectionAlpha = 0.0,  // faint eye reflection on dark glass
      timeStr = '2:14',
      t = 0,
    } = opts;

    ctx.save();
    // Base dark screen background (shifts subtly warm as warmth -> 1)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (warmth > 0.05) {
      bgGrad.addColorStop(0, '#1B191C');
      bgGrad.addColorStop(1, '#261D17');
    } else {
      bgGrad.addColorStop(0, '#0F1521');
      bgGrad.addColorStop(1, '#162133');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle top clock bar (no carrier logos!)
    ctx.fillStyle = 'rgba(232, 238, 248, 0.72)';
    ctx.font = '800 32px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(timeStr, W / 2, 54);

    if (mode === 'delete_dialog') {
      // Background dimmed contact header
      drawSteeringAvatar(ctx, W / 2, 250, 74, false);
      ctx.fillStyle = '#E8EEF8';
      ctx.font = '900 54px Nunito, sans-serif';
      ctx.fillText('Dad', W / 2, 370);

      // Voicemail pill playing at top if waveAmp > 0.02
      if (waveAmp > 0.02) {
        ctx.fillStyle = 'rgba(30, 44, 66, 0.92)';
        ctx.strokeStyle = '#527AA8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(110, 424, W - 220, 88, 24);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#8CC2FF';
        ctx.font = '800 24px Nunito, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('VOICEMAIL', 142, 468);
        // Animated bars
        for (let i = 0; i < 16; i++) {
          const bh = 10 + Math.abs(Math.sin(t * 9 + i * 0.8)) * 34 * waveAmp;
          ctx.fillStyle = '#9AD0FF';
          ctx.fillRect(306 + i * 16, 468 - bh / 2, 8, bh);
        }
        ctx.textAlign = 'center';
      }

      // Modal Dialog Card: DELETE CONTACT
      ctx.fillStyle = '#1B2538';
      ctx.strokeStyle = '#384D6E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(68, 570, W - 136, 440, 38);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F2F6FC';
      ctx.font = '900 42px Nunito, sans-serif';
      ctx.fillText('DELETE CONTACT?', W / 2, 656);

      ctx.fillStyle = '#9BAAC2';
      ctx.font = '800 32px Nunito, sans-serif';
      ctx.fillText('Dad', W / 2, 718);

      // Red DELETE button
      ctx.fillStyle = '#C93838';
      ctx.beginPath();
      ctx.roundRect(112, 774, W - 224, 94, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 38px Nunito, sans-serif';
      ctx.fillText('Delete', W / 2, 822);

      // Tear droplet refracting the red Delete button (S5!)
      if (tearDrop > 0.05) {
        ctx.save();
        const tx = W / 2 + 12, ty = 820, tr = 34 * tearDrop;
        const tg = ctx.createRadialGradient(tx - 8, ty - 8, 3, tx, ty, tr);
        tg.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        tg.addColorStop(0.35, 'rgba(255, 130, 130, 0.55)');
        tg.addColorStop(0.85, 'rgba(180, 35, 35, 0.45)');
        tg.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, ty, tr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // Cancel button
      ctx.fillStyle = cancelPress > 0.1 ? '#3A4F70' : '#26344C';
      ctx.beginPath();
      ctx.roundRect(112, 890, W - 224, 86, 24);
      ctx.fill();
      ctx.fillStyle = '#DDE6F4';
      ctx.font = '800 36px Nunito, sans-serif';
      ctx.fillText('Cancel', W / 2, 934);
    } else if (mode === 'sweep_apps') {
      ctx.fillStyle = '#DCE6F5';
      ctx.font = '900 38px Nunito, sans-serif';
      ctx.fillText('RECENT ITEMS', W / 2, 150);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i === 0 ? '#27354E' : '#1B2538';
        ctx.beginPath();
        ctx.roundRect(72, 220 + i * 168, W - 144, 136, 26);
        ctx.fill();
        ctx.fillStyle = '#7F93B0';
        ctx.fillRect(112, 264 + i * 168, 220, 22);
        ctx.fillStyle = '#4B5E7A';
        ctx.fillRect(112, 304 + i * 168, 320, 16);
        ctx.fillStyle = '#C93838';
        ctx.beginPath();
        ctx.roundRect(W - 210, 262 + i * 168, 108, 52, 14);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = '800 24px Nunito, sans-serif';
        ctx.fillText('Clear', W - 156, 289 + i * 168);
      }
    } else if (mode === 'sweep_photos') {
      ctx.fillStyle = '#DCE6F5';
      ctx.font = '900 38px Nunito, sans-serif';
      ctx.fillText('GALLERY — 0 ITEMS', W / 2, 150);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = 'rgba(34, 46, 68, 0.55)';
          ctx.strokeStyle = 'rgba(84, 106, 138, 0.35)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(74 + c * 198, 230 + r * 210, 174, 184, 20);
          ctx.fill();
          ctx.stroke();
        }
      }
    } else if (mode === 'sweep_chat') {
      ctx.fillStyle = '#DCE6F5';
      ctx.font = '900 40px Nunito, sans-serif';
      ctx.fillText('Dad', W / 2, 146);
      // Last message bubble from Dad
      ctx.fillStyle = '#24354F';
      ctx.strokeStyle = '#4A6B96';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(74, 460, 480, 136, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2F6FC';
      ctx.font = '800 34px Nunito, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Did you eat something?', 110, 524);
      ctx.fillStyle = '#8FA6C4';
      ctx.font = '700 24px Nunito, sans-serif';
      ctx.fillText('Read', 110, 566);
      ctx.textAlign = 'center';
    } else if (mode === 'contacts_only') {
      ctx.fillStyle = '#9BAAC2';
      ctx.font = '900 34px Nunito, sans-serif';
      ctx.fillText('CONTACTS (1)', W / 2, 160);

      // Single remaining contact row: Dad
      ctx.fillStyle = '#1E2A40';
      ctx.strokeStyle = '#3E557A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(68, 360, W - 136, 152, 30);
      ctx.fill();
      ctx.stroke();

      drawSteeringAvatar(ctx, 154, 436, 48, false);
      ctx.fillStyle = '#F2F6FC';
      ctx.font = '900 44px Nunito, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Dad', 230, 424);
      ctx.fillStyle = '#8EA3C0';
      ctx.font = '700 26px Nunito, sans-serif';
      ctx.fillText('1 saved voicemail', 230, 468);
      ctx.textAlign = 'center';
    } else if (mode === 'rename_home' || mode === 'almost_call' || mode === 'pillow_home') {
      const suffix = 'Home'.slice(0, typedChars);
      const isSaved = typedChars >= 4;

      // Warm amber radiance behind contact card
      const amb = ctx.createRadialGradient(W / 2, 360, 20, W / 2, 360, 380);
      amb.addColorStop(0, `rgba(255, 184, 92, ${0.32 * warmth})`);
      amb.addColorStop(1, 'rgba(255, 184, 92, 0)');
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, W, H);

      drawSteeringAvatar(ctx, W / 2, 260, 82, isSaved);

      if (isSaved) {
        drawHouseIcon(ctx, W / 2 + 66, 314, 30, warmth);
      }

      // Contact Name field: "Dad — Home"
      ctx.fillStyle = isSaved ? '#2A221A' : '#1E283A';
      ctx.strokeStyle = isSaved ? '#FFB85C' : '#58769E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(78, 396, W - 156, 114, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF6E8';
      ctx.font = '900 46px Nunito, sans-serif';
      const label = suffix ? `Dad — ${suffix}` : 'Dad — ';
      ctx.fillText(label, W / 2, 454);

      if (mode === 'rename_home') {
        // Generic minimalist keyboard block at bottom
        ctx.fillStyle = '#151B28';
        ctx.fillRect(24, 680, W - 48, 390);
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
        for (let r = 0; r < rows.length; r++) {
          const str = rows[r];
          const kw = 58, gap = 8;
          const total = str.length * (kw + gap) - gap;
          let kx = (W - total) / 2;
          for (const ch of str) {
            const active = (typedChars === 1 && ch === 'H') || (typedChars === 2 && ch === 'O') || (typedChars === 3 && ch === 'M') || (typedChars === 4 && ch === 'E');
            ctx.fillStyle = active ? '#FFB85C' : '#283244';
            ctx.beginPath();
            ctx.roundRect(kx, 710 + r * 92, kw, 72, 12);
            ctx.fill();
            ctx.fillStyle = active ? '#181412' : '#DCE4F0';
            ctx.font = '800 30px Nunito, sans-serif';
            ctx.fillText(ch, kx + kw / 2, 748 + r * 92);
            kx += kw + gap;
          }
        }
      } else {
        // Warm Call button (S9 Almost Call & S10 Pillow Home)
        ctx.fillStyle = '#2E7D5B';
        ctx.beginPath();
        ctx.roundRect(140, 610, W - 280, 96, 48);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 38px Nunito, sans-serif';
        ctx.fillText('Call', W / 2, 660);

        ctx.fillStyle = 'rgba(255, 224, 178, 0.72)';
        ctx.font = '800 28px Nunito, sans-serif';
        ctx.fillText('1 saved voicemail', W / 2, 768);
      }
    }

    // Auto-dim overlay (S4)
    if (dim > 0.01) {
      ctx.fillStyle = `rgba(6, 8, 14, ${0.78 * dim})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle glass reflection + faint eyes reflection when dimmed (S4)
    if (reflectionAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = reflectionAlpha * 0.24;
      ctx.fillStyle = '#B8D4F4';
      ctx.beginPath();
      ctx.ellipse(W * 0.42, H * 0.42, 22, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(W * 0.58, H * 0.42, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle diagonal glass specular streak (kept off text!)
    const streak = ctx.createLinearGradient(0, 0, W, H * 0.5);
    streak.addColorStop(0.0, 'rgba(255,255,255,0.06)');
    streak.addColorStop(0.35, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  global.BigBrotherPhoneUI = { drawPhoneScreen, drawHouseIcon };
})(window);
