/**
 * MindFable (@mindFable079) — Cast & Prop 2D Ink Drawings for 987 (The Girl Who Fell From the Sky)
 * All drawings use #2B2B2B ink matching Zico's weight formula and strictly sheet palette colours.
 * No likeness claim, no gore/wounds, no pink, no 3D models.
 */
(function (global) {
  const C = {
    ink: '#2B2B2B',
    night: '#10141C',
    deep: '#182030',
    slate: '#263043',
    steel: '#3B4760',
    dust: '#66718A',
    fog: '#9AA3B5',
    mist: '#C9CFD8',
    parchment: '#EFE9DD',
    umber: '#3A2E24',
    clay: '#6E5846',
    sand: '#BFA98A',
    skin: '#D6C4AA',     // warm neutral sand/clay family (W6)
    skinShade: '#BCA587',
    tealDeep: '#134B4F',
    teal: '#2F9C95',
    sage: '#7FA38A',
    gold: '#F4B400',
    reveal: '#FFF1C9',
    danger: '#B3262E',
  };

  function drawGirl(ctx, opts = {}) {
    const {
      x = 0, y = 0, scale = 1, facing = 1,
      pose = 'stand_hurt', // seated_fall | sit_up | stand_hurt | wade_up | wade_mid | wade_slump | rest_tree | hut_drink | canoe_blanket
      walkPhase = 0,
      squash = 1,
      headBow = 0,
      blink = 0,
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale((scale / Math.sqrt(Math.max(0.75, squash))) * facing, scale * squash);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const slumped = pose === 'wade_slump' ? 14 : pose === 'wade_mid' ? 6 : pose === 'rest_tree' ? 18 : 0;
    const bodyY = pose === 'sit_up' ? 28 : pose === 'rest_tree' ? 42 : pose === 'hut_drink' ? 32 : pose === 'canoe_blanket' ? 36 : 0;
    ctx.translate(0, bodyY);

    // Long umber hair (back layer)
    ctx.save();
    ctx.translate(0, -44 + slumped * 0.4);
    ctx.fillStyle = C.umber;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-48, -14);
    ctx.quadraticCurveTo(-56, 36, -42, 76);
    ctx.lineTo(42, 76);
    ctx.quadraticCurveTo(56, 36, 48, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Legs (hidden in canoe / wade deep / seated_fall)
    if (pose !== 'canoe_blanket' && pose !== 'seated_fall' && pose !== 'wade_mid' && pose !== 'wade_slump') {
      ctx.fillStyle = C.skin;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 4.4;
      if (pose === 'sit_up' || pose === 'rest_tree' || pose === 'hut_drink') {
        ctx.beginPath();
        ctx.roundRect(-24, 72, 22, 16, 7);
        ctx.roundRect(6, 72, 22, 16, 7);
        ctx.fill();
        ctx.stroke();
      } else {
        const sw = Math.sin(walkPhase) * 12;
        for (const [i, lx] of [[0, -16], [1, 8]]) {
          ctx.save();
          ctx.translate(lx + 6, 78);
          ctx.rotate(((i === 0 ? sw : -sw) * Math.PI) / 180);
          ctx.beginPath();
          ctx.roundRect(-6, 0, 13, 38, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Plain mist dress (#C9CFD8) or sand blanket in canoe
    ctx.beginPath();
    ctx.moveTo(-30, 8 + slumped * 0.3);
    ctx.quadraticCurveTo(-40, 48, -42, 82);
    ctx.lineTo(42, 82);
    ctx.quadraticCurveTo(40, 48, 30, 8 + slumped * 0.3);
    ctx.closePath();
    ctx.fillStyle = pose === 'canoe_blanket' ? C.sand : C.mist;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // Crescent fold shade on dress
    ctx.beginPath();
    ctx.moveTo(16, 12 + slumped * 0.3);
    ctx.quadraticCurveTo(32, 48, 34, 80);
    ctx.lineTo(40, 80);
    ctx.quadraticCurveTo(38, 48, 28, 12 + slumped * 0.3);
    ctx.closePath();
    ctx.fillStyle = pose === 'canoe_blanket' ? C.clay : C.fog;
    ctx.fill();

    // Arms (arm held to chest for injury posture S09-S22 — no wounds/blood)
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 14;
    const drawArm = (x0, y0, x1, y1) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 8, x1, y1);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 16;
      ctx.stroke();
      ctx.strokeStyle = C.skin;
      ctx.lineWidth = 9;
      ctx.stroke();
    };
    if (pose === 'seated_fall') {
      drawArm(-28, 18, -46, 52);
      drawArm(28, 18, 46, 52);
    } else if (pose === 'hut_drink') {
      drawArm(-28, 20, -6, 22);
      drawArm(28, 20, 6, 22);
      // Cup held in both hands
      ctx.fillStyle = C.clay;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.roundRect(-11, 10, 22, 20, 4);
      ctx.fill();
      ctx.stroke();
    } else if (pose === 'canoe_blanket') {
      // Arms tucked inside blanket
    } else {
      // Injured arm held gently across chest; other arm loose
      drawArm(-28, 18 + slumped * 0.3, 6, 36 + slumped * 0.3);
      drawArm(28, 18 + slumped * 0.3, 38, 62 + slumped * 0.3);
    }

    // Head
    ctx.save();
    ctx.translate(0, -40 + slumped * 0.6);
    ctx.rotate(((headBow + (pose === 'rest_tree' ? 12 : 0)) * Math.PI) / 180);

    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 44, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(18, 10, 44, 42, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skinShade;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, 4, 42, 40, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 44, 0, 0, Math.PI * 2);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // Hair bangs framing top of head
    ctx.fillStyle = C.umber;
    ctx.beginPath();
    ctx.moveTo(-46, -4);
    ctx.quadraticCurveTo(-44, -46, 0, -48);
    ctx.quadraticCurveTo(44, -46, 46, -4);
    ctx.quadraticCurveTo(22, -24, 0, -22);
    ctx.quadraticCurveTo(-24, -24, -46, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dot eyes (no highlights, no nose)
    const eyeY = 4;
    for (const sx of [-16, 16]) {
      if (blink > 0.5 || pose === 'rest_tree' || pose === 'hut_drink') {
        ctx.beginPath();
        ctx.moveTo(sx - 6, eyeY);
        ctx.quadraticCurveTo(sx, eyeY + 4, sx + 6, eyeY);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 3.8;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(sx, eyeY, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = C.ink;
        ctx.fill();
      }
      // Subtle brows
      ctx.beginPath();
      ctx.moveTo(sx - 7, eyeY - 11);
      ctx.lineTo(sx + 7, eyeY - 10);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    // Quiet mouth
    ctx.beginPath();
    if (pose === 'canoe_blanket' || pose === 'hut_drink') {
      ctx.moveTo(-7, 20);
      ctx.quadraticCurveTo(0, 25, 7, 20);
    } else {
      ctx.moveTo(-6, 21);
      ctx.lineTo(6, 21);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.restore(); // head
    ctx.restore();
  }

  // Adult man drawing — face turned away, hat, plain umber/clay shirt, NO dot eyes
  function drawMan(ctx, opts = {}) {
    const { x = 0, y = 0, scale = 1, facing = 1, shirt = C.umber, pose = 'walk', walkPhase = 0 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const kneel = pose === 'kneel_cup' ? 28 : 0;
    ctx.translate(0, kneel);

    // Legs
    if (pose !== 'paddle') {
      ctx.fillStyle = C.slate;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 4.6;
      if (pose === 'kneel_cup') {
        ctx.beginPath();
        ctx.roundRect(-22, 68, 24, 24, 7);
        ctx.roundRect(4, 76, 26, 18, 7);
        ctx.fill();
        ctx.stroke();
      } else {
        const sw = Math.sin(walkPhase) * 10;
        for (const [i, lx] of [[0, -18], [1, 8]]) {
          ctx.save();
          ctx.translate(lx + 8, 78);
          ctx.rotate(((i === 0 ? sw : -sw) * Math.PI) / 180);
          ctx.beginPath();
          ctx.roundRect(-8, 0, 17, 48, 7);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Shirt torso
    ctx.fillStyle = shirt;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.roundRect(-36, 4, 72, 78, 16);
    ctx.fill();
    ctx.stroke();

    // Arms
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 18;
    ctx.beginPath();
    if (pose === 'kneel_cup') {
      ctx.moveTo(22, 22);
      ctx.lineTo(66, 28);
    } else if (pose === 'paddle') {
      ctx.moveTo(-18, 22);
      ctx.lineTo(16, 46);
      ctx.moveTo(22, 22);
      ctx.lineTo(36, 56);
    } else {
      ctx.moveTo(-30, 22);
      ctx.lineTo(-40, 68);
      ctx.moveTo(30, 22);
      ctx.lineTo(42, 66);
    }
    ctx.stroke();
    ctx.strokeStyle = shirt;
    ctx.lineWidth = 10;
    ctx.stroke();

    if (pose === 'kneel_cup') {
      ctx.fillStyle = C.sand;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.roundRect(62, 14, 18, 20, 4);
      ctx.fill();
      ctx.stroke();
    } else if (pose === 'paddle') {
      // Wooden paddle
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(8, 34);
      ctx.lineTo(54, 124);
      ctx.stroke();
      ctx.strokeStyle = C.clay;
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    // Head turned away (back/three-quarter profile — NO dot eyes)
    ctx.save();
    ctx.translate(0, -34);
    ctx.fillStyle = C.skinShade;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Back of hair
    ctx.fillStyle = C.umber;
    ctx.beginPath();
    ctx.arc(-4, -2, 32, Math.PI * 0.55, Math.PI * 1.95);
    ctx.fill();

    // Wide-brim hat
    ctx.fillStyle = C.sand;
    ctx.beginPath();
    ctx.ellipse(0, -18, 52, 12, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-28, -44, 56, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Reusable 3-seat airplane row (S01, S05, S08, S09, S29, S32, S34)
  function drawSeatRow(ctx, w, h, withGirl = true) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.58);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Horizontal steel bar under seats
    ctx.fillStyle = C.slate;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-240, 74, 480, 24, 8);
    ctx.fill();
    ctx.stroke();

    // 3 seats (#3B4760 steel with #C9CFD8 mist rim)
    for (const sx of [-155, 0, 155]) {
      // Backrest
      ctx.fillStyle = C.steel;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(sx - 66, -120, 132, 165, 22);
      ctx.fill();
      ctx.stroke();

      // Mist rim highlight on headrest
      ctx.strokeStyle = C.mist;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(sx - 56, -110, 112, 145, 16);
      ctx.stroke();

      // Seat cushion
      ctx.fillStyle = C.steel;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(sx - 68, 34, 136, 44, 14);
      ctx.fill();
      ctx.stroke();
    }

    // Girl seated upright in the right seat (x = +155)
    if (withGirl) {
      drawGirl(ctx, { x: 155, y: -12, scale: 0.92, pose: 'seated_fall' });
      // Seatbelt strap across lap
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(106, 48);
      ctx.lineTo(204, 48);
      ctx.stroke();
      ctx.strokeStyle = C.mist;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Armrests
    ctx.fillStyle = C.slate;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    for (const ax of [-228, -76, 76, 228]) {
      ctx.beginPath();
      ctx.roundRect(ax - 10, 14, 20, 56, 7);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlane(ctx, w, h, wingAttached = true) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Fuselage
    ctx.fillStyle = C.steel;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-220, 12);
    ctx.quadraticCurveTo(-180, -34, 140, -30);
    ctx.quadraticCurveTo(225, -26, 235, 6);
    ctx.quadraticCurveTo(220, 34, 130, 32);
    ctx.lineTo(-195, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mist stripe + windows
    ctx.fillStyle = C.mist;
    ctx.fillRect(-150, -8, 310, 12);
    ctx.fillStyle = C.night;
    for (let wx = -120; wx <= 120; wx += 32) {
      ctx.beginPath();
      ctx.roundRect(wx, -12, 14, 14, 4);
      ctx.fill();
    }

    // Tail fin
    ctx.fillStyle = C.steel;
    ctx.beginPath();
    ctx.moveTo(-165, -24);
    ctx.lineTo(-225, -108);
    ctx.lineTo(-180, -108);
    ctx.lineTo(-115, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right wing (if attached)
    if (wingAttached) {
      ctx.fillStyle = C.fog;
      ctx.beginPath();
      ctx.moveTo(-30, 8);
      ctx.lineTo(75, 8);
      ctx.lineTo(25, 118);
      ctx.lineTo(-35, 118);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBrokenWing(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.fillStyle = C.fog;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-120, -28);
    ctx.lineTo(130, -14);
    ctx.lineTo(118, 34);
    ctx.lineTo(-95, 42);
    ctx.lineTo(-110, 18);
    ctx.lineTo(-132, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Open-sided rainforest hut (palm-thatch roof, bare posts, NO walls, NO door) + small boat beside it
  function drawHut(ctx, w, h, withBoat = true) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.45, h * 0.62);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Raised wooden platform floor
    ctx.fillStyle = C.umber;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-210, 118, 420, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Bare wooden posts (open sides — clearly empty inside)
    ctx.fillStyle = C.clay;
    for (const px of [-180, -60, 60, 180]) {
      ctx.beginPath();
      ctx.roundRect(px - 11, -78, 22, 200, 5);
      ctx.fill();
      ctx.stroke();
    }

    // Palm-thatch pitched roof
    ctx.fillStyle = C.sand;
    ctx.beginPath();
    ctx.moveTo(-255, -52);
    ctx.lineTo(0, -208);
    ctx.lineTo(255, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thatch texture lines
    ctx.strokeStyle = C.clay;
    ctx.lineWidth = 4;
    for (let i = -200; i <= 200; i += 34) {
      ctx.beginPath();
      ctx.moveTo(i * 0.4, -140);
      ctx.lineTo(i, -62);
      ctx.stroke();
    }

    // Small wooden boat resting beside the hut (right side)
    if (withBoat) {
      ctx.save();
      ctx.translate(290, 118);
      ctx.fillStyle = C.clay;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-95, -10);
      ctx.quadraticCurveTo(0, 40, 105, -12);
      ctx.lineTo(85, -24);
      ctx.lineTo(-82, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCanoe(ctx, w, h, paddlePhase = 0) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.62);
    ctx.lineJoin = 'round';

    // Girl seated front-right with sand blanket
    drawGirl(ctx, { x: 85, y: -44, scale: 0.78, pose: 'canoe_blanket' });
    // Man paddling at rear-left (face turned away, no dot eyes)
    drawMan(ctx, { x: -115, y: -56, scale: 0.85, facing: 1, shirt: C.clay, pose: 'paddle', walkPhase: paddlePhase });

    // Wooden dugout canoe hull
    ctx.fillStyle = C.umber;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-265, -22);
    ctx.quadraticCurveTo(-190, 58, 0, 58);
    ctx.quadraticCurveTo(195, 58, 265, -26);
    ctx.lineTo(228, -32);
    ctx.quadraticCurveTo(0, -10, -228, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Water ripple line
    ctx.strokeStyle = C.mist;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-240, 66);
    ctx.quadraticCurveTo(-120, 56, 0, 66);
    ctx.quadraticCurveTo(120, 76, 240, 64);
    ctx.stroke();
    ctx.restore();
  }

  function drawRuler(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = C.parchment;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(16, 16, w - 32, h - 32, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = C.ink;
    ctx.font = '900 32px Nunito, sans-serif';
    ctx.textAlign = 'left';
    for (let i = 0; i <= 6; i++) {
      const yy = 64 + i * ((h - 128) / 6);
      const val = 3000 - i * 500;
      ctx.beginPath();
      ctx.moveTo(16, yy);
      ctx.lineTo(i % 2 === 0 ? 78 : 54, yy);
      ctx.lineWidth = i % 2 === 0 ? 6 : 4;
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillText(`${val}m`, 86, yy + 10);
      }
    }
    ctx.restore();
  }

  // Top-down map card with stream (0.25) -> mid stream (0.8) -> wide river (2.5) + Gold Thread + people icons
  function drawMap(ctx, w, h, goldProgress = 1, peopleGlow = 0) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = C.parchment;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(18, 18, w - 36, h - 36, 24);
    ctx.fill();
    ctx.stroke();

    // Jungle contour blobs (sage)
    ctx.fillStyle = 'rgba(127, 163, 138, 0.35)';
    for (const [bx, by, br] of [[150, 140, 85], [320, 440, 100], [640, 170, 90], [220, 320, 70]]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stream -> mid stream -> wide river
    const drawWaterPath = (color, widths) => {
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      // Thin stream (left)
      ctx.lineWidth = widths[0];
      ctx.beginPath();
      ctx.moveTo(88, 120);
      ctx.quadraticCurveTo(210, 180, 290, 270);
      ctx.stroke();
      // Mid stream (centre)
      ctx.lineWidth = widths[1];
      ctx.beginPath();
      ctx.moveTo(290, 270);
      ctx.quadraticCurveTo(410, 340, 520, 330);
      ctx.stroke();
      // Wide river (right)
      ctx.lineWidth = widths[2];
      ctx.beginPath();
      ctx.moveTo(520, 330);
      ctx.quadraticCurveTo(680, 320, 820, 430);
      ctx.stroke();
    };
    drawWaterPath(C.tealDeep, [12, 26, 62]);
    drawWaterPath(C.teal, [6, 14, 34]);

    // Gold Thread overlay tracing the path
    if (goldProgress > 0.01) {
      ctx.save();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.setLineDash([780 * goldProgress, 1000]);
      ctx.beginPath();
      ctx.moveTo(88, 120);
      ctx.quadraticCurveTo(210, 180, 290, 270);
      ctx.quadraticCurveTo(410, 340, 520, 330);
      ctx.quadraticCurveTo(680, 320, 820, 430);
      ctx.stroke();
      ctx.restore();
    }

    // People icons at far right (glow when peopleGlow > 0)
    ctx.save();
    ctx.translate(825, 430);
    if (peopleGlow > 0.05) {
      const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 90);
      g.addColorStop(0, `rgba(255, 241, 201, ${0.85 * peopleGlow})`);
      g.addColorStop(1, 'rgba(255, 241, 201, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 90, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = peopleGlow > 0.3 ? C.gold : C.umber;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4;
    for (const px of [-24, 0, 24]) {
      ctx.beginPath();
      ctx.arc(px, -18, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(px - 10, -4, 20, 26, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawParachute(ctx, w, h, redX = 0) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Canopy
    ctx.fillStyle = C.mist;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -18, 92, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stripes
    ctx.fillStyle = C.clay;
    ctx.beginPath();
    ctx.moveTo(-32, -18);
    ctx.quadraticCurveTo(0, -110, 32, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Strings
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4;
    for (const sx of [-72, -26, 26, 72]) {
      ctx.beginPath();
      ctx.moveTo(sx, -18);
      ctx.lineTo(0, 74);
      ctx.stroke();
    }

    // Red X stamp (#B3262E)
    if (redX > 0.05) {
      ctx.save();
      ctx.scale(redX, redX);
      ctx.strokeStyle = C.danger;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-88, -88);
      ctx.lineTo(88, 88);
      ctx.moveTo(88, -88);
      ctx.lineTo(-88, 88);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawParentsInset(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = C.parchment;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(14, 14, w - 28, h - 28, 22);
    ctx.fill();
    ctx.stroke();

    // Leaf icon (left)
    ctx.save();
    ctx.translate(120, h * 0.52);
    ctx.fillStyle = C.sage;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-45, 30);
    ctx.quadraticCurveTo(-30, -55, 50, -40);
    ctx.quadraticCurveTo(30, 50, -45, 30);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-45, 30);
    ctx.lineTo(35, -28);
    ctx.stroke();
    ctx.restore();

    // Frog silhouette icon (centre)
    ctx.save();
    ctx.translate(w * 0.5, h * 0.56);
    ctx.fillStyle = C.tealDeep;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 8, 42, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-18, -16, 12, 0, Math.PI * 2);
    ctx.arc(18, -16, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Field notebook icon (right)
    ctx.save();
    ctx.translate(w - 120, h * 0.52);
    ctx.fillStyle = C.sand;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-36, -46, 72, 92, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -20); ctx.lineTo(20, -20);
    ctx.moveTo(-20, 0); ctx.lineTo(20, 0);
    ctx.moveTo(-20, 20); ctx.lineTo(10, 20);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawMechInset(ctx, w, h, spinRad = 0) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = C.parchment;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(14, 14, w - 28, h - 28, 22);
    ctx.fill();
    ctx.stroke();

    // Spinning mini seat row at top
    ctx.save();
    ctx.translate(w * 0.5, h * 0.34);
    ctx.rotate(spinRad);
    ctx.fillStyle = C.steel;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(-54, -22, 108, 44, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Curved spin arrows
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.34, 72, -0.4, 1.1);
    ctx.stroke();

    // Dense canopy layers beneath
    for (const [cy, col] of [[h * 0.68, C.sage], [h * 0.80, C.tealDeep]]) {
      ctx.fillStyle = col;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 50; x <= w - 50; x += 55) {
        ctx.arc(x, cy, 36, Math.PI, 0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  global.MindFableCast = {
    C,
    drawGirl,
    drawMan,
    drawSeatRow,
    drawPlane,
    drawBrokenWing,
    drawHut,
    drawCanoe,
    drawRuler,
    drawMap,
    drawParachute,
    drawParentsInset,
    drawMechInset,
  };
})(window);
