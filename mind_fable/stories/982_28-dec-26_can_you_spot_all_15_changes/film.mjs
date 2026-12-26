// MindFable — "Can You Spot All 15 Changes? Easy to Hard" · 982_28-dec-26_can_you_spot_all_15_changes
// Deterministic Node @napi-rs/canvas · 1080x1920 · 30 fps · 9,000 frames (05:00)
import fs from 'node:fs';
import vm from 'node:vm';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { BW, BH, ROUND_META, drawPuzzle } from './puzzles.mjs';

// Load canonical Zico & Leo 2D rigs directly into a sandboxed window object
const sandbox = { window: {}, Math, Path2D };
sandbox.window = sandbox;
vm.runInNewContext(fs.readFileSync(new URL('./zico_rig.js', import.meta.url), 'utf8'), sandbox);
vm.runInNewContext(fs.readFileSync(new URL('./leo_rig.js', import.meta.url), 'utf8'), sandbox);
const { drawZico } = sandbox.MindFableZico;
const { drawLeo } = sandbox.MindFableLeo;

export const tl = JSON.parse(fs.readFileSync(new URL('./timeline.json', import.meta.url), 'utf8'));
const W = 1080;
const H = 1920;
const FPS = tl.fps;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutBack = (k) => {
  const x = clamp(k) - 1;
  const c1 = 1.70158;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};

// Pre-render all 10 static puzzle boards (R1-R5 Original A & Changed B) for blazing speed & zero flicker!
const BOARDS = ROUND_META.map((_, idx) => {
  const cvA = createCanvas(BW, BH);
  drawPuzzle(cvA.getContext('2d'), idx, false);
  const cvB = createCanvas(BW, BH);
  drawPuzzle(cvB.getContext('2d'), idx, true);
  return { cvA, cvB };
});

// Master Timing Appendix (exact 30 fps frame boundaries [in, out))
const ROUNDS = [
  { idx: 0, inF: 0,    sEnd: 390,  r1: 450,  r2: 570,  outF: 870,  leoFound: [true, true, false], prevScore: 0, endScore: 2, maxScore: 3 },
  { idx: 1, inF: 870,  sEnd: 1530, r1: 1650, r2: 1830, outF: 2400, leoFound: [true, true, false], prevScore: 2, endScore: 4, maxScore: 6 },
  { idx: 2, inF: 2400, sEnd: 3150, r1: 3420, r2: 3570, outF: 4110, leoFound: [true, false, false], prevScore: 4, endScore: 5, maxScore: 9 },
  { idx: 3, inF: 4110, sEnd: 4950, r1: 5280, r2: 5490, outF: 6030, leoFound: [true, true, false], prevScore: 5, endScore: 7, maxScore: 12 },
  { idx: 4, inF: 6030, sEnd: 6990, r1: 7200, r2: 7740, outF: 8340, leoFound: [true, true, false], prevScore: 7, endScore: 9, maxScore: 15 },
];

function drawStudioBg(c, t, accent = '#2F9C95') {
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#162033');
  bg.addColorStop(0.55, '#1D2940');
  bg.addColorStop(1, '#111827');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  // Subtle geometric game-show shapes (calm during search)
  c.save();
  c.globalAlpha = 0.08;
  c.fillStyle = accent;
  for (let i = 0; i < 6; i++) {
    const x = 110 + (i % 3) * 420;
    const y = 260 + Math.floor(i / 3) * 860;
    c.beginPath();
    c.arc(x, y, 160 + (i % 2) * 40, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function drawScoreboard(c, roundNum, roundName, diffTag, leoScore, maxScore, pipsState) {
  // Clean rounded game-show top header (y: 42..166)
  c.save();
  c.fillStyle = '#0F172A';
  c.strokeStyle = '#FFC400';
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(44, 44, 992, 120, 26);
  c.fill();
  c.stroke();

  // Round badge left
  c.fillStyle = '#FFC400';
  c.beginPath();
  c.roundRect(62, 60, 210, 44, 14);
  c.fill();
  c.fillStyle = '#151820';
  c.font = '900 26px "Avenir Next", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(`ROUND ${roundNum} / 5`, 167, 83);

  c.fillStyle = '#CBD5E1';
  c.font = '800 22px "Avenir Next", sans-serif';
  c.fillText(`${roundName} · ${diffTag}`, 167, 134);

  // 3 progress pips center
  for (let i = 0; i < 3; i++) {
    const px = 465 + i * 68;
    const py = 104;
    const st = pipsState[i]; // 0=hidden, 1=leo got, 2=zico revealed (missed)
    c.fillStyle = st === 1 ? '#34D399' : (st === 2 ? '#F87171' : '#334155');
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(px, py, 20, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    if (st > 0) {
      c.fillStyle = '#0F172A';
      c.font = '900 24px "Avenir Next", sans-serif';
      c.fillText(st === 1 ? '✓' : '✕', px, py + 1);
    }
  }

  // Leo score right
  c.fillStyle = '#1E293B';
  c.strokeStyle = '#64748B';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(740, 60, 276, 88, 18);
  c.fill();
  c.stroke();
  c.fillStyle = '#94A3B8';
  c.font = '800 22px "Avenir Next", sans-serif';
  c.textAlign = 'left';
  c.fillText("LEO'S SCORE", 764, 88);
  c.fillStyle = '#FFC400';
  c.font = '900 42px "Avenir Next", sans-serif';
  c.fillText(`${leoScore} / ${maxScore}`, 764, 128);
  c.restore();
}

function drawHighlightRing(c, x, y, r, pulse, color = '#FFC400') {
  c.save();
  const s = 1 + Math.sin(pulse * 8) * 0.04;
  c.strokeStyle = '#151820';
  c.lineWidth = 14;
  c.beginPath();
  c.arc(x, y, r * s, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = color;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(x, y, r * s, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

function drawMagnificationInset(c, roundIdx, diff, popU, extraNote = null) {
  if (popU <= 0.01) return;
  const { cvA, cvB } = BOARDS[roundIdx];
  const sc = easeOutBack(popU);
  const cx = 540;
  const cy = 720;
  const boxW = 680;
  const boxH = 260;

  c.save();
  c.translate(cx, cy);
  c.scale(sc, sc);
  c.fillStyle = '#0F172A';
  c.strokeStyle = '#FFC400';
  c.lineWidth = 7;
  c.shadowColor = 'rgba(0,0,0,0.65)';
  c.shadowBlur = 26;
  c.beginPath();
  c.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 24);
  c.fill();
  c.shadowColor = 'transparent';
  c.stroke();

  // Crop size around diff
  const cropW = 190;
  const cropH = 140;
  const sxA = clamp((diff.xA ?? diff.x) - cropW / 2, 0, BW - cropW);
  const syA = clamp((diff.yA ?? diff.y) - cropH / 2, 0, BH - cropH);
  const sxB = clamp((diff.xB ?? diff.x) - cropW / 2, 0, BW - cropW);
  const syB = clamp((diff.yB ?? diff.y) - cropH / 2, 0, BH - cropH);

  // Left zoom (Original A) & Right zoom (Changed B)
  c.drawImage(cvA, sxA, syA, cropW, cropH, -310, -78, 280, 185);
  c.drawImage(cvB, sxB, syB, cropW, cropH, 30, -78, 280, 185);

  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 4;
  c.strokeRect(-310, -78, 280, 185);
  c.strokeRect(30, -78, 280, 185);

  // Crisp vector arrow between A and B (no missing font glyphs!)
  c.fillStyle = '#FFC400';
  c.beginPath();
  c.moveTo(-20, 6); c.lineTo(2, 6); c.lineTo(2, -4); c.lineTo(22, 14);
  c.lineTo(2, 32); c.lineTo(2, 22); c.lineTo(-20, 22);
  c.closePath();
  c.fill();
  c.textAlign = 'center';
  c.textBaseline = 'middle';

  // Header label
  c.fillStyle = '#FFC400';
  c.font = '900 28px "Avenir Next", sans-serif';
  c.fillText(extraNote || diff.label, 0, -104);
  c.restore();
}

function drawCaption(c, t) {
  const cap = tl.captions.find((g) => t >= g.t0 - 0.04 && t <= g.t1);
  if (!cap) return;
  const isZico = cap.speaker === 'zico';

  c.save();
  c.font = '900 48px "Avenir Next", "Helvetica Neue", sans-serif';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.lineJoin = 'round';

  // Wrap into <= 2 lines inside 940 px
  const space = 13;
  const maxW = 920;
  const lines = [[]];
  let curW = 0;
  for (const w of cap.words) {
    const ww = c.measureText(w.w).width;
    if (lines[lines.length - 1].length > 0 && curW + space + ww > maxW && lines.length < 2) {
      lines.push([]);
      curW = 0;
    }
    lines[lines.length - 1].push({ ...w, width: ww });
    curW += (lines[lines.length - 1].length > 1 ? space : 0) + ww;
  }

  // Speaker badge pill cleanly above caption
  const baseY = 1488;
  c.fillStyle = isZico ? '#F4B400' : '#E84A5F';
  c.strokeStyle = '#151820';
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(470, baseY - lines.length * 60 - 44, 140, 34, 14);
  c.fill();
  c.stroke();
  c.fillStyle = isZico ? '#151820' : '#FFFFFF';
  c.font = '900 20px "Avenir Next", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(isZico ? 'ZICO' : 'LEO', 540, baseY - lines.length * 60 - 27);

  c.font = '900 48px "Avenir Next", "Helvetica Neue", sans-serif';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';

  for (let li = 0; li < lines.length; li++) {
    const row = lines[li];
    const rowW = row.reduce((a, b) => a + b.width, 0) + space * (row.length - 1);
    let x = 540 - rowW / 2;
    const y = baseY - (lines.length - 1 - li) * 60;
    for (const item of row) {
      const hot = (t >= item.t0 && t < item.t1 + 0.06) || (item.k && t >= item.t0);
      c.lineWidth = 10;
      c.strokeStyle = '#151820';
      c.strokeText(item.w, x, y);
      c.fillStyle = hot ? '#FFC400' : '#FFFFFF';
      c.fillText(item.w, x, y);
      x += item.width + space;
    }
  }
  c.restore();
}

function drawHosts(c, f, t, opts = {}) {
  const { zExpr = 'happy', lExpr = 'hopeful', zBadge = null, lBrow = 0, lSweat = 0, hideHosts = false, bigMode = false } = opts;
  if (hideHosts) return;
  const fIdx = clamp(f, 0, tl.frames - 1);
  const zMouth = tl.rms.zico[fIdx] || 0;
  const lMouth = tl.rms.leo[fIdx] || 0;
  const bob = Math.sin(t * 3.5) * 3;
  const blink = (f % 145) > 140 ? 1 : 0;

  if (bigMode) {
    drawZico(c, { x: 340, y: 1210, scale: 2.35, expr: zExpr, mouthOpen: zMouth, bob, blink, badge: zBadge, backpack: false, armR: { dx: 70, dy: -110 } });
    drawLeo(c, { x: 750, y: 880 + bob, scale: 2.25, facing: -1, expression: lExpr, eyebrowRaise: lBrow, mouthOpen: lMouth, sweat: lSweat, blink });
  } else {
    // Bottom host/contestant rail (y: 1520..1900, never overlaps puzzle boards!)
    c.save();
    c.fillStyle = 'rgba(15, 23, 42, 0.92)';
    c.fillRect(0, 1540, W, 380);
    c.strokeStyle = '#334155';
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 1540); c.lineTo(W, 1540); c.stroke();
    c.restore();

    drawZico(c, { x: 245, y: 1875, scale: 1.48, expr: zExpr, mouthOpen: zMouth, bob, blink, badge: zBadge, backpack: false, armR: { dx: 64, dy: -94 } });
    drawLeo(c, { x: 835, y: 1668 + bob, scale: 1.42, facing: -1, expression: lExpr, eyebrowRaise: lBrow, mouthOpen: lMouth, sweat: lSweat, blink });
  }
}

export function draw(cv, f, showCaps = true) {
  const c = cv.getContext('2d');
  c.resetTransform();
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.scale(cv.width / W, cv.height / H);

  const clampedF = clamp(f, 0, tl.frames - 1);
  const t = clampedF / FPS;

  // =========================================================================
  // 1. OPENING INTRO OVERLAY (00:00.0–00:06.0, frames 0..180)
  // =========================================================================
  if (clampedF < 180) {
    drawStudioBg(c, t, '#F4B400');
    // Bright game-show header
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 72px "Avenir Next", sans-serif';
    c.lineWidth = 14;
    c.strokeStyle = '#151820';
    c.strokeText('SPOT ALL 15 CHANGES!', 540, 220);
    c.fillStyle = '#FFFFFF';
    c.fillText('SPOT ALL 15 CHANGES!', 540, 220);

    // Big "3" badge (Shot 1: 0..78) -> "15 CHANGES · 5 ROUNDS" (Shot 2: 78..180)
    if (clampedF < 78) {
      const pop = easeOutBack(seg(t, 0.1, 0.45));
      c.translate(540, 440);
      c.scale(pop, pop);
      c.fillStyle = '#FFC400';
      c.strokeStyle = '#151820';
      c.lineWidth = 10;
      c.beginPath(); c.arc(0, 0, 110, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#151820';
      c.font = '900 132px "Avenir Next", sans-serif';
      c.fillText('3', 0, 6);
    } else {
      const pop = easeOutBack(seg(t, 2.6, 3.0));
      c.translate(540, 430);
      c.scale(pop, pop);
      c.fillStyle = '#0F172A';
      c.strokeStyle = '#FFC400';
      c.lineWidth = 8;
      c.beginPath(); c.roundRect(-360, -90, 720, 180, 30); c.fill(); c.stroke();
      c.fillStyle = '#FFC400';
      c.font = '900 56px "Avenir Next", sans-serif';
      c.fillText('15 CHANGES · 5 ROUNDS', 0, -24);
      c.fillStyle = '#FFFFFF';
      c.font = '800 38px "Avenir Next", sans-serif';
      c.fillText('SCORE 10+ TO BEAT LEO!', 0, 40);
    }
    c.restore();

    drawHosts(c, clampedF, t, { zExpr: 'excited', lExpr: 'hopeful', zBadge: clampedF < 78 ? '!' : null, bigMode: true });
    if (showCaps) drawCaption(c, t);
    return;
  }

  // =========================================================================
  // 2. ROUNDS 1–5 PUZZLE BOARDS (frames 180..8340)
  // =========================================================================
  if (clampedF < 8340) {
    const rd = ROUNDS.find((r) => clampedF >= r.inF && clampedF < r.outF) || ROUNDS[0];
    const meta = ROUND_META[rd.idx];
    const { cvA, cvB } = BOARDS[rd.idx];
    drawStudioBg(c, t, meta.accent);

    // Determine active reveal stage (0 = search, 1 = diff1, 2 = diff2, 3 = diff3)
    const stage = clampedF < rd.sEnd ? 0 : (clampedF < rd.r1 ? 1 : (clampedF < rd.r2 ? 2 : 3));
    const pips = [0, 0, 0];
    let curScore = rd.prevScore;
    for (let i = 0; i < stage; i++) {
      pips[i] = rd.leoFound[i] ? 1 : 2;
      if (rd.leoFound[i]) curScore += 1;
    }

    drawScoreboard(c, rd.idx + 1, meta.name, meta.difficulty, curScore, rd.maxScore, pips);

    // Draw stacked Top (Original A) & Bottom (Changed B) boards: 960x500 each!
    const bx = 60;
    const byA = 192;
    const byB = 736;

    c.save();
    // Board A frame
    c.fillStyle = '#0F172A';
    c.fillRect(bx - 8, byA - 8, BW + 16, BH + 16);
    c.drawImage(cvA, bx, byA);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 5;
    c.strokeRect(bx, byA, BW, BH);

    // Board B frame
    c.fillStyle = '#0F172A';
    c.fillRect(bx - 8, byB - 8, BW + 16, BH + 16);
    c.drawImage(cvB, bx, byB);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 5;
    c.strokeRect(bx, byB, BW, BH);

    // Subtle A / B corner tags
    for (const [label, yy] of [['A', byA], ['B', byB]]) {
      c.fillStyle = '#0F172A';
      c.strokeStyle = '#FFC400';
      c.lineWidth = 3;
      c.beginPath(); c.roundRect(bx + 12, yy + 12, 46, 40, 10); c.fill(); c.stroke();
      c.fillStyle = '#FFC400';
      c.font = '900 24px "Avenir Next", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(label, bx + 35, yy + 33);
    }
    c.restore();

    // Progress bar during SEARCH (y: 1258..1294)
    const searchStart = rd.idx === 0 ? 180 : rd.inF;
    if (stage === 0) {
      const u = clamp((clampedF - searchStart) / Math.max(1, rd.sEnd - searchStart));
      c.save();
      c.fillStyle = '#0F172A';
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 4;
      c.beginPath(); c.roundRect(60, 1260, 960, 34, 17); c.fill(); c.stroke();
      const grad = c.createLinearGradient(64, 0, 1016, 0);
      grad.addColorStop(0, '#34D399');
      grad.addColorStop(0.65, '#FFC400');
      grad.addColorStop(1, '#F87171');
      c.fillStyle = grad;
      c.beginPath(); c.roundRect(65, 1265, Math.max(20, 950 * u), 24, 12); c.fill();
      c.fillStyle = '#FFFFFF';
      c.font = '900 24px "Avenir Next", sans-serif';
      c.textAlign = 'center';
      const secsLeft = Math.ceil((rd.sEnd - clampedF) / FPS);
      c.fillText(`SPOT 3 DIFFERENCES · ${secsLeft}s`, 540, 1326);
      c.restore();
    } else {
      // Reveal highlight rings on BOTH A and B!
      for (let i = 0; i < stage; i++) {
        const d = meta.diffs[i];
        const col = rd.leoFound[i] ? '#34D399' : '#FFC400';
        drawHighlightRing(c, bx + (d.xA ?? d.x), byA + (d.yA ?? d.y), d.r, t, col);
        drawHighlightRing(c, bx + (d.xB ?? d.x), byB + (d.yB ?? d.y), d.r, t, col);
      }

      // Special Round 5 Straw Callback (04:08.7–04:18.4 = frames 7461..7752): show both straws side-by-side with "SAME IN BOTH — NO POINT!" (NO highlight ring on straw!)
      if (rd.idx === 4 && clampedF >= 7461 && clampedF < 7752) {
        const cb = meta.strawCallback;
        const pop = seg(clampedF, 7461, 7476);
        drawMagnificationInset(c, 4, { x: cb.x, y: cb.y, label: 'SAME STRAW IN BOTH · NO POINT!' }, pop);
      } else {
        // Active difference magnification inset for small details
        const activeIdx = stage - 1;
        const stageStart = activeIdx === 0 ? rd.sEnd : (activeIdx === 1 ? rd.r1 : rd.r2);
        const showInset = (clampedF - stageStart) >= 12 && (clampedF - stageStart) <= 135;
        if (showInset) {
          const pop = seg(clampedF, stageStart + 12, stageStart + 24);
          drawMagnificationInset(c, rd.idx, meta.diffs[activeIdx], pop);
        }
      }

      // Banner below boards naming current reveal
      const curD = meta.diffs[stage - 1];
      c.save();
      c.fillStyle = '#0F172A';
      c.strokeStyle = rd.leoFound[stage - 1] ? '#34D399' : '#FFC400';
      c.lineWidth = 4;
      c.beginPath(); c.roundRect(140, 1262, 800, 56, 20); c.fill(); c.stroke();
      c.fillStyle = '#FFFFFF';
      c.font = '900 30px "Avenir Next", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(`CHANGE ${stage}/3: ${curD.label}`, 540, 1291);
      c.restore();
    }

    // Character expressions per stage
    const zExpr = stage === 3 ? 'excited' : (stage === 0 ? 'curious' : 'happy');
    const lExpr = stage === 0 ? 'neutral' : (rd.leoFound[stage - 1] ? 'hopeful' : 'doubt');
    drawHosts(c, clampedF, t, {
      zExpr,
      lExpr,
      lBrow: stage > 0 && !rd.leoFound[stage - 1] ? 0.8 : 0.2,
      lSweat: stage === 3 && !rd.leoFound[2] ? 1 : 0,
    });
    drawCaption(c, t);
    return;
  }

  // =========================================================================
  // 3. FINAL SCOREBOARD (04:38–04:48, frames 8340..8640)
  // =========================================================================
  if (clampedF < 8640) {
    drawStudioBg(c, t, '#FFC400');
    const flipU = easeOutBack(seg(clampedF, 8340, 8368));
    c.save();
    c.translate(540, 440);
    c.scale(flipU, flipU);
    c.fillStyle = '#0F172A';
    c.strokeStyle = '#FFC400';
    c.lineWidth = 10;
    c.beginPath(); c.roundRect(-410, -210, 820, 420, 36); c.fill(); c.stroke();
    c.fillStyle = '#94A3B8';
    c.font = '900 42px "Avenir Next", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText("LEO'S FINAL SCORE", 0, -135);
    c.fillStyle = '#FFC400';
    c.font = '900 144px "Avenir Next", sans-serif';
    c.fillText('9 / 15', 0, -10);

    // 10/15 = YOU BEAT LEO! badge
    if (clampedF >= 8420) {
      const bPop = easeOutBack(seg(clampedF, 8420, 8442));
      c.save();
      c.translate(0, 128);
      c.scale(bPop, bPop);
      c.fillStyle = '#34D399';
      c.strokeStyle = '#151820';
      c.lineWidth = 6;
      c.beginPath(); c.roundRect(-330, -44, 660, 88, 24); c.fill(); c.stroke();
      c.fillStyle = '#0F172A';
      c.font = '900 42px "Avenir Next", sans-serif';
      c.fillText('10 / 15 = YOU BEAT LEO!', 0, 2);
      c.restore();
    }
    c.restore();

    drawHosts(c, clampedF, t, { zExpr: 'excited', lExpr: 'hopeful', bigMode: true });
    drawCaption(c, t);
    return;
  }

  // =========================================================================
  // 4. OUTRO — REMATCH END CARD (04:48–05:00, frames 8640..9000)
  // =========================================================================
  drawStudioBg(c, t, '#2F9C95');
  c.save();
  // Clean open recommendation box for YouTube end screen
  c.fillStyle = '#0F172A';
  c.strokeStyle = '#FFC400';
  c.lineWidth = 8;
  c.beginPath(); c.roundRect(110, 190, 860, 440, 32); c.fill(); c.stroke();
  c.fillStyle = '#FFC400';
  c.font = '900 48px "Avenir Next", sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('NEXT CHALLENGE', 540, 275);
  c.fillStyle = '#FFFFFF';
  c.font = '900 62px "Avenir Next", sans-serif';
  c.fillText('5 BRAIN TESTS', 540, 395);
  c.fillStyle = '#94A3B8';
  c.font = '800 32px "Avenir Next", sans-serif';
  c.fillText('TAP TO PLAY · REMATCH WITH LEO', 540, 515);

  // Subscribe pill
  c.fillStyle = '#E84A5F';
  c.strokeStyle = '#151820';
  c.lineWidth = 6;
  c.beginPath(); c.roundRect(310, 675, 460, 86, 43); c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF';
  c.font = '900 38px "Avenir Next", sans-serif';
  c.fillText('SUBSCRIBE · MINDFABLE', 540, 720);
  c.restore();

  drawHosts(c, clampedF, t, { zExpr: 'happy', lExpr: 'hopeful', bigMode: true });
  drawCaption(c, t);

  // Clean fade to black at very end (frames 8964..8999), no extra logo
  if (clampedF >= 8964) {
    const fadeU = smooth(seg(clampedF, 8964, 8999));
    c.fillStyle = `rgba(0, 0, 0, ${fadeU})`;
    c.fillRect(0, 0, W, H);
  }
}
