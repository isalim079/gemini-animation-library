// MindFable — "A Rod Went Through His Head. He Walked Away. (Phineas Gage)" (28.00 s)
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

// Mandatory front fill so 2D cards stay crisp and bright (Zico face ~230 luma)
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
  const r = mulberry32(988);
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

function makeContactShadow(rx = 0.24, rz = 0.07) {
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

// ---------------------------------------------------------------------------
// Shared 2D Drawing Primitives (Iron Tamping Rod, Head Silhouette, Burst)
// ---------------------------------------------------------------------------
function drawIronRod2D(ctx, x1, y1, x2, y2, thickness = 18) {
  ctx.save();
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  // Tapered iron tamping bar (blunt butt at 0, tapered point at len)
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

  // Metallic highlight strip (flat 2D cel style)
  ctx.fillStyle = '#9BA5B4';
  ctx.beginPath();
  ctx.moveTo(6, -thickness * 0.28);
  ctx.lineTo(len * 0.74, -thickness * 0.22);
  ctx.lineTo(len * 0.86, -thickness * 0.05);
  ctx.lineTo(6, -thickness * 0.06);
  ctx.closePath();
  ctx.fill();

  // Dark underside cel shade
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

function drawHeadSilhouette2D(ctx, cx, cy, s = 1.0, showLabels = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Clean dark-slate medical head profile facing right (NO gore, NO blood)
  ctx.fillStyle = '#2A3342';
  ctx.strokeStyle = '#1B1E26';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Back of neck -> cranium -> forehead -> nose -> lips -> chin -> front of neck
  ctx.moveTo(-48, 175);
  ctx.quadraticCurveTo(-58, 118, -68, 78);
  ctx.bezierCurveTo(-132, 35, -138, -88, -62, -148);
  ctx.bezierCurveTo(10, -196, 108, -166, 122, -74);
  // Brow & nose bridge
  ctx.lineTo(126, -34);
  ctx.lineTo(154, 12);
  ctx.quadraticCurveTo(158, 24, 134, 28);
  // Upper lip, lower lip, chin
  ctx.lineTo(136, 46);
  ctx.lineTo(126, 54);
  ctx.lineTo(134, 70);
  ctx.quadraticCurveTo(130, 108, 96, 118);
  ctx.quadraticCurveTo(68, 124, 52, 175);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft cream inner brain outline (subtle educational diagram)
  ctx.fillStyle = 'rgba(255, 246, 229, 0.12)';
  ctx.strokeStyle = 'rgba(255, 246, 229, 0.32)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(-8, -56, 86, 72, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye socket marker (clean geometric ring)
  ctx.strokeStyle = 'rgba(255, 246, 229, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(82, -26, 15, 0, Math.PI * 2);
  ctx.stroke();

  // Dotted trajectory path: left cheek -> behind eye -> out top of skull
  ctx.save();
  ctx.strokeStyle = '#F4B400';
  ctx.lineWidth = 6.5;
  ctx.setLineDash([14, 12]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(118, 84);
  ctx.lineTo(-14, -220);
  ctx.stroke();
  ctx.restore();

  // Entry & exit geometric rings (clean gold, zero blood)
  for (const [px, py] of [[92, 24], [64, -40], [18, -148]]) {
    ctx.fillStyle = '#F4B400';
    ctx.strokeStyle = '#1B1E26';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(px, py, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (showLabels) {
    ctx.font = '800 26px Nunito, sans-serif';
    ctx.fillStyle = '#1B1E26';
    ctx.textAlign = 'left';
    ctx.fillText('CHEEK', 124, 38);
    ctx.fillText('BEHIND EYE', 150, -34);
    ctx.fillText('SKULL TOP', 46, -162);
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

  // Subtle flat comic rays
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

// ---------------------------------------------------------------------------
// Character Dynamic Canvas Cards (Zico, Leo, Gage — redrawn on 12 fps)
// ---------------------------------------------------------------------------
function createCharacterCard(w = 1.0, h = 1.15, res = 768) {
  const { cv, ctx, tex } = canvasTex(res, Math.round(res * (h / w)));
  const mesh = makeCard(w, h, tex, { pivotBottom: true, castShadow: true, alphaTest: 0.12 });
  return { cv, ctx, tex, mesh };
}

// ===========================================================================
// BUILD ALL 7 SHOT GROUPS (+ COVER GROUP)
// ===========================================================================

// ---------------------------------------------------------------------------
// SHARED CREAM STUDIO FLOOR & BACKDROP (Shots 1, 4b, 5, 7, Cover)
// ---------------------------------------------------------------------------
const gStudio = new THREE.Group();
scene.add(gStudio);
{
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), paperMat('#FFF6E5', 3, 0.94));
  bg.position.set(0, 2.0, -3.2);
  bg.receiveShadow = true;
  gStudio.add(bg);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), paperMat('#F5E8D0', 3, 0.94));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0);
  floor.receiveShadow = true;
  gStudio.add(floor);
}

// ---------------------------------------------------------------------------
// SHOT 1 (0.00–2.00 s) — HOOK (Zico left, Leo right, silhouette + rod centre)
// ---------------------------------------------------------------------------
const gShot1 = new THREE.Group();
scene.add(gShot1);
const s1Diag = canvasTex(1024, 1024);
const s1DiagCard = makeCard(1.35, 1.35, s1Diag.tex, { unlit: true, depthWrite: false });
s1DiagCard.position.set(0.0, 0.88, -0.75);
gShot1.add(s1DiagCard);

const s1Zico = createCharacterCard(0.92, 1.08, 768);
s1Zico.mesh.position.set(-0.30, 0.0, 0.14);
gShot1.add(s1Zico.mesh);
const s1ZicoSh = makeContactShadow(0.20, 0.05);
s1ZicoSh.position.set(-0.30, 0.004, 0.14);
gShot1.add(s1ZicoSh);

const s1Leo = createCharacterCard(0.92, 1.08, 768);
s1Leo.mesh.position.set(0.32, 0.0, -0.02);
gShot1.add(s1Leo.mesh);
const s1LeoSh = makeContactShadow(0.20, 0.05);
s1LeoSh.position.set(0.32, 0.004, -0.02);
gShot1.add(s1LeoSh);

function drawShot1Diagram(rodProg, burstAlpha) {
  const { ctx, cv, tex } = s1Diag;
  ctx.clearRect(0, 0, cv.width, cv.height);
  drawBurstGlow2D(ctx, 512, 340, 390, burstAlpha);
  drawHeadSilhouette2D(ctx, 512, 540, 1.25, false);

  // Diagonal iron rod streaking through silhouette (already in motion at t=0)
  const xStart = lerp(740, 560, rodProg);
  const yStart = lerp(890, 620, rodProg);
  const xEnd = xStart - 340;
  const yEnd = yStart - 520;
  drawIronRod2D(ctx, xStart, yStart, xEnd, yEnd, 24);

  // Clean speed lines along rod
  ctx.strokeStyle = 'rgba(43, 43, 43, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(xStart + 30, yStart + 45);
  ctx.lineTo(xStart - 70, yStart - 105);
  ctx.moveTo(xStart - 45, yStart + 70);
  ctx.lineTo(xStart - 135, yStart - 75);
  ctx.stroke();

  tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// SHOT 2 (2.00–5.00 s) — SETUP 1848 (Vermont hills, tracks, Gage tamping)
// ---------------------------------------------------------------------------
const gShot2 = new THREE.Group();
scene.add(gShot2);
{
  // L0 Golden morning sky
  const sky = canvasTex(1024, 1024);
  const g = sky.ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#F7D28B');
  g.addColorStop(0.55, '#FDE6B8');
  g.addColorStop(1, '#FFF3D8');
  sky.ctx.fillStyle = g;
  sky.ctx.fillRect(0, 0, 1024, 1024);
  // Warm morning sun
  sky.ctx.fillStyle = '#FFF9E2';
  sky.ctx.beginPath();
  sky.ctx.arc(760, 260, 110, 0, Math.PI * 2);
  sky.ctx.fill();
  sky.tex.needsUpdate = true;
  const skyCard = makeCard(11.0, 9.5, sky.tex, { unlit: true, depthWrite: false });
  skyCard.position.set(0, 2.2, -5.5);
  gShot2.add(skyCard);

  // L1 Vermont paper hills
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
  gShot2.add(hillsCard);

  // Ground plane
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), paperMat('#BFA07A', 3, 0.94));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 0);
  ground.receiveShadow = true;
  gShot2.add(ground);

  // L2 Rock ledge + drilled blast hole
  const rock = canvasTex(800, 520);
  const rc = rock.ctx;
  rc.fillStyle = '#8C7B6B';
  rc.strokeStyle = '#2B2B2B';
  rc.lineWidth = 7;
  rc.lineJoin = 'round';
  rc.beginPath();
  rc.moveTo(50, 490);
  rc.lineTo(110, 230);
  rc.lineTo(310, 195);
  rc.lineTo(540, 220);
  rc.lineTo(740, 310);
  rc.lineTo(760, 490);
  rc.closePath();
  rc.fill();
  rc.stroke();
  // Facet shade
  rc.fillStyle = '#716254';
  rc.beginPath();
  rc.moveTo(420, 208);
  rc.lineTo(540, 220);
  rc.lineTo(740, 310);
  rc.lineTo(760, 490);
  rc.lineTo(440, 490);
  rc.closePath();
  rc.fill();
  // Powder drill hole
  rc.fillStyle = '#2B2B2B';
  rc.beginPath();
  rc.ellipse(395, 218, 22, 9, 0, 0, Math.PI * 2);
  rc.fill();
  rock.tex.needsUpdate = true;
  const rockCard = makeCard(2.1, 1.35, rock.tex, { pivotBottom: true, alphaTest: 0.1 });
  rockCard.position.set(0.32, 0.0, -0.35);
  gShot2.add(rockCard);

  // L4 Diagonal foreground railroad tracks
  const tracks = canvasTex(1200, 560);
  const tc = tracks.ctx;
  tc.save();
  tc.translate(600, 330);
  tc.rotate(-0.22);
  // Wooden ties
  tc.fillStyle = '#5E422C';
  tc.strokeStyle = '#2B2B2B';
  tc.lineWidth = 5;
  for (let x = -640; x <= 640; x += 95) {
    tc.beginPath();
    tc.roundRect(x, -90, 44, 190, 6);
    tc.fill();
    tc.stroke();
  }
  // Iron rails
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
  gShot2.add(tracksCard);
}

// Animated 2D birds crossing sky (Shot 2)
const s2Birds = canvasTex(600, 260);
const s2BirdsCard = makeCard(2.2, 0.95, s2Birds.tex, { unlit: true, depthWrite: false });
s2BirdsCard.position.set(0, 2.25, -2.2);
gShot2.add(s2BirdsCard);

// Gage + tamping rod + spark card (Shot 2)
const s2Gage = createCharacterCard(1.6, 1.8, 900);
s2Gage.mesh.position.set(0.05, 0.0, 0.05);
gShot2.add(s2Gage.mesh);
const s2GageSh = makeContactShadow(0.30, 0.08);
s2GageSh.position.set(-0.08, 0.005, 0.05);
gShot2.add(s2GageSh);

// ---------------------------------------------------------------------------
// SHOT 3 (5.00–8.00 s) — BLAST + RE-HOOK (CU Medical Diagram)
// ---------------------------------------------------------------------------
const gShot3 = new THREE.Group();
scene.add(gShot3);
{
  const bg = canvasTex(1024, 1600);
  const bc = bg.ctx;
  bc.fillStyle = '#FFF6E5';
  bc.fillRect(0, 0, 1024, 1600);
  // Subtle medical chart drafting grid
  bc.strokeStyle = 'rgba(42, 63, 111, 0.07)';
  bc.lineWidth = 2;
  for (let x = 0; x < 1024; x += 64) {
    bc.beginPath(); bc.moveTo(x, 0); bc.lineTo(x, 1600); bc.stroke();
  }
  for (let y = 0; y < 1600; y += 64) {
    bc.beginPath(); bc.moveTo(0, y); bc.lineTo(1024, y); bc.stroke();
  }
  bg.tex.needsUpdate = true;
  const bgCard = makeCard(3.8, 5.8, bg.tex, { unlit: true, depthWrite: false });
  bgCard.position.set(0, 0.60, -1.6);
  gShot3.add(bgCard);
}

const s3Diag = canvasTex(1024, 1400);
const s3DiagCard = makeCard(1.42, 1.94, s3Diag.tex, { unlit: true, depthWrite: false });
s3DiagCard.position.set(0.0, 0.62, 0.0);
gShot3.add(s3DiagCard);

function drawShot3Diagram(t) {
  const { ctx, cv, tex } = s3Diag;
  ctx.clearRect(0, 0, cv.width, cv.height);

  // Subtle glow at blast
  if (t >= 5.02 && t < 5.65) {
    const a = t < 5.20 ? seg(t, 5.02, 5.20) : 1 - seg(t, 5.20, 5.65);
    drawBurstGlow2D(ctx, 645, 895, 210 * (0.6 + a * 0.6), a * 0.9);
  }

  // Head profile with clean medical callouts (NO gore, NO blood)
  drawHeadSilhouette2D(ctx, 375, 740, 1.00, true);

  // Rod slow-motion trajectory from cheek -> behind eye -> exit top of skull
  const travel = easeOutCubic(seg(t, EV.s3_rod_start, EV.s3_rod_exit));
  if (t >= 5.05) {
    // Path vector aligned to scaled silhouette
    const bx = lerp(525, 380, travel);
    const by = lerp(910, 570, travel);
    const tx = bx - 120;
    const ty = by - 278;

    // Clean golden motion trail behind rod
    if (travel > 0.02) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 180, 0, 0.35)';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(495, 838);
      ctx.lineTo(tx + 22, ty + 50);
      ctx.stroke();
      ctx.restore();
    }

    drawIronRod2D(ctx, bx, by, tx, ty, 19);
  }

  // Exit impact ring at 6.50s (clean graphic pulse, no blood)
  if (t >= EV.s3_rod_exit) {
    const k = easeOutCubic(seg(t, EV.s3_rod_exit, EV.s3_rod_exit + 0.55));
    ctx.save();
    ctx.strokeStyle = `rgba(244, 180, 0, ${(1 - k * 0.7).toFixed(3)})`;
    ctx.lineWidth = 7 * (1 - k * 0.5);
    ctx.beginPath();
    ctx.arc(393, 592, 20 + k * 60, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// SHOT 4a (8.00–11.50 s) — HE TALKS (Gage in wooden ox-cart + 2 workers)
// ---------------------------------------------------------------------------
const gShot4a = new THREE.Group();
scene.add(gShot4a);
{
  // Warm 1848 Vermont daylight sky + road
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
  gShot4a.add(skyCard);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), paperMat('#C8B28E', 3, 0.94));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  gShot4a.add(ground);

  // Fence / countryside midground silhouettes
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
  gShot4a.add(hCard);
}

// Two shocked background workers (left & right, faces clearly visible above cart rim)
const s4WorkerL = createCharacterCard(0.76, 0.88, 512);
s4WorkerL.mesh.position.set(-0.48, 0.22, -0.45);
gShot4a.add(s4WorkerL.mesh);

const s4WorkerR = createCharacterCard(0.76, 0.88, 512);
s4WorkerR.mesh.position.set(0.48, 0.22, -0.45);
gShot4a.add(s4WorkerR.mesh);

// Wooden ox-cart + Gage seated with bandage + iron rod leaning beside him
const s4Cart = canvasTex(1024, 1024);
const s4CartCard = makeCard(1.42, 1.42, s4Cart.tex, { pivotBottom: true, alphaTest: 0.08 });
s4CartCard.position.set(0.0, 0.0, 0.12);
gShot4a.add(s4CartCard);
const s4CartSh = makeContactShadow(0.52, 0.10);
s4CartSh.position.set(0, 0.005, 0.12);
gShot4a.add(s4CartSh);

function drawShot4Cart(t, mouthOpen, blink) {
  const { ctx, cv, tex } = s4Cart;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const rock = Math.sin((t - 8.0) * 2.2) * 0.014;
  ctx.save();
  ctx.translate(512, 860);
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

  // Phineas Gage seated calmly with clean white bandage
  window.MindFableGage.drawGage(ctx, {
    x: 495,
    y: 525,
    scale: 1.65,
    facing: 1,
    expr: 'calm',
    mouthOpen,
    blink,
    bandage: true,
    seated: true,
    headTilt: Math.sin(t * 1.4) * 0.03,
    leftHand: { dx: -44, dy: 64 },
    rightHand: { dx: 48, dy: 42 + mouthOpen * 8 },
  });

  // Iron tamping rod leaning cleanly beside Gage inside cart
  drawIronRod2D(ctx, 645, 760, 735, 290, 20);

  // Front wooden cart sideboard
  ctx.fillStyle = '#916543';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(195, 650, 634, 150, 12);
  ctx.fill();
  ctx.stroke();
  // Horizontal plank seams
  ctx.strokeStyle = '#6B482E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(205, 700); ctx.lineTo(818, 700);
  ctx.moveTo(205, 750); ctx.lineTo(818, 750);
  ctx.stroke();

  // Spoked wooden cart wheels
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
    // Spokes
    ctx.strokeStyle = '#5C3D26';
    ctx.lineWidth = 8;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rock * 3;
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

// ---------------------------------------------------------------------------
// SHOT 4b (11.50–13.00 s) — LEO INSERT CU ("WHAT?")
// ---------------------------------------------------------------------------
const gShot4b = new THREE.Group();
scene.add(gShot4b);
const s4Leo = createCharacterCard(1.15, 1.32, 900);
s4Leo.mesh.position.set(0.0, -0.05, 0.05);
gShot4b.add(s4Leo.mesh);

// ---------------------------------------------------------------------------
// SHOT 5 (13.00–18.00 s) — SIZE PROOF (Zico left, giant rod centre, Leo right)
// ---------------------------------------------------------------------------
const gShot5 = new THREE.Group();
scene.add(gShot5);

const s5Zico = createCharacterCard(0.92, 1.08, 768);
s5Zico.mesh.position.set(-0.36, 0.0, 0.0);
gShot5.add(s5Zico.mesh);
const s5ZicoSh = makeContactShadow(0.20, 0.05);
s5ZicoSh.position.set(-0.36, 0.004, 0.0);
gShot5.add(s5ZicoSh);

const s5Leo = createCharacterCard(0.92, 1.08, 768);
s5Leo.mesh.position.set(0.38, 0.0, 0.0);
gShot5.add(s5Leo.mesh);
const s5LeoSh = makeContactShadow(0.20, 0.05);
s5LeoSh.position.set(0.38, 0.004, 0.0);
gShot5.add(s5LeoSh);

// Giant vertical 1.1m iron rod centre foreground towering over Zico
const s5Rod = canvasTex(512, 1280);
const s5RodCard = makeCard(0.62, 1.56, s5Rod.tex, { pivotBottom: true, alphaTest: 0.08 });
s5RodCard.position.set(0.0, 0.0, 0.14);
gShot5.add(s5RodCard);
const s5RodSh = makeContactShadow(0.14, 0.04);
s5RodSh.position.set(0.0, 0.004, 0.14);
gShot5.add(s5RodSh);

function drawShot5Rod(t) {
  const { ctx, cv, tex } = s5Rod;
  ctx.clearRect(0, 0, cv.width, cv.height);

  // Subtle vibration right after Leo taps rod at 14.40 s
  const tapK = t >= EV.s5_rod_tap && t < EV.s5_rod_tap + 0.55
    ? (1 - seg(t, EV.s5_rod_tap, EV.s5_rod_tap + 0.55))
    : 0;
  const vibX = tapK > 0 ? Math.sin((t - EV.s5_rod_tap) * 65) * 6 * tapK : 0;

  // Vertical rod towering from bottom (y=1240) up to top (y=95)
  drawIronRod2D(ctx, 256 + vibX, 1245, 256 + vibX, 95, 34);

  // Clean subtle measurement bracket ticks on left side of rod
  ctx.strokeStyle = 'rgba(43, 43, 43, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(165, 110); ctx.lineTo(165, 1235);
  ctx.moveTo(150, 110); ctx.lineTo(182, 110);
  ctx.moveTo(150, 1235); ctx.lineTo(182, 1235);
  ctx.stroke();

  // Metallic ring waves when tapped
  if (tapK > 0.02) {
    ctx.strokeStyle = `rgba(244, 180, 0, ${(tapK * 0.95).toFixed(3)})`;
    ctx.lineWidth = 6;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(256 + dir * 28, 680, 32 + (1 - tapK) * 55, dir > 0 ? -0.8 : Math.PI - 0.8, dir > 0 ? 0.8 : Math.PI + 0.8);
      ctx.stroke();
    }
  }
  tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// SHOT 6 (18.00–23.00 s) — CHANGE (HEDGED) Split-Screen
// ---------------------------------------------------------------------------
const gShot6 = new THREE.Group();
scene.add(gShot6);
const s6Split = canvasTex(1080, 1920);
const s6SplitCard = makeCard(1.38, 2.45, s6Split.tex, { unlit: true, depthWrite: false });
s6SplitCard.position.set(0.0, 0.59, 0.0);
gShot6.add(s6SplitCard);

function drawShot6Split(t) {
  const { ctx, cv, tex } = s6Split;
  const Wc = cv.width;
  const Hc = cv.height;
  const mid = Wc * 0.5;
  ctx.clearRect(0, 0, Wc, Hc);

  // LEFT HALF: Warm Gold Kind Gage + smiling friends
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

  // Floor strip
  ctx.fillStyle = '#CFA972';
  ctx.fillRect(0, 1180, mid, Hc - 1180);

  // Subtle warm sun glow top-left
  drawBurstGlow2D(ctx, 160, 340, 260, 0.45);

  // Two smiling friends left/right behind Gage
  const waveY = Math.sin(t * 5.2) * 14;
  window.MindFableGage.drawWorker(ctx, {
    x: 118, y: 1050, scale: 1.10, facing: 1, expr: 'smile', coat: '#6F8B74', hat: false, wave: true,
  });
  window.MindFableGage.drawWorker(ctx, {
    x: 425, y: 1055, scale: 1.08, facing: -1, expr: 'smile', coat: '#8E6B53', hat: true,
  });

  // Kind Gage waving warmly
  window.MindFableGage.drawGage(ctx, {
    x: 272,
    y: 1065,
    scale: 1.32,
    facing: 1,
    expr: 'smile',
    blink: isBlinking(t, 3.8, 0.4),
    headTilt: Math.sin(t * 2.2) * 0.05,
    leftHand: { dx: -52, dy: 68 },
    rightHand: { dx: 64, dy: -26 + waveY },
  });
  ctx.restore();

  // RIGHT HALF: Cold Blue-Grey Angry Gage + recoiling friends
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

  const angerK = smooth(seg(t, EV.s6_angry_fist - 0.15, EV.s6_angry_fist + 0.18));
  const fistShake = t >= EV.s6_angry_fist ? Math.sin((t - EV.s6_angry_fist) * 32) * 12 : 0;
  const recoilShift = easeOutCubic(seg(t, EV.s6_door_slam, EV.s6_door_slam + 0.35)) * 28;

  // Friends stepping back / recoiling
  window.MindFableGage.drawWorker(ctx, {
    x: 860 + recoilShift * 0.6, y: 1050, scale: 1.06, facing: -1, expr: 'surprised', coat: '#4D5C6E', hat: false, recoil: true,
  });
  window.MindFableGage.drawWorker(ctx, {
    x: 965 + recoilShift, y: 1058, scale: 1.02, facing: -1, expr: 'surprised', coat: '#586270', hat: true, recoil: true,
  });

  // Angry Gage shaking fist
  window.MindFableGage.drawGage(ctx, {
    x: 685,
    y: 1065,
    scale: 1.32,
    facing: 1,
    expr: 'angry',
    angerCross: true,
    headTilt: -0.06 - angerK * 0.04,
    leftHand: { dx: -54, dy: 44, fist: true },
    rightHand: { dx: lerp(54, 72, angerK), dy: lerp(22, -28, angerK) + fistShake, fist: true },
  });
  ctx.restore();

  // Crisp vertical centre dividing line
  ctx.fillStyle = '#1B1E26';
  ctx.fillRect(mid - 7, 0, 14, Hc);

  // Subtle top labels ("BEFORE" / "AFTER")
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

// ---------------------------------------------------------------------------
// CALENDAR PAGES WIPE OVERLAY (22.65–23.00 s, Shot 6 -> Shot 7)
// ---------------------------------------------------------------------------
const calWipe = canvasTex(1080, 1920);
const calWipeCard = makeCard(2.4, 4.2, calWipe.tex, { unlit: true, depthWrite: false });
calWipeCard.renderOrder = 999;
scene.add(calWipeCard);

function drawCalendarWipe(t) {
  const k = seg(t, EV.s6_cal_wipe, EV.shot7);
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

    // Red top calendar header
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

// ---------------------------------------------------------------------------
// SHOT 7 (23.00–28.00 s) — PAYOFF + SHARE + SEAMLESS LOOP TO SHOT 1
// ---------------------------------------------------------------------------
const gShot7 = new THREE.Group();
scene.add(gShot7);

const s7Cal = canvasTex(768, 768);
const s7CalCard = makeCard(0.95, 0.95, s7Cal.tex, { unlit: true, depthWrite: false });
s7CalCard.position.set(0.0, 0.92, -0.75);
gShot7.add(s7CalCard);

// Returning Shot 1 silhouette for seamless loop in final 0.5 s (27.50 -> 28.00 s)
const s7LoopCard = makeCard(1.35, 1.35, s1Diag.tex, { unlit: true, depthWrite: false, opacity: 0 });
s7LoopCard.position.set(0.0, 0.88, -0.75);
gShot7.add(s7LoopCard);

const s7Zico = createCharacterCard(0.92, 1.08, 768);
s7Zico.mesh.position.set(-0.30, 0.0, 0.14);
gShot7.add(s7Zico.mesh);
const s7ZicoSh = makeContactShadow(0.20, 0.05);
s7ZicoSh.position.set(-0.30, 0.004, 0.14);
gShot7.add(s7ZicoSh);

const s7Leo = createCharacterCard(0.92, 1.08, 768);
s7Leo.mesh.position.set(0.32, 0.0, -0.02);
gShot7.add(s7Leo.mesh);
const s7LeoSh = makeContactShadow(0.20, 0.05);
s7LeoSh.position.set(0.32, 0.004, -0.02);
gShot7.add(s7LeoSh);

function drawShot7Calendar(t) {
  const { ctx, cv, tex } = s7Cal;
  ctx.clearRect(0, 0, cv.width, cv.height);

  const flipK = seg(t, EV.s7_cal_start, EV.s7_cal_stop);
  const year = Math.min(1860, 1848 + Math.floor(flipK * 12.99));
  const fadeOut = 1 - smooth(seg(t, 26.80, 27.55));
  if (fadeOut <= 0.01) {
    s7CalCard.visible = false;
    return;
  }
  s7CalCard.visible = true;
  s7CalCard.material.opacity = fadeOut;

  // Calendar body
  ctx.save();
  ctx.translate(384, 384);
  const pop = t >= EV.s7_cal_stop && t < EV.s7_cal_stop + 0.25
    ? lerp(1.08, 1.0, easeOutCubic(seg(t, EV.s7_cal_stop, EV.s7_cal_stop + 0.25)))
    : 1.0;
  ctx.scale(pop, pop);

  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(-240, -220, 480, 440, 26);
  ctx.fill();
  ctx.stroke();

  // Top red bar
  ctx.fillStyle = '#C83737';
  ctx.beginPath();
  ctx.roundRect(-240, -220, 480, 96, [26, 26, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Binding rings
  ctx.fillStyle = '#2B2B2B';
  for (const rx of [-120, 0, 120]) {
    ctx.beginPath();
    ctx.roundRect(rx - 14, -245, 28, 52, 12);
    ctx.fill();
  }

  // Year text
  ctx.fillStyle = year === 1860 ? '#1B1E26' : '#4A5568';
  ctx.font = '900 156px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(year), 0, 86);

  // Flying page flap while flipping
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

// ---------------------------------------------------------------------------
// DEDICATED COVER GROUP (window.renderCover)
// ---------------------------------------------------------------------------
const gCover = new THREE.Group();
gCover.visible = false;
scene.add(gCover);
const covDiag = canvasTex(1024, 1024);
const covDiagCard = makeCard(1.12, 1.12, covDiag.tex, { unlit: true, depthWrite: false });
covDiagCard.position.set(0.32, 0.62, -0.15);
gCover.add(covDiagCard);

const covZico = createCharacterCard(1.05, 1.22, 900);
covZico.mesh.position.set(-0.34, 0.0, 0.15);
gCover.add(covZico.mesh);

// ---------------------------------------------------------------------------
// Hermite Camera Evaluator (1:1 numeric keys from scene.json)
// ---------------------------------------------------------------------------
function evalShotCamera(t) {
  let shot = SC.shots[SC.shots.length - 1];
  for (const s of SC.shots) {
    if (t >= s.t0 && t < s.t1) {
      shot = s;
      break;
    }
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
  const dt = Math.max(1e-5, k1.t - k0.t);
  let u = clamp((t - k0.t) / dt);
  if (shot.id === 'S3_BLAST_DIAGRAM' && i === 1) u = easeOutExpo(u);
  else if (shot.id === 'S4B_LEO_INSERT' && i === 0) u = easeOutExpo(u);
  else u = smooth(u);

  const p = [lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u)];
  const l = [lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u)];
  const f = lerp(k0.f, k1.f, u);
  return { p, l, f, shot };
}

// ---------------------------------------------------------------------------
// DOM UI & Caption Setup
// ---------------------------------------------------------------------------
const hookEl = document.getElementById('hookText');
const dateEl = document.getElementById('dateBadge');
const rehookEl = document.getElementById('rehookText');
const talkingEl = document.getElementById('talkingBadge');
const sizeEl = document.getElementById('sizeStack');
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

  // Toggle shot groups cleanly (hard cuts)
  const inS1 = T < EV.shot2;
  const inS2 = T >= EV.shot2 && T < EV.shot3;
  const inS3 = T >= EV.shot3 && T < EV.shot4;
  const inS4a = T >= EV.shot4 && T < EV.shot4b;
  const inS4b = T >= EV.shot4b && T < EV.shot5;
  const inS5 = T >= EV.shot5 && T < EV.shot6;
  const inS6 = T >= EV.shot6 && T < EV.shot7;
  const inS7 = T >= EV.shot7;

  gStudio.visible = inS1 || inS4b || inS5 || inS7;
  gShot1.visible = inS1;
  gShot2.visible = inS2;
  gShot3.visible = inS3;
  gShot4a.visible = inS4a;
  gShot4b.visible = inS4b;
  gShot5.visible = inS5;
  gShot6.visible = inS6;
  gShot7.visible = inS7;

  // Background color & lighting mood per shot
  if (inS2) {
    scene.background.set('#F7D28B');
    scene.fog.color.set('#F7D28B');
    hemiLight.color.set('#FFF2CE');
    keyLight.color.set('#FFE0A3');
    keyLight.intensity = 1.05;
  } else if (inS4a) {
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

  // Camera + subtle seeded breath + blast shake
  const cam = evalShotCamera(T);
  const d = Math.hypot(cam.p[0] - cam.l[0], cam.p[1] - cam.l[1], cam.p[2] - cam.l[2]);
  // Fade breath out at t=0 and t=27.5..28.0 for exact seamless loop
  const loopStill = (T < 0.12 ? seg(T, 0, 0.12) : 1.0) * (1 - seg(T, 27.45, 27.95));
  const breath = 0.0028 * d * loopStill;
  let sx = (0.6 * Math.sin(0.9 * T) + 0.25 * Math.sin(2.3 * T + 1.0)) * breath;
  let sy = (0.5 * Math.sin(1.1 * T + 2.0) + 0.2 * Math.sin(2.9 * T)) * breath;

  // Impact shake on Shot 1 boom (0.00–0.28s) and Shot 3 blast (5.20–5.52s)
  if (T < 0.28) {
    const sk = (1 - seg(T, 0, 0.28)) * 0.005 * d;
    sx += Math.sin(T * 88) * sk;
    sy += Math.cos(T * 74) * sk;
  } else if (T >= EV.s3_blast && T < EV.s3_blast + 0.32) {
    const sk = (1 - seg(T, EV.s3_blast, EV.s3_blast + 0.32)) * 0.007 * d;
    sx += Math.sin((T - EV.s3_blast) * 92) * sk;
    sy += Math.cos((T - EV.s3_blast) * 77) * sk;
  }

  camera.fov = cam.f;
  camera.near = clamp(0.04 * d, 0.02, 0.4);
  camera.position.set(cam.p[0] + sx, cam.p[1] + sy, cam.p[2]);
  camera.lookAt(cam.l[0], cam.l[1], cam.l[2]);
  camera.updateProjectionMatrix();

  // -------------------------------------------------------------------------
  // Animate active shot
  // -------------------------------------------------------------------------
  if (inS1) {
    const rodProg = easeOutCubic(seg(T, 0.0, 1.35));
    const burstA = 0.92 - 0.35 * seg(T, 0.0, 1.2);
    drawShot1Diagram(rodProg, burstA);

    if (redraw) {
      // Zico (LEFT): recoiling shocked, mouth O, brows high, shoulders up
      s1Zico.ctx.clearRect(0, 0, s1Zico.cv.width, s1Zico.cv.height);
      window.MindFableZico.drawZico(s1Zico.ctx, {
        x: 384,
        y: 830,
        scale: 2.18,
        expr: 'surprised',
        mouthOpen: 0.72,
        blink: 0,
        lookX: 6,
        lookY: -2,
        headTilt: -0.08,
        bob: Math.sin(T12 * 3.5) * 4,
        backpack: true,
        armL: { dx: -72, dy: -162 },
        armR: { dx: 74, dy: -168 },
        badge: '!',
      });
      s1Zico.tex.needsUpdate = true;

      // Leo (RIGHT): arms crossed mid-scoff, chin up, one brow raised, speaking "Fake."
      s1Leo.ctx.clearRect(0, 0, s1Leo.cv.width, s1Leo.cv.height);
      const leoMo = getRms(TL.rms_leo, T12);
      window.MindFableLeo.drawLeo(s1Leo.ctx, {
        x: 384,
        y: 550,
        scale: 2.18,
        facing: -1,
        expression: 'smug',
        eyebrowRaise: 1.0,
        mouthOpen: leoMo,
        blink: isBlinking(T12, 3.2, 0.9) ? 1 : 0,
        headTilt: 0.06,
        armL: { dx: 24, dy: 44 },
        armR: { dx: -24, dy: 42 },
      });
      s1Leo.tex.needsUpdate = true;
    }
  } else if (inS2) {
    // Birds gliding across sky
    s2Birds.ctx.clearRect(0, 0, s2Birds.cv.width, s2Birds.cv.height);
    s2Birds.ctx.strokeStyle = '#3B342C';
    s2Birds.ctx.lineWidth = 4.5;
    s2Birds.ctx.lineCap = 'round';
    const bp = seg(T, EV.shot2, EV.shot3);
    for (let i = 0; i < 3; i++) {
      const bx = lerp(560, 40, clamp(bp * 1.2 - i * 0.12));
      const by = 90 + i * 38 + Math.sin(T * 6 + i * 2) * 8;
      const flap = Math.sin(T * 11 + i * 1.7) * 14;
      s2Birds.ctx.beginPath();
      s2Birds.ctx.moveTo(bx - 18, by + flap);
      s2Birds.ctx.quadraticCurveTo(bx - 8, by - 8, bx, by);
      s2Birds.ctx.quadraticCurveTo(bx + 8, by - 8, bx + 18, by + flap);
      s2Birds.ctx.stroke();
    }
    s2Birds.tex.needsUpdate = true;

    if (redraw) {
      const ctx = s2Gage.ctx;
      ctx.clearRect(0, 0, s2Gage.cv.width, s2Gage.cv.height);

      // Compute tap lift cycle around 2.35, 3.15, 3.95 + final match-cut raise at 4.80
      let lift = 0;
      let spark = 0;
      for (const ct of [EV.s2_clink1, EV.s2_clink2, EV.s2_clink3]) {
        const dt = T12 - ct;
        if (dt >= -0.35 && dt < 0) lift = Math.max(lift, smooth(1 + dt / 0.35) * -45);
        else if (dt >= 0 && dt < 0.22) {
          lift = lerp(18, 0, dt / 0.22);
          spark = Math.max(spark, 1 - dt / 0.18);
        }
      }
      if (T12 >= EV.s2_rod_raise - 0.15) {
        lift = lerp(lift, -68, easeOutCubic(seg(T12, EV.s2_rod_raise - 0.15, EV.shot3)));
      }

      window.MindFableGage.drawGage(ctx, {
        x: 375,
        y: 660,
        scale: 2.05,
        facing: 1,
        expr: 'focused',
        blink: isBlinking(T12, 4.0, 0.3),
        headTilt: 0.04,
        leftHand: { dx: 76, dy: 28 + lift * 0.5 },
        rightHand: { dx: 82, dy: 52 + lift * 0.5 },
      });

      // Iron rod held in Gage's hands pointing down into powder hole
      drawIronRod2D(ctx, 540, 390 + lift, 540, 815 + lift * 0.65, 18);

      // Crisp metal spark on clink
      if (spark > 0.05) {
        ctx.save();
        ctx.strokeStyle = '#F4B400';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI + (i / 5) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(540 + Math.cos(a) * 14, 810 + Math.sin(a) * 14);
          ctx.lineTo(540 + Math.cos(a) * (34 * spark + 16), 810 + Math.sin(a) * (34 * spark + 16));
          ctx.stroke();
        }
        ctx.restore();
      }
      s2Gage.tex.needsUpdate = true;
    }
  } else if (inS3) {
    drawShot3Diagram(T);
  } else if (inS4a) {
    if (redraw) {
      drawShot4Cart(T12, getRms(TL.rms_gage, T12), isBlinking(T12, 3.6, 0.5));

      s4WorkerL.ctx.clearRect(0, 0, s4WorkerL.cv.width, s4WorkerL.cv.height);
      window.MindFableGage.drawWorker(s4WorkerL.ctx, {
        x: 256, y: 365, scale: 1.55, facing: 1, expr: 'surprised', coat: '#566475', hat: true, handsToMouth: true,
      });
      s4WorkerL.tex.needsUpdate = true;

      s4WorkerR.ctx.clearRect(0, 0, s4WorkerR.cv.width, s4WorkerR.cv.height);
      window.MindFableGage.drawWorker(s4WorkerR.ctx, {
        x: 256, y: 365, scale: 1.55, facing: -1, expr: 'surprised', coat: '#736052', hat: false, handsToMouth: true,
      });
      s4WorkerR.tex.needsUpdate = true;
    }
  } else if (inS4b) {
    if (redraw) {
      const ctx = s4Leo.ctx;
      ctx.clearRect(0, 0, s4Leo.cv.width, s4Leo.cv.height);
      const leoMo = Math.max(0.55, getRms(TL.rms_leo, T12));
      window.MindFableLeo.drawLeo(ctx, {
        x: 450,
        y: 625,
        scale: 2.85,
        facing: -1,
        expression: 'stunned',
        eyebrowRaise: 0.8,
        mouthOpen: leoMo,
        blink: 0,
        headTilt: -0.05,
        armL: { dx: -68, dy: 12 },
        armR: { dx: 68, dy: 12 },
      });
      // Comic shock lines around Leo's head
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
      s4Leo.tex.needsUpdate = true;
    }
  } else if (inS5) {
    drawShot5Rod(T);
    if (redraw) {
      const zMo = getRms(TL.rms_zico, T12);
      s5Zico.ctx.clearRect(0, 0, s5Zico.cv.width, s5Zico.cv.height);
      window.MindFableZico.drawZico(s5Zico.ctx, {
        x: 384,
        y: 830,
        scale: 2.18,
        expr: 'surprised',
        mouthOpen: zMo,
        blink: isBlinking(T12, 3.4, 0.2) ? 1 : 0,
        lookX: 8,
        lookY: -5,
        headTilt: -0.06,
        bob: Math.sin(T12 * 3.0) * 4,
        backpack: true,
        armL: { dx: -56, dy: -82 },
        armR: { dx: 82, dy: -158 + zMo * 12 },
      });
      s5Zico.tex.needsUpdate = true;

      // Leo taps rod at 14.40, then stretches arms wide trying to measure at 15.60 and wobbles
      const tapK = T12 >= EV.s5_rod_tap - 0.15 && T12 < EV.s5_rod_tap + 0.35
        ? Math.sin(seg(T12, EV.s5_rod_tap - 0.15, EV.s5_rod_tap + 0.35) * Math.PI)
        : 0;
      const strK = smooth(seg(T12, EV.s5_arm_stretch - 0.15, EV.s5_arm_stretch + 0.25));
      const wobble = strK > 0.3 ? Math.sin(T12 * 14) * 0.07 * strK : 0;

      s5Leo.ctx.clearRect(0, 0, s5Leo.cv.width, s5Leo.cv.height);
      window.MindFableLeo.drawLeo(s5Leo.ctx, {
        x: 384,
        y: 550,
        scale: 2.18,
        facing: -1,
        expression: strK > 0.4 ? 'awe' : 'deadpan',
        eyebrowRaise: strK > 0.3 ? 0.6 : 0.2,
        mouthOpen: strK > 0.5 ? 0.45 : 0,
        blink: isBlinking(T12, 3.6, 1.1) ? 1 : 0,
        headTilt: wobble,
        armL: {
          dx: lerp(-46, -88, strK) + tapK * 50,
          dy: lerp(55, -56, strK) - tapK * 40,
        },
        armR: {
          dx: lerp(46, 88, strK),
          dy: lerp(55, 78, strK),
        },
      });
      s5Leo.tex.needsUpdate = true;
    }
  } else if (inS6) {
    if (redraw) drawShot6Split(T12);
  } else if (inS7) {
    drawShot7Calendar(T);
    const loopBlend = smooth(seg(T, 27.50, 27.95));
    s7LoopCard.visible = loopBlend > 0.01;
    s7LoopCard.material.opacity = loopBlend;
    if (loopBlend > 0.01) drawShot1Diagram(0.0, 0.92);

    if (redraw) {
      // Zico shrugs shocked -> settles into exact frame-1 recoil pose at 27.50s
      const recoilK = smooth(seg(T12, EV.s7_loop_pose, 27.92));
      s7Zico.ctx.clearRect(0, 0, s7Zico.cv.width, s7Zico.cv.height);
      window.MindFableZico.drawZico(s7Zico.ctx, {
        x: 384,
        y: 830,
        scale: 2.18,
        expr: 'surprised',
        mouthOpen: lerp(0.30, 0.72, recoilK),
        blink: 0,
        lookX: 6,
        lookY: lerp(0, -2, recoilK),
        headTilt: lerp(0.05, -0.08, recoilK),
        backpack: true,
        armL: { dx: lerp(-76, -72, recoilK), dy: lerp(-128, -162, recoilK) },
        armR: { dx: lerp(76, 74, recoilK), dy: lerp(-128, -168, recoilK) },
        badge: recoilK > 0.5 ? '!' : null,
      });
      s7Zico.tex.needsUpdate = true;

      // Leo quiet, defeated, glancing at Zico -> speaking L3_rod -> easing to Shot 1 pose at 27.9s
      const leoMo = getRms(TL.rms_leo, T12);
      const leoLoopK = smooth(seg(T12, 27.62, 27.96));
      s7Leo.ctx.clearRect(0, 0, s7Leo.cv.width, s7Leo.cv.height);
      window.MindFableLeo.drawLeo(s7Leo.ctx, {
        x: 384,
        y: 550,
        scale: 2.18,
        facing: -1,
        expression: leoLoopK > 0.5 ? 'smug' : 'deadpan',
        eyebrowRaise: leoLoopK > 0.5 ? 1.0 : 0.0,
        mouthOpen: leoLoopK > 0.5 ? 0 : leoMo,
        blink: isBlinking(T12, 3.8, 0.6) ? 1 : 0,
        headTilt: lerp(-0.07, 0.06, leoLoopK),
        armL: { dx: lerp(-46, 24, leoLoopK), dy: lerp(64, 44, leoLoopK) },
        armR: { dx: lerp(46, -24, leoLoopK), dy: lerp(64, 42, leoLoopK) },
      });
      s7Leo.tex.needsUpdate = true;
    }
  }

  // Calendar pages wipe across Shot 6 -> Shot 7 (22.65 -> 23.00s)
  drawCalendarWipe(T);
  if (calWipeCard.visible) {
    calWipeCard.position.set(camera.position.x, camera.position.y, camera.position.z - 2.2);
  }

  // -------------------------------------------------------------------------
  // DOM Overlays & Spoken Captions
  // -------------------------------------------------------------------------
  // Shot 1 Hook (fully visible at t = 0.0s, holds through 2.0s)
  hookEl.style.opacity = inS1 ? '1' : '0';

  // Shot 2 Date & Source
  dateEl.style.opacity = inS2 ? String(smooth(seg(T, 2.05, 2.25))) : '0';

  // Shot 3 Re-hook flash ("HE LIVED." at 6.50s)
  if (inS3 && T >= EV.s3_rod_exit) {
    const pk = easeOutBack(seg(T, EV.s3_rod_exit, EV.s3_rod_exit + 0.22));
    rehookEl.style.opacity = '1';
    rehookEl.style.transform = `scale(${lerp(0.72, 1.0, pk).toFixed(4)})`;
  } else {
    rehookEl.style.opacity = '0';
  }

  // Shot 4a "Talking. Minutes later." (in at 10.00s)
  talkingEl.style.opacity = (inS4a && T >= EV.s4_talking_txt)
    ? String(smooth(seg(T, EV.s4_talking_txt, EV.s4_talking_txt + 0.22)))
    : '0';

  // Shot 5 Right side stacked "1 METRE / 6 KILOS"
  sizeEl.style.opacity = inS5 ? String(smooth(seg(T, 13.15, 13.40))) : '0';

  // Shot 6 Bottom centre "Doctors wrote: he changed."
  changeEl.style.opacity = (inS6 && T < EV.s6_cal_wipe)
    ? String(smooth(seg(T, 18.25, 18.55)))
    : '0';

  // Shot 7 "He lived 12 more years." (24.00–27.60s) + "Send this to your Leo." (26.50–27.95s)
  payoffEl.style.opacity = (inS7 && T >= EV.s7_payoff_txt && T < 27.60)
    ? String(smooth(seg(T, EV.s7_payoff_txt, EV.s7_payoff_txt + 0.22)) * (1 - smooth(seg(T, 27.30, 27.60))))
    : '0';
  shareEl.style.opacity = (inS7 && T >= EV.s7_share_txt && T < 27.92)
    ? String(smooth(seg(T, EV.s7_share_txt, EV.s7_share_txt + 0.22)) * (1 - smooth(seg(T, 27.70, 27.92))))
    : '0';

  // White blast flash at 5.20s (2–3 frames)
  if (T >= EV.s3_blast && T < EV.s3_blast + 0.18) {
    flashEl.style.opacity = String(1 - seg(T, EV.s3_blast, EV.s3_blast + 0.18));
  } else {
    flashEl.style.opacity = '0';
  }

  // Spoken dialogue captions (word-by-word pop on spoken onsets)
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

  // Post-processing (DOF + gentle bloom + subtle warm vignette)
  post.dof.focus = d;
  post.dof.aper = inS3 || inS4b ? 40 : inS2 || inS6 ? 58 : 45;
  post.dof.maxCoc = inS3 || inS6 ? 0.5 : 6.0;
  post.bloom.strength = inS1 || inS3 ? 0.24 : 0.14;
  post.vig.uniforms.fade.value = 1.0;
  post.vig.uniforms.amt.value = inS6 ? 0.14 : 0.18;
  post.vig.uniforms.warm.value = inS2 ? 0.12 : 0.04;
  post.composer.render();
};

// ---------------------------------------------------------------------------
// Dedicated Cover Renderer: window.renderCover()
// "@Zico left shocked pointing, head silhouette + rod right, text 'HE WALKED AWAY?!'"
// ---------------------------------------------------------------------------
window.renderCover = function () {
  gStudio.visible = true;
  gShot1.visible = false;
  gShot2.visible = false;
  gShot3.visible = false;
  gShot4a.visible = false;
  gShot4b.visible = false;
  gShot5.visible = false;
  gShot6.visible = false;
  gShot7.visible = false;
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

  // Draw head silhouette + diagonal iron rod + burst on right
  covDiagCard.position.set(0.24, 0.58, -0.15);
  covDiag.ctx.clearRect(0, 0, covDiag.cv.width, covDiag.cv.height);
  drawBurstGlow2D(covDiag.ctx, 512, 460, 410, 0.95);
  drawHeadSilhouette2D(covDiag.ctx, 500, 560, 1.15, false);
  drawIronRod2D(covDiag.ctx, 640, 740, 355, 260, 24);
  covDiag.tex.needsUpdate = true;

  // Draw Zico left shocked & pointing right
  covZico.mesh.position.set(-0.28, 0.0, 0.14);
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

  post.dof.focus = 2.55;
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
