// Mother (60s) 2D Drawn Character Rig — Big Brother: The Empty Chair
// Silver hair in neat bun, faded teal cotton sari (#3E7478), thin gold bangles, reading glasses on cord.
(function () {
  const INK = '#1C120F';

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
      facing = 1, // 1 = facing right/front, -1 = facing left
      armReach = 0,
      headTilt = 0,
    } = opts;

    const cx = W * 0.5;
    const baseY = H * 0.94;
    const scale = H / 960;
    ctx.translate(cx, baseY);
    ctx.scale(scale * facing, scale);

    const lw = 7.5;
    const skinLit = lightSide === 'split' ? '#C9CEDE' : '#E8AF82';
    const skinShade = lightSide === 'split' ? '#E4A876' : '#B9784F';
    const sariLit = '#447B7F';
    const sariShade = '#274C50';
    const sariBorder = '#D9AE5B';
    const hairLit = '#DEE2E8';
    const hairShade = '#98A0AC';

    const sitDrop = pose === 'sit' ? 95 : 0;
    const torsoY = -360 + sitDrop;

    // Feet / sari hem
    if (pose !== 'sit') {
      ctx.fillStyle = '#3A2A22';
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(-28, -12, 24, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(28, -12, 24, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Sari lower drape
    ctx.fillStyle = sariLit;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-64, torsoY + 140);
    ctx.quadraticCurveTo(-78, -45, -62, -16);
    ctx.lineTo(62, -16);
    ctx.quadraticCurveTo(78, -45, 64, torsoY + 140);
    ctx.closePath();
    ctx.fill();

    // Cel shade half on sari skirt
    ctx.save();
    ctx.clip();
    ctx.fillStyle = sariShade;
    if (lightSide === 'left' || lightSide === 'split') {
      ctx.fillRect(4, torsoY + 120, 120, 400);
    } else if (lightSide === 'right') {
      ctx.fillRect(-124, torsoY + 120, 120, 400);
    } else {
      ctx.fillRect(-120, torsoY + 120, 240, 400);
    }
    // Gold border trim at hem
    ctx.fillStyle = sariBorder;
    ctx.fillRect(-85, -32, 170, 10);
    ctx.restore();
    ctx.stroke();

    // Torso (blouse + sari pallu diagonal across chest)
    ctx.fillStyle = sariLit;
    ctx.beginPath();
    ctx.roundRect(-66, torsoY, 132, 165, 34);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = sariShade;
    if (lightSide === 'left') ctx.fillRect(6, torsoY, 90, 180);
    else if (lightSide === 'right') ctx.fillRect(-96, torsoY, 90, 180);
    else if (lightSide === 'back') ctx.fillRect(-96, torsoY, 192, 180);
    // Diagonal sari pallu fold + gold border
    ctx.strokeStyle = sariBorder;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-58, torsoY + 8);
    ctx.lineTo(54, torsoY + 150);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.roundRect(-66, torsoY, 132, 165, 34);
    ctx.stroke();

    // Reading glasses hanging on thin cord on chest
    ctx.strokeStyle = '#2B221E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, torsoY + 2);
    ctx.quadraticCurveTo(-18, torsoY + 62, -14, torsoY + 76);
    ctx.moveTo(22, torsoY + 2);
    ctx.quadraticCurveTo(18, torsoY + 62, 14, torsoY + 76);
    ctx.stroke();
    ctx.strokeStyle = '#3B2C24';
    ctx.fillStyle = 'rgba(255,244,220,0.22)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-24, torsoY + 74, 20, 13, 5);
    ctx.roundRect(4, torsoY + 74, 20, 13, 5);
    ctx.fill();
    ctx.stroke();

    // Arms + thin gold bangles
    const drawArm = (side, reach) => {
      const sx = side * 62;
      const sy = torsoY + 28;
      const ex = side * (72 + reach * 68);
      const ey = torsoY + 126 - reach * 48;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(side * (78 + reach * 22), torsoY + 78, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = side < 0 ? skinLit : skinShade;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(side * (78 + reach * 22), torsoY + 78, ex, ey);
      ctx.stroke();

      // Sari sleeve top
      ctx.strokeStyle = side < 0 ? sariLit : sariShade;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + side * 8, sy + 36);
      ctx.stroke();

      // Thin gold bangles at wrist
      ctx.strokeStyle = '#F4C358';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ex - side * 12, ey - 10);
      ctx.lineTo(ex + side * 4, ey - 16);
      ctx.moveTo(ex - side * 15, ey - 16);
      ctx.lineTo(ex + side * 1, ey - 22);
      ctx.stroke();

      // Hand
      ctx.fillStyle = side < 0 ? skinLit : skinShade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(ex, ey, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    const rLeft = pose === 'set_plate' ? 0.55 : (pose === 'doorway' ? 0.25 : 0);
    const rRight = pose === 'reach_chair' ? Math.max(0.8, armReach) : (pose === 'set_plate' ? 0.72 : armReach);
    drawArm(-1, rLeft);
    drawArm(1, rRight);

    // Head + silver hair bun
    ctx.save();
    ctx.translate(0, torsoY - 52);
    ctx.rotate(headTilt);

    // Silver bun behind head (slightly visible at crown/side)
    ctx.fillStyle = hairShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(-44, -46, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = skinLit;
    ctx.beginPath();
    ctx.arc(-62, 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skinShade;
    ctx.beginPath();
    ctx.arc(62, 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head oval
    ctx.fillStyle = skinLit;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = skinShade;
    if (lightSide === 'left' || lightSide === 'split') {
      ctx.fillRect(6, -80, 80, 170);
    } else if (lightSide === 'right') {
      ctx.fillRect(-86, -80, 80, 170);
    } else if (lightSide === 'back') {
      ctx.fillRect(-80, -80, 160, 170);
    }
    // Silver hair parted neatly
    ctx.fillStyle = hairLit;
    ctx.beginPath();
    ctx.ellipse(0, -48, 68, 42, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(66, -12);
    ctx.quadraticCurveTo(22, -32, 0, -24);
    ctx.quadraticCurveTo(-24, -32, -66, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hairShade;
    ctx.fillRect(6, -92, 70, 74);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 68, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle age lines at cheeks & forehead (gentle dignity)
    ctx.strokeStyle = 'rgba(85,50,35,0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-18, -28);
    ctx.quadraticCurveTo(0, -31, 18, -28);
    ctx.stroke();

    // Eyes
    const eyeY = -2;
    const drawEye = (ex) => {
      if (blink > 0.5) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ex - 11, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + 5, ex + 11, eyeY);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFDF8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 12, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(ex + (expr === 'listening' ? 2 : 0), eyeY + (expr === 'quiet_ache' ? 2 : 0), 6.2, 0, Math.PI * 2);
        ctx.fill();
        // Catchlight
        ctx.fillStyle = '#FFF9E8';
        ctx.beginPath();
        ctx.arc(ex - 2.5, eyeY - 3, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawEye(-23);
    drawEye(23);

    // Brows
    ctx.strokeStyle = '#6B727D';
    ctx.lineWidth = 5.5;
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
    ctx.lineWidth = 5;
    const mo = Math.min(1, Math.max(0, mouthOpen));
    if (mo > 0.14) {
      ctx.fillStyle = '#7A2E2E';
      ctx.beginPath();
      ctx.ellipse(0, my, 12 + mo * 6, 4 + mo * 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'hopeful' || expr === 'warm_laugh' || expr === 'dignity') {
      const smileDepth = expr === 'warm_laugh' ? 11 : 7;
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
