/**
 * Hero Props & Close-Up Insert Drawings for Big Brother 990 (Father's Shoes)
 * - HERO PROP 1: Father's old brown shoes (worn thin sole, visible stitching on left toe)
 * - HERO PROP 2: New shiny brown shoes + price tag (Shot 5)
 * - HERO PROP 3: New clean navy-blue school bag + price tag (Shots 6, 8, 11)
 * - Home props: steel glass with window reflection, plate+egg, folded newspaper, wall clock (stopped at 6:10)
 */
(function (global) {
  const P = {
    ink: '#1C120F',
    shoe: '#5C3B24',
    shoeDark: '#362113',
    newShoe: '#8A522B',
    newShoeHi: '#D8A373',
    navyBag: '#224477',
    navyDark: '#122442',
    cream: '#FFF2E4',
    skin: '#FFC08A',
    skinShade: '#D98954',
    samSkin: '#F7BD8A',
    steel: '#C9D2DC',
    steelDark: '#697585',
    paper: '#F4EDE2',
    money: '#6D8A68',
  };

  function drawHeroShoesCU(ctx, w, h, opts = {}) {
    const {
      polished = false,
      dirty = false,
      moonlight = false,
      polishingPhase = 0, // >0 shows Sam's hands + cloth rubbing left shoe (Shot 9)
      fatherTouch = false, // Shot 10 father's finger passing over shoe
    } = opts;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.62);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawOne = (ox, oy, isLeft) => {
      ctx.save();
      ctx.translate(ox, oy);
      // Soft contact shadow on cement
      ctx.fillStyle = 'rgba(16, 14, 18, 0.45)';
      ctx.beginPath();
      ctx.ellipse(6, 52, 145, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Worn thin sole
      ctx.fillStyle = '#221611';
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-130, 32, 275, 22, 8);
      ctx.fill();
      ctx.stroke();

      // Upper leather
      ctx.fillStyle = dirty ? '#4A3323' : P.shoe;
      ctx.beginPath();
      ctx.moveTo(-125, 34);
      ctx.lineTo(-118, -52);
      ctx.quadraticCurveTo(-55, -72, 10, -40);
      ctx.quadraticCurveTo(95, -24, 138, 12);
      ctx.quadraticCurveTo(148, 30, 135, 36);
      ctx.closePath();
      ctx.fill();

      // Shaded inner/bottom curve
      ctx.save();
      ctx.clip();
      ctx.fillStyle = P.shoeDark;
      ctx.fillRect(-135, 4, 290, 38);
      if (dirty) {
        // Muddy / wet glossy patches (Shot 4)
        ctx.fillStyle = 'rgba(38, 28, 18, 0.72)';
        ctx.beginPath();
        ctx.ellipse(45, 16, 55, 18, 0.1, 0, Math.PI * 2);
        ctx.ellipse(-65, 22, 42, 14, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(220, 235, 245, 0.28)';
        ctx.beginPath();
        ctx.ellipse(50, 12, 26, 6, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.stroke();

      // Polished highlight (silver in moonlight Shot 9, warm gold in morning Shot 10)
      if (polished || moonlight) {
        ctx.fillStyle = moonlight ? 'rgba(210, 228, 255, 0.55)' : 'rgba(255, 240, 195, 0.75)';
        ctx.beginPath();
        ctx.ellipse(68, -4, 48, 13, -0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Laces
      ctx.strokeStyle = '#1E1410';
      ctx.lineWidth = 6;
      for (let i = 0; i < 4; i++) {
        const lx = -48 + i * 24;
        ctx.beginPath();
        ctx.moveTo(lx, -42 + i * 4);
        ctx.lineTo(lx + 16, -16 + i * 4);
        ctx.stroke();
      }

      // HERO TEAR + STITCHING ON LEFT TOE (consistent in every shot!)
      if (isLeft) {
        ctx.strokeStyle = '#1A110C';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(64, 6);
        ctx.quadraticCurveTo(96, 12, 124, 18);
        ctx.stroke();
        ctx.strokeStyle = '#E6D6BE';
        ctx.lineWidth = 4.2;
        for (let i = 0; i < 5; i++) {
          const sx = 70 + i * 12;
          const sy = 8 + i * 2.4;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 8);
          ctx.lineTo(sx - 4, sy + 9);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    drawOne(-145, -15, true);
    drawOne(155, 25, false);

    // Shot 9: Sam's small hands + polishing cloth rubbing the left shoe
    if (polishingPhase > 0.01) {
      const rx = -110 + Math.sin(polishingPhase * 5.0) * 44;
      const ry = -38 + Math.cos(polishingPhase * 5.0) * 10;
      ctx.save();
      ctx.translate(rx, ry);
      // Folded polishing cloth (pale in moonlight band)
      ctx.fillStyle = '#D9E2EC';
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 42, 16);
      ctx.fill();
      ctx.stroke();
      // Sam's small fingers over cloth
      ctx.fillStyle = P.samSkin;
      ctx.beginPath();
      ctx.ellipse(0, -14, 38, 22, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Shot 10: Father's rough hand passing gently over the polished toe
    if (fatherTouch) {
      ctx.save();
      ctx.translate(-80, -60);
      ctx.fillStyle = P.skin;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-34, -36, 86, 42, 18);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // HERO PROP 2: New shiny brown shoes + white price tag on glass shop counter (Shot 5)
  function drawShopShoesCU(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.58);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (const [ox, oy] of [[-120, -10], [115, 18]]) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillStyle = '#2A180D';
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.roundRect(-110, 26, 235, 24, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = P.newShoe;
      ctx.beginPath();
      ctx.moveTo(-105, 28);
      ctx.lineTo(-98, -48);
      ctx.quadraticCurveTo(-30, -64, 24, -32);
      ctx.quadraticCurveTo(95, -18, 122, 14);
      ctx.quadraticCurveTo(128, 28, 115, 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cool tube-light specular shine on toe cap
      ctx.fillStyle = 'rgba(240, 248, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(58, -6, 44, 11, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // White price tag hanging off right shoe
    ctx.save();
    ctx.translate(225, -24);
    ctx.rotate(0.18);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-36, -24, 96, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = P.ink;
    ctx.font = '900 28px Nunito, sans-serif';
    ctx.fillText('$$$', -16, 12);
    ctx.restore();

    ctx.restore();
  }

  // HERO PROP 3: Clean navy-blue school bag with price tag
  function drawNewBag(ctx, w, h, withTag = true) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.55);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Shadow under base
    ctx.fillStyle = 'rgba(16, 20, 32, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 140, 155, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main navy body
    ctx.fillStyle = P.navyBag;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.roundRect(-135, -135, 270, 275, 42);
    ctx.fill();

    // Shaded side & lower pocket
    ctx.fillStyle = P.navyDark;
    ctx.beginPath();
    ctx.roundRect(-108, 12, 216, 108, 22);
    ctx.fill();
    ctx.stroke();

    // Top flap + clean highlight edge
    ctx.fillStyle = '#2B538F';
    ctx.beginPath();
    ctx.roundRect(-135, -135, 270, 96, 38);
    ctx.fill();
    ctx.stroke();

    // Top handle
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, -135, 42, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = P.navyBag;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Crisp white price tag (Shots 6 & 8)
    if (withTag) {
      ctx.save();
      ctx.translate(128, -82);
      ctx.rotate(0.25);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.roundRect(-24, -18, 64, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Shot 6 Peak Decision CU: Father's hands counting banknotes on counter beside the new navy bag
  function drawHandsMoneyCU(ctx, w, h, countPhase = 0) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.56);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Cast shadow of hands across counter
    ctx.fillStyle = 'rgba(24, 18, 14, 0.35)';
    ctx.beginPath();
    ctx.ellipse(20, 90, 210, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stack of worn banknotes fanned slightly
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(-35 + i * 24, -10 + Math.sin(countPhase * 3 + i) * 6);
      ctx.rotate(-0.12 + i * 0.09);
      ctx.fillStyle = i % 2 === 0 ? P.money : '#9B8767';
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.roundRect(-75, -38, 150, 76, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,235,0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(-60, -24, 120, 48);
      ctx.restore();
    }

    // Father's two rough warm-lit hands holding & counting notes
    for (const [hx, hy, ang] of [[-125, 36, -0.2], [115, 28, 0.22]]) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      ctx.fillStyle = P.skin;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.roundRect(-62, -34, 124, 68, 28);
      ctx.fill();
      ctx.stroke();
      // Cream shirt cuff edge
      ctx.fillStyle = P.cream;
      ctx.beginPath();
      ctx.roundRect(hx < 0 ? -98 : 42, -40, 52, 80, 12);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Table props: steel glass with window reflection + plate with egg + folded newspaper (Shots 2 & 11)
  function drawTableProps(ctx, w, h, hasEgg = false) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Folded newspaper left
    ctx.fillStyle = P.paper;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(36, 130, 195, 76, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8C8478';
    ctx.lineWidth = 4;
    for (const ny of [152, 168, 184]) {
      ctx.beginPath(); ctx.moveTo(56, ny); ctx.lineTo(205, ny); ctx.stroke();
    }

    // Steel glass (bright vertical window reflection on left curve, dark right curve)
    ctx.save();
    ctx.translate(310, 132);
    ctx.fillStyle = P.steel;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-26, -54); ctx.lineTo(26, -54); ctx.lineTo(20, 48); ctx.lineTo(-20, 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.steelDark;
    ctx.fillRect(2, -52, 20, 98);
    // Bright vertical window reflection on left curve
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-18, -46, 8, 84);
    ctx.stroke();
    ctx.restore();

    // Plate + optional egg on Sam's right side
    ctx.save();
    ctx.translate(520, 174);
    ctx.fillStyle = '#E8E3DC';
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 95, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (hasEgg) {
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.ellipse(-6, -4, 34, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F4B400';
      ctx.beginPath();
      ctx.ellipse(-4, -6, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  // Wall clock stopped at 6:10 (motif)
  function drawWallClock(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.fillStyle = '#F2ECE0';
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.lineWidth = i % 3 === 0 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 74, Math.sin(a) * 74);
      ctx.lineTo(Math.cos(a) * 86, Math.sin(a) * 86);
      ctx.stroke();
    }
    // Hands stopped at 6:10 (hour hand down at 6, minute hand at 2)
    ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, 52); ctx.stroke(); // 6
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(54, -32); ctx.stroke(); // 10 min
    // Subtle pale highlight on clock glass
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 74, -2.5, -1.5);
    ctx.stroke();
    ctx.restore();
  }

  global.BBProps = {
    drawHeroShoesCU,
    drawShopShoesCU,
    drawNewBag,
    drawHandsMoneyCU,
    drawTableProps,
    drawWallClock,
  };
})(window);
