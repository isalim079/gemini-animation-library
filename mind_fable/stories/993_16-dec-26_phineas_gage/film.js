// MindFable — "A Rod Went Through His Head. He Walked Away. (Phineas Gage — 30s Acting Cut)"
// three.js r170 · 2D Lit Paper Diorama on multiplane camera · 1080x1920 · 60 fps · NeutralToneMapping
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const EV = TL.events;
const DUR = TL.duration;
const W = 1080;
const H = 1920;
const FPS = 60;

window.DUR = DUR;
await document.fonts.load('900 72px Nunito');

// ---------------------------------------------------------------------------
// Deterministic Math & Easing
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeInCubic = (k) => { const x = clamp(k); return x * x * x; };
const easeOutCubic = (k) => 1 - Math.pow(1 - clamp(k), 3);
const easeOutExpo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
const easeOutBack = (k, s = 1.7) => {
  const x = clamp(k) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
const step12 = (T) => Math.floor(T * 12 + 1e-6) / 12;

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getRms(arr, T) {
  if (!arr || !arr.length) return 0;
  const i = clamp(Math.floor(T * FPS), 0, arr.length - 1);
  return arr[i] || 0;
}

function isBlinking(T, period = 3.4, offset = 0.7) {
  const m = (T + offset) % period;
  return m < 0.14;
}

// ---------------------------------------------------------------------------
// Renderer & Post-Processing (Strict 1:1 Native 1080x1920, NeutralToneMapping)
// ---------------------------------------------------------------------------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#FFF6E5');
scene.fog = new THREE.FogExp2('#FFF6E5', 0.008);
const camera = new THREE.PerspectiveCamera(28, W / H, 0.08, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Lighting Rig (hemi + key + fill + mandatory front fill for 2D cards)
// ---------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight('#FFFBF0', '#DFD4C0', 0.85);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight('#FFF8EA', 0.92);
keyLight.position.set(2.2, 3.6, 3.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight('#EAF0FA', 0.45);
fillLight.position.set(-2.4, 2.0, 2.5);
scene.add(fillLight);

const frontFill = new THREE.DirectionalLight('#FFFFFF', 0.85);
frontFill.position.set(0.0, 1.0, 5.0);
scene.add(frontFill);

// ---------------------------------------------------------------------------
// Canvas & Paper Card Helpers
// ---------------------------------------------------------------------------
function canvasTex(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, ctx, tex };
}

const grainTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  const img = ctx.createImageData(512, 512);
  const r = mulberry32(993);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 247 + (r() - 0.5) * 14 + (r() < 0.015 ? -8 : 0);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v - 1;
    img.data[i * 4 + 2] = v - 3;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
})();

function paperMat(hex, rep = 2, rough = 0.92, opts = {}) {
  const t = grainTex.clone();
  t.repeat.set(rep, rep);
  t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    color: hex,
    map: t,
    roughness: rough,
    metalness: 0.0,
    ...opts,
  });
}

function makeCard(w, h, tex, opts = {}) {
  const geo = new THREE.PlaneGeometry(w, h);
  if (opts.pivotBottom) geo.translate(0, h * 0.5, 0);
  const mat = opts.unlit
    ? new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: opts.opacity ?? 1.0,
        depthWrite: opts.depthWrite ?? false,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: opts.alphaTest ?? 0.08,
        roughness: opts.rough ?? 0.90,
        metalness: 0.0,
        opacity: opts.opacity ?? 1.0,
        depthWrite: opts.depthWrite ?? true,
        side: THREE.DoubleSide,
      });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = opts.castShadow ?? false;
  m.receiveShadow = opts.receiveShadow ?? false;
  return m;
}

function makeContactShadow(rx = 0.22, rz = 0.06) {
  const { ctx, tex } = canvasTex(256, 128);
  const g = ctx.createRadialGradient(128, 64, 8, 128, 64, 118);
  g.addColorStop(0, 'rgba(42, 34, 26, 0.26)');
  g.addColorStop(0.65, 'rgba(42, 34, 26, 0.10)');
  g.addColorStop(1, 'rgba(42, 34, 26, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  tex.needsUpdate = true;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 2, rz * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  return m;
}

function createCharacterCard(w = 0.92, h = 1.08, res = 768) {
  const { cv, ctx, tex } = canvasTex(res, Math.round(res * (h / w)));
  const mesh = makeCard(w, h, tex, { pivotBottom: true, castShadow: true, alphaTest: 0.12 });
  return { cv, ctx, tex, mesh };
}

// ---------------------------------------------------------------------------
// Shared 2D Drawing Primitives (Rod, Dust Puff, Head Silhouette, Burst)
// ---------------------------------------------------------------------------
function drawIronRod2D(ctx, x1, y1, x2, y2, thickness = 18, blurTrail = 0) {
  ctx.save();
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  if (blurTrail > 0.01) {
    ctx.save();
    ctx.globalAlpha = blurTrail * 0.42;
    ctx.fillStyle = '#9BA5B4';
    ctx.beginPath();
    ctx.moveTo(-len * 0.45, -thickness * 0.42);
    ctx.lineTo(len * 0.5, -thickness * 0.38);
    ctx.lineTo(len * 0.5, thickness * 0.38);
    ctx.lineTo(-len * 0.45, thickness * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#5D6673';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -thickness * 0.5);
  ctx.lineTo(len * 0.78, -thickness * 0.44);
  ctx.lineTo(len, 0);
  ctx.lineTo(len * 0.78, thickness * 0.44);
  ctx.lineTo(0, thickness * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9BA5B4';
  ctx.beginPath();
  ctx.moveTo(6, -thickness * 0.28);
  ctx.lineTo(len * 0.74, -thickness * 0.22);
  ctx.lineTo(len * 0.86, -thickness * 0.05);
  ctx.lineTo(6, -thickness * 0.06);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3D444E';
  ctx.beginPath();
  ctx.moveTo(6, thickness * 0.16);
  ctx.lineTo(len * 0.74, thickness * 0.18);
  ctx.lineTo(len * 0.74, thickness * 0.36);
  ctx.lineTo(6, thickness * 0.40);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawDustPuff2D(ctx, cx, cy, prog, scale = 1.0) {
  if (prog <= 0.01 || prog >= 0.99) return;
  ctx.save();
  ctx.globalAlpha = (1 - prog) * 0.82;
  ctx.fillStyle = '#EFE3CE';
  ctx.strokeStyle = '#8C7B6B';
  ctx.lineWidth = 3.2;
  const spread = (18 + prog * 88) * scale;
  const rise = prog * 34 * scale;
  const rBase = (16 + prog * 26) * scale;
  const puffs = [
    [-spread, -rise * 0.5, rBase * 0.85],
    [-spread * 0.5, -rise * 1.1, rBase],
    [0, -rise * 0.7, rBase * 0.9],
    [spread * 0.5, -rise * 1.1, rBase],
    [spread, -rise * 0.5, rBase * 0.85],
  ];
  for (const [px, py, pr] of puffs) {
    ctx.beginPath();
    ctx.arc(cx + px, cy + py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeadSilhouette2D(ctx, cx, cy, s = 1.0, showLabels = false, pathProg = 1.0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  ctx.fillStyle = '#2A3342';
  ctx.strokeStyle = '#1B1E26';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-48, 175);
  ctx.quadraticCurveTo(-58, 118, -68, 78);
  ctx.bezierCurveTo(-132, 35, -138, -88, -62, -148);
  ctx.bezierCurveTo(10, -196, 108, -166, 122, -74);
  ctx.lineTo(126, -34);
  ctx.lineTo(154, 12);
  ctx.quadraticCurveTo(158, 24, 134, 28);
  ctx.lineTo(136, 46);
  ctx.lineTo(126, 54);
  ctx.lineTo(134, 70);
  ctx.quadraticCurveTo(130, 108, 96, 118);
  ctx.quadraticCurveTo(68, 124, 52, 175);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 246, 229, 0.12)';
  ctx.strokeStyle = 'rgba(255, 246, 229, 0.32)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(-8, -56, 86, 72, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 246, 229, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(82, -26, 15, 0, Math.PI * 2);
  ctx.stroke();

  // Progressive dotted trajectory line cheek -> behind eye -> top of skull
  const pp = clamp(pathProg);
  if (pp > 0.01) {
    ctx.save();
    ctx.strokeStyle = '#F4B400';
    ctx.lineWidth = 6.5;
    ctx.setLineDash([14, 12]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(118, 84);
    ctx.lineTo(lerp(118, -14, pp), lerp(84, -220, pp));
    ctx.stroke();
    ctx.restore();
  }

  const pts = [
    [92, 24, 0.18, 'CHEEK', 122, 42],
    [64, -40, 0.50, 'BEHIND EYE', 132, -32],
    [18, -148, 0.85, 'SKULL TOP', 48, -162],
  ];
  for (const [px, py, thr, lbl, lx, ly] of pts) {
    if (pp >= thr) {
      const popK = easeOutBack(clamp((pp - thr) / 0.14));
      ctx.fillStyle = '#F4B400';
      ctx.strokeStyle = '#1B1E26';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(px, py, 10.5 * popK, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (showLabels) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.scale(popK, popK);
        ctx.font = '900 42px Nunito, sans-serif';
        ctx.textAlign = 'left';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 9;
        ctx.strokeStyle = '#1B1E26';
        ctx.strokeText(lbl, 0, 0);
        ctx.fillStyle = '#FFFDF5';
        ctx.fillText(lbl, 0, 0);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

function drawBurstGlow2D(ctx, cx, cy, r, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
  g.addColorStop(0, 'rgba(255, 224, 122, 0.95)');
  g.addColorStop(0.42, 'rgba(244, 180, 0, 0.42)');
  g.addColorStop(1, 'rgba(244, 180, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 180, 0, 0.22)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - 0.08) * r * 0.95, cy + Math.sin(a - 0.08) * r * 0.95);
    ctx.lineTo(cx + Math.cos(a + 0.08) * r * 0.95, cy + Math.sin(a + 0.08) * r * 0.95);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ===========================================================================
// SHARED MULTIPLANE STUDIO ROOM (B1, B4b, B5, B7, Cover)
// ===========================================================================
const gStudio = new THREE.Group();
scene.add(gStudio);
{
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), paperMat('#FFF6E5', 3, 0.94));
  bg.position.set(0, 2.0, -3.2);
  bg.receiveShadow = true;
  gStudio.add(bg);

  // Subtle architectural baseboard & paper wall wainscoting for real room depth
  const trim = new THREE.Mesh(new THREE.BoxGeometry(14, 0.14, 0.06), paperMat('#E7D8BE', 2, 0.92));
  trim.position.set(0, 0.07, -2.5);
  gStudio.add(trim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), paperMat('#F5E8D0', 3, 0.94));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0);
  floor.receiveShadow = true;
  gStudio.add(floor);
}

// ===========================================================================
// B1 (0.0–2.5 s) HOOK
// ===========================================================================
const gB1 = new THREE.Group();
scene.add(gB1);
const b1Diag = canvasTex(1024, 1024);
const b1DiagCard = makeCard(1.32, 1.32, b1Diag.tex, { unlit: true, depthWrite: false });
b1DiagCard.position.set(0.0, 0.88, -0.75);
gB1.add(b1DiagCard);

const b1Zico = createCharacterCard(0.92, 1.08, 768);
b1Zico.mesh.position.set(-0.30, 0.0, 0.14);
gB1.add(b1Zico.mesh);
const b1ZicoSh = makeContactShadow(0.20, 0.05);
b1ZicoSh.position.set(-0.30, 0.004, 0.14);
gB1.add(b1ZicoSh);

const b1Leo = createCharacterCard(0.92, 1.08, 768);
b1Leo.mesh.position.set(0.32, 0.0, -0.02);
gB1.add(b1Leo.mesh);
const b1LeoSh = makeContactShadow(0.20, 0.05);
b1LeoSh.position.set(0.32, 0.004, -0.02);
gB1.add(b1LeoSh);

function drawB1Diagram(rodProg, burstAlpha, blurTrail) {
  const { ctx, cv, tex } = b1Diag;
  ctx.clearRect(0, 0, cv.width, cv.height);
  drawBurstGlow2D(ctx, 512, 340, 390, burstAlpha);
  drawHeadSilhouette2D(ctx, 512, 540, 1.24, false, 1.0);

  const xStart = lerp(760, 555, rodProg);
  const yStart = lerp(910, 615, rodProg);
  const xEnd = xStart - 340;
  const yEnd = yStart - 520;
  drawIronRod2D(ctx, xStart, yStart, xEnd, yEnd, 24, blurTrail);

  ctx.strokeStyle = 'rgba(43, 43, 43, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(xStart + 32, yStart + 46);
  ctx.lineTo(xStart - 76, yStart - 110);
  ctx.moveTo(xStart - 45, yStart + 70);
  ctx.lineTo(xStart - 135, yStart - 75);
  ctx.stroke();
  tex.needsUpdate = true;
}

// ===========================================================================
// B2 (2.5–6.0 s) 1848 VERMONT RAILROAD (body-weight tamping + dust puffs)
// ===========================================================================
const gB2 = new THREE.Group();
scene.add(gB2);
{
  const sky = canvasTex(1024, 1024);
  const g = sky.ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#F7D28B');
  g.addColorStop(0.55, '#FDE6B8');
  g.addColorStop(1, '#FFF3D8');
  sky.ctx.fillStyle = g;
  sky.ctx.fillRect(0, 0, 1024, 1024);
  sky.ctx.fillStyle = '#FFF9E2';
  sky.ctx.beginPath();
  sky.ctx.arc(760, 260, 110, 0, Math.PI * 2);
  sky.ctx.fill();
  sky.tex.needsUpdate = true;
  const skyCard = makeCard(11.0, 9.5, sky.tex, { unlit: true, depthWrite: false });
  skyCard.position.set(0, 2.2, -5.5);
  gB2.add(skyCard);

  const hills = canvasTex(1400, 700);
  const hc = hills.ctx;
  hc.fillStyle = '#9BA88D';
  hc.beginPath();
  hc.moveTo(0, 700);
  hc.lineTo(0, 320);
  hc.quadraticCurveTo(320, 160, 680, 290);
  hc.quadraticCurveTo(1060, 150, 1400, 270);
  hc.lineTo(1400, 700);
  hc.closePath();
  hc.fill();
  hc.fillStyle = '#758A6C';
  hc.beginPath();
  hc.moveTo(0, 700);
  hc.lineTo(0, 420);
  hc.quadraticCurveTo(420, 310, 820, 400);
  hc.quadraticCurveTo(1160, 300, 1400, 390);
  hc.lineTo(1400, 700);
  hc.closePath();
  hc.fill();
  hills.tex.needsUpdate = true;
  const hillsCard = makeCard(8.5, 4.2, hills.tex, { alphaTest: 0.05 });
  hillsCard.position.set(0, 1.35, -3.2);
  gB2.add(hillsCard);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), paperMat('#BFA07A', 3, 0.94));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  gB2.add(ground);

  const tracks = canvasTex(1200, 560);
  const tc = tracks.ctx;
  tc.save();
  tc.translate(600, 330);
  tc.rotate(-0.22);
  tc.fillStyle = '#5E422C';
  tc.strokeStyle = '#2B2B2B';
  tc.lineWidth = 5;
  for (let x = -640; x <= 640; x += 95) {
    tc.beginPath();
    tc.roundRect(x, -90, 44, 190, 6);
    tc.fill();
    tc.stroke();
  }
  for (const ry of [-44, 52]) {
    tc.fillStyle = '#737D8A';
    tc.beginPath();
    tc.rect(-700, ry, 1400, 20);
    tc.fill();
    tc.stroke();
  }
  tc.restore();
  tracks.tex.needsUpdate = true;
  const tracksCard = makeCard(4.6, 1.6, tracks.tex, { alphaTest: 0.08, depthWrite: false });
  tracksCard.position.set(0.0, 0.18, 0.95);
  gB2.add(tracksCard);
}

// Dynamic B2 Rock with growing crack (stages 0 -> 1 -> 2 -> 3 + 5.7s spark tease)
const b2Rock = canvasTex(800, 520);
const b2RockCard = makeCard(2.1, 1.35, b2Rock.tex, { pivotBottom: true, alphaTest: 0.1 });
b2RockCard.position.set(0.32, 0.0, -0.35);
gB2.add(b2RockCard);

function drawB2Rock(crackStage, sparkTease) {
  const { ctx, cv, tex } = b2Rock;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#8C7B6B';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(50, 490);
  ctx.lineTo(110, 230);
  ctx.lineTo(310, 195);
  ctx.lineTo(540, 220);
  ctx.lineTo(740, 310);
  ctx.lineTo(760, 490);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#716254';
  ctx.beginPath();
  ctx.moveTo(420, 208);
  ctx.lineTo(540, 220);
  ctx.lineTo(740, 310);
  ctx.lineTo(760, 490);
  ctx.lineTo(440, 490);
  ctx.closePath();
  ctx.fill();

  // Powder drill hole
  ctx.fillStyle = '#2B2B2B';
  ctx.beginPath();
  ctx.ellipse(395, 218, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Growing crack lines after each strike (stage 1, 2, 3)
  if (crackStage >= 1) {
    ctx.strokeStyle = '#1E1A16';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(395, 224);
    ctx.lineTo(372, 268);
    ctx.lineTo(388, 305);
    if (crackStage >= 2) {
      ctx.lineTo(356, 358);
      ctx.lineTo(375, 405);
      ctx.moveTo(372, 268);
      ctx.lineTo(332, 298);
      ctx.moveTo(395, 224);
      ctx.lineTo(432, 266);
      ctx.lineTo(418, 312);
    }
    if (crackStage >= 3) {
      ctx.lineTo(465, 362);
      ctx.lineTo(448, 430);
      ctx.moveTo(356, 358);
      ctx.lineTo(312, 398);
    }
    ctx.stroke();
  }

  // Dramatic 3rd-strike spark tease glow at 5.70s
  if (sparkTease > 0.02) {
    drawBurstGlow2D(ctx, 395, 218, 120 * sparkTease + 35, sparkTease);
  }
  tex.needsUpdate = true;
}

// Background 1848 workers reacting to each strike (both fully inside 9:16 frame)
const b2WorkerL = createCharacterCard(0.72, 0.85, 512);
b2WorkerL.mesh.position.set(-0.68, 0.02, -0.75);
gB2.add(b2WorkerL.mesh);

const b2WorkerR = createCharacterCard(0.72, 0.85, 512);
b2WorkerR.mesh.position.set(0.76, 0.02, -0.82);
gB2.add(b2WorkerR.mesh);

// Wind-swaying foreground/midground grass tufts
const b2Grass = canvasTex(1200, 320);
const b2GrassCard = makeCard(4.2, 1.05, b2Grass.tex, { unlit: true, depthWrite: false });
b2GrassCard.position.set(0.0, 0.25, 0.55);
gB2.add(b2GrassCard);

function drawB2Grass(t) {
  const { ctx, cv, tex } = b2Grass;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = '#566E49';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const tufts = [140, 290, 470, 760, 920, 1060];
  for (let i = 0; i < tufts.length; i++) {
    const bx = tufts[i];
    const sway = Math.sin(t * 3.8 + i * 1.1) * 16 + Math.sin(t * 7.2 + i) * 5;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(bx + dx, 290);
      ctx.quadraticCurveTo(bx + dx + sway * 0.5, 225, bx + dx * 1.6 + sway, 178 + Math.abs(dx));
      ctx.stroke();
    }
  }
  tex.needsUpdate = true;
}

const b2Birds = canvasTex(600, 260);
const b2BirdsCard = makeCard(2.2, 0.95, b2Birds.tex, { unlit: true, depthWrite: false });
b2BirdsCard.position.set(0, 2.25, -2.2);
gB2.add(b2BirdsCard);

const b2Gage = createCharacterCard(1.6, 1.8, 900);
b2Gage.mesh.position.set(0.05, 0.0, 0.05);
gB2.add(b2Gage.mesh);
const b2GageSh = makeContactShadow(0.30, 0.08);
b2GageSh.position.set(-0.08, 0.005, 0.05);
gB2.add(b2GageSh);

// ===========================================================================
// B3 (6.0–9.5 s) BLAST + PROGRESSIVE MEDICAL DIAGRAM
// ===========================================================================
const gB3 = new THREE.Group();
scene.add(gB3);
{
  const bg = canvasTex(1024, 1600);
  const bc = bg.ctx;
  bc.fillStyle = '#FFF6E5';
  bc.fillRect(0, 0, 1024, 1600);
  bc.strokeStyle = 'rgba(42, 63, 111, 0.07)';
  bc.lineWidth = 2;
  for (let x = 0; x < 1024; x += 64) { bc.beginPath(); bc.moveTo(x, 0); bc.lineTo(x, 1600); bc.stroke(); }
  for (let y = 0; y < 1600; y += 64) { bc.beginPath(); bc.moveTo(0, y); bc.lineTo(1024, y); bc.stroke(); }
  bg.tex.needsUpdate = true;
  const bgCard = makeCard(5.2, 6.2, bg.tex, { unlit: true, depthWrite: false });
  bgCard.position.set(0, 0.60, -1.6);
  gB3.add(bgCard);
}

const b3Diag = canvasTex(1024, 1400);
const b3DiagCard = makeCard(1.42, 1.94, b3Diag.tex, { unlit: true, depthWrite: false });
b3DiagCard.position.set(0.0, 0.62, 0.0);
gB3.add(b3DiagCard);

function drawB3Diagram(t) {
  const { ctx, cv, tex } = b3Diag;
  ctx.clearRect(0, 0, cv.width, cv.height);

  if (t >= 6.02 && t < 6.65) {
    const a = t < 6.20 ? seg(t, 6.02, 6.20) : 1 - seg(t, 6.20, 6.65);
    drawBurstGlow2D(ctx, 510, 845, 220 * (0.6 + a * 0.6), a * 0.92);
  }

  // Progressive dotted trajectory line drawing cheek -> behind eye -> top
  const pathProg = easeOutCubic(seg(t, EV.b3_rod_start, EV.b3_rod_exit - 0.15));
  drawHeadSilhouette2D(ctx, 370, 740, 0.90, true, pathProg);

  const travel = easeOutCubic(seg(t, EV.b3_rod_start, EV.b3_rod_exit));
  if (t >= 6.05) {
    const bx = lerp(502, 374, travel);
    const by = lerp(895, 588, travel);
    const tx = bx - 108;
    const ty = by - 252;

    // Thicker yellow rod motion trail (outer warm gold + bright inner core)
    if (travel > 0.02) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(244, 180, 0, 0.68)';
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(476, 830);
      ctx.lineTo(tx + 20, ty + 48);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 232, 130, 0.78)';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(476, 830);
      ctx.lineTo(tx + 20, ty + 48);
      ctx.stroke();
      ctx.restore();
    }
    const motionBlur = t < EV.b3_rod_exit ? 0.65 : 0.0;
    drawIronRod2D(ctx, bx, by, tx, ty, 20, motionBlur);
  }

  if (t >= EV.b3_rod_exit) {
    const k = easeOutCubic(seg(t, EV.b3_rod_exit, EV.b3_rod_exit + 0.55));
    ctx.save();
    ctx.strokeStyle = `rgba(244, 180, 0, ${(1 - k * 0.7).toFixed(3)})`;
    ctx.lineWidth = 8 * (1 - k * 0.5);
    ctx.beginPath();
    ctx.arc(386, 608, 22 + k * 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  tex.needsUpdate = true;
}

// ===========================================================================
// B4a (9.5–13.6 s) HE TALKS (Cart rolls in w/ bounce, Gage sits up & waves)
// ===========================================================================
const gB4a = new THREE.Group();
scene.add(gB4a);
{
  const sky = canvasTex(1024, 1024);
  const g = sky.ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#D9E8F2');
  g.addColorStop(0.55, '#F5EFE2');
  g.addColorStop(1, '#E8DFC8');
  sky.ctx.fillStyle = g;
  sky.ctx.fillRect(0, 0, 1024, 1024);
  sky.tex.needsUpdate = true;
  const skyCard = makeCard(8.5, 7.5, sky.tex, { unlit: true, depthWrite: false });
  skyCard.position.set(0, 1.8, -3.5);
  gB4a.add(skyCard);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), paperMat('#C8B28E', 3, 0.94));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  gB4a.add(ground);

  const bgHill = canvasTex(1200, 480);
  const hc = bgHill.ctx;
  hc.fillStyle = '#9DB094';
  hc.beginPath();
  hc.moveTo(0, 480);
  hc.lineTo(0, 240);
  hc.quadraticCurveTo(400, 140, 820, 220);
  hc.quadraticCurveTo(1060, 180, 1200, 210);
  hc.lineTo(1200, 480);
  hc.closePath();
  hc.fill();
  bgHill.tex.needsUpdate = true;
  const hCard = makeCard(6.5, 2.4, bgHill.tex, { alphaTest: 0.05 });
  hCard.position.set(0, 0.85, -2.0);
  gB4a.add(hCard);
}

const b4WorkerL = createCharacterCard(0.76, 0.88, 512);
b4WorkerL.mesh.position.set(-0.48, 0.22, -0.45);
gB4a.add(b4WorkerL.mesh);

const b4WorkerR = createCharacterCard(0.76, 0.88, 512);
b4WorkerR.mesh.position.set(0.48, 0.22, -0.45);
gB4a.add(b4WorkerR.mesh);

const b4Cart = canvasTex(1024, 1024);
const b4CartCard = makeCard(1.42, 1.42, b4Cart.tex, { pivotBottom: true, alphaTest: 0.08 });
b4CartCard.position.set(0.0, 0.0, 0.12);
gB4a.add(b4CartCard);
const b4CartSh = makeContactShadow(0.48, 0.09);
b4CartSh.position.set(0, 0.005, 0.12);
gB4a.add(b4CartSh);

function drawB4Cart(t, mouthOpen, blink) {
  const { ctx, cv, tex } = b4Cart;
  ctx.clearRect(0, 0, cv.width, cv.height);

  // Cart rolls in from right (9.50 -> 10.35s) with lively wheel bounce
  const rollK = easeOutCubic(seg(t, EV.b4_cart_in, EV.b4_cart_stop));
  const rollBounce = (1 - rollK) * Math.abs(Math.sin((t - EV.b4_cart_in) * 18)) * 22;
  const wheelRot = (1 - rollK) * Math.PI * 2.5;
  const rock = Math.sin((t - EV.b4_cart_in) * 2.4) * 0.012;

  // Gage sits up slow (9.75 -> 10.45s) + small friendly wave (10.55 -> 11.55s)
  const sitK = easeOutCubic(seg(t, 9.75, 10.45));
  const gageY = lerp(615, 522, sitK);
  const waveK = t >= 10.55 && t < 11.65 ? Math.sin(seg(t, 10.55, 11.65) * Math.PI) : 0;
  const waveOsc = Math.sin(t * 14) * 14 * waveK;

  ctx.save();
  ctx.translate(512, 860 - rollBounce);
  ctx.rotate(rock);
  ctx.translate(-512, -860);

  // Back cart plank
  ctx.fillStyle = '#7A5438';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(215, 540, 594, 180, 12);
  ctx.fill();
  ctx.stroke();

  // Gage sitting up calmly with bandage, smiling & small wave
  window.MindFableGage.drawGage(ctx, {
    x: 495,
    y: gageY,
    scale: 1.65,
    facing: 1,
    expr: 'calm',
    mouthOpen,
    blink,
    bandage: true,
    seated: true,
    headTilt: Math.sin(t * 1.4) * 0.03 + waveK * 0.04,
    leftHand: { dx: -44, dy: 64 },
    rightHand: {
      dx: lerp(48, 72, waveK),
      dy: lerp(42 + mouthOpen * 8, -22 + waveOsc, waveK),
    },
  });

  drawIronRod2D(ctx, 645, 760, 735, 290, 20);

  ctx.fillStyle = '#916543';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(195, 650, 634, 150, 12);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#6B482E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(205, 700); ctx.lineTo(818, 700);
  ctx.moveTo(205, 750); ctx.lineTo(818, 750);
  ctx.stroke();

  for (const wx of [305, 718]) {
    ctx.save();
    ctx.translate(wx, 845);
    ctx.fillStyle = '#5C3D26';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF6E5';
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#5C3D26';
    ctx.lineWidth = 8;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - wheelRot;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.stroke();
    }
    ctx.fillStyle = '#2B2B2B';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  tex.needsUpdate = true;
}

// ===========================================================================
// B4b (13.6–15.0 s) LEO CU ("WHAT?!" — eyes pop, jaw drop, head shake)
// ===========================================================================
const gB4b = new THREE.Group();
scene.add(gB4b);
const b4Leo = createCharacterCard(1.15, 1.32, 900);
b4Leo.mesh.position.set(0.0, -0.05, 0.05);
gB4b.add(b4Leo.mesh);

// ===========================================================================
// B5 (15.0–20.0 s) SIZE (Rod drops w/ shake+dust, Zico gulp, Leo measures/shrugs)
// ===========================================================================
const gB5 = new THREE.Group();
scene.add(gB5);

const b5Zico = createCharacterCard(0.92, 1.08, 768);
b5Zico.mesh.position.set(-0.36, 0.0, 0.0);
gB5.add(b5Zico.mesh);
const b5ZicoSh = makeContactShadow(0.20, 0.05);
b5ZicoSh.position.set(-0.36, 0.004, 0.0);
gB5.add(b5ZicoSh);

const b5Leo = createCharacterCard(0.92, 1.08, 768);
b5Leo.mesh.position.set(0.38, 0.0, 0.0);
gB5.add(b5Leo.mesh);
const b5LeoSh = makeContactShadow(0.20, 0.05);
b5LeoSh.position.set(0.38, 0.004, 0.0);
gB5.add(b5LeoSh);

const b5Rod = canvasTex(512, 1280);
const b5RodCard = makeCard(0.62, 1.56, b5Rod.tex, { pivotBottom: true, alphaTest: 0.08 });
b5RodCard.position.set(0.0, 0.0, 0.14);
gB5.add(b5RodCard);
const b5RodSh = makeContactShadow(0.14, 0.04);
b5RodSh.position.set(0.0, 0.004, 0.14);
gB5.add(b5RodSh);

function drawB5Rod(t) {
  const { ctx, cv, tex } = b5Rod;
  ctx.clearRect(0, 0, cv.width, cv.height);

  // Rod drops from sky (15.00 -> 15.32s) with ground-impact dust puff + metal ring waves
  const dropK = easeInCubic(seg(t, EV.b5_rod_drop, EV.b5_rod_land));
  const dropY = lerp(-1050, 0, dropK);
  const landAge = t - EV.b5_rod_land;
  const vibX = landAge >= 0 && landAge < 0.45 ? Math.sin(landAge * 72) * 7 * (1 - landAge / 0.45) : 0;

  drawIronRod2D(ctx, 256 + vibX, 1245 + dropY, 256 + vibX, 95 + dropY, 34, dropK < 0.98 ? 0.5 : 0);

  if (landAge >= 0) {
    // Dust puff at impact base
    drawDustPuff2D(ctx, 256, 1230, seg(t, EV.b5_rod_land, EV.b5_rod_land + 0.55), 1.25);

    // Clean measurement bracket ticks
    const tickA = smooth(seg(t, EV.b5_rod_land + 0.1, EV.b5_rod_land + 0.4));
    ctx.strokeStyle = `rgba(43, 43, 43, ${(0.45 * tickA).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(165, 110); ctx.lineTo(165, 1235);
    ctx.moveTo(150, 110); ctx.lineTo(182, 110);
    ctx.moveTo(150, 1235); ctx.lineTo(182, 1235);
    ctx.stroke();

    // Clang shockwaves
    if (landAge < 0.50) {
      const k = 1 - landAge / 0.50;
      ctx.strokeStyle = `rgba(244, 180, 0, ${(k * 0.95).toFixed(3)})`;
      ctx.lineWidth = 6;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(256 + dir * 28, 720, 32 + (1 - k) * 65, dir > 0 ? -0.8 : Math.PI - 0.8, dir > 0 ? 0.8 : Math.PI + 0.8);
        ctx.stroke();
      }
    }
  }
  tex.needsUpdate = true;
}

// ===========================================================================
// B6 (20.0–25.0 s) CHANGE (Split-screen: bounce idle laugh vs trembling recoil)
// ===========================================================================
const gB6 = new THREE.Group();
scene.add(gB6);
const b6Split = canvasTex(1080, 1920);
const b6SplitCard = makeCard(1.38, 2.45, b6Split.tex, { unlit: true, depthWrite: false });
b6SplitCard.position.set(0.0, 0.59, 0.0);
gB6.add(b6SplitCard);

function drawB6Split(t) {
  const { ctx, cv, tex } = b6Split;
  const Wc = cv.width;
  const Hc = cv.height;
  const mid = Wc * 0.5;
  ctx.clearRect(0, 0, Wc, Hc);

  // LEFT HALF: Warm gold kind Gage laughing with friends (bounce idle)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, mid, Hc);
  ctx.clip();

  const gl = ctx.createLinearGradient(0, 0, 0, Hc);
  gl.addColorStop(0, '#FCE3A6');
  gl.addColorStop(0.62, '#F7D288');
  gl.addColorStop(1, '#DEC08A');
  ctx.fillStyle = gl;
  ctx.fillRect(0, 0, mid, Hc);
  ctx.fillStyle = '#CFA972';
  ctx.fillRect(0, 1180, mid, Hc - 1180);
  drawBurstGlow2D(ctx, 160, 340, 260, 0.45);

  const bounceG = Math.abs(Math.sin(t * 6.5)) * 12;
  const bounceF1 = Math.abs(Math.sin(t * 6.5 + 1.0)) * 10;
  const bounceF2 = Math.abs(Math.sin(t * 6.5 + 2.1)) * 10;
  const waveY = Math.sin(t * 6.5) * 14;

  window.MindFableGage.drawWorker(ctx, {
    x: 118, y: 1050 - bounceF1, scale: 1.10, facing: 1, expr: 'smile', coat: '#6F8B74', hat: false, wave: true,
  });
  window.MindFableGage.drawWorker(ctx, {
    x: 425, y: 1055 - bounceF2, scale: 1.08, facing: -1, expr: 'smile', coat: '#8E6B53', hat: true,
  });
  window.MindFableGage.drawGage(ctx, {
    x: 272,
    y: 1065 - bounceG,
    scale: 1.32,
    facing: 1,
    expr: 'smile',
    mouthOpen: 0.25 + Math.abs(Math.sin(t * 8)) * 0.25,
    blink: false,
    headTilt: Math.sin(t * 3.2) * 0.06,
    squash: 1 + Math.sin(t * 13) * 0.03,
    leftHand: { dx: -52, dy: 64 },
    rightHand: { dx: 64, dy: -26 + waveY },
  });
  ctx.restore();

  // RIGHT HALF: Cold blue-grey angry Gage shaking fist + friends stepping back trembling
  ctx.save();
  ctx.beginPath();
  ctx.rect(mid, 0, mid, Hc);
  ctx.clip();

  const gr = ctx.createLinearGradient(0, 0, 0, Hc);
  gr.addColorStop(0, '#4E6078');
  gr.addColorStop(0.62, '#6A7D94');
  gr.addColorStop(1, '#4C5A6B');
  ctx.fillStyle = gr;
  ctx.fillRect(mid, 0, mid, Hc);
  ctx.fillStyle = '#3F4B5C';
  ctx.fillRect(mid, 1180, mid, Hc - 1180);

  // Gage fist shake x2 (20.95s and 22.05s) + friends step back & tremble
  const fs1 = t >= EV.b6_fist_shake1 && t < EV.b6_fist_shake1 + 0.65
    ? Math.sin(seg(t, EV.b6_fist_shake1, EV.b6_fist_shake1 + 0.65) * Math.PI)
    : 0;
  const fs2 = t >= EV.b6_fist_shake2 && t < EV.b6_fist_shake2 + 0.75
    ? Math.sin(seg(t, EV.b6_fist_shake2, EV.b6_fist_shake2 + 0.75) * Math.PI)
    : 0;
  const angerK = Math.max(smooth(seg(t, EV.b6_fist_shake1 - 0.15, EV.b6_fist_shake1 + 0.15)), fs1, fs2);
  const fistShake = (fs1 + fs2) > 0.05 ? Math.sin(t * 42) * 18 * Math.max(fs1, fs2) : 0;
  const recoilShift = easeOutCubic(seg(t, EV.b6_door_slam, EV.b6_door_slam + 0.35)) * 34 + fs2 * 14;
  const tremble = t >= EV.b6_door_slam ? Math.sin(t * 50) * 6.5 : 0;

  window.MindFableGage.drawWorker(ctx, {
    x: 860 + recoilShift * 0.6 + tremble, y: 1050, scale: 1.06, facing: -1, expr: 'surprised', coat: '#4D5C6E', hat: false, recoil: true,
  });
  window.MindFableGage.drawWorker(ctx, {
    x: 965 + recoilShift - tremble, y: 1058, scale: 1.02, facing: -1, expr: 'surprised', coat: '#586270', hat: true, recoil: true,
  });
  window.MindFableGage.drawGage(ctx, {
    x: 685,
    y: 1065 - Math.max(fs1, fs2) * 8,
    scale: 1.32,
    facing: 1,
    expr: 'angry',
    angerCross: true,
    headTilt: -0.06 - angerK * 0.06,
    squash: 1 + Math.max(fs1, fs2) * 0.06,
    leftHand: { dx: -54, dy: 44, fist: true },
    rightHand: { dx: lerp(54, 76, angerK), dy: lerp(22, -32, angerK) + fistShake, fist: true },
  });
  ctx.restore();

  ctx.fillStyle = '#1B1E26';
  ctx.fillRect(mid - 7, 0, 14, Hc);

  ctx.font = '900 44px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#1B1E26';
  ctx.fillStyle = '#FFF6E5';
  ctx.strokeText('BEFORE', mid * 0.5, 420);
  ctx.fillText('BEFORE', mid * 0.5, 420);
  ctx.strokeText('AFTER', mid * 1.5, 420);
  ctx.fillText('AFTER', mid * 1.5, 420);
  tex.needsUpdate = true;
}

// ===========================================================================
// CALENDAR PAGES WIPE OVERLAY (24.65–25.00 s, B6 -> B7)
// ===========================================================================
const calWipe = canvasTex(1080, 1920);
const calWipeCard = makeCard(2.4, 4.2, calWipe.tex, { unlit: true, depthWrite: false });
calWipeCard.renderOrder = 999;
scene.add(calWipeCard);

function drawCalendarWipe(t) {
  const k = seg(t, EV.b6_cal_wipe, EV.b7);
  calWipeCard.visible = k > 0 && k < 1;
  if (!calWipeCard.visible) return;
  const { ctx, cv, tex } = calWipe;
  ctx.clearRect(0, 0, cv.width, cv.height);

  const years = ['1848', '1854', '1860'];
  for (let i = 0; i < 3; i++) {
    const pk = seg(k, i * 0.14, 0.62 + i * 0.18);
    const x = lerp(1280, -1180, easeOutCubic(pk));
    const rot = lerp(0.18, -0.14, pk);
    ctx.save();
    ctx.translate(x + 540, 960);
    ctx.rotate(rot);
    ctx.fillStyle = '#FFF9EE';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(-420, -560, 840, 1120, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C83737';
    ctx.beginPath();
    ctx.roundRect(-420, -560, 840, 190, [28, 28, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1B1E26';
    ctx.font = '900 220px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(years[i], 0, 120);
    ctx.restore();
  }
  tex.needsUpdate = true;
}

// ===========================================================================
// B7 (25.0–30.0 s) PAYOFF + LOOP
// ===========================================================================
const gB7 = new THREE.Group();
scene.add(gB7);

const b7Cal = canvasTex(768, 768);
const b7CalCard = makeCard(0.95, 0.95, b7Cal.tex, { unlit: true, depthWrite: false });
b7CalCard.position.set(0.0, 0.92, -0.75);
gB7.add(b7CalCard);

const b7LoopCard = makeCard(1.32, 1.32, b1Diag.tex, { unlit: true, depthWrite: false, opacity: 0 });
b7LoopCard.position.set(0.0, 0.88, -0.75);
gB7.add(b7LoopCard);

const b7Zico = createCharacterCard(0.92, 1.08, 768);
b7Zico.mesh.position.set(-0.30, 0.0, 0.14);
gB7.add(b7Zico.mesh);
const b7ZicoSh = makeContactShadow(0.20, 0.05);
b7ZicoSh.position.set(-0.30, 0.004, 0.14);
gB7.add(b7ZicoSh);

const b7Leo = createCharacterCard(0.92, 1.08, 768);
b7Leo.mesh.position.set(0.32, 0.0, -0.02);
gB7.add(b7Leo.mesh);
const b7LeoSh = makeContactShadow(0.20, 0.05);
b7LeoSh.position.set(0.32, 0.004, -0.02);
gB7.add(b7LeoSh);

function drawB7Calendar(t) {
  const { ctx, cv, tex } = b7Cal;
  ctx.clearRect(0, 0, cv.width, cv.height);

  const flipK = seg(t, EV.b7_cal_start, EV.b7_cal_stop);
  const year = Math.min(1860, 1848 + Math.floor(flipK * 12.99));
  const fadeOut = 1 - smooth(seg(t, 28.90, 29.50));
  if (fadeOut <= 0.01) {
    b7CalCard.visible = false;
    return;
  }
  b7CalCard.visible = true;
  b7CalCard.material.opacity = fadeOut;

  ctx.save();
  ctx.translate(384, 384);
  const pop = t >= EV.b7_cal_stop && t < EV.b7_cal_stop + 0.25
    ? lerp(1.08, 1.0, easeOutCubic(seg(t, EV.b7_cal_stop, EV.b7_cal_stop + 0.25)))
    : 1.0;
  ctx.scale(pop, pop);

  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(-240, -220, 480, 440, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C83737';
  ctx.beginPath();
  ctx.roundRect(-240, -220, 480, 96, [26, 26, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2B2B2B';
  for (const rx of [-120, 0, 120]) {
    ctx.beginPath();
    ctx.roundRect(rx - 14, -245, 28, 52, 12);
    ctx.fill();
  }

  ctx.fillStyle = year === 1860 ? '#1B1E26' : '#4A5568';
  ctx.font = '900 156px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(year), 0, 86);

  if (flipK > 0.01 && flipK < 0.99) {
    const phase = (flipK * 12) % 1;
    ctx.save();
    ctx.translate(0, -124);
    ctx.scale(1, Math.cos(phase * Math.PI));
    ctx.fillStyle = 'rgba(255, 246, 229, 0.88)';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.rect(-232, 0, 464, 320);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  tex.needsUpdate = true;
}

// ===========================================================================
// DEDICATED COVER GROUP
// ===========================================================================
const gCover = new THREE.Group();
gCover.visible = false;
scene.add(gCover);
const covDiag = canvasTex(1024, 1024);
const covDiagCard = makeCard(1.12, 1.12, covDiag.tex, { unlit: true, depthWrite: false });
covDiagCard.position.set(0.24, 0.58, -0.15);
gCover.add(covDiagCard);
const covZico = createCharacterCard(1.05, 1.22, 900);
covZico.mesh.position.set(-0.28, 0.0, 0.14);
gCover.add(covZico.mesh);

// ---------------------------------------------------------------------------
// Camera Evaluator
// ---------------------------------------------------------------------------
function evalShotCamera(t) {
  let shot = SC.shots[SC.shots.length - 1];
  for (const s of SC.shots) {
    if (t >= s.t0 && t < s.t1) { shot = s; break; }
  }
  const keys = shot.keys;
  if (t <= keys[0].t) return { p: keys[0].p, l: keys[0].l, f: keys[0].f, shot };
  if (t >= keys[keys.length - 1].t) {
    const last = keys[keys.length - 1];
    return { p: last.p, l: last.l, f: last.f, shot };
  }
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  let u = clamp((t - k0.t) / Math.max(1e-5, k1.t - k0.t));
  if (shot.id === 'B3_BLAST_DIAGRAM' && (i === 0 || i === 2)) u = easeOutExpo(u);
  else if (shot.id === 'B4B_LEO_CU' && i === 0) u = easeOutExpo(u);
  else u = smooth(u);

  return {
    p: [lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u)],
    l: [lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u)],
    f: lerp(k0.f, k1.f, u),
    shot,
  };
}

// ---------------------------------------------------------------------------
// DOM Overlays & Captions
// ---------------------------------------------------------------------------
const hookEl = document.getElementById('hookText');
const dateEl = document.getElementById('dateBadge');
const rehookEl = document.getElementById('rehookText');
const talkingEl = document.getElementById('talkingBadge');
const sizeEl = document.getElementById('sizeStack');
const swEls = ['sw1', 'sw2', 'sw3', 'sw4'].map((id) => document.getElementById(id));
const changeEl = document.getElementById('changeBadge');
const payoffEl = document.getElementById('payoffText');
const shareEl = document.getElementById('shareText');
const coverTitleEl = document.getElementById('coverTitle');
const flashEl = document.getElementById('whiteFlash');
const capsRoot = document.getElementById('caps');

const capEls = TL.captions.map((c) => {
  const el = document.createElement('div');
  el.className = 'cap';
  el.style.display = 'none';
  const lineDivs = [];
  for (let li = 0; li < c.lines; li++) {
    const ld = document.createElement('span');
    ld.className = 'line';
    el.appendChild(ld);
    lineDivs.push(ld);
  }
  const wordSpans = c.words.map((w) => {
    const sp = document.createElement('span');
    sp.className = 'w' + (w.kw ? ' k' : '');
    sp.textContent = w.w;
    lineDivs[w.line].appendChild(sp);
    lineDivs[w.line].appendChild(document.createTextNode(' '));
    return { el: sp, t0: w.t0, t1: w.t1 };
  });
  capsRoot.appendChild(el);
  return { el, t0: c.t0, t1: c.t1, wordSpans };
});

// ---------------------------------------------------------------------------
// Main Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
let lastStep12 = -1;

window.render = function (rawT) {
  const T = clamp(rawT, 0, DUR);
  const T12 = step12(T);
  const redraw = T12 !== lastStep12 || T === 0;
  lastStep12 = T12;

  coverTitleEl.style.opacity = '0';
  gCover.visible = false;

  const inB1 = T < EV.b2;
  const inB2 = T >= EV.b2 && T < EV.b3;
  const inB3 = T >= EV.b3 && T < EV.b4;
  const inB4a = T >= EV.b4 && T < EV.b4b;
  const inB4b = T >= EV.b4b && T < EV.b5;
  const inB5 = T >= EV.b5 && T < EV.b6;
  const inB6 = T >= EV.b6 && T < EV.b7;
  const inB7 = T >= EV.b7;

  gStudio.visible = inB1 || inB4b || inB5 || inB7;
  gB1.visible = inB1;
  gB2.visible = inB2;
  gB3.visible = inB3;
  gB4a.visible = inB4a;
  gB4b.visible = inB4b;
  gB5.visible = inB5;
  gB6.visible = inB6;
  gB7.visible = inB7;

  if (inB2) {
    scene.background.set('#F7D28B');
    scene.fog.color.set('#F7D28B');
    hemiLight.color.set('#FFF2CE');
    keyLight.color.set('#FFE0A3');
    keyLight.intensity = 1.05;
  } else if (inB4a) {
    scene.background.set('#E6ECF2');
    scene.fog.color.set('#E6ECF2');
    hemiLight.color.set('#FFFBF2');
    keyLight.color.set('#FFF4DC');
    keyLight.intensity = 0.96;
  } else {
    scene.background.set('#FFF6E5');
    scene.fog.color.set('#FFF6E5');
    hemiLight.color.set('#FFFBF0');
    keyLight.color.set('#FFF8EA');
    keyLight.intensity = 0.92;
  }

  const cam = evalShotCamera(T);
  const d = Math.hypot(cam.p[0] - cam.l[0], cam.p[1] - cam.l[1], cam.p[2] - cam.l[2]);
  const loopStill = (T < 0.12 ? seg(T, 0, 0.12) : 1.0) * (1 - seg(T, 29.45, 29.95));
  const breath = 0.0028 * d * loopStill;
  let sx = (0.6 * Math.sin(0.9 * T) + 0.25 * Math.sin(2.3 * T + 1.0)) * breath;
  let sy = (0.5 * Math.sin(1.1 * T + 2.0) + 0.2 * Math.sin(2.9 * T)) * breath;

  // Impact shakes: B1 boom (0.0-0.22s), B3 blast (6.20-6.50s), B5 rod drop ground shake (15.32-15.60s)
  if (T < 0.22) {
    const sk = (1 - seg(T, 0, 0.22)) * 0.006 * d;
    sx += Math.sin(T * 92) * sk;
    sy += Math.cos(T * 78) * sk;
  } else if (T >= EV.b3_blast && T < EV.b3_blast + 0.30) {
    const sk = (1 - seg(T, EV.b3_blast, EV.b3_blast + 0.30)) * 0.007 * d;
    sx += Math.sin((T - EV.b3_blast) * 96) * sk;
    sy += Math.cos((T - EV.b3_blast) * 80) * sk;
  } else if (T >= EV.b5_rod_land && T < EV.b5_rod_land + 0.28) {
    const sk = (1 - seg(T, EV.b5_rod_land, EV.b5_rod_land + 0.28)) * 0.0065 * d;
    sx += Math.sin((T - EV.b5_rod_land) * 88) * sk;
    sy += Math.cos((T - EV.b5_rod_land) * 74) * sk;
  }

  camera.fov = cam.f;
  camera.near = clamp(0.04 * d, 0.02, 0.4);
  camera.position.set(cam.p[0] + sx, cam.p[1] + sy, cam.p[2]);
  camera.lookAt(cam.l[0], cam.l[1], cam.l[2]);
  camera.updateProjectionMatrix();

  // -------------------------------------------------------------------------
  // Beat Acting & Animation
  // -------------------------------------------------------------------------
  if (inB1) {
    const rodProg = easeOutCubic(seg(T, 0.0, 1.35));
    const burstA = 0.92 - 0.30 * seg(T, 0.0, 1.2);
    const blurTrail = 1 - smooth(seg(T, 0.15, 0.85));
    drawB1Diagram(rodProg, burstA, blurTrail);

    // Zico jump-back anticipation (0.00 -> 0.24s) + trembling hold
    const hopK = seg(T, 0.0, 0.24);
    const hopArc = Math.sin(hopK * Math.PI) * 0.06;
    const hopX = lerp(-0.24, -0.30, easeOutCubic(hopK));
    const trembleX = T > 0.24 ? Math.sin(T * 42) * 0.004 : 0;
    b1Zico.mesh.position.set(hopX + trembleX, hopArc, 0.14);
    b1ZicoSh.position.set(hopX, 0.004, 0.14);

    if (redraw) {
      b1Zico.ctx.clearRect(0, 0, b1Zico.cv.width, b1Zico.cv.height);
      window.MindFableZico.drawZico(b1Zico.ctx, {
        x: 384,
        y: 830,
        scale: 2.18,
        expr: 'surprised',
        mouthOpen: 0.76,
        blink: 0,
        lookX: 6,
        lookY: -2,
        headTilt: -0.09,
        bob: Math.sin(T12 * 3.8) * 4,
        backpack: true,
        armL: { dx: -72, dy: -162 },
        armR: { dx: 74, dy: -168 },
        badge: '!',
      });
      b1Zico.tex.needsUpdate = true;

      // Leo: slow blink (0.65 -> 0.98s), arms crossed, smug head tilt, lip-synced "Fake."
      const slowBlink = T12 >= 0.65 && T12 <= 0.98 ? 1 : 0;
      const leoMo = getRms(TL.rms_leo, T12);
      b1Leo.ctx.clearRect(0, 0, b1Leo.cv.width, b1Leo.cv.height);
      window.MindFableLeo.drawLeo(b1Leo.ctx, {
        x: 384,
        y: 550,
        scale: 2.18,
        facing: -1,
        expression: 'smug',
        eyebrowRaise: 1.0,
        mouthOpen: leoMo,
        blink: slowBlink,
        headTilt: 7.5 + Math.sin(T12 * 2.0) * 1.5,
        armL: { dx: 24, dy: 44 },
        armR: { dx: -24, dy: 42 },
      });
      b1Leo.tex.needsUpdate = true;
    }
  } else if (inB2) {
    // Birds gliding across sky
    b2Birds.ctx.clearRect(0, 0, b2Birds.cv.width, b2Birds.cv.height);
    b2Birds.ctx.strokeStyle = '#3B342C';
    b2Birds.ctx.lineWidth = 4.5;
    b2Birds.ctx.lineCap = 'round';
    const bp = seg(T, EV.b2, EV.b3);
    for (let i = 0; i < 3; i++) {
      const bx = lerp(560, 40, clamp(bp * 1.2 - i * 0.12));
      const by = 90 + i * 38 + Math.sin(T * 6 + i * 2) * 8;
      const flap = Math.sin(T * 11 + i * 1.7) * 14;
      b2Birds.ctx.beginPath();
      b2Birds.ctx.moveTo(bx - 18, by + flap);
      b2Birds.ctx.quadraticCurveTo(bx - 8, by - 8, bx, by);
      b2Birds.ctx.quadraticCurveTo(bx + 8, by - 8, bx + 18, by + flap);
      b2Birds.ctx.stroke();
    }
    b2Birds.tex.needsUpdate = true;

    // Wind-swaying grass every frame (60 fps)
    drawB2Grass(T);

    if (redraw) {
      const ctx = b2Gage.ctx;
      ctx.clearRect(0, 0, b2Gage.cv.width, b2Gage.cv.height);

      // Rock crack stage grows after each strike + dramatic spark tease on 3rd strike at 5.70s
      const crackStage = T12 >= EV.b2_clink3 ? 3 : T12 >= EV.b2_clink2 ? 2 : T12 >= EV.b2_clink1 ? 1 : 0;
      const sparkTease = T12 >= EV.b2_clink3 ? clamp(1 - (T12 - EV.b2_clink3) / 0.28) : 0;
      drawB2Rock(crackStage, sparkTease);

      // Body-weight tamping cycle: bend down -> lift up -> strike down + dust puff + worker flinch!
      let lift = 0;
      let squash = 1.0;
      let bodyY = 660;
      let spark = 0;
      let dustP = 0;
      let workerReact = 0;
      for (const ct of [EV.b2_clink1, EV.b2_clink2, EV.b2_clink3]) {
        const dt = T12 - ct;
        if (dt >= -0.48 && dt < -0.15) {
          const k = smooth((dt + 0.48) / 0.33);
          lift = -62 * k;
          squash = lerp(1.0, 1.09, k);
          bodyY = lerp(660, 644, k);
        } else if (dt >= -0.15 && dt < 0) {
          const k = easeInCubic((dt + 0.15) / 0.15);
          lift = lerp(-62, 24, k);
          squash = lerp(1.09, 0.89, k);
          bodyY = lerp(644, 676, k);
        } else if (dt >= 0 && dt < 0.42) {
          const k = easeOutCubic(dt / 0.42);
          lift = lerp(24, 0, k);
          squash = lerp(0.89, 1.0, k);
          bodyY = lerp(676, 660, k);
          spark = Math.max(spark, clamp(1 - dt / 0.20));
          dustP = Math.max(dustP, clamp(dt / 0.42));
          workerReact = Math.max(workerReact, Math.sin(clamp(dt / 0.32) * Math.PI));
        }
      }
      if (T12 >= EV.b2_rod_raise - 0.10) {
        lift = lerp(lift, -72, easeOutCubic(seg(T12, EV.b2_rod_raise - 0.10, EV.b3)));
      }

      // Background workers physically react/flinch on each strike + idle breath
      const wBob = Math.sin(T12 * 4.0) * 4;
      b2WorkerL.ctx.clearRect(0, 0, b2WorkerL.cv.width, b2WorkerL.cv.height);
      window.MindFableGage.drawWorker(b2WorkerL.ctx, {
        x: 256 - workerReact * 12,
        y: 365 - workerReact * 14 + wBob,
        scale: 1.48,
        facing: 1,
        expr: workerReact > 0.25 || sparkTease > 0.1 ? 'surprised' : 'calm',
        coat: '#566475',
        hat: true,
        recoil: workerReact > 0.25 || sparkTease > 0.1,
      });
      b2WorkerL.tex.needsUpdate = true;

      b2WorkerR.ctx.clearRect(0, 0, b2WorkerR.cv.width, b2WorkerR.cv.height);
      window.MindFableGage.drawWorker(b2WorkerR.ctx, {
        x: 256 + workerReact * 12,
        y: 365 - workerReact * 12 - wBob,
        scale: 1.45,
        facing: -1,
        expr: workerReact > 0.25 || sparkTease > 0.1 ? 'surprised' : 'calm',
        coat: '#736052',
        hat: false,
        recoil: workerReact > 0.25 || sparkTease > 0.1,
      });
      b2WorkerR.tex.needsUpdate = true;

      window.MindFableGage.drawGage(ctx, {
        x: 375,
        y: bodyY,
        scale: 2.05,
        facing: 1,
        expr: sparkTease > 0.1 ? 'surprised' : 'focused',
        blink: isBlinking(T12, 4.0, 0.3),
        headTilt: lift > 0 ? 0.09 : -0.05,
        squash,
        leftHand: { dx: 76, dy: 28 + lift * 0.52 },
        rightHand: { dx: 82, dy: 52 + lift * 0.52 },
      });

      drawIronRod2D(ctx, 540, 390 + lift, 540, 815 + lift * 0.65, 18);
      if (dustP > 0.01) drawDustPuff2D(ctx, 540, 812, dustP, 0.98);

      if (spark > 0.05) {
        const sparkLen = sparkTease > 0.1 ? 68 : 36;
        ctx.save();
        ctx.strokeStyle = sparkTease > 0.1 ? '#FFE46B' : '#F4B400';
        ctx.lineWidth = sparkTease > 0.1 ? 8 : 5;
        ctx.lineCap = 'round';
        for (let i = 0; i < (sparkTease > 0.1 ? 9 : 6); i++) {
          const a = -Math.PI + (i / (sparkTease > 0.1 ? 8 : 5)) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(540 + Math.cos(a) * 14, 810 + Math.sin(a) * 14);
          ctx.lineTo(540 + Math.cos(a) * (sparkLen * spark + 16), 810 + Math.sin(a) * (sparkLen * spark + 16));
          ctx.stroke();
        }
        ctx.restore();
      }
      b2Gage.tex.needsUpdate = true;
    }
  } else if (inB3) {
    drawB3Diagram(T);
  } else if (inB4a) {
    // Cart rolls in from right (x: +1.15 -> 0.0)
    const cartX = lerp(1.15, 0.0, easeOutCubic(seg(T, EV.b4_cart_in, EV.b4_cart_stop)));
    b4CartCard.position.set(cartX, 0.0, 0.12);
    b4CartSh.position.set(cartX, 0.005, 0.12);

    if (redraw) {
      drawB4Cart(T12, getRms(TL.rms_gage, T12), isBlinking(T12, 3.6, 0.5));

      const gasped = T12 >= EV.b4_gasps;
      b4WorkerL.ctx.clearRect(0, 0, b4WorkerL.cv.width, b4WorkerL.cv.height);
      window.MindFableGage.drawWorker(b4WorkerL.ctx, {
        x: 256, y: 365, scale: 1.55, facing: 1, expr: gasped ? 'surprised' : 'calm', coat: '#566475', hat: true, handsToMouth: gasped,
      });
      b4WorkerL.tex.needsUpdate = true;

      b4WorkerR.ctx.clearRect(0, 0, b4WorkerR.cv.width, b4WorkerR.cv.height);
      window.MindFableGage.drawWorker(b4WorkerR.ctx, {
        x: 256, y: 365, scale: 1.55, facing: -1, expr: gasped ? 'surprised' : 'calm', coat: '#736052', hat: false, handsToMouth: gasped,
      });
      b4WorkerR.tex.needsUpdate = true;
    }
  } else if (inB4b) {
    if (redraw) {
      const ctx = b4Leo.ctx;
      ctx.clearRect(0, 0, b4Leo.cv.width, b4Leo.cv.height);
      const leoMo = Math.max(0.65, getRms(TL.rms_leo, T12));
      // Energetic head shake on "WHAT?!" (13.75 -> 14.55s)
      const shakeK = T12 >= 13.75 && T12 < 14.60 ? (1 - seg(T12, 13.75, 14.60)) : 0;
      const shakeTilt = Math.sin((T12 - 13.75) * 32) * 10 * shakeK;
      const shakeX = Math.sin((T12 - 13.75) * 32) * 14 * shakeK;

      window.MindFableLeo.drawLeo(ctx, {
        x: 450 + shakeX,
        y: 625,
        scale: 2.85,
        facing: -1,
        expression: 'stunned',
        eyebrowRaise: 1.0,
        mouthOpen: leoMo,
        blink: 0,
        headTilt: -4 + shakeTilt,
        armL: { dx: -70, dy: 8 },
        armR: { dx: 70, dy: 8 },
      });

      ctx.strokeStyle = '#2B2B2B';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        ctx.beginPath();
        ctx.moveTo(450 + Math.cos(a) * 235, 495 + Math.sin(a) * 205);
        ctx.lineTo(450 + Math.cos(a) * 285, 495 + Math.sin(a) * 250);
        ctx.stroke();
      }
      b4Leo.tex.needsUpdate = true;
    }
  } else if (inB5) {
    drawB5Rod(T);
    // Zico neck-stretch + gulp (15.35 -> 16.0s)
    const stretchK = smooth(seg(T, 15.35, 15.65)) * (1 - smooth(seg(T, 15.85, 16.20)));
    const gulpBump = T >= EV.b5_zico_gulp && T < EV.b5_zico_gulp + 0.22
      ? Math.sin(seg(T, EV.b5_zico_gulp, EV.b5_zico_gulp + 0.22) * Math.PI) * 0.06
      : 0;
    b5Zico.mesh.scale.set(1 / Math.sqrt(1 + stretchK * 0.09 - gulpBump), 1 + stretchK * 0.09 - gulpBump, 1);

    if (redraw) {
      const zMo = getRms(TL.rms_zico, T12);
      b5Zico.ctx.clearRect(0, 0, b5Zico.cv.width, b5Zico.cv.height);
      window.MindFableZico.drawZico(b5Zico.ctx, {
        x: 384,
        y: 830,
        scale: 2.18,
        expr: 'surprised',
        mouthOpen: zMo,
        blink: isBlinking(T12, 3.4, 0.2) ? 1 : 0,
        lookX: 8,
        lookY: -7,
        headTilt: -0.10,
        bob: Math.sin(T12 * 3.0) * 4,
        backpack: true,
        armL: { dx: -56, dy: -82 },
        armR: { dx: 82, dy: -162 + zMo * 12 },
      });
      b5Zico.tex.needsUpdate = true;

      // Leo tries measure arms (17.25s), wobbles/fails, then shrugs defeated (18.45s)
      const strK = smooth(seg(T12, EV.b5_arm_stretch - 0.15, EV.b5_arm_stretch + 0.25)) *
        (1 - smooth(seg(T12, EV.b5_leo_shrug - 0.15, EV.b5_leo_shrug + 0.15)));
      const shrugK = smooth(seg(T12, EV.b5_leo_shrug - 0.10, EV.b5_leo_shrug + 0.22));
      const wobble = strK > 0.3 ? Math.sin(T12 * 16) * 7 * strK : 0;

      b5Leo.ctx.clearRect(0, 0, b5Leo.cv.width, b5Leo.cv.height);
      window.MindFableLeo.drawLeo(b5Leo.ctx, {
        x: 384,
        y: 550,
        scale: 2.18,
        facing: -1,
        expression: strK > 0.4 ? 'awe' : 'deadpan',
        eyebrowRaise: shrugK > 0.4 ? 0.9 : 0.2,
        mouthOpen: strK > 0.5 ? 0.40 : 0,
        blink: isBlinking(T12, 3.6, 1.1) ? 1 : 0,
        headTilt: wobble + shrugK * 6,
        armL: shrugK > 0.3
          ? { dx: -74, dy: 16 }
          : { dx: lerp(-46, -88, strK), dy: lerp(55, -58, strK) },
        armR: shrugK > 0.3
          ? { dx: 74, dy: 16 }
          : { dx: lerp(46, 88, strK), dy: lerp(55, 78, strK) },
      });
      b5Leo.tex.needsUpdate = true;
    }
  } else if (inB6) {
    if (redraw) drawB6Split(T12);
  } else if (inB7) {
    drawB7Calendar(T);
    const loopBlend = smooth(seg(T, EV.b7_loop_pose, 29.95));
    b7LoopCard.visible = loopBlend > 0.01;
    b7LoopCard.material.opacity = loopBlend;
    if (loopBlend > 0.01) drawB1Diagram(0.0, 0.92, 1.0);

    if (redraw) {
      const recoilK = smooth(seg(T12, EV.b7_loop_pose, 29.92));
      b7Zico.ctx.clearRect(0, 0, b7Zico.cv.width, b7Zico.cv.height);
      window.MindFableZico.drawZico(b7Zico.ctx, {
        x: 384,
        y: 830,
        scale: 2.18,
        expr: 'surprised',
        mouthOpen: lerp(0.30, 0.76, recoilK),
        blink: 0,
        lookX: 6,
        lookY: lerp(0, -2, recoilK),
        headTilt: lerp(0.05, -0.09, recoilK),
        backpack: true,
        armL: { dx: lerp(-76, -72, recoilK), dy: lerp(-128, -162, recoilK) },
        armR: { dx: lerp(76, 74, recoilK), dy: lerp(-128, -168, recoilK) },
        badge: recoilK > 0.5 ? '!' : null,
      });
      b7Zico.tex.needsUpdate = true;

      // Leo deflated, suspicious side-eye -> easing into exact B1 pose at 29.95s
      const leoMo = getRms(TL.rms_leo, T12);
      const leoLoopK = smooth(seg(T12, 29.55, 29.96));
      b7Leo.ctx.clearRect(0, 0, b7Leo.cv.width, b7Leo.cv.height);
      window.MindFableLeo.drawLeo(b7Leo.ctx, {
        x: 384,
        y: 550,
        scale: 2.18,
        facing: -1,
        expression: leoLoopK > 0.5 ? 'smug' : 'deadpan',
        eyebrowRaise: leoLoopK > 0.5 ? 1.0 : 0.35,
        mouthOpen: leoLoopK > 0.5 ? 0 : leoMo,
        blink: isBlinking(T12, 3.8, 0.6) ? 1 : 0,
        headTilt: lerp(-7.0, 7.5, leoLoopK),
        armL: { dx: lerp(-46, 24, leoLoopK), dy: lerp(64, 44, leoLoopK) },
        armR: { dx: lerp(46, -24, leoLoopK), dy: lerp(64, 42, leoLoopK) },
      });
      b7Leo.tex.needsUpdate = true;
    }
  }

  drawCalendarWipe(T);
  if (calWipeCard.visible) {
    calWipeCard.position.set(camera.position.x, camera.position.y, camera.position.z - 2.2);
  }

  // -------------------------------------------------------------------------
  // DOM Overlays & Word-Pop Captions
  // -------------------------------------------------------------------------
  if (inB1) {
    const pk = easeOutBack(seg(T, 0.0, 0.16));
    hookEl.style.opacity = '1';
    hookEl.style.transform = `scale(${lerp(0.92, 1.0, pk).toFixed(4)})`;
  } else {
    hookEl.style.opacity = '0';
  }

  dateEl.style.opacity = inB2 ? String(smooth(seg(T, 2.55, 2.75))) : '0';

  if (inB3 && T >= EV.b3_rod_exit) {
    const pk = easeOutBack(seg(T, EV.b3_rod_exit, EV.b3_rod_exit + 0.22));
    rehookEl.style.opacity = '1';
    rehookEl.style.transform = `scale(${lerp(0.72, 1.0, pk).toFixed(4)})`;
  } else {
    rehookEl.style.opacity = '0';
  }

  talkingEl.style.opacity = (inB4a && T >= EV.b4_talking_txt)
    ? String(smooth(seg(T, EV.b4_talking_txt, EV.b4_talking_txt + 0.22)))
    : '0';

  // B5: "1 METRE / 6 KILOS" pop per word synced to Zico's facts
  if (inB5) {
    sizeEl.style.opacity = '1';
    const swTimes = [15.95, 16.25, 17.00, 17.30];
    for (let i = 0; i < swEls.length; i++) {
      const k = seg(T, swTimes[i], swTimes[i] + 0.16);
      swEls[i].style.opacity = k > 0.01 ? '1' : '0';
      swEls[i].style.transform = `scale(${lerp(0.65, 1.0, easeOutBack(k)).toFixed(4)})`;
    }
  } else {
    sizeEl.style.opacity = '0';
  }

  changeEl.style.opacity = (inB6 && T < EV.b6_cal_wipe)
    ? String(smooth(seg(T, 20.25, 20.55)))
    : '0';

  payoffEl.style.opacity = (inB7 && T >= EV.b7_payoff_txt && T < 29.55)
    ? String(smooth(seg(T, EV.b7_payoff_txt, EV.b7_payoff_txt + 0.22)) * (1 - smooth(seg(T, 29.25, 29.55))))
    : '0';

  if (inB7 && T >= EV.b7_share_txt && T < 29.90) {
    const pk = easeOutBack(seg(T, EV.b7_share_txt, EV.b7_share_txt + 0.20));
    shareEl.style.opacity = String(1 - smooth(seg(T, 29.68, 29.90)));
    shareEl.style.transform = `scale(${lerp(0.80, 1.0, pk).toFixed(4)})`;
  } else {
    shareEl.style.opacity = '0';
  }

  // 2-frame white blast flash at 6.20s
  if (T >= EV.b3_blast && T < EV.b3_blast + 0.14) {
    flashEl.style.opacity = String(1 - seg(T, EV.b3_blast, EV.b3_blast + 0.14));
  } else {
    flashEl.style.opacity = '0';
  }

  for (const c of capEls) {
    const on = T >= c.t0 && T <= c.t1 + 0.14;
    c.el.style.display = on ? 'block' : 'none';
    if (on) {
      c.el.style.opacity = String(smooth(seg(T, c.t0, c.t0 + 0.08)) * (1 - smooth(seg(T, c.t1, c.t1 + 0.14))));
      for (const ws of c.wordSpans) {
        const spoken = T >= ws.t0;
        const popK = easeOutBack(seg(T, ws.t0, ws.t0 + 0.14));
        ws.el.style.opacity = spoken ? '1' : '0.35';
        ws.el.style.transform = `scale(${spoken ? lerp(0.86, 1.0, popK).toFixed(4) : '0.92'})`;
      }
    }
  }

  post.dof.focus = d;
  post.dof.aper = inB3 || inB4b ? 40 : inB2 || inB6 ? 58 : 45;
  post.dof.maxCoc = inB3 || inB6 ? 0.5 : 5.8;
  post.bloom.strength = inB1 || inB3 ? 0.24 : 0.14;
  post.vig.uniforms.fade.value = 1.0;
  post.vig.uniforms.amt.value = inB6 ? 0.14 : 0.18;
  post.vig.uniforms.warm.value = inB2 ? 0.12 : 0.04;
  post.composer.render();
};

// ---------------------------------------------------------------------------
// Dedicated Cover Renderer
// ---------------------------------------------------------------------------
window.renderCover = function () {
  gStudio.visible = true;
  gB1.visible = false;
  gB2.visible = false;
  gB3.visible = false;
  gB4a.visible = false;
  gB4b.visible = false;
  gB5.visible = false;
  gB6.visible = false;
  gB7.visible = false;
  calWipeCard.visible = false;
  gCover.visible = true;

  hookEl.style.opacity = '0';
  dateEl.style.opacity = '0';
  rehookEl.style.opacity = '0';
  talkingEl.style.opacity = '0';
  sizeEl.style.opacity = '0';
  changeEl.style.opacity = '0';
  payoffEl.style.opacity = '0';
  shareEl.style.opacity = '0';
  flashEl.style.opacity = '0';
  for (const c of capEls) c.el.style.display = 'none';
  coverTitleEl.style.opacity = '1';

  scene.background.set('#FFF6E5');
  scene.fog.color.set('#FFF6E5');
  hemiLight.color.set('#FFFBF0');
  keyLight.color.set('#FFF8EA');
  keyLight.intensity = 0.94;

  covDiag.ctx.clearRect(0, 0, covDiag.cv.width, covDiag.cv.height);
  drawBurstGlow2D(covDiag.ctx, 512, 460, 410, 0.95);
  drawHeadSilhouette2D(covDiag.ctx, 500, 560, 1.15, false, 1.0);
  drawIronRod2D(covDiag.ctx, 640, 740, 355, 260, 24);
  covDiag.tex.needsUpdate = true;

  covZico.ctx.clearRect(0, 0, covZico.cv.width, covZico.cv.height);
  window.MindFableZico.drawZico(covZico.ctx, {
    x: 450,
    y: 960,
    scale: 2.65,
    expr: 'surprised',
    mouthOpen: 0.78,
    blink: 0,
    lookX: 8,
    lookY: -2,
    headTilt: -0.07,
    backpack: true,
    armL: { dx: -70, dy: -150 },
    armR: { dx: 96, dy: -145 },
    badge: '!',
  });
  covZico.tex.needsUpdate = true;

  camera.fov = 28;
  camera.position.set(0.0, 0.62, 3.35);
  camera.lookAt(0.0, 0.60, 0.0);
  camera.updateProjectionMatrix();

  post.dof.focus = 3.35;
  post.dof.aper = 48;
  post.dof.maxCoc = 4.0;
  post.bloom.strength = 0.22;
  post.vig.uniforms.fade.value = 1.0;
  post.vig.uniforms.amt.value = 0.16;
  post.vig.uniforms.warm.value = 0.06;
  post.composer.render();
};

window.render(0);
window.READY = true;
