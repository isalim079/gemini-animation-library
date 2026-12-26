// 5-Round Deterministic Spot-the-Difference Puzzle Artwork (960 x 500 per board)
// Every round draws Original (isChanged=false) and Changed (isChanged=true) with
// ONE deterministic function so there are ZERO accidental differences!

export const BW = 960;
export const BH = 500;

// Exact difference coordinates in board space (960x500) for highlights & 2.2x magnification insets
export const ROUND_META = [
  {
    id: 'R1',
    name: 'THE DINER',
    difficulty: 'EASY',
    accent: '#E86A42',
    diffs: [
      { key: 'straw', label: 'STRAW GONE', x: 205, y: 278, r: 58 },
      { key: 'clock', label: 'CLOCK: 3 TO 9', x: 485, y: 120, r: 66 },
      { key: 'mug',   label: 'MUG HANDLE FLIPS', x: 750, y: 348, r: 68 },
    ],
  },
  {
    id: 'R2',
    name: 'THE BALLPARK',
    difficulty: 'EASY–MEDIUM',
    accent: '#2F9C95',
    diffs: [
      { key: 'flag',  label: 'WHITE STRIPE GONE', x: 185, y: 122, r: 68 },
      { key: 'bat',   label: 'BAT MISSING', x: 770, y: 356, r: 74 },
      { key: 'light', label: 'LIGHT MOVED RIGHT', x: 480, y: 245, r: 92, xA: 416, xB: 544, yA: 246, yB: 246 },
    ],
  },
  {
    id: 'R3',
    name: 'SCHOOL HALLWAY',
    difficulty: 'MEDIUM',
    accent: '#4E7EC2',
    diffs: [
      { key: 'star_heart', label: 'STAR TO HEART', x: 325, y: 210, r: 56 },
      { key: 'timer',      label: 'POINTER: UP TO DOWN', x: 740, y: 128, r: 60 },
      { key: 'strap',      label: '1 YELLOW STRAP GONE', x: 645, y: 378, r: 74 },
    ],
  },
  {
    id: 'R4',
    name: 'GROCERY AISLE',
    difficulty: 'MEDIUM–HARD',
    accent: '#59A869',
    diffs: [
      { key: 'apples', label: '4 APPLES TO 3 (3RD EMPTY)', x: 275, y: 332, r: 84, emptyX: 300, emptyY: 326 },
      { key: 'arrow',  label: 'ARROW: RIGHT TO LEFT', x: 515, y: 112, r: 78 },
      { key: 'wheel',  label: 'WHEEL HUB: CIRCLE TO STAR', x: 805, y: 405, r: 58 },
    ],
  },
  {
    id: 'R5',
    name: 'COUNTY FAIR',
    difficulty: 'HARD',
    accent: '#D94B6A',
    diffs: [
      { key: 'balloon', label: 'BALLOON TO HEART', x: 155, y: 138, r: 64 },
      { key: 'ferris',  label: 'SQUARE CAR TO CIRCLE', x: 625, y: 292, r: 56 },
      { key: 'ticket',  label: 'TICKET STRIPE GONE', x: 818, y: 312, r: 62 },
    ],
    strawCallback: { x: 325, y: 355, r: 72 },
  },
];

function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill, stroke = '#2B2B2B', lw = 3.5) {
  ctx.save();
  ctx.beginPath();
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function drawHeart(ctx, cx, cy, size, fill, stroke = '#2B2B2B', lw = 3.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.42);
  ctx.bezierCurveTo(-size * 0.95, -size * 0.12, -size * 0.65, -size * 0.85, 0, -size * 0.34);
  ctx.bezierCurveTo(size * 0.65, -size * 0.85, size * 0.95, -size * 0.12, 0, size * 0.42);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function drawStripedStraw(ctx, x, yTop, yBot) {
  ctx.save();
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 16, yTop);
  ctx.lineTo(x + 4, yBot);
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.strokeStyle = '#E53935';
  ctx.lineWidth = 7;
  ctx.setLineDash([8, 8]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawLemonadeGlass(ctx, x, yBase, hasStraw) {
  ctx.save();
  if (hasStraw) drawStripedStraw(ctx, x - 4, yBase - 140, yBase - 24);
  // Glass body
  ctx.fillStyle = 'rgba(235, 248, 255, 0.55)';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(x - 28, yBase - 102, 56, 102, [4, 4, 10, 10]);
  ctx.fill();
  // Lemonade fill
  ctx.fillStyle = '#FFE055';
  ctx.beginPath();
  ctx.roundRect(x - 23, yBase - 76, 46, 70, [2, 2, 7, 7]);
  ctx.fill();
  // Lemon slice accent
  ctx.fillStyle = '#FFC107';
  ctx.beginPath();
  ctx.arc(x + 8, yBase - 54, 12, 0, Math.PI * 2);
  ctx.fill();
  // Outline
  ctx.beginPath();
  ctx.roundRect(x - 28, yBase - 102, 56, 102, [4, 4, 10, 10]);
  ctx.stroke();
  ctx.restore();
}

// ===========================================================================
// ROUND 1 — THE DINER
// Diffs: 1) Straw gone, 2) Clock 3 -> 9, 3) Mug handle right -> left
// ===========================================================================
function drawDiner(ctx, ch) {
  // Warm retro diner wall + checkerboard dado
  ctx.fillStyle = '#FFF3DC';
  ctx.fillRect(0, 0, BW, 310);
  // Window on left
  ctx.fillStyle = '#B7E3F5';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5;
  ctx.fillRect(46, 42, 230, 175);
  ctx.strokeRect(46, 42, 230, 175);
  ctx.beginPath();
  ctx.moveTo(161, 42); ctx.lineTo(161, 217);
  ctx.moveTo(46, 130); ctx.lineTo(276, 130);
  ctx.stroke();

  // Retro framed menu board right
  ctx.fillStyle = '#2A3B4C';
  ctx.fillRect(670, 50, 235, 155);
  ctx.strokeRect(670, 50, 235, 155);
  ctx.fillStyle = '#FFD166';
  ctx.font = '900 24px "Avenir Next", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNNY DINER', 787, 94);
  ctx.fillStyle = '#EFE9DD';
  ctx.font = '700 17px "Avenir Next", sans-serif';
  ctx.fillText('PANCAKES · $4', 787, 132);
  ctx.fillText('LEMONADE · $2', 787, 162);

  // Red/cream checkerboard trim
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#D94B3D' : '#FFF3DC';
    ctx.fillRect(i * 40, 240, 40, 32);
    ctx.fillStyle = i % 2 === 1 ? '#D94B3D' : '#FFF3DC';
    ctx.fillRect(i * 40, 272, 40, 32);
  }

  // DIFF 2: Wall Clock (3:00 in A -> 9:00 in B)
  ctx.save();
  ctx.translate(485, 120);
  ctx.fillStyle = '#D94B3D';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 35, Math.sin(a) * 35);
    ctx.lineTo(Math.cos(a) * 42, Math.sin(a) * 42);
    ctx.lineWidth = h % 3 === 0 ? 4 : 2;
    ctx.stroke();
  }
  // Minute hand at 12
  ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -32); ctx.stroke();
  // Hour hand: 3 o'clock (right) vs 9 o'clock (left)
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ch ? -24 : 24, 0); ctx.stroke();
  ctx.fillStyle = '#2B2B2B';
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Warm diner wooden table
  ctx.fillStyle = '#C88E56';
  ctx.fillRect(0, 304, BW, 196);
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 304); ctx.lineTo(BW, 304); ctx.stroke();

  // DIFF 1: Left lemonade glass has red-white straw in A, missing in B
  drawLemonadeGlass(ctx, 205, 412, !ch);
  // Second lemonade glass (always has straw)
  drawLemonadeGlass(ctx, 305, 420, true);

  // Big Pancake Stack in center (Leo's distraction!)
  ctx.save();
  ctx.translate(515, 424);
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 6, 110, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#E6A147';
    ctx.beginPath(); ctx.ellipse(0, -8 - i * 18, 78 - i * 4, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Melting butter pat
  ctx.fillStyle = '#FFE36E';
  ctx.fillRect(-16, -64, 32, 16); ctx.strokeRect(-16, -64, 32, 16);
  ctx.restore();

  // DIFF 3: Coffee Mug — handle on RIGHT in A, moved to LEFT in B
  ctx.save();
  ctx.translate(750, 370);
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 8;
  ctx.beginPath();
  if (!ch) ctx.arc(38, 0, 22, -Math.PI * 0.5, Math.PI * 0.5);
  else ctx.arc(-38, 0, 22, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#2F9C95'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-38, -42, 76, 84, [6, 6, 14, 14]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(-24, -12, 48, 12);
  ctx.restore();
}

// ===========================================================================
// ROUND 2 — THE BALLPARK
// Diffs: 1) Flag loses white stripe, 2) Bat disappears, 3) Light under scoreboard left -> right
// ===========================================================================
function drawBallpark(ctx, ch) {
  // Sunny blue sky
  ctx.fillStyle = '#7DC4E8';
  ctx.fillRect(0, 0, BW, 290);
  // Distant stadium stands & spectators
  ctx.fillStyle = '#3B4D6B';
  ctx.fillRect(0, 195, BW, 115);
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = ['#E66A5E', '#F4C44E', '#EFE9DD', '#56B4A8'][i % 4];
    ctx.beginPath();
    ctx.arc(22 + i * 34, 232 + (i % 2) * 16, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Green baseball outfield + dirt diamond
  ctx.fillStyle = '#4CA65A';
  ctx.fillRect(0, 300, BW, 200);
  ctx.fillStyle = '#D6A46E';
  ctx.beginPath();
  ctx.moveTo(480, 315); ctx.lineTo(740, 495); ctx.lineTo(220, 495); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(480, 315); ctx.lineTo(740, 495); ctx.moveTo(480, 315); ctx.lineTo(220, 495); ctx.stroke();

  // DIFF 1: Team Flag upper-left (white stripe present in A, missing in B)
  ctx.save();
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(120, 62); ctx.lineTo(120, 298); ctx.stroke();
  ctx.fillStyle = '#D9423B';
  ctx.beginPath(); ctx.moveTo(120, 74); ctx.lineTo(270, 122); ctx.lineTo(120, 170); ctx.closePath();
  ctx.fill();
  if (!ch) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(123, 111); ctx.lineTo(234, 122); ctx.lineTo(123, 133); ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(120, 74); ctx.lineTo(270, 122); ctx.lineTo(120, 170); ctx.closePath(); ctx.stroke();
  ctx.restore();

  // Center Scoreboard ("3 - 2" matching Zico's line "Same score. Three to two. Look underneath.")
  ctx.save();
  ctx.fillStyle = '#1E2C3A'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(350, 82, 260, 132, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFD166';
  ctx.font = '900 22px "Avenir Next", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOME     AWAY', 480, 118);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 58px "Avenir Next", sans-serif';
  ctx.fillText('3   -   2', 480, 184);

  // DIFF 3: Light underneath scoreboard (LEFT dot lit in A, RIGHT dot lit in B!)
  ctx.fillStyle = '#2A3847';
  ctx.fillRect(380, 222, 200, 46); ctx.strokeRect(380, 222, 200, 46);
  // Left socket & Right socket
  ctx.fillStyle = !ch ? '#FFD166' : '#4A5568';
  ctx.beginPath(); ctx.arc(416, 246, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ch ? '#FFD166' : '#4A5568';
  ctx.beginPath(); ctx.arc(544, 246, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Stadium light tower right
  ctx.fillStyle = '#5B6B7C'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
  ctx.fillRect(790, 62, 110, 56); ctx.strokeRect(790, 62, 110, 56);
  ctx.fillRect(836, 118, 18, 180); ctx.strokeRect(836, 118, 18, 180);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#FFF4C2';
    ctx.beginPath(); ctx.arc(810 + i * 24, 90, 8, 0, Math.PI * 2); ctx.fill();
  }

  // DIFF 2: Wooden Baseball Bat on right foreground (present in A, missing in B)
  if (!ch) {
    ctx.save();
    ctx.translate(770, 360);
    ctx.rotate(-0.42);
    ctx.fillStyle = '#C98A4B'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-10, -76); ctx.lineTo(10, -76); ctx.lineTo(18, 56); ctx.quadraticCurveTo(0, 74, -18, 56);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B2B2B';
    ctx.fillRect(-9, -76, 18, 28);
    ctx.restore();
  }
}

// ===========================================================================
// ROUND 3 — THE SCHOOL HALLWAY
// Diffs: 1) 2nd locker star -> heart, 2) Wall timer pointer up -> down, 3) 2 yellow straps -> 1
// ===========================================================================
function drawHallway(ctx, ch) {
  ctx.fillStyle = '#F5ECD7';
  ctx.fillRect(0, 0, BW, 365);
  ctx.fillStyle = '#C7D3DF';
  ctx.fillRect(0, 365, BW, 135);
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 365); ctx.lineTo(BW, 365); ctx.stroke();

  // Row of 4 colorful school lockers on left/center
  const lx = [80, 240, 400, 560];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#5386B8'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
    ctx.fillRect(lx[i], 90, 154, 275); ctx.strokeRect(lx[i], 90, 154, 275);
    // Vents
    for (let v = 0; v < 3; v++) {
      ctx.fillStyle = '#2A4A6B';
      ctx.fillRect(lx[i] + 34, 114 + v * 14, 86, 6);
    }
    // Locker handle
    ctx.fillStyle = '#DCE4EC';
    ctx.fillRect(lx[i] + 124, 224, 14, 38); ctx.strokeRect(lx[i] + 124, 224, 14, 38);
  }

  // DIFF 1: Second locker decoration — STAR in A, HEART in B
  if (!ch) drawStar(ctx, 325, 210, 5, 28, 12, '#FFD166');
  else drawHeart(ctx, 325, 216, 36, '#E84A5F');

  // DIFF 2: Wall Timer on right — pointer UP in A, DOWN in B
  ctx.save();
  ctx.translate(740, 128);
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E84A5F';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#E84A5F'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, ch ? 36 : -36);
  ctx.stroke();
  ctx.restore();

  // Bulletin board far right
  ctx.fillStyle = '#C99562'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.fillRect(790, 200, 130, 130); ctx.strokeRect(790, 200, 130, 130);
  ctx.fillStyle = '#FFF9EC'; ctx.fillRect(808, 218, 46, 52); ctx.fillRect(862, 245, 42, 54);

  // DIFF 3: Backpack on floor by lockers — TWO yellow straps in A, ONE in B
  ctx.save();
  ctx.translate(645, 378);
  ctx.fillStyle = '#2A3F6F'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-58, -68, 116, 136, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3B568F';
  ctx.beginPath(); ctx.roundRect(-42, 4, 84, 48, 14); ctx.fill(); ctx.stroke();
  // Yellow straps
  ctx.fillStyle = '#F4B400'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
  ctx.fillRect(-34, -64, 18, 124); ctx.strokeRect(-34, -64, 18, 124);
  if (!ch) {
    ctx.fillRect(16, -64, 18, 124); ctx.strokeRect(16, -64, 18, 124);
  }
  ctx.restore();
}

// ===========================================================================
// ROUND 4 — THE GROCERY AISLE
// Diffs: 1) 4 apples -> 3 (3rd from left empty), 2) Arrow right -> left, 3) Wheel circle -> star
// ===========================================================================
function drawGrocery(ctx, ch) {
  ctx.fillStyle = '#F4F6F8';
  ctx.fillRect(0, 0, BW, 360);
  ctx.fillStyle = '#DCE2E8';
  ctx.fillRect(0, 360, BW, 140);

  // Colorful background shelves
  for (let row = 0; row < 2; row++) {
    const sy = 185 + row * 72;
    ctx.fillStyle = '#B8C4D0'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
    ctx.fillRect(40, sy, 880, 14); ctx.strokeRect(40, sy, 880, 14);
    for (let k = 0; k < 12; k++) {
      ctx.fillStyle = ['#E67E5A', '#56B4A8', '#F2C14E', '#6B8FD4'][k % 4];
      ctx.fillRect(62 + k * 70, sy - 44, 44, 44);
      ctx.strokeRect(62 + k * 70, sy - 44, 44, 44);
    }
  }

  // DIFF 2: Hanging Aisle Arrow Sign — points RIGHT in A, LEFT in B
  ctx.save();
  ctx.translate(515, 112);
  ctx.fillStyle = '#2F9C95'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-115, -42, 230, 84, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFD166';
  ctx.beginPath();
  if (!ch) {
    ctx.moveTo(-68, -14); ctx.lineTo(14, -14); ctx.lineTo(14, -30); ctx.lineTo(72, 0);
    ctx.lineTo(14, 30); ctx.lineTo(14, 14); ctx.lineTo(-68, 14);
  } else {
    ctx.moveTo(68, -14); ctx.lineTo(-14, -14); ctx.lineTo(-14, -30); ctx.lineTo(-72, 0);
    ctx.lineTo(-14, 30); ctx.lineTo(-14, 14); ctx.lineTo(68, 14);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();

  // DIFF 1: Wooden Apple Crate — 4 apples in A, 3 in B (3rd from left empty!)
  ctx.save();
  ctx.fillStyle = '#C99052'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(110, 326, 330, 108, 10); ctx.fill(); ctx.stroke();
  const appleXs = [165, 232, 300, 368];
  for (let i = 0; i < 4; i++) {
    if (ch && i === 2) continue; // 3rd one from the left is empty!
    ctx.fillStyle = '#E53935'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(appleXs[i], 326, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#59A869';
    ctx.beginPath(); ctx.ellipse(appleXs[i] + 8, 297, 10, 5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Shopping Cart on right + DIFF 3: Far-right Wheel Hub (CIRCLE in A -> STAR in B)
  ctx.save();
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 6;
  ctx.fillStyle = 'rgba(200, 215, 230, 0.55)';
  ctx.beginPath();
  ctx.moveTo(570, 250); ctx.lineTo(845, 250); ctx.lineTo(820, 368); ctx.lineTo(595, 368); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Grid lines
  for (let x = 625; x <= 795; x += 42) { ctx.beginPath(); ctx.moveTo(x, 250); ctx.lineTo(x - 10, 368); ctx.stroke(); }
  // Cart frame & left wheel
  ctx.beginPath(); ctx.moveTo(595, 368); ctx.lineTo(595, 405); ctx.lineTo(825, 405); ctx.stroke();
  ctx.fillStyle = '#3B4760';
  ctx.beginPath(); ctx.arc(620, 405, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#EFE9DD';
  ctx.beginPath(); ctx.arc(620, 405, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Far-right wheel (DIFF 3!)
  ctx.fillStyle = '#3B4760';
  ctx.beginPath(); ctx.arc(805, 405, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (!ch) {
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.arc(805, 405, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    drawStar(ctx, 805, 405, 5, 18, 8, '#FFD166', '#2B2B2B', 2.8);
  }
  ctx.restore();
}

// ===========================================================================
// ROUND 5 — THE COUNTY FAIR
// Diffs: 1) Red round balloon -> heart, 2) Lower-right Ferris car square -> circle,
//        3) Ticket stripe beside star disappears.
// Callback: BOTH lemonade glasses have the EXACT SAME red-white straw in A and B!
// ===========================================================================
function drawCountyFair(ctx, ch) {
  // Warm golden afternoon sky
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#6EB7E5');
  sky.addColorStop(1, '#FCE1B5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, BW, 345);
  ctx.fillStyle = '#79B468';
  ctx.fillRect(0, 345, BW, 155);

  // Festive bunting flags across top
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = ['#E84A5F', '#FFD166', '#2F9C95', '#FFFFFF'][i % 4];
    ctx.beginPath();
    ctx.moveTo(i * 80, 18); ctx.lineTo(i * 80 + 80, 18); ctx.lineTo(i * 80 + 40, 56); ctx.closePath();
    ctx.fill();
  }

  // DIFF 1: Red Balloon upper-left (ROUND in A -> HEART in B)
  ctx.save();
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(155, 182); ctx.quadraticCurveTo(145, 245, 165, 315); ctx.stroke();
  if (!ch) {
    ctx.fillStyle = '#E53935'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(155, 138, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    drawHeart(ctx, 155, 144, 54, '#E53935', '#2B2B2B', 4.5);
  }
  // Companion blue balloon (always round)
  ctx.beginPath(); ctx.moveTo(222, 165); ctx.lineTo(208, 315); ctx.stroke();
  ctx.fillStyle = '#3A86FF'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(222, 128, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Ferris Wheel center-right + DIFF 2: Lower-right car (SQUARE in A -> CIRCLE in B)
  ctx.save();
  const fx = 535, fy = 205, fr = 126;
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(fx - 76, 360); ctx.lineTo(fx, fy); ctx.lineTo(fx + 76, 360); ctx.stroke();
  ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cx = fx + Math.cos(a) * fr;
    const cy = fy + Math.sin(a) * fr;
    ctx.strokeStyle = '#4A5568'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(cx, cy); ctx.stroke();
    const isTarget = i === 1; // lower-right car (45 deg => x=624, y=294)
    ctx.fillStyle = isTarget ? '#F4B400' : (i % 2 === 0 ? '#2F9C95' : '#E86A42');
    ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
    if (isTarget && ch) {
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.roundRect(cx - 21, cy - 19, 42, 38, 6); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();

  // Lemonade Stand lower-left with CALLBACK STRAWS (IDENTICAL IN BOTH A AND B!)
  ctx.save();
  ctx.fillStyle = '#D98C4A'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.fillRect(210, 385, 225, 92); ctx.strokeRect(210, 385, 225, 92);
  ctx.fillStyle = '#FFE055'; ctx.font = '900 22px "Avenir Next", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LEMONADE', 322, 438);
  // BOTH glasses ALWAYS have the red-white striped breakfast straw in BOTH A and B!
  drawLemonadeGlass(ctx, 282, 385, true);
  drawLemonadeGlass(ctx, 362, 385, true);
  ctx.restore();

  // Ticket Booth far-right + DIFF 3: Ticket stripe beside star disappears in B!
  ctx.save();
  ctx.fillStyle = '#D94B6A'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5;
  ctx.fillRect(725, 195, 190, 265); ctx.strokeRect(725, 195, 190, 265);
  ctx.fillStyle = '#FFF3DC';
  ctx.fillRect(745, 238, 150, 145); ctx.strokeRect(745, 238, 150, 145);
  ctx.fillStyle = '#FFD166'; ctx.font = '900 22px "Avenir Next", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('TICKETS', 820, 226);

  // Large Fairground Ticket displayed clearly in booth window
  ctx.fillStyle = '#FFE082'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(762, 274, 114, 72, 8); ctx.fill(); ctx.stroke();
  // Star ALWAYS stays put in both A and B!
  drawStar(ctx, 798, 310, 5, 18, 8, '#D94B6A', '#2B2B2B', 2.8);
  // Vertical stripe beside the star: PRESENT in A, MISSING in B!
  if (!ch) {
    ctx.fillStyle = '#2A3F6F';
    ctx.fillRect(834, 284, 16, 52);
    ctx.strokeRect(834, 284, 16, 52);
  }
  ctx.restore();
}

export function drawPuzzle(ctx, roundIdx, isChanged) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, BW, BH);
  ctx.clip();
  if (roundIdx === 0) drawDiner(ctx, isChanged);
  else if (roundIdx === 1) drawBallpark(ctx, isChanged);
  else if (roundIdx === 2) drawHallway(ctx, isChanged);
  else if (roundIdx === 3) drawGrocery(ctx, isChanged);
  else drawCountyFair(ctx, isChanged);
  ctx.restore();
}
