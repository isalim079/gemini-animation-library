// Mother (60s) — Painterly 2D Gouache Character Rig (Let's Eat Style Study Upgrade)
// Soft plum-brown contour (#26232B), warm/cool cel-gouache gradients, subtle cheek warmth,
// silver hair strands in neat bun, faded teal cotton sari with woven folds, gold bangles, reading glasses on cord.
(function () {
  const INK = '#26232B';

  function drawMother(ctx, opts = {}) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const {
      pose = 'stand', // stand | sit | reach_chair | set_plate | doorway
      expr = 'calm', // calm | hopeful | quiet_ache | listening | warm_laugh | dignity
      lightSide = 'left', // left | split | right | back
      mouthOpen = 0,
      blink = 0,
      facing = 1,
      armReach = 0,
      headTilt = 0,
    } = opts;

    const cx = W * 0.5;
    const baseY = H * 0.94;
    const scale = H / 960;
    ctx.translate(cx, baseY);
    ctx.scale(scale * facing, scale);

    const lw = 5.5;
    const sitDrop = pose === 'sit' ? 92 : 0;
    const torsoY = -362 + sitDrop;

    // Painterly gradients motivated by lightSide (0MX_fJAhmEE warm #DECCB3/#C28E69 vs cool #26232B/#798396)
    const makeSkinGrad = (x0, x1) => {
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      if (lightSide === 'split') {
        g.addColorStop(0.0, '#A8B8CE'); // cool storm/phone side
        g.addColorStop(0.48, '#D8A37C');
        g.addColorStop(1.0, '#E8BA8E'); // warm hearth side
      } else if (lightSide === 'right') {
        g.addColorStop(0.0, '#9E6848');
        g.addColorStop(0.55, '#D89E74');
        g.addColorStop(1.0, '#F0C59B');
      } else {
        g.addColorStop(0.0, '#F2C69B');
        g.addColorStop(0.52, '#DC9F74');
        g.addColorStop(1.0, '#9A6345');
      }
      return g;
    };

    const makeSariGrad = (x0, x1) => {
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      if (lightSide === 'right') {
        g.addColorStop(0.0, '#213D42');
        g.addColorStop(0.55, '#3B6F74');
        g.addColorStop(1.0, '#5A9396');
      } else {
        g.addColorStop(0.0, '#599194');
        g.addColorStop(0.55, '#3A6B70');
        g.addColorStop(1.0, '#1F3B40');
      }
      return g;
    };

    const rimCol = lightSide === 'split' ? 'rgba(180,210,242,0.72)' : 'rgba(255,224,174,0.78)';
    const skinGrad = makeSkinGrad(-65, 65);
    const sariGrad = makeSariGrad(-75, 75);

    // Subtle soft drop shadow under body
    if (pose !== 'sit') {
      ctx.fillStyle = 'rgba(20, 16, 22, 0.35)';
      ctx.beginPath();
      ctx.ellipse(6, -6, 62, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sari lower drape with painterly vertical folds
    ctx.fillStyle = sariGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-66, torsoY + 138);
    ctx.quadraticCurveTo(-80, -45, -62, -16);
    ctx.lineTo(62, -16);
    ctx.quadraticCurveTo(80, -45, 66, torsoY + 138);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Soft woven folds
    ctx.strokeStyle = 'rgba(26, 36, 42, 0.25)';
    ctx.lineWidth = 5;
    for (const fx of [-32, -8, 18, 42]) {
      ctx.beginPath();
      ctx.moveTo(fx, torsoY + 140);
      ctx.quadraticCurveTo(fx - 6, -70, fx + 4, -14);
      ctx.stroke();
    }
    // Warm gold zari border at hem
    ctx.fillStyle = '#D6AA5E';
    ctx.fillRect(-85, -34, 170, 11);
    ctx.fillStyle = 'rgba(255,240,205,0.45)';
    ctx.fillRect(-85, -34, 170, 3);
    ctx.restore();
    ctx.stroke();

    // Torso (blouse + soft diagonal sari pallu)
    ctx.fillStyle = sariGrad;
    ctx.beginPath();
    ctx.roundRect(-66, torsoY, 132, 166, 36);
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Diagonal pallu highlight fold
    ctx.fillStyle = 'rgba(222, 204, 179, 0.14)';
    ctx.beginPath();
    ctx.moveTo(-66, torsoY);
    ctx.lineTo(-10, torsoY);
    ctx.lineTo(66, torsoY + 150);
    ctx.lineTo(24, torsoY + 166);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#D9AE62';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-56, torsoY + 6);
    ctx.lineTo(56, torsoY + 152);
    ctx.stroke();
    // Warm shoulder rim light
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (lightSide === 'right') {
      ctx.moveTo(46, torsoY + 4);
      ctx.quadraticCurveTo(64, torsoY + 26, 63, torsoY + 95);
    } else {
      ctx.moveTo(-46, torsoY + 4);
      ctx.quadraticCurveTo(-64, torsoY + 26, -63, torsoY + 95);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.roundRect(-66, torsoY, 132, 166, 36);
    ctx.stroke();

    // Reading glasses hanging on delicate cord
    ctx.strokeStyle = '#332826';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, torsoY + 4);
    ctx.quadraticCurveTo(-18, torsoY + 62, -14, torsoY + 76);
    ctx.moveTo(22, torsoY + 4);
    ctx.quadraticCurveTo(18, torsoY + 62, 14, torsoY + 76);
    ctx.stroke();
    ctx.strokeStyle = '#4A3830';
    ctx.fillStyle = 'rgba(255, 240, 210, 0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-24, torsoY + 74, 20, 13, 5);
    ctx.roundRect(4, torsoY + 74, 20, 13, 5);
    ctx.fill();
    ctx.stroke();

    // Painterly arms + thin gold bangles
    const drawArm = (side, reach) => {
      const sx = side * 62;
      const sy = torsoY + 28;
      const ex = side * (72 + reach * 68);
      const ey = torsoY + 126 - reach * 48;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 25;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(side * (78 + reach * 22), torsoY + 78, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = side < 0 ? '#E4B186' : '#B87E5A';
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(side * (78 + reach * 22), torsoY + 78, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = side < 0 ? '#4B8286' : '#294D52';
      ctx.lineWidth = 19;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + side * 8, sy + 36);
      ctx.stroke();

      // Thin gold bangles catching key light
      ctx.strokeStyle = '#F7CA6A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - side * 12, ey - 10);
      ctx.lineTo(ex + side * 4, ey - 16);
      ctx.moveTo(ex - side * 15, ey - 16);
      ctx.lineTo(ex + side * 1, ey - 22);
      ctx.stroke();

      ctx.fillStyle = side < 0 ? '#E8B68A' : '#BD8460';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(ex, ey, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    const rLeft = pose === 'set_plate' ? 0.55 : (pose === 'doorway' ? 0.25 : 0);
    const rRight = pose === 'reach_chair' ? Math.max(0.8, armReach) : (pose === 'set_plate' ? 0.72 : armReach);
    drawArm(-1, rLeft);
    drawArm(1, rRight);

    // Head + painterly silver bun
    ctx.save();
    ctx.translate(0, torsoY - 54);
    ctx.rotate(headTilt);

    // Neck shadow
    ctx.fillStyle = '#9C6648';
    ctx.beginPath();
    ctx.roundRect(-18, 42, 36, 26, 8);
    ctx.fill();

    // Silver bun behind head with subtle strand highlights
    const bunGrad = ctx.createRadialGradient(-52, -56, 6, -44, -46, 34);
    bunGrad.addColorStop(0, '#EDF0F5');
    bunGrad.addColorStop(0.6, '#BAC2CE');
    bunGrad.addColorStop(1, '#78808E');
    ctx.fillStyle = bunGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(-44, -46, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = '#E8B68A';
    ctx.beginPath(); ctx.arc(-62, 4, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B87E5A';
    ctx.beginPath(); ctx.arc(62, 4, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Head oval with painterly warm/cool skin gradient + cheek blush
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 68, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Soft subsurface-style cheek warmth (Let's Eat signature!)
    const blushL = ctx.createRadialGradient(-30, 18, 2, -30, 18, 24);
    blushL.addColorStop(0, 'rgba(220, 122, 95, 0.28)');
    blushL.addColorStop(1, 'rgba(220, 122, 95, 0)');
    ctx.fillStyle = blushL;
    ctx.fillRect(-58, -6, 56, 50);
    const blushR = ctx.createRadialGradient(30, 18, 2, 30, 18, 24);
    blushR.addColorStop(0, 'rgba(205, 110, 88, 0.20)');
    blushR.addColorStop(1, 'rgba(205, 110, 88, 0)');
    ctx.fillStyle = blushR;
    ctx.fillRect(4, -6, 56, 50);

    // Silver hair with soft gradient & parted strands
    const hairGrad = ctx.createLinearGradient(-64, -70, 64, -10);
    hairGrad.addColorStop(0, '#F0F2F6');
    hairGrad.addColorStop(0.55, '#C8CFD8');
    hairGrad.addColorStop(1, '#7D8594');
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.ellipse(0, -48, 68, 42, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(66, -12);
    ctx.quadraticCurveTo(22, -32, 0, -24);
    ctx.quadraticCurveTo(-24, -32, -66, -12);
    ctx.closePath();
    ctx.fill();

    // Warm rim highlight on lit edge of head
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (lightSide === 'right') {
      ctx.arc(0, 0, 60, -0.9, 0.8);
    } else {
      ctx.arc(0, 0, 60, Math.PI - 0.8, Math.PI + 0.9);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 68, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Delicate kindness lines
    ctx.strokeStyle = 'rgba(85, 52, 40, 0.22)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, -28);
    ctx.quadraticCurveTo(0, -31, 16, -28);
    ctx.stroke();

    // Expressive eyes with warm iris & twin catchlights
    const eyeY = -2;
    const drawEye = (ex) => {
      if (blink > 0.5) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(ex - 11, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + 5, ex + 11, eyeY);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFDF8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 12.5, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Warm dark-brown iris
        ctx.fillStyle = '#3B251E';
        ctx.beginPath();
        ctx.arc(ex + (expr === 'listening' ? 2 : 0), eyeY + (expr === 'quiet_ache' ? 2 : 0), 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#181012';
        ctx.beginPath();
        ctx.arc(ex + (expr === 'listening' ? 2 : 0), eyeY + (expr === 'quiet_ache' ? 2 : 0), 4.0, 0, Math.PI * 2);
        ctx.fill();
        // Twin warm catchlights
        ctx.fillStyle = '#FFF9E8';
        ctx.beginPath();
        ctx.arc(ex - 2.6, eyeY - 3.2, 2.6, 0, Math.PI * 2);
        ctx.arc(ex + 2.5, eyeY + 2.6, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawEye(-23);
    drawEye(23);

    // Brows
    ctx.strokeStyle = '#737A86';
    ctx.lineWidth = 5;
    const bTilt = expr === 'quiet_ache' ? 5 : (expr === 'hopeful' || expr === 'warm_laugh' ? -4 : 0);
    ctx.beginPath();
    ctx.moveTo(-36, eyeY - 19 + bTilt);
    ctx.quadraticCurveTo(-23, eyeY - 24 - bTilt * 0.4, -11, eyeY - 19 - bTilt * 0.5);
    ctx.moveTo(11, eyeY - 19 - bTilt * 0.5);
    ctx.quadraticCurveTo(23, eyeY - 24 - bTilt * 0.4, 36, eyeY - 19 + bTilt);
    ctx.stroke();

    // Mouth
    const my = 32;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    const mo = Math.min(1, Math.max(0, mouthOpen));
    if (mo > 0.14) {
      ctx.fillStyle = '#7D3333';
      ctx.beginPath();
      ctx.ellipse(0, my, 12 + mo * 6, 4 + mo * 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'hopeful' || expr === 'warm_laugh' || expr === 'dignity') {
      const smileDepth = expr === 'warm_laugh' ? 11.5 : 7.5;
      ctx.beginPath();
      ctx.moveTo(-16, my - 2);
      ctx.quadraticCurveTo(0, my + smileDepth, 16, my - 2);
      ctx.stroke();
    } else if (expr === 'quiet_ache') {
      ctx.beginPath();
      ctx.moveTo(-13, my + 2);
      ctx.quadraticCurveTo(0, my - 2, 13, my + 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-13, my);
      ctx.quadraticCurveTo(0, my + 3, 13, my);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  window.EmptyChairMother = { drawMother };
})();
