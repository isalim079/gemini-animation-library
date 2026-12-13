// MindFable — "Why You Stay Up Late When You're Tired" (Cinematic Director's Cut, 42.00 s)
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
await document.fonts.load('900 54px Nunito');

// ---------------------------------------------------------------------------
// Deterministic Math & Easing
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutCubic = (k) => 1 - Math.pow(1 - clamp(k), 3);
const easeInOutSine = (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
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
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const colNight = new THREE.Color('#0E1626');
const colDawn = new THREE.Color('#6F7883');
scene.background = colNight.clone();
scene.fog = new THREE.FogExp2('#0E1626', 0.014);
const camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Procedural Matte Paper Grain & Card Helpers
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
  const r = mulberry32(989);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 244 + (r() - 0.5) * 18 + (r() < 0.02 ? -10 : 0);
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
    metalness: 0.02,
    ...opts,
  });
}

function makeCard(w, h, tex, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: opts.alphaTest ?? 0.08,
      roughness: opts.rough ?? 0.88,
      metalness: 0.02,
      emissive: new THREE.Color(opts.emissive || '#000000'),
      emissiveIntensity: opts.emissiveIntensity ?? 0.0,
      emissiveMap: opts.emissiveMap || null,
      depthWrite: opts.depthWrite ?? true,
      side: THREE.DoubleSide,
    }),
  );
  m.castShadow = opts.castShadow ?? false;
  m.receiveShadow = opts.receiveShadow ?? false;
  return m;
}

// Reusable Briefcase + Lanyard drawing helpers on 2D canvas
function drawBriefcase2D(ctx, x, y, rot = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // Leather body
  ctx.fillStyle = '#4A2C1D';
  ctx.strokeStyle = '#1E1512';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(-34, -22, 68, 46, 7);
  ctx.fill();
  ctx.stroke();
  // Flap seam
  ctx.fillStyle = '#3B2216';
  ctx.beginPath();
  ctx.roundRect(-34, -22, 68, 19, [7, 7, 4, 4]);
  ctx.fill();
  ctx.stroke();
  // Brass clasps
  ctx.fillStyle = '#D6A44B';
  ctx.fillRect(-18, -6, 6, 8);
  ctx.fillRect(12, -6, 6, 8);
  // Handle
  ctx.strokeStyle = '#2B1A12';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-13, -22);
  ctx.quadraticCurveTo(0, -34, 13, -22);
  ctx.stroke();
  ctx.restore();
}

function drawLanyard2D(ctx, cx, cy, sway = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sway);
  ctx.strokeStyle = '#1E2A44';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.lineTo(0, 14);
  ctx.lineTo(14, -18);
  ctx.stroke();
  ctx.fillStyle = '#E6EBF2';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-8, 12, 16, 20, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(-5, 16, 10, 4);
  ctx.restore();
}

// Radial soft glow / light wedge texture generator (zero hard circular boundary)
function radialTex(hex, innerA = 0.85, outerA = 0.0) {
  const { ctx, tex } = canvasTex(256, 256);
  const c = new THREE.Color(hex);
  const r = Math.round(c.r * 255);
  const g = Math.round(c.g * 255);
  const b = Math.round(c.b * 255);
  const gr = ctx.createRadialGradient(128, 128, 4, 128, 128, 114);
  gr.addColorStop(0.0, `rgba(${r},${g},${b},${innerA})`);
  gr.addColorStop(0.35, `rgba(${r},${g},${b},${innerA * 0.45})`);
  gr.addColorStop(0.70, `rgba(${r},${g},${b},${innerA * 0.12})`);
  gr.addColorStop(0.92, `rgba(${r},${g},${b},${innerA * 0.02})`);
  gr.addColorStop(1.0, `rgba(${r},${g},${b},${outerA})`);
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 256, 256);
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Global Lighting Rig (reconfigured cleanly per shot)
// ---------------------------------------------------------------------------
const ambLight = new THREE.AmbientLight('#8BA2C4', 0.45);
scene.add(ambLight);
const keyLight = new THREE.DirectionalLight('#FFF3DC', 0.9);
keyLight.position.set(1.5, 3.2, 4.0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 14;
keyLight.shadow.camera.left = -2.2;
keyLight.shadow.camera.right = 2.2;
keyLight.shadow.camera.top = 2.6;
keyLight.shadow.camera.bottom = -1.2;
scene.add(keyLight);
const rimLight = new THREE.PointLight('#D99B52', 0, 7, 1.4);
scene.add(rimLight);
const accentLight = new THREE.PointLight('#7FB3D5', 0, 6, 1.4);
scene.add(accentLight);

// ---------------------------------------------------------------------------
// Character Textures (Zico + Leo front/sleep/side)
// ---------------------------------------------------------------------------
const zicoCan = canvasTex(560, 720);
const zicoCard = makeCard(1.48, 1.90, zicoCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.10,
  emissiveMap: zicoCan.tex,
  castShadow: true,
});
scene.add(zicoCard);

const leoCan = canvasTex(560, 720);
const leoCard = makeCard(1.48, 1.90, leoCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.08,
  emissiveMap: leoCan.tex,
  castShadow: true,
});
scene.add(leoCard);

const charScratch = canvasTex(560, 720);

// Front-facing canonical Zico with real alternating human walking legs & briefcase grip
function drawZicoFrontWalk(ctx, opts = {}) {
  const {
    walkPhase = 0,
    walkAmp = 0,       // 0 = standing planted, 1 = full human stride
    headTilt = 0.08,
    bodyBend = 0.08,
    blink = 0,
    mouthOpen = 0,
    briefcase = false,
    briefSetK = 0,
    armL = null,
    armR = null,
  } = opts;

  const stride = Math.sin(walkPhase) * walkAmp;
  const bob = Math.abs(Math.sin(walkPhase)) * 7 * walkAmp;
  const swayX = Math.sin(walkPhase) * 4 * walkAmp;

  // Render canonical upper body & arms to scratch canvas
  const sctx = charScratch.ctx;
  sctx.clearRect(0, 0, 560, 720);
  const handSwingL = armL || { dx: -54 + stride * 8, dy: -46 - Math.max(0, -stride) * 14 };
  const handSwingR = armR || { dx: 56 - stride * 6, dy: -44 - Math.max(0, stride) * 10 };

  MindFableZico.drawZico(sctx, {
    x: 280,
    y: 620,
    scale: 2.0,
    expr: 'neutral',
    blink,
    mouthOpen: 0,
    headTilt: headTilt + stride * 0.025,
    bodyBend,
    backpack: false,
    armL: handSwingL,
    armR: handSwingR,
  });

  // Erase static leg + ground shadow block cleanly (x=170..390, y=542..680) while preserving hoodie & swinging arms
  sctx.clearRect(170, 542, 220, 140);

  // Subtle quiet parted mouth for Shot 3 tired voice lines
  if (mouthOpen > 0.14) {
    sctx.save();
    sctx.translate(280, 276);
    sctx.rotate(headTilt);
    sctx.translate(0, 40);
    sctx.fillStyle = '#FFFFFF';
    sctx.beginPath(); sctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = '#3B1C1E';
    sctx.strokeStyle = '#2B2B2B';
    sctx.lineWidth = 3.2;
    sctx.beginPath();
    sctx.ellipse(0, 1, 7 + mouthOpen * 3.5, 2.0 + mouthOpen * 4.8, 0, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    sctx.restore();
  }

  ctx.clearRect(0, 0, 560, 720);

  // 1. Dynamic ground shadow under feet
  ctx.fillStyle = 'rgba(10, 14, 24, 0.34)';
  ctx.beginPath();
  ctx.ellipse(280 + swayX, 626, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Articulated alternating human walking legs behind hoodie hem
  // Order: back leg first, then forward stepping leg
  const legs = [
    { side: -1, p: walkPhase },
    { side: 1, p: walkPhase + Math.PI },
  ];
  legs.sort((a, b) => Math.sin(a.p) - Math.sin(b.p));

  for (const lg of legs) {
    const fwd = Math.sin(lg.p) * walkAmp;     // +1 = leg swinging forward & lifting, -1 = planted pushing back
    const lift = Math.max(0, fwd) * 24;
    const kneeShiftX = lg.side * 6 + fwd * 8 * lg.side;
    const hipX = 280 + swayX + lg.side * 32;
    const hipY = 532 - bob;
    const kneeX = hipX + kneeShiftX * 0.65;
    const kneeY = 574 - bob - lift * 0.55;
    const ankleX = hipX + lg.side * 3 + fwd * 5 * lg.side;
    const ankleY = 612 - bob - lift;
    const scShoe = 1.0 + fwd * 0.08;

    ctx.save();
    // Upper + lower trouser leg (two-segment knee articulation!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 54;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    // Inner white/trouser fill (canonical Zico leg color)
    ctx.strokeStyle = fwd < -0.2 ? '#DFE5EE' : '#FFFFFF';
    ctx.lineWidth = 36;
    ctx.stroke();

    // Articulated marshmallow shoe scaling smoothly as foot steps forward/lifts
    ctx.save();
    ctx.translate(ankleX + lg.side * 3, ankleY + 6);
    ctx.scale(scShoe, scShoe);
    ctx.fillStyle = fwd < -0.2 ? '#DCE2EB' : '#FFFFFF';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.roundRect(-28, -14, 58, 30, 15);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // 3. Stamp canonical Zico upper body + hoodie + lanyard + gripped briefcase
  ctx.save();
  ctx.translate(swayX, -bob);
  ctx.drawImage(charScratch.cv, 0, 0);
  // Restore clean curved hoodie/tee bottom hem over hip seam
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 9.0;
  ctx.lineCap = 'round';
  ctx.fillStyle = '#F4B400';
  ctx.beginPath();
  ctx.moveTo(192, 536);
  ctx.quadraticCurveTo(280, 550, 368, 536);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(252, 530, 56, 12);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(250, 541);
  ctx.lineTo(310, 541);
  ctx.stroke();

  drawLanyard2D(ctx, 280, 418, stride * 0.05);
  if (briefcase) {
    // Anchor briefcase directly to right hand position so handle & mitten stay locked!
    const bx = 280 + handSwingR.dx * 2.0 + lerp(8, 22, briefSetK);
    const by = 620 + handSwingR.dy * 2.0 + lerp(28, 12, briefSetK);
    drawBriefcase2D(ctx, bx, by, stride * 0.08 - briefSetK * 0.08, 1.15);
  }
  ctx.restore();
}

// Canonical Zico in side-profile with true 2-segment human walking legs (Shot 4: 15.50 -> 17.50 s)
function drawZicoSideWalk(ctx, stepPhase, sway = 0) {
  ctx.clearRect(0, 0, 560, 720);
  ctx.save();
  const bob = Math.abs(Math.sin(stepPhase)) * 8;
  ctx.translate(280, 622 - bob);

  // Subtle ground contact shadow
  ctx.fillStyle = 'rgba(10, 14, 24, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 4 + bob, 48, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Articulated 2-segment human walking legs (back leg first, front leg second)
  for (const [phaseOff, shade] of [[Math.PI, true], [0, false]]) {
    const p = stepPhase + phaseOff;
    const thighAng = Math.sin(p) * 0.56;
    const kneeBend = Math.max(0, Math.sin(p + 1.1)) * 0.72 + 0.12;
    const hipX = 0, hipY = -52;
    const L1 = 26, L2 = 24;
    const kneeX = hipX + Math.sin(thighAng) * L1;
    const kneeY = hipY + Math.cos(thighAng) * L1;
    const shinAng = thighAng - kneeBend;
    const ankleX = kneeX + Math.sin(shinAng) * L2;
    const ankleY = kneeY + Math.cos(shinAng) * L2;
    const footTilt = Math.sin(p - 0.5) * 0.28;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(ankleX, ankleY);
    ctx.stroke();

    ctx.strokeStyle = shade ? '#161D2A' : '#1F283A';
    ctx.lineWidth = 15;
    ctx.stroke();

    // Pivoting white sneaker
    ctx.save();
    ctx.translate(ankleX + 5, ankleY + 2);
    ctx.rotate(footTilt);
    ctx.fillStyle = shade ? '#DCE3ED' : '#FFFFFF';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.roundRect(-11, -7, 28, 15, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // Slumped canonical open yellow hoodie torso + visible front white T-shirt strip
  ctx.save();
  ctx.rotate(0.10);
  // Hoodie back silhouette
  ctx.fillStyle = '#F4B400';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(-2, -90, 38, 47, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White tee strip along right front chest edge
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.roundRect(14, -124, 18, 66, 7);
  ctx.fill();
  ctx.stroke();

  // Rolled plush hood collar at back/neck
  ctx.fillStyle = '#DE9800';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.ellipse(-24, -126, 20, 12, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White drawstring hanging down chest
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, -120); ctx.lineTo(18, -90); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(18, -88, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Swinging office lanyard
  ctx.save();
  ctx.translate(28, -118);
  ctx.rotate(-0.12 + sway);
  ctx.strokeStyle = '#1E2A44'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 34); ctx.stroke();
  ctx.fillStyle = '#E8EEF5'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(-2, 32, 12, 16, 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Opposite-phase swinging arm
  const armSwing = -Math.sin(stepPhase) * 24;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(-4, -108); ctx.quadraticCurveTo(armSwing * 0.4, -76, armSwing, -48); ctx.stroke();
  ctx.strokeStyle = '#F4B400'; ctx.lineWidth = 15; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(armSwing, -46, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Marshmallow white head + canonical multi-spike swept dark brown hair profile
  ctx.save();
  ctx.translate(10, -168);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 0, 56, 47, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Canonical multi-spike Zico hair (#38261E) matching zico_rig.js tufts
  ctx.fillStyle = '#38261E';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-54, 4);
  ctx.quadraticCurveTo(-74, -8, -78, -20);
  ctx.quadraticCurveTo(-64, -26, -54, -28);
  ctx.quadraticCurveTo(-74, -40, -76, -54);
  ctx.quadraticCurveTo(-56, -52, -44, -48);
  ctx.quadraticCurveTo(-56, -70, -40, -82);
  ctx.quadraticCurveTo(-24, -68, -12, -62);
  ctx.quadraticCurveTo(4, -92, 34, -86);
  ctx.quadraticCurveTo(24, -66, 20, -56);
  ctx.quadraticCurveTo(48, -68, 62, -52);
  ctx.quadraticCurveTo(44, -38, 36, -32);
  ctx.quadraticCurveTo(22, -26, 8, -32);
  ctx.quadraticCurveTo(-8, -18, -28, -26);
  ctx.quadraticCurveTo(-40, -12, -54, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Canonical zigzag hair highlight (#5C4033)
  ctx.strokeStyle = '#5C4033'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -48); ctx.lineTo(-20, -43); ctx.lineTo(-15, -49); ctx.lineTo(-9, -44);
  ctx.stroke();

  // Cute white side ear
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.ellipse(-42, 6, 8, 10, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Calm tired dot eye + neutral flat brow & mouth (never angry brow)
  ctx.fillStyle = '#2B2B2B';
  ctx.beginPath(); ctx.ellipse(34, 2, 5.5, 5.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(32, 21); ctx.lineTo(46, 21); ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SET 1: SHOT 1 — THE DOORWAY (0.00 -> 5.50 s)
// ---------------------------------------------------------------------------
const setDoorway = new THREE.Group();
scene.add(setDoorway);

// Bedroom wood floor
const doorFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 5.0), paperMat('#141E30', 4, 0.88));
doorFloor.rotation.x = -Math.PI / 2;
doorFloor.receiveShadow = true;
setDoorway.add(doorFloor);

// Plaster bedroom wall with center doorway opening (-0.48..0.48, 0..1.98)
const wallMatDark = paperMat('#0E1626', 3, 0.94);
const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.14), wallMatDark);
wallLeft.position.set(-1.38, 1.5, -0.35);
const wallRight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.14), wallMatDark);
wallRight.position.set(1.38, 1.5, -0.35);
const wallTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.14), wallMatDark);
wallTop.position.set(0.0, 2.48, -0.35);
setDoorway.add(wallLeft, wallRight, wallTop);

// Doorframe trim (#1C2434)
const frameMat = paperMat('#1B2436', 2, 0.86);
for (const fx of [-0.50, 0.50]) {
  const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.04, 0.18), frameMat);
  jamb.position.set(fx, 1.02, -0.34);
  setDoorway.add(jamb);
}
const header = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.18), frameMat);
header.position.set(0, 2.01, -0.34);
setDoorway.add(header);

// Glowing warm amber hallway backing behind doorway (#D99B52)
const hallwayCan = canvasTex(512, 1024);
(() => {
  const { ctx, tex } = hallwayCan;
  const gr = ctx.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, '#9B6528');
  gr.addColorStop(0.35, '#D99B52');
  gr.addColorStop(0.75, '#E9B56F');
  gr.addColorStop(1, '#8E5A24');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 512, 1024);
  // Subtle hallway wall frame molding
  ctx.strokeStyle = 'rgba(70,38,14,0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 80, 416, 720);
  tex.needsUpdate = true;
})();
const hallwayBack = makeCard(1.8, 2.5, hallwayCan.tex, {
  emissive: '#D99B52',
  emissiveIntensity: 0.92,
  emissiveMap: hallwayCan.tex,
});
hallwayBack.position.set(0, 1.25, -1.20);
setDoorway.add(hallwayBack);

// Pivoting wooden door panel hinged at x = -0.46
const doorPivot = new THREE.Group();
doorPivot.position.set(-0.46, 0.0, -0.32);
setDoorway.add(doorPivot);
const doorPanelCan = canvasTex(460, 960);
(() => {
  const { ctx, tex } = doorPanelCan;
  ctx.fillStyle = '#252F42';
  ctx.fillRect(0, 0, 460, 960);
  ctx.strokeStyle = '#121824';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 450, 950);
  // Two carved panels
  ctx.fillStyle = '#1E2738';
  ctx.strokeStyle = '#334057';
  ctx.lineWidth = 6;
  ctx.fillRect(58, 70, 344, 360);
  ctx.strokeRect(58, 70, 344, 360);
  ctx.fillRect(58, 490, 344, 360);
  ctx.strokeRect(58, 490, 344, 360);
  tex.needsUpdate = true;
})();
const doorMesh = makeCard(0.92, 1.96, doorPanelCan.tex, { castShadow: true, receiveShadow: true });
doorMesh.position.set(0.46, 0.98, 0.0);
doorPivot.add(doorMesh);

// Rotating brass doorknob on door panel
const knobPivot = new THREE.Group();
knobPivot.position.set(0.82, 0.88, 0.03);
doorPivot.add(knobPivot);
const knobCan = canvasTex(128, 128);
(() => {
  const { ctx, tex } = knobCan;
  // Backplate
  ctx.fillStyle = '#9C722B';
  ctx.strokeStyle = '#2B1F0B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(64, 64, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Lever handle extending left
  ctx.fillStyle = '#E2B459';
  ctx.beginPath();
  ctx.roundRect(14, 54, 56, 20, 10);
  ctx.fill();
  ctx.stroke();
  tex.needsUpdate = true;
})();
const knobCard = makeCard(0.16, 0.16, knobCan.tex, { emissive: '#D99B52', emissiveIntensity: 0.25 });
knobPivot.add(knobCard);

// Diagonal warm amber #D99B52 floor light wedge (dynamic polygon painted smoothly each frame)
const wedgeCan = canvasTex(512, 512);
const wedgeMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({ map: wedgeCan.tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
);
wedgeMesh.rotation.x = -Math.PI / 2;
wedgeMesh.position.set(0.0, 0.015, 0.65);
setDoorway.add(wedgeMesh);

// Volumetric warm doorway beam haze card
// Volumetric warm doorway beam haze card (alphaTest: 0 eliminates circular disk boundary!)
const beamCard = new THREE.Mesh(
  new THREE.PlaneGeometry(2.4, 2.8),
  new THREE.MeshBasicMaterial({ map: radialTex('#D99B52', 0.48, 0.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, alphaTest: 0 }),
);
beamCard.position.set(0.05, 1.0, -0.15);
setDoorway.add(beamCard);

// Thin warm crack light under closed door (0.0-0.8s & 4.9-5.5s)
const underDoorGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(0.92, 0.22),
  new THREE.MeshBasicMaterial({ map: radialTex('#D99B52', 0.80, 0.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
);
underDoorGlow.rotation.x = -Math.PI / 2;
underDoorGlow.position.set(0.0, 0.012, -0.22);
setDoorway.add(underDoorGlow);

// Floating amber dust motes inside doorway wedge
const moteSeed = mulberry32(421);
const motes = [];
const moteTex = radialTex('#FFE0A3', 0.9, 0.0);
for (let i = 0; i < 16; i++) {
  const m = makeCard(0.04, 0.04, moteTex, { depthWrite: false, alphaTest: 0 });
  m.material.blending = THREE.AdditiveBlending;
  m.userData = {
    x0: (moteSeed() - 0.5) * 0.9,
    y0: 0.35 + moteSeed() * 1.4,
    z0: -0.25 + moteSeed() * 0.9,
    sp: 0.4 + moteSeed() * 0.8,
    ph: moteSeed() * 6.28,
  };
  setDoorway.add(m);
  motes.push(m);
}

// ---------------------------------------------------------------------------
// SET 2: SHOT 2 & SHOT 3 — BEDROOM SINGLE BED (5.50 -> 15.50 s)
// ---------------------------------------------------------------------------
const setBedRoom = new THREE.Group();
scene.add(setBedRoom);

const bedFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 5.0), paperMat('#141E30', 4, 0.88));
bedFloor.rotation.x = -Math.PI / 2;
bedFloor.receiveShadow = true;
setBedRoom.add(bedFloor);

// Bedroom back wall painted with Venetian blind moonlight stripes
const bedWallCan = canvasTex(768, 1024);
(() => {
  const { ctx, tex } = bedWallCan;
  ctx.fillStyle = '#0F1829';
  ctx.fillRect(0, 0, 768, 1024);
  // Subtle framed night poster + baseboard
  ctx.fillStyle = '#0A101C';
  ctx.fillRect(0, 930, 768, 94);
  ctx.fillStyle = '#18243A';
  ctx.strokeStyle = '#0B111E';
  ctx.lineWidth = 6;
  ctx.fillRect(90, 210, 140, 180);
  ctx.strokeRect(90, 210, 140, 180);
  // Diagonal Venetian blind moonlight bands
  ctx.save();
  ctx.translate(380, 180);
  ctx.rotate(-0.34);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(127, 179, 213, ${0.14 - i * 0.012})`;
    ctx.fillRect(-360, i * 68, 860, 28);
  }
  ctx.restore();
  tex.needsUpdate = true;
})();
const bedWall = makeCard(3.8, 3.2, bedWallCan.tex, { receiveShadow: true });
bedWall.position.set(0, 1.55, -0.85);
setBedRoom.add(bedWall);

// Neatly made bed (mattress dip animated when Zico sits)
const bedGroup = new THREE.Group();
bedGroup.position.set(0.24, 0.0, -0.25);
setBedRoom.add(bedGroup);
const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.34, 0.88), paperMat('#231C18', 2, 0.85));
bedFrame.position.set(0, 0.17, 0);
bedGroup.add(bedFrame);
const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.92), paperMat('#231C18', 2, 0.85));
headboard.position.set(0.72, 0.48, 0);
bedGroup.add(headboard);
const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 0.84), paperMat('#2B3952', 2, 0.90));
mattress.position.set(-0.02, 0.44, 0);
mattress.castShadow = true;
mattress.receiveShadow = true;
bedGroup.add(mattress);
const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 0.86), paperMat('#364968', 2, 0.92));
duvet.position.set(-0.18, 0.50, 0.01);
duvet.receiveShadow = true;
bedGroup.add(duvet);
const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.52), paperMat('#8997AD', 2, 0.94));
pillow.position.set(0.46, 0.60, 0);
bedGroup.add(pillow);

// Briefcase prop card on mattress (moved cleanly into frame during Shot 2 & 3)
const briefcaseCan = canvasTex(160, 120);
(() => {
  drawBriefcase2D(briefcaseCan.ctx, 80, 66, 0.0, 1.45);
  briefcaseCan.tex.needsUpdate = true;
})();
const briefcaseProp = makeCard(0.42, 0.31, briefcaseCan.tex, { castShadow: true });
setBedRoom.add(briefcaseProp);

// ---------------------------------------------------------------------------
// SET 3: SHOT 4 — WALK TO BASIN (15.50 -> 17.50 s)
// ---------------------------------------------------------------------------
const setHallway = new THREE.Group();
scene.add(setHallway);

// Split floor: dark wood left -> warm ceramic tile right
const hallFloorL = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.0), paperMat('#121B2B', 3, 0.88));
hallFloorL.rotation.x = -Math.PI / 2;
hallFloorL.position.set(-1.1, 0, 0);
const hallFloorR = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.0), paperMat('#C9BEA6', 3, 0.72));
hallFloorR.rotation.x = -Math.PI / 2;
hallFloorR.position.set(1.3, 0, 0);
setHallway.add(hallFloorL, hallFloorR);

// Back wall transitioning dark bedroom (#0E1626) -> glowing warm cream washroom (#E8DFCA)
const hallWallCan = canvasTex(1024, 1024);
(() => {
  const { ctx, tex } = hallWallCan;
  ctx.fillStyle = '#0E1626';
  ctx.fillRect(0, 0, 560, 1024);
  // Warm washroom archway on right
  const gr = ctx.createRadialGradient(820, 420, 40, 820, 480, 420);
  gr.addColorStop(0, '#FFF5E0');
  gr.addColorStop(0.55, '#E8DFCA');
  gr.addColorStop(1, '#9E907B');
  ctx.fillStyle = gr;
  ctx.fillRect(540, 180, 484, 780);
  // Subtle ceramic tiles in washroom opening
  ctx.strokeStyle = 'rgba(130,118,98,0.22)';
  ctx.lineWidth = 3;
  for (let ty = 220; ty < 940; ty += 56) {
    ctx.beginPath();
    ctx.moveTo(540, ty);
    ctx.lineTo(1024, ty);
    ctx.stroke();
  }
  for (let tx = 560; tx < 1024; tx += 76) {
    ctx.beginPath();
    ctx.moveTo(tx, 180);
    ctx.lineTo(tx, 960);
    ctx.stroke();
  }
  // Door jamb dividing dark hall and warm washroom
  ctx.fillStyle = '#182235';
  ctx.fillRect(520, 140, 32, 820);
  ctx.fillRect(520, 140, 504, 46);
  tex.needsUpdate = true;
})();
const hallWall = makeCard(3.8, 3.2, hallWallCan.tex, {
  emissive: '#E8DFCA',
  emissiveIntensity: 0.22,
  emissiveMap: hallWallCan.tex,
});
hallWall.position.set(0.05, 1.48, -0.75);
setHallway.add(hallWall);

// Floor warm light spill pool on tiles
const hallPool = new THREE.Mesh(
  new THREE.PlaneGeometry(1.7, 1.5),
  new THREE.MeshBasicMaterial({ map: radialTex('#E8DFCA', 0.65, 0.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
);
hallPool.rotation.x = -Math.PI / 2;
hallPool.position.set(0.45, 0.015, -0.05);
setHallway.add(hallPool);

// Out-of-focus foreground dark doorframe silhouette (left & top edge, soft depth feel)
const fgFrameCan = canvasTex(512, 1024);
(() => {
  const { ctx, tex } = fgFrameCan;
  const g1 = ctx.createLinearGradient(0, 0, 115, 0);
  g1.addColorStop(0, 'rgba(6, 9, 16, 0.96)');
  g1.addColorStop(0.75, 'rgba(6, 9, 16, 0.85)');
  g1.addColorStop(1, 'rgba(6, 9, 16, 0.0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 130, 1024);
  const g2 = ctx.createLinearGradient(0, 0, 0, 175);
  g2.addColorStop(0, 'rgba(6, 9, 16, 0.96)');
  g2.addColorStop(0.75, 'rgba(6, 9, 16, 0.82)');
  g2.addColorStop(1, 'rgba(6, 9, 16, 0.0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, 512, 190);
  tex.needsUpdate = true;
})();
const fgFrame = new THREE.Mesh(
  new THREE.PlaneGeometry(1.45, 2.55),
  new THREE.MeshBasicMaterial({ map: fgFrameCan.tex, transparent: true, depthWrite: false, alphaTest: 0 }),
);
fgFrame.position.set(0.0, 0.72, 2.25);
setHallway.add(fgFrame);

// ---------------------------------------------------------------------------
// SET 4: SHOT 5 — SPLASHING WATER AT CERAMIC BASIN (17.50 -> 23.00 s)
// ---------------------------------------------------------------------------
const setBasin = new THREE.Group();
scene.add(setBasin);

// Warm cream tiled bathroom wall & mirror (#E8DFCA)
const bathWallCan = canvasTex(900, 1200);
(() => {
  const { ctx, tex } = bathWallCan;
  const gr = ctx.createRadialGradient(450, 260, 40, 450, 450, 720);
  gr.addColorStop(0, '#FFF8EA');
  gr.addColorStop(0.55, '#E8DFCA');
  gr.addColorStop(1, '#BFB39B');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 900, 1200);
  // Subway tile grid
  ctx.strokeStyle = 'rgba(135, 124, 106, 0.25)';
  ctx.lineWidth = 3;
  for (let y = 80; y < 1200; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(900, y); ctx.stroke();
    const off = (Math.floor(y / 64) % 2) * 56;
    for (let x = off; x < 900; x += 112) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
    }
  }
  // Wall mirror centered left-of-center behind basin
  ctx.fillStyle = '#332C26';
  ctx.beginPath();
  ctx.roundRect(140, 210, 430, 540, 18);
  ctx.fill();
  const mg = ctx.createLinearGradient(156, 226, 554, 734);
  mg.addColorStop(0, '#D7E2EB');
  mg.addColorStop(0.55, '#BCC8D4');
  mg.addColorStop(1, '#9BA9B8');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.roundRect(156, 226, 400, 508, 12);
  ctx.fill();
  // Soft reflective diagonal sheen on mirror
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(180, 226); ctx.lineTo(290, 226); ctx.lineTo(156, 460); ctx.lineTo(156, 320);
  ctx.closePath();
  ctx.fill();
  // Overhead frosted vanity bulb fixture above mirror
  ctx.fillStyle = '#524940';
  ctx.beginPath(); ctx.roundRect(310, 146, 90, 26, 6); ctx.fill();
  ctx.fillStyle = '#FFF9EC';
  ctx.beginPath(); ctx.ellipse(355, 178, 36, 22, 0, 0, Math.PI * 2); ctx.fill();
  tex.needsUpdate = true;
})();
const bathWall = makeCard(3.2, 3.6, bathWallCan.tex, {
  emissive: '#E8DFCA',
  emissiveIntensity: 0.35,
  emissiveMap: bathWallCan.tex,
});
bathWall.position.set(-0.08, 1.32, -0.75);
setBasin.add(bathWall);

// Bulb halo glow (alphaTest: 0 for silky smooth bloom)
const bulbGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(1.6, 1.6),
  new THREE.MeshBasicMaterial({ map: radialTex('#FFF6DE', 0.65, 0.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, alphaTest: 0 }),
);
bulbGlow.position.set(-0.22, 2.02, -0.60);
setBasin.add(bulbGlow);

// White ceramic pedestal basin + chrome spout & animated tap handle (positioned cleanly beside Zico)
const basinCan = canvasTex(600, 620);
function drawBasinAndWater(streamProg, rippleProg, dropY, dropAlpha, tapRot) {
  const { ctx, tex } = basinCan;
  ctx.clearRect(0, 0, 600, 620);
  // Ceramic pedestal column
  ctx.fillStyle = '#DFDCD4';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(218, 250, 128, 360, 10);
  ctx.fill();
  ctx.stroke();
  // Porcelain basin bowl
  ctx.fillStyle = '#F6F4EE';
  ctx.beginPath();
  ctx.moveTo(90, 188);
  ctx.quadraticCurveTo(280, 325, 474, 188);
  ctx.lineTo(486, 160);
  ctx.lineTo(78, 160);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rim oval
  ctx.fillStyle = '#FAF8F4';
  ctx.beginPath();
  ctx.ellipse(282, 160, 204, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Inner basin cavity & water surface
  ctx.fillStyle = '#D5E2EC';
  ctx.beginPath();
  ctx.ellipse(282, 164, 166, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Concentric ripple rings inside basin
  if (rippleProg > 0.01) {
    ctx.strokeStyle = `rgba(255,255,255,${0.82 * (1 - rippleProg)})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(235, 166, 14 + rippleProg * 86, 4 + rippleProg * 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Brushed chrome arched faucet spout at left-back of rim
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(148, 152);
  ctx.quadraticCurveTo(148, 72, 212, 72);
  ctx.quadraticCurveTo(238, 72, 238, 98);
  ctx.stroke();
  ctx.strokeStyle = '#C8D2DC';
  ctx.lineWidth = 14;
  ctx.stroke();

  // Animated tap lever handle
  ctx.save();
  ctx.translate(114, 146);
  ctx.rotate(tapRot);
  ctx.fillStyle = '#BAC4CE';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.roundRect(-24, -7, 36, 13, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Smooth translucent running water stream (from spout nozzle y=102 -> basin y=166)
  if (streamProg > 0.02) {
    const sy1 = 102 + (1 - streamProg) * 64;
    const gr = ctx.createLinearGradient(232, 102, 244, 168);
    gr.addColorStop(0, 'rgba(218, 240, 255, 0.88)');
    gr.addColorStop(0.5, 'rgba(176, 216, 245, 0.72)');
    gr.addColorStop(1, 'rgba(255, 255, 255, 0.86)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.roundRect(233, 102, 10, Math.max(4, sy1 - 102 + streamProg * 66), 5);
    ctx.fill();
    // White splash foam at impact
    if (streamProg > 0.85) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(238, 165, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Isolated falling water droplet at 22.30 s (spout 104 -> basin 166)
  if (dropAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = dropAlpha;
    ctx.fillStyle = '#D6F0FF';
    ctx.strokeStyle = '#5B8FB9';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(238, dropY - 9);
    ctx.quadraticCurveTo(245, dropY + 2, 238, dropY + 7);
    ctx.quadraticCurveTo(231, dropY + 2, 238, dropY - 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  tex.needsUpdate = true;
}
const basinCard = makeCard(1.18, 1.22, basinCan.tex, { depthWrite: false });
basinCard.position.set(-0.20, 0.54, 0.48);
setBasin.add(basinCard);

// Face-splash animated droplet spray overlay card in Shot 5
const splashFxCan = canvasTex(360, 360);
const splashFxCard = makeCard(0.95, 0.95, splashFxCan.tex, { depthWrite: false });
splashFxCard.position.set(0.16, 1.08, 0.52);
setBasin.add(splashFxCard);

// ---------------------------------------------------------------------------
// SET 5: SHOT 6A — OVERHEAD BED VIEW (23.00 -> 25.50 s)
// ---------------------------------------------------------------------------
const setBedOverhead = new THREE.Group();
scene.add(setBedOverhead);

const ohCan = canvasTex(900, 1600);
function drawOverheadBed(blinkVal) {
  const { ctx, tex } = ohCan;
  // Left wood floor planks
  ctx.fillStyle = '#111929';
  ctx.fillRect(0, 0, 900, 1600);
  ctx.strokeStyle = 'rgba(6, 10, 18, 0.55)';
  ctx.lineWidth = 3;
  for (let px = 40; px < 260; px += 52) {
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 1600); ctx.stroke();
  }
  // Briefcase resting neatly inside frame next to bed on dark wood floor
  drawBriefcase2D(ctx, 186, 910, -0.16, 1.65);

  // Dark walnut headboard + mattress overhead rectangle
  ctx.fillStyle = '#211B18';
  ctx.strokeStyle = '#0D121D';
  ctx.lineWidth = 8;
  ctx.fillRect(280, 120, 560, 82);
  ctx.strokeRect(280, 120, 560, 82);
  ctx.fillStyle = '#2A3852';
  ctx.fillRect(290, 200, 540, 1300);
  ctx.strokeRect(290, 200, 540, 1300);
  // Crisp white pillow under Zico's head (slightly larger to frame canonical spiky hair)
  ctx.fillStyle = '#B8C4D8';
  ctx.strokeStyle = '#1C2433';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(350, 220, 420, 255, 36);
  ctx.fill();
  ctx.stroke();

  // Draw REAL canonical MindFable Zico connected cleanly head-to-torso on bed & pillow
  charScratch.ctx.clearRect(0, 0, 560, 720);
  MindFableZico.drawZico(charScratch.ctx, {
    x: 280,
    y: 620,
    scale: 1.85,
    expr: 'neutral',
    blink: blinkVal,
    headTilt: 0,
    lookX: 0,
    lookY: 0,
    backpack: false,
    armL: { dx: -52, dy: -46 },
    armR: { dx: 52, dy: -46 },
  });
  ctx.save();
  ctx.drawImage(charScratch.cv, 280, 125);
  ctx.restore();

  // Cozy duvet blanket tucked cleanly OVER Zico's lower waist & legs (y = 700..1465)
  ctx.fillStyle = '#334668';
  ctx.strokeStyle = '#162033';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(298, 700, 524, 765, 14);
  ctx.fill();
  ctx.stroke();
  // Folded cream cuff along top edge of duvet
  ctx.fillStyle = '#7E8CA4';
  ctx.fillRect(300, 700, 520, 46);

  // Diagonal soft moonlight Venetian blind bands over overhead scene
  ctx.save();
  ctx.translate(450, 760);
  ctx.rotate(-0.42);
  for (let i = -3; i <= 4; i++) {
    ctx.fillStyle = 'rgba(127, 179, 213, 0.08)';
    ctx.fillRect(-700, i * 115, 1400, 44);
  }
  ctx.restore();
  tex.needsUpdate = true;
}
const ohBedCard = makeCard(1.38, 2.45, ohCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.16,
  emissiveMap: ohCan.tex,
});
ohBedCard.position.set(0.0, 0.95, 0.0);
setBedOverhead.add(ohBedCard);

// ---------------------------------------------------------------------------
// SET 6: SHOT 6B — CEILING FAN POV (25.50 -> 28.50 s)
// ---------------------------------------------------------------------------
const setCeilingFan = new THREE.Group();
scene.add(setCeilingFan);

// Plaster ceiling + diagonal pale streetlamp bars (readable luminance in dark room)
const ceilingCan = canvasTex(900, 1600);
(() => {
  const { ctx, tex } = ceilingCan;
  ctx.fillStyle = '#142034';
  ctx.fillRect(0, 0, 900, 1600);
  // Subtle plaster border molding
  ctx.strokeStyle = 'rgba(56, 78, 112, 0.65)';
  ctx.lineWidth = 10;
  ctx.strokeRect(50, 70, 800, 1460);
  // Pale streetlamp window bars diagonally across ceiling
  ctx.save();
  ctx.translate(450, 560);
  ctx.rotate(-0.36);
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = `rgba(176, 206, 236, ${0.26 - Math.abs(i) * 0.045})`;
    ctx.fillRect(-600, i * 110, 1200, 52);
  }
  ctx.restore();
  tex.needsUpdate = true;
})();
const ceilingPlane = makeCard(1.90, 3.38, ceilingCan.tex, {
  emissive: '#22334E',
  emissiveIntensity: 0.62,
  emissiveMap: ceilingCan.tex,
});
ceilingPlane.position.set(0.0, 0.95, -0.15);
setCeilingFan.add(ceilingPlane);

// 4-blade ceiling fan sprite card + soft rotating shadow card (smooth 60 fps spin)
const fanBladeCan = canvasTex(720, 720);
(() => {
  const { ctx, tex } = fanBladeCan;
  ctx.translate(360, 360);
  for (let b = 0; b < 4; b++) {
    ctx.save();
    ctx.rotate((b * Math.PI) / 2);
    // Brass blade arm
    ctx.fillStyle = '#B8914B';
    ctx.fillRect(-8, -72, 16, 48);
    // Warm walnut wood blade with subtle rim highlight
    ctx.fillStyle = '#473329';
    ctx.strokeStyle = '#18100C';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-24, -72);
    ctx.lineTo(-34, -310);
    ctx.quadraticCurveTo(0, -330, 34, -310);
    ctx.lineTo(24, -72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 170, 130, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-20, -85); ctx.lineTo(-29, -300); ctx.stroke();
    ctx.restore();
  }
  // Central brass/dark motor hub
  ctx.fillStyle = '#4E3F34';
  ctx.strokeStyle = '#14100D';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D4AA5C';
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
  tex.needsUpdate = true;
})();
const fanShadowMesh = makeCard(1.42, 1.42, fanBladeCan.tex, { depthWrite: false });
fanShadowMesh.material.color.set('#050810');
fanShadowMesh.material.opacity = 0.42;
fanShadowMesh.position.set(0.10, 0.90, -0.08);
setCeilingFan.add(fanShadowMesh);

const fanMesh = makeCard(1.36, 1.36, fanBladeCan.tex, {
  emissive: '#594234',
  emissiveIntensity: 0.72,
  emissiveMap: fanBladeCan.tex,
});
fanMesh.position.set(0.0, 0.96, 0.05);
setCeilingFan.add(fanMesh);

// ---------------------------------------------------------------------------
// SET 7: SHOT 7 & SHOT 8 — TWO-BED WIDE ROOM NIGHT -> DAWN (28.50 -> 42.00 s)
// ---------------------------------------------------------------------------
const setTwoBeds = new THREE.Group();
scene.add(setTwoBeds);

const twoFloorMat = paperMat('#141E30', 4, 0.88);
const twoFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 4.5), twoFloorMat);
twoFloor.rotation.x = -Math.PI / 2;
twoFloor.receiveShadow = true;
setTwoBeds.add(twoFloor);

// Shared back wall matching Shot 1 doorway + Venetian-blind window (cross-dissolves Night #0E1626 -> Dawn #9AA3AD -> Morning #B8C4CE)
const roomBackCan = canvasTex(1024, 1024);
function drawTwoBedBackWall(dawnMix, morningMix = 0) {
  const { ctx, tex } = roomBackCan;
  const cNightWall = new THREE.Color('#0E1626');
  const cDawnWall = new THREE.Color('#9AA3AD');
  const cMornWall = new THREE.Color('#B8C4CE');
  const curWall = cNightWall.clone().lerp(cDawnWall, dawnMix).lerp(cMornWall, morningMix);
  const cBase = new THREE.Color('#090F1A').lerp(new THREE.Color('#737C86'), dawnMix).lerp(new THREE.Color('#8A95A1'), morningMix);
  const cDoor = new THREE.Color('#192233').lerp(new THREE.Color('#66707A'), dawnMix).lerp(new THREE.Color('#798592'), morningMix);

  ctx.fillStyle = '#' + curWall.getHexString();
  ctx.fillRect(0, 0, 1024, 1024);
  // Baseboard
  ctx.fillStyle = '#' + cBase.getHexString();
  ctx.fillRect(0, 910, 1024, 114);

  // Center bedroom door matching Shot 1 architecture!
  ctx.fillStyle = '#' + cDoor.getHexString();
  ctx.strokeStyle = '#' + cBase.getHexString();
  ctx.lineWidth = 8;
  ctx.fillRect(422, 310, 180, 600);
  ctx.strokeRect(422, 310, 180, 600);
  ctx.strokeRect(442, 340, 140, 230);
  ctx.strokeRect(442, 600, 140, 250);
  // Brass doorknob
  ctx.fillStyle = dawnMix > 0.5 ? '#C4A86E' : '#856936';
  ctx.beginPath(); ctx.arc(578, 620, 8, 0, Math.PI * 2); ctx.fill();

  // Window with blinds on upper-left wall
  const winGlow = new THREE.Color('#142038')
    .lerp(new THREE.Color('#D5DCE3'), dawnMix)
    .lerp(new THREE.Color('#EEF4FA'), morningMix);
  ctx.fillStyle = '#' + winGlow.getHexString();
  ctx.strokeStyle = '#' + cBase.getHexString();
  ctx.lineWidth = 8;
  ctx.fillRect(92, 230, 250, 320);
  ctx.strokeRect(92, 230, 250, 320);
  // Horizontal blind slats
  ctx.strokeStyle = dawnMix > 0.5 ? 'rgba(95,105,118,0.42)' : 'rgba(10,16,28,0.72)';
  ctx.lineWidth = 5;
  for (let by = 252; by < 540; by += 26) {
    ctx.beginPath(); ctx.moveTo(96, by); ctx.lineTo(338, by); ctx.stroke();
  }

  // Soft pale morning daylight filtering diagonally through upper-left blinds (Scenes 9-12)
  if (morningMix > 0.02) {
    ctx.save();
    ctx.translate(220, 360);
    ctx.rotate(0.45);
    const beamG = ctx.createLinearGradient(0, -140, 0, 520);
    beamG.addColorStop(0, `rgba(236, 244, 252, ${0.22 * morningMix})`);
    beamG.addColorStop(0.5, `rgba(220, 232, 244, ${0.10 * morningMix})`);
    beamG.addColorStop(1, 'rgba(220, 232, 244, 0.0)');
    ctx.fillStyle = beamG;
    for (let i = -2; i <= 2; i++) {
      ctx.fillRect(-40 + i * 52, -140, 26, 680);
    }
    ctx.restore();
  }
  tex.needsUpdate = true;
}
const roomBackCard = makeCard(3.8, 2.8, roomBackCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.15,
  emissiveMap: roomBackCan.tex,
});
roomBackCard.position.set(0.0, 1.38, -0.78);
setTwoBeds.add(roomBackCard);

// Left bed (Zico) & Right bed (Leo) positioned so both fit 100% cleanly in Shot 8 wide frame
const twoBedMats = [];
for (const [bx, isLeft] of [[-0.56, true], [0.56, false]]) {
  const mFrame = paperMat('#231C18', 2, 0.85);
  const mMatt = paperMat('#2C3B56', 2, 0.90);
  const mDuv = paperMat(isLeft ? '#2D3F5E' : '#354560', 2, 0.92);
  const mPil = paperMat('#7D8B9F', 2, 0.94);
  twoBedMats.push({ mFrame, mMatt, mDuv, mPil });

  const g = new THREE.Group();
  g.position.set(bx, 0, -0.22);
  const f = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.72), mFrame);
  f.position.set(0, 0.14, 0);
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.68), mMatt);
  m.position.set(0, 0.35, 0);
  const d = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.70), mDuv);
  d.position.set(isLeft ? -0.04 : 0.04, 0.42, 0.01);
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.11, 0.46), mPil);
  p.position.set(isLeft ? -0.24 : 0.24, 0.48, 0);
  g.add(f, m, d, p);
  setTwoBeds.add(g);
}

// Sleeping Zico on left bed + Briefcase beside his bed on floor
const sleepZicoCan = canvasTex(460, 320);
const sleepZicoCard = makeCard(0.88, 0.61, sleepZicoCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.08,
  emissiveMap: sleepZicoCan.tex,
});
sleepZicoCard.position.set(-0.54, 0.60, 0.18);
setTwoBeds.add(sleepZicoCard);

// Briefcase on floor next to Zico's bed in wide room
const wideBriefCard = makeCard(0.24, 0.18, briefcaseCan.tex);
wideBriefCard.position.set(-0.18, 0.12, 0.14);
setTwoBeds.add(wideBriefCard);

// Leo on right bed: Shot 7 (awake on side scrolling with cyan #7FB3D5 glow) -> Shot 8 (motionless asleep + dark face-down phone)
const leoBedCan = canvasTex(540, 380);
const leoBedCard = makeCard(0.98, 0.69, leoBedCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.14,
  emissiveMap: leoBedCan.tex,
});
leoBedCard.position.set(0.56, 0.63, 0.18);
setTwoBeds.add(leoBedCard);

// Smooth soft cyan phone glow spill (alphaTest: 0 -> zero hard circular boundary!)
const leoGlowCard = new THREE.Mesh(
  new THREE.PlaneGeometry(1.85, 1.85),
  new THREE.MeshBasicMaterial({ map: radialTex('#7FB3D5', 0.68, 0.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, alphaTest: 0 }),
);
leoGlowCard.position.set(0.42, 0.72, 0.36);
setTwoBeds.add(leoGlowCard);

// Seated canonical Zico & Leo cards for Scenes 9-12 (both wide shot and crisp MCU close-ups!)
const sitZicoCan = canvasTex(560, 720);
const sitZicoCard = makeCard(1.12, 1.44, sitZicoCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.16,
  emissiveMap: sitZicoCan.tex,
  depthWrite: false,
});
sitZicoCard.position.set(-0.56, 0.88, 0.28);
sitZicoCard.visible = false;
setTwoBeds.add(sitZicoCard);

const sitLeoCan = canvasTex(560, 720);
const sitLeoCard = makeCard(1.12, 1.44, sitLeoCan.tex, {
  emissive: '#FFFFFF',
  emissiveIntensity: 0.14,
  emissiveMap: sitLeoCan.tex,
  depthWrite: false,
});
sitLeoCard.position.set(0.56, 0.88, 0.28);
sitLeoCard.visible = false;
setTwoBeds.add(sitLeoCard);

// Dark face-down phone resting on upper edge of Leo's mattress in Scenes 9-12 (shifts when Leo sits up!)
const leoSheetPhoneCan = canvasTex(120, 80);
(() => {
  const { ctx, tex } = leoSheetPhoneCan;
  ctx.translate(60, 40);
  ctx.rotate(0.28);
  ctx.fillStyle = '#151B24';
  ctx.strokeStyle = '#090D14';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-24, -12, 48, 24, 5); ctx.fill(); ctx.stroke();
  tex.needsUpdate = true;
})();
const leoSheetPhone = makeCard(0.20, 0.13, leoSheetPhoneCan.tex, { depthWrite: false });
leoSheetPhone.position.set(0.32, 0.48, 0.26);
leoSheetPhone.visible = false;
setTwoBeds.add(leoSheetPhone);

// Wide-angle ceiling fan mounted cleanly at top-center in Shot 8-12 (y = 2.15)
const wideFanMount = new THREE.Group();
wideFanMount.position.set(0.0, 2.15, 0.10);
wideFanMount.rotation.x = 1.18; // tilted in perspective overhead!
setTwoBeds.add(wideFanMount);
const wideFanMesh = makeCard(0.95, 0.95, fanBladeCan.tex, {
  emissive: '#2B241E',
  emissiveIntensity: 0.30,
  emissiveMap: fanBladeCan.tex,
});
wideFanMount.add(wideFanMesh);

function drawSleepingZicoBed(dawnMix) {
  const { ctx, tex } = sleepZicoCan;
  ctx.clearRect(0, 0, 460, 320);

  // Render REAL canonical MindFable Zico asleep on left pillow via scratch canvas
  const sctx = charScratch.ctx;
  sctx.clearRect(0, 0, 560, 720);
  MindFableZico.drawZico(sctx, {
    x: 280,
    y: 620,
    scale: 1.25,
    expr: 'neutral',
    blink: 1.0,
    headTilt: 0,
    backpack: false,
    armL: { dx: -44, dy: -52 },
    armR: { dx: 44, dy: -52 },
  });

  // Rotate -Math.PI/2 so head (-y) lands cleanly on LEFT pillow and legs (+y) extend RIGHT under blanket
  ctx.save();
  ctx.translate(225, 175);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(charScratch.cv, -280, -515);
  ctx.restore();

  // Blanket draped cleanly over Zico's torso/legs (right half of bed)
  ctx.save();
  ctx.fillStyle = dawnMix > 0.5 ? '#5E6E85' : '#253552';
  ctx.strokeStyle = '#1B2230';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(212, 118, 212, 116, 18);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Subtle night shadow ONLY over drawn character/blanket pixels (source-atop = ZERO rectangle edge!)
  const shade = 0.36 * (1 - dawnMix);
  if (shade > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(10, 16, 30, ${shade})`;
    ctx.fillRect(0, 0, 460, 320);
    ctx.restore();
  }
  tex.needsUpdate = true;
}

function drawLeoBed(dawnMix, thumbPhase, scrollOffset, hideBedPhone = 0) {
  const { ctx, tex } = leoBedCan;
  ctx.clearRect(0, 0, 540, 380);

  // Render REAL canonical MindFable Leo via leo_rig.js onto scratch canvas (y=260 is neck/shoulders)
  const sctx = charScratch.ctx;
  sctx.clearRect(0, 0, 560, 720);
  const asleep = dawnMix >= 0.25;
  MindFableLeo.drawLeo(sctx, {
    x: 280,
    y: 260,
    scale: 1.15,
    expression: 'deadpan',
    eyebrowRaise: 0,
    holdPhone: asleep ? 0 : 1,
    blink: asleep ? 1.0 : 0.25,
    headTilt: asleep ? 0 : -10,
    showLegs: true,
  });

  // Stamp Leo rotated onto right bed: propped comfortably on right pillow (Shot 7) -> flat asleep (Shot 8)
  const rotAngle = lerp(0.62, Math.PI / 2, smooth(dawnMix));
  const lx = lerp(345, 325, dawnMix);
  const ly = lerp(218, 198, dawnMix);
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(rotAngle);
  ctx.drawImage(charScratch.cv, -280, -310);
  ctx.restore();

  // Apply subtle cyan screen light ONLY over drawn Leo head/torso pixels on right side in Shot 7
  if (dawnMix < 0.85) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(127, 179, 213, ${0.24 * (1 - dawnMix)})`;
    ctx.fillRect(240, 0, 300, 380);
    ctx.restore();
  }

  // Blanket draped cleanly over Leo's waist & blue-jeaned legs on LEFT/LOWER part of bed (x=78..310)
  // Leaves his red bomber shoulders + head completely visible on the right pillow!
  ctx.save();
  ctx.fillStyle = dawnMix > 0.5 ? '#66758C' : '#2C3D5C';
  ctx.strokeStyle = '#1B2230';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(78, lerp(206, 144, dawnMix), 226, 114, 18);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Glowing smartphone held squarely in Leo's raised left hand in Shot 7 -> dark face-down phone in Shot 8
  if (dawnMix < 0.28) {
    // leftHand in leo_rig when holdPhone=1 is (-52, 26) relative to (280, 260) at scale 1.15
    const hx = -52 * 1.15;
    const hy = (260 + 26 * 1.15) - 310;
    const c = Math.cos(rotAngle), s = Math.sin(rotAngle);
    const px = lx + hx * c - hy * s - 14;
    const py = ly + hx * s + hy * c - 8;

    ctx.save();
    ctx.globalAlpha = 1 - smooth(dawnMix / 0.28);
    ctx.translate(px, py);
    ctx.rotate(0.14);
    ctx.fillStyle = '#182230';
    ctx.strokeStyle = '#10151E';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-12, -26, 24, 52, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9FD3F2';
    ctx.fillRect(-7, -21, 15, 42);
    ctx.fillStyle = '#FFFFFF';
    const rOff = (scrollOffset * 18) % 24;
    ctx.fillRect(-5, -16 + rOff * 0.4, 10, 7);
    ctx.fillRect(-5, 2 + rOff * 0.4, 10, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(9, 8 - thumbPhase * 12, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (dawnMix > 0.2 && hideBedPhone < 0.99) {
    ctx.save();
    ctx.globalAlpha = smooth((dawnMix - 0.2) / 0.6) * (1 - hideBedPhone);
    ctx.translate(220, 128);
    ctx.rotate(0.28);
    ctx.fillStyle = '#151B24';
    ctx.strokeStyle = '#090D14';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-18, -9, 36, 18, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  tex.needsUpdate = true;
}

function drawSittingZico(stretch = 0, lookX = 0, headTilt = 0, blink = 0, breath = 0, riseK = 1) {
  const { ctx, tex } = sitZicoCan;
  ctx.clearRect(0, 0, 560, 720);
  const rk = clamp(riseK);
  const sctx = charScratch.ctx;
  sctx.clearRect(0, 0, 560, 720);

  // Relaxed shoulder stretch lifts both arms smoothly upward/outward
  const armL = { dx: lerp(-46, -68, stretch), dy: lerp(-54, -142, stretch) };
  const armR = { dx: lerp(46, 68, stretch), dy: lerp(-54, -142, stretch) };
  sctx.save();
  sctx.translate(0, -breath * 8);
  MindFableZico.drawZico(sctx, {
    x: 280,
    y: 620,
    scale: 2.0,
    expr: 'neutral',
    blink: rk < 0.35 ? lerp(1.0, blink, smooth(rk / 0.35)) : blink,
    lookX,
    lookY: 0,
    headTilt,
    bodyBend: -stretch * 0.04,
    backpack: false,
    armL,
    armR,
  });
  // Soft calm rested mouth curve
  sctx.save();
  sctx.translate(280 + lookX * 2, 276);
  sctx.rotate(headTilt);
  sctx.translate(0, 40);
  sctx.fillStyle = '#FFFFFF';
  sctx.beginPath(); sctx.ellipse(0, 0, 24, 10, 0, 0, Math.PI * 2); sctx.fill();
  sctx.strokeStyle = '#2B2B2B';
  sctx.lineWidth = 3.8;
  sctx.lineCap = 'round';
  sctx.beginPath();
  sctx.moveTo(-10, -1);
  sctx.quadraticCurveTo(0, 5, 10, -1);
  sctx.stroke();
  sctx.restore();
  sctx.restore();

  // Continuous sit-up composite from horizontal lying position (rk=0) to upright sitting (rk=1)
  const sitEase = easeInOutSine(rk);
  const sc = lerp(0.625, 1.0, sitEase);
  const ang = -Math.PI / 2 * (1 - sitEase);
  const pivX = lerp(300, 280, sitEase);
  const pivY = lerp(520, 500, sitEase);

  ctx.save();
  ctx.translate(pivX, pivY);
  ctx.rotate(ang);
  ctx.scale(sc, sc);
  ctx.drawImage(charScratch.cv, -280, -500);
  ctx.restore();

  // Blanket transitions smoothly from draped torso/legs while lying down -> lap blanket while seated
  ctx.save();
  ctx.fillStyle = '#5E6E85';
  ctx.strokeStyle = '#1B2230';
  ctx.lineWidth = 5;
  const bx = lerp(285, 160, sitEase);
  const by = lerp(470, 540, sitEase);
  const bw = lerp(210, 240, sitEase);
  const bh = lerp(110, 96, sitEase);
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 18);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  tex.needsUpdate = true;
}

function drawSittingLeo(opts = {}) {
  const {
    slump = 0,
    handRub = 0,       // 0 = hand on lap, 1 = hand pressed against right temple/forehead
    rubCycle = 0,
    eyeCircles = 1.0,
    furrow = 1.0,
    lookLeft = 0,      // 0..1 turning eyes left toward Zico in Scene 11
    exhaleDrop = 0,
    riseK = 1,
  } = opts;
  const { ctx, tex } = sitLeoCan;
  ctx.clearRect(0, 0, 560, 720);
  const rk = clamp(riseK);

  // Render Leo onto scratch canvas (y=375 aligns neck/head identically with Zico's scale=2.0!)
  const sctx = charScratch.ctx;
  sctx.clearRect(0, 0, 560, 720);
  MindFableLeo.drawLeo(sctx, {
    x: 280,
    y: 375 + slump * 16 + exhaleDrop * 8,
    scale: 2.05,
    expression: 'deadpan',
    eyebrowRaise: 0,
    blink: rk < 0.35 ? lerp(1.0, 0.48, smooth(rk / 0.35)) : 0.48,
    headTilt: slump * 6 - lookLeft * 8,
    showLegs: true,
  });

  // If raising hand to rub temple/forehead, clear default right arm cleanly before drawing bent arm up!
  if (handRub > 0.05) {
    sctx.clearRect(354, 412, 120, 180);
  }

  const headX = 280;
  const headY = 276.6 + slump * 16 + exhaleDrop * 8;

  // Heavy dark under-eye circles, slightly furrowed brow, and half-lidded eye gaze shift left in Scene 11
  sctx.save();
  sctx.translate(headX, headY);
  sctx.rotate((slump * 6 - lookLeft * 8) * Math.PI / 180);
  for (const side of [-1, 1]) {
    const ex = side * 45.1;
    const ey = 12.3;
    if (lookLeft > 0.05) {
      // Mask static eye dot with head white while preserving top eyelid, then draw tired shifted pupil + flat lid
      sctx.fillStyle = '#FFFFFF';
      sctx.beginPath();
      sctx.ellipse(ex, ey + 2, 16, 13, 0, 0, Math.PI * 2);
      sctx.fill();
      sctx.fillStyle = '#2B2B2B';
      sctx.beginPath();
      sctx.arc(ex - lookLeft * 9.5, ey + 1.5, 10.2, 0, Math.PI * 2);
      sctx.fill();
      // Tired half-lidded flat upper lid (matches leo_rig.js deadpan aesthetic)
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(ex - 19, ey - 18, 38, 17);
      sctx.strokeStyle = '#2B2B2B';
      sctx.lineWidth = 7.6;
      sctx.lineCap = 'round';
      sctx.beginPath();
      sctx.moveTo(ex - 18.5, ey - 1.5);
      sctx.lineTo(ex + 18.5, ey - 1.5);
      sctx.stroke();
    }
    if (eyeCircles > 0.05) {
      sctx.strokeStyle = `rgba(62, 74, 98, ${0.82 * eyeCircles})`;
      sctx.lineWidth = 4.6;
      sctx.lineCap = 'round';
      sctx.beginPath();
      sctx.arc(ex, ey + 11, 15, 0.2, Math.PI - 0.2);
      sctx.stroke();
    }
    if (furrow > 0.05) {
      sctx.strokeStyle = '#2B2B2B';
      sctx.lineWidth = 4.2;
      sctx.beginPath();
      sctx.moveTo(ex - side * 14, ey - 28);
      sctx.lineTo(ex + side * 12, ey - 20);
      sctx.stroke();
    }
  }
  sctx.restore();

  // Animated right arm raising smoothly up to temple/forehead to rub dull morning headache
  if (handRub > 0.05) {
    const sx = 358, sy = 420 + slump * 16;
    const tx = lerp(380, 344 + Math.cos(rubCycle) * 6, handRub);
    const ty = lerp(505, 250 + slump * 16 + Math.sin(rubCycle) * 5, handRub);
    const elbowX = lerp(395, 422, handRub);
    const elbowY = lerp(475, 342 + slump * 16, handRub);

    sctx.save();
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    sctx.beginPath();
    sctx.moveTo(sx, sy);
    sctx.quadraticCurveTo(elbowX, elbowY, tx, ty);
    sctx.strokeStyle = '#2B2B2B';
    sctx.lineWidth = 48;
    sctx.stroke();
    sctx.strokeStyle = '#C83737';
    sctx.lineWidth = 32;
    sctx.stroke();
    // Navy bomber cuff near wrist
    sctx.beginPath();
    sctx.moveTo(lerp(elbowX, tx, 0.78), lerp(elbowY, ty, 0.78));
    sctx.lineTo(tx, ty);
    sctx.strokeStyle = '#1E2533';
    sctx.lineWidth = 32;
    sctx.stroke();
    // Hand pressing fingers against temple/forehead
    sctx.fillStyle = '#FFFFFF';
    sctx.strokeStyle = '#2B2B2B';
    sctx.lineWidth = 7.5;
    sctx.beginPath();
    sctx.ellipse(tx - 6, ty - 2, 22, 18, -0.35, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    sctx.restore();
  }

  // Continuous sluggish push-up composite from lying on right pillow (rk=0) to upright sitting (rk=1)
  const sitEase = Math.pow(easeInOutSine(rk), 1.15);
  const sc = lerp(0.58, 1.0, sitEase);
  const ang = (Math.PI / 2) * (1 - sitEase);
  const pivX = lerp(275, 280, sitEase);
  const pivY = lerp(440, 415, sitEase);

  ctx.save();
  ctx.translate(pivX, pivY);
  ctx.rotate(ang);
  ctx.scale(sc, sc);
  ctx.drawImage(charScratch.cv, -280, -415);
  ctx.restore();

  // Blanket folded smoothly from lying side-drape (rk=0) -> lap blanket on bed edge (rk=1)
  ctx.save();
  ctx.fillStyle = '#66758C';
  ctx.strokeStyle = '#1B2230';
  ctx.lineWidth = 5;
  const lbx = lerp(70, 160, sitEase);
  const lby = lerp(460, 540, sitEase);
  const lbw = lerp(215, 240, sitEase);
  const lbh = lerp(110, 96, sitEase);
  ctx.beginPath();
  ctx.roundRect(lbx, lby, lbw, lbh, 18);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// DOM Overlays: Dialogue Captions, 2:14 AM Stamp, Dawn Veil, Vignette, End Card, Fade Black
// ---------------------------------------------------------------------------
const capsRoot = document.getElementById('caps');
const clockEl = document.getElementById('clockStamp');
const dawnVeilEl = document.getElementById('dawnVeil');
const vigEl = document.getElementById('vignette');
const endCardEl = document.getElementById('endCard');
const endTitleEl = document.getElementById('endTitle');
const endRuleEl = document.getElementById('endRule');
const endWordEls = [...document.querySelectorAll('#endCard .end-w')];
const subWordEls = [...document.querySelectorAll('#endCard .sub-w')];
const subAccentEl = document.querySelector('#endCard .sub-accent');
const fadeBlackEl = document.getElementById('fadeBlack');

// Mount dynamic .cap directly onto #caps (NOT nested inside another .cap!)
const capEls = TL.captions.map((c) => {
  const wrap = document.createElement('div');
  wrap.className = 'cap';
  wrap.style.display = 'none';
  let wi = 0;
  const wordSpans = [];
  for (const rawLine of c.lines) {
    const lineDiv = document.createElement('span');
    lineDiv.className = 'line';
    for (const rawTok of rawLine.split(/\s+/)) {
      const isKey = rawTok.startsWith('*') && rawTok.endsWith('*');
      const clean = rawTok.replace(/\*/g, '');
      const sp = document.createElement('span');
      sp.className = 'w' + (isKey ? ' k' : '');
      sp.textContent = clean;
      const wTime = c.words[wi++] || { t0: c.t0, t1: c.t1 };
      wordSpans.push({ el: sp, t0: wTime.t0, t1: wTime.t1 });
      lineDiv.appendChild(sp);
    }
    wrap.appendChild(lineDiv);
  }
  capsRoot.appendChild(wrap);
  return { ...c, el: wrap, wordSpans };
});

// ---------------------------------------------------------------------------
// Numeric 1:1 Camera Evaluator
// ---------------------------------------------------------------------------
function evalCamera(t) {
  let shot = SC.shots[SC.shots.length - 1];
  for (const s of SC.shots) {
    if (t >= s.t0 && t < s.t1) {
      shot = s;
      break;
    }
  }
  const keys = shot.keys;
  let k0 = keys[0], k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (t >= keys[i].t && t <= keys[i + 1].t) {
      k0 = keys[i];
      k1 = keys[i + 1];
      break;
    }
  }
  const u = k1.t > k0.t ? smooth((t - k0.t) / (k1.t - k0.t)) : 0;
  camera.fov = lerp(k0.f, k1.f, u);
  camera.updateProjectionMatrix();
  camera.position.set(lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u));
  camera.lookAt(lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u));
  return shot;
}

// ---------------------------------------------------------------------------
// Deterministic Master Render Loop window.render(t)
// ---------------------------------------------------------------------------
window.render = function render(t) {
  const T = clamp(t, 0, DUR);
  const frame = clamp(Math.round(T * FPS), 0, TL.rms_zico.length - 1);
  const T12 = step12(T);
  const rmsZ = TL.rms_zico[frame] || 0;

  // Toggle diorama sets cleanly
  setDoorway.visible = T < 5.50;
  setBedRoom.visible = T >= 5.50 && T < 15.50;
  setHallway.visible = T >= 15.50 && T < 17.50;
  setBasin.visible = T >= 17.50 && T < 23.00;
  setBedOverhead.visible = T >= 23.00 && T < 25.50;
  setCeilingFan.visible = T >= 25.50 && T < 28.50;
  setTwoBeds.visible = T >= 28.50;

  zicoCard.visible = T < 17.50 || (T >= 17.50 && T < 23.00);
  leoCard.visible = false;

  // Shot 8 smooth dawn light-veil transition (34.15 -> 35.75s, cut at 34.80s) + morning daylight
  const dawnMix = T >= EV.shot8 ? smooth(seg(T, EV.shot8, EV.dissolve_end)) : 0.0;
  const morningMix = T >= EV.shot9 ? smooth(seg(T, EV.shot9, EV.shot10a)) : 0.0;
  let dawnVeilK = 0.0;
  if (T >= 34.15 && T < 35.75) {
    dawnVeilK = T < 34.80
      ? smooth(seg(T, 34.15, 34.80))
      : 1.0 - smooth(seg(T, 34.80, 35.75));
  }
  const colMornBg = new THREE.Color('#8E9BA8');
  if (T < 17.50) {
    scene.background.copy(colNight);
    scene.fog.color.copy(colNight);
    scene.fog.density = 0.015;
  } else if (T < 23.00) {
    scene.background.set('#B9AE9A');
    scene.fog.color.set('#E8DFCA');
    scene.fog.density = 0.010;
  } else if (T < 34.50) {
    scene.background.copy(colNight);
    scene.fog.color.copy(colNight);
    scene.fog.density = 0.015;
  } else {
    scene.background.copy(colNight).lerp(colDawn, dawnMix).lerp(colMornBg, morningMix);
    scene.fog.color.copy(colNight).lerp(colDawn, dawnMix).lerp(colMornBg, morningMix);
    scene.fog.density = lerp(lerp(0.015, 0.008, dawnMix), 0.004, morningMix);
  }

  evalCamera(T);

  // =========================================================================
  // SHOT 1: THE DOORWAY (0.00 -> 5.50 s)
  // =========================================================================
  if (T < 5.50) {
    const knobRot = T < 0.80
      ? -0.60 * Math.sin(Math.PI * smooth(seg(T, 0.20, 0.78)))
      : 0.0;
    knobPivot.rotation.z = knobRot;

    let openK = 0.0;
    if (T < EV.door_open_start) openK = 0.0;
    else if (T < EV.door_open_end) openK = easeInOutSine(seg(T, EV.door_open_start, EV.door_open_end));
    else if (T < EV.door_close_start) openK = 1.0;
    else openK = 1.0 - easeInOutSine(seg(T, EV.door_close_start, 5.15));

    doorPivot.rotation.y = openK * 1.38; // ~79 deg swing inward

    // Warm hallway wedge intensity on floor
    const wedgeVis = openK;
    (() => {
      const { ctx, tex } = wedgeCan;
      ctx.clearRect(0, 0, 512, 512);
      if (wedgeVis > 0.02) {
        const wLeft = 220 - wedgeVis * 110;
        const wRight = 278 + wedgeVis * 160;
        const gr = ctx.createLinearGradient(256, 70, 256, 480);
        gr.addColorStop(0, `rgba(232, 168, 86, ${0.88 * wedgeVis})`);
        gr.addColorStop(0.55, `rgba(217, 155, 82, ${0.46 * wedgeVis})`);
        gr.addColorStop(1, 'rgba(217, 155, 82, 0.0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.moveTo(222, 60);
        ctx.lineTo(290, 60);
        ctx.lineTo(wRight, 490);
        ctx.lineTo(wLeft, 490);
        ctx.closePath();
        ctx.fill();
      }
      tex.needsUpdate = true;
    })();
    beamCard.material.opacity = openK * 0.65;
    underDoorGlow.material.opacity = (1 - openK) * 0.65;

    for (const m of motes) {
      const u = m.userData;
      m.visible = openK > 0.25;
      m.position.set(u.x0 + Math.sin(T * u.sp + u.ph) * 0.04, u.y0 + Math.cos(T * 0.5 + u.ph) * 0.03, u.z0);
      m.material.opacity = openK * 0.52;
    }

    // Lighting for Shot 1: moody dark interior + warm amber doorway rim
    ambLight.color.set('#2A3955');
    ambLight.intensity = lerp(0.28, 0.48, openK);
    keyLight.color.set('#D99B52');
    keyLight.intensity = 0.20 + openK * 0.95;
    keyLight.position.set(0.1, 2.2, -1.8);
    rimLight.color.set('#D99B52');
    rimLight.position.set(0.0, 1.35, -0.45);
    rimLight.intensity = 0.8 + openK * 3.8;
    accentLight.color.set('#FFE6B8');
    accentLight.position.set(0.05, 1.15, 1.35);
    accentLight.intensity = openK * 0.95; // subtle bounce keeps Zico's face readable inside room

    // Zico walks slowly through open doorway (2.40 -> 4.65 s), holding briefcase
    if (T >= 2.20) {
      const walkK = smooth(seg(T, 2.40, 4.45));
      const zy = 0.64;
      const zz = lerp(-0.82, 0.68, walkK);
      const zx = lerp(-0.04, 0.14, walkK);
      zicoCard.visible = true;
      zicoCard.position.set(zx, zy, zz);
      zicoCard.rotation.set(0, 0, 0);
      zicoCard.scale.set(0.76, 0.76, 1);
      zicoCard.material.emissiveIntensity = 0.08 + openK * 0.09;

      const isWalking = T < 4.45 ? 1 : 0;
      const walkPhase = (T - 2.40) * Math.PI * 2.15;
      drawZicoFrontWalk(zicoCan.ctx, {
        walkPhase,
        walkAmp: isWalking,
        headTilt: 0.12,
        bodyBend: 0.09,
        briefcase: true,
        briefSetK: 0,
      });
      zicoCan.tex.needsUpdate = true;
    } else {
      zicoCard.visible = false;
    }
  }

  // =========================================================================
  // SHOT 2 (5.50 -> 9.50 s) & SHOT 3 (9.50 -> 15.50 s): BEDROOM SIT & LINES
  // =========================================================================
  else if (T < 15.50) {
    ambLight.color.set('#3A4D6E');
    ambLight.intensity = 0.56;
    keyLight.color.set('#96B9D9');
    keyLight.intensity = 0.85;
    keyLight.position.set(-1.4, 2.5, 3.2);
    rimLight.color.set('#7FB3D5');
    rimLight.position.set(-1.1, 1.65, -0.2);
    rimLight.intensity = 2.0;
    accentLight.color.set('#D8E6F5');
    accentLight.position.set(0.15, 1.35, 2.4);
    accentLight.intensity = T >= 9.50 ? 1.15 : 0.72; // clear readable face key in MCU!

    const sitK = smooth(seg(T, 7.00, 8.20));
    const walkInK = smooth(seg(T, 5.50, 7.00));
    const setK = smooth(seg(T, 6.20, 6.95));
    const standShiftK = T >= 15.00 ? smooth(seg(T, 15.00, 15.50)) : 0;

    // Briefcase transfers from Zico's hand onto the neatly made mattress at 6.80 s
    if (T < 6.75) {
      briefcaseProp.visible = false;
    } else {
      briefcaseProp.visible = true;
      const bBounce = Math.sin(clamp(seg(T, 6.80, 7.15)) * Math.PI) * 0.025;
      briefcaseProp.position.set(0.42, 0.67 - sitK * 0.02 - bBounce, 0.08);
    }

    // Subtle mattress dip when Zico sits (7.60 s)
    const dip = sitK * (1 - standShiftK) * 0.035;
    mattress.position.y = 0.44 - dip;
    duvet.position.y = 0.50 - dip;

    const zx = lerp(-0.62, -0.06, walkInK);
    const zy = lerp(0.70, 0.56, sitK) + standShiftK * 0.09;
    const exhaleTilt = T >= 9.60 ? smooth(seg(T, 9.60, 10.60)) * -0.06 : 0;
    const headDrop = smooth(seg(T, 8.30, 9.40)) * 0.14 + exhaleTilt;
    const slowBlink = T >= 12.60 && T < 13.55
      ? Math.sin(seg(T, 12.60, 13.55) * Math.PI)
      : (T > 7.8 && T < 8.1 ? Math.sin(seg(T, 7.8, 8.1) * Math.PI) : 0);

    zicoCard.visible = true;
    zicoCard.position.set(zx, zy, 0.34);
    zicoCard.scale.set(0.92, 0.92, 1);
    zicoCard.rotation.set(0, 0, 0);
    zicoCard.material.emissiveIntensity = 0.16;

    const isWalkBed = T < 6.85 ? 1 - smooth(seg(T, 6.55, 6.95)) : 0;
    const walkPhaseBed = (T - 5.50) * Math.PI * 2.1;
    const armRestL = sitK > 0.3
      ? { dx: -44, dy: lerp(-46, -62, sitK) }
      : null;
    const armRestR = sitK > 0.3
      ? { dx: 44, dy: lerp(-42, -62, sitK) }
      : null;

    drawZicoFrontWalk(zicoCan.ctx, {
      walkPhase: walkPhaseBed,
      walkAmp: isWalkBed,
      headTilt: headDrop,
      bodyBend: 0.08 * (1 - standShiftK * 0.5),
      blink: slowBlink,
      mouthOpen: rmsZ,
      briefcase: T < 6.75,
      briefSetK: setK,
      armL: armRestL,
      armR: armRestR,
    });
    zicoCan.tex.needsUpdate = true;
  }

  // =========================================================================
  // SHOT 4 (15.50 -> 17.50 s): WALK FROM DARK BEDROOM TO WARM WASHROOM
  // =========================================================================
  else if (T < 17.50) {
    const walkK = seg(T, 15.50, 17.50);
    ambLight.color.set('#7A7368');
    ambLight.intensity = 0.65;
    keyLight.color.set('#E8DFCA');
    keyLight.intensity = 1.05;
    keyLight.position.set(1.2, 2.2, 1.5);
    rimLight.color.set('#E8DFCA');
    rimLight.position.set(0.6, 1.4, -0.4);
    rimLight.intensity = 2.6;
    accentLight.intensity = 0.2;

    zicoCard.visible = true;
    zicoCard.position.set(lerp(-0.52, 0.44, walkK), 0.72, 0.22);
    zicoCard.scale.set(0.84, 0.84, 1);
    zicoCard.rotation.set(0, 0, 0);
    zicoCard.material.emissiveIntensity = lerp(0.10, 0.22, smooth(seg(walkK, 0.35, 0.85)));

    const stepPhase = (T - 15.50) * Math.PI * 2.2;
    drawZicoSideWalk(zicoCan.ctx, stepPhase, Math.sin(stepPhase) * 0.16);
    zicoCan.tex.needsUpdate = true;
  }

  // =========================================================================
  // SHOT 5 (17.50 -> 23.00 s): SPLASHING WATER AT BASIN
  // =========================================================================
  else if (T < 23.00) {
    ambLight.color.set('#E8DFCA');
    ambLight.intensity = 0.82;
    keyLight.color.set('#FFF5E0');
    keyLight.intensity = 1.12;
    keyLight.position.set(-0.2, 2.3, 2.2);
    rimLight.color.set('#E8DFCA');
    rimLight.position.set(-0.35, 1.8, -0.35);
    rimLight.intensity = 2.0;
    accentLight.color.set('#FFF2D8');
    accentLight.position.set(0.25, 1.35, 1.8);
    accentLight.intensity = 0.85;

    // Faucet tap rotation & stream on/off
    let tapRot = 0;
    if (T < 18.20) tapRot = lerp(0, -0.65, smooth(seg(T, 17.55, 18.10)));
    else if (T < 21.30) tapRot = -0.65;
    else tapRot = lerp(-0.65, 0, smooth(seg(T, 21.30, 21.85)));

    let streamProg = 0;
    if (T >= 17.85 && T < 18.15) streamProg = seg(T, 17.85, 18.15);
    else if (T >= 18.15 && T < 21.40) streamProg = 1.0 + Math.sin(T * 28) * 0.04;
    else if (T >= 21.40 && T < 21.65) streamProg = 1.0 - seg(T, 21.40, 21.65);

    let dropY = 104, dropAlpha = 0, rippleProg = 0;
    if (T >= 17.95 && T < 21.50) {
      rippleProg = (T * 1.4) % 1.0;
    } else if (T >= 22.25 && T < 22.85) {
      const df = seg(T, 22.25, 22.43);
      if (T < 22.43) {
        dropAlpha = 1;
        dropY = lerp(104, 165, df * df);
      } else {
        rippleProg = seg(T, 22.43, 22.85);
      }
    }
    drawBasinAndWater(streamProg, rippleProg, dropY, dropAlpha, tapRot);

    // Zico splash choreography: two splashes (18.5-19.8, 19.8-21.2) -> pause eyes closed (22.2-23.0)
    const turnTapK = T < 18.5 ? Math.sin(smooth(seg(T, 17.5, 18.4)) * Math.PI) : 0;
    const sp1 = T >= 18.50 && T < 19.80 ? seg(T, 18.50, 19.80) : 0;
    const sp2 = T >= 19.80 && T < 21.20 ? seg(T, 19.80, 21.20) : 0;
    const spActive = Math.max(sp1, sp2);
    const handsUp = spActive > 0 ? Math.sin(spActive * Math.PI) : 0;
    const offTapK = T >= 21.20 && T < 22.10 ? Math.sin(smooth(seg(T, 21.20, 22.10)) * Math.PI) : 0;
    const eyesClosed = T >= 22.10 ? 1.0 : handsUp > 0.35 ? 1.0 : 0.0;

    zicoCard.visible = true;
    zicoCard.position.set(0.18, 0.76, 0.14);
    zicoCard.scale.set(0.86, 0.86, 1);
    zicoCard.rotation.set(0, 0, 0);
    zicoCard.material.emissiveIntensity = 0.16;

    const armL = handsUp > 0.05
      ? { dx: lerp(-50, -26, handsUp), dy: lerp(-48, -148, handsUp) }
      : { dx: -50, dy: -52 };
    const armR = (turnTapK > 0.05 || offTapK > 0.05)
      ? { dx: lerp(-52, -110, Math.max(turnTapK, offTapK)), dy: lerp(-52, -74, Math.max(turnTapK, offTapK)) }
      : handsUp > 0.05
        ? { dx: lerp(50, -10, handsUp), dy: lerp(-48, -148, handsUp) }
        : { dx: 50, dy: -52 };

    zicoCan.ctx.clearRect(0, 0, 560, 720);
    MindFableZico.drawZico(zicoCan.ctx, {
      x: 280,
      y: 620,
      scale: 2.0,
      expr: 'neutral',
      blink: eyesClosed,
      headTilt: handsUp * -0.14 + (T >= 22.1 ? 0.08 : 0),
      lookX: -8,
      bodyBend: -0.05,
      backpack: false,
      armL,
      armR,
    });
    drawLanyard2D(zicoCan.ctx, 280, 418, 0);
    // Wet sheen droplets on cheeks after first splash
    if (T >= 19.25) {
      const ctx = zicoCan.ctx;
      ctx.fillStyle = 'rgba(180, 225, 255, 0.85)';
      ctx.beginPath(); ctx.ellipse(246, 294, 3.5, 5.5, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(306, 298, 3.0, 5.0, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(258, 306, 2.5, 4.0, 0.1, 0, Math.PI * 2); ctx.fill();
    }
    zicoCan.tex.needsUpdate = true;

    // Animated water splash droplet arcs when spActive is near peak (60 fps fluid splash!)
    const { ctx: sc, tex: st } = splashFxCan;
    sc.clearRect(0, 0, 360, 360);
    const burst1 = T >= 19.05 && T < 19.65 ? seg(T, 19.05, 19.65) : 0;
    const burst2 = T >= 20.45 && T < 21.05 ? seg(T, 20.45, 21.05) : 0;
    const bk = Math.max(burst1, burst2);
    if (bk > 0.02) {
      sc.globalAlpha = Math.sin(bk * Math.PI);
      const drops = [
        [-45, -18], [-68, -42], [-28, -58], [26, -54], [58, -36], [42, -10],
        [-54, 18], [52, 22], [-18, -72], [18, -70],
      ];
      for (const [dx, dy] of drops) {
        const px = 180 + dx * (0.4 + bk * 1.15);
        const py = 148 + dy * (0.4 + bk * 1.0) + bk * bk * 48;
        sc.fillStyle = '#D8F2FF';
        sc.strokeStyle = '#6FA7CE';
        sc.lineWidth = 2;
        sc.beginPath();
        sc.ellipse(px, py, 5.5, 8.5, Math.atan2(dy, dx), 0, Math.PI * 2);
        sc.fill();
        sc.stroke();
      }
    }
    st.needsUpdate = true;
  }

  // =========================================================================
  // SHOT 6A (23.00 -> 25.50 s): OVERHEAD BED + HEAVY BLINKS
  // =========================================================================
  else if (T < 25.50) {
    ambLight.color.set('#556E94');
    ambLight.intensity = 0.78;
    keyLight.color.set('#96B9D9');
    keyLight.intensity = 0.85;
    keyLight.position.set(-0.8, 1.8, 3.6);
    rimLight.intensity = 0.5;
    accentLight.color.set('#B6CFE8');
    accentLight.position.set(0, 1.2, 2.5);
    accentLight.intensity = 0.65;

    const b1 = T >= 23.60 && T < 24.20 ? Math.sin(seg(T, 23.60, 24.20) * Math.PI) : 0;
    const b2 = T >= 24.60 && T < 25.30 ? Math.sin(seg(T, 24.60, 25.30) * Math.PI) : 0;
    drawOverheadBed(Math.max(b1, b2));
  }

  // =========================================================================
  // SHOT 6B (25.50 -> 28.50 s): CEILING FAN POV (60 fps continuous rotation)
  // =========================================================================
  else if (T < 28.50) {
    ambLight.color.set('#5F7EA8');
    ambLight.intensity = 1.05;
    keyLight.color.set('#A6C4E0');
    keyLight.intensity = 1.05;
    keyLight.position.set(-1.5, 1.5, 3.0);
    rimLight.intensity = 0.0;
    accentLight.intensity = 0.0;

    // 1.0 rotation/sec continuous smooth 60 fps spin
    const spin = -(T - 25.50) * Math.PI * 2.0 * 0.95;
    fanMesh.rotation.z = spin;
    fanShadowMesh.rotation.z = spin;
  }

  // =========================================================================
  // SHOT 7 (28.50 -> 34.50) -> SHOT 8 (34.50 -> 36.00) -> SCENES 9-12 (36.00 -> 52.00)
  // =========================================================================
  else {
    const cFloorN = new THREE.Color('#141E30');
    const cFloorD = new THREE.Color('#7B848E');
    const cFloorM = new THREE.Color('#95A0AC');
    twoFloorMat.color.copy(cFloorN).lerp(cFloorD, dawnMix).lerp(cFloorM, morningMix);

    const cFrameN = new THREE.Color('#231C18');
    const cFrameD = new THREE.Color('#474D54');
    const cFrameM = new THREE.Color('#535A63');
    const cMattN = new THREE.Color('#2C3B56');
    const cMattD = new THREE.Color('#6F7882');
    const cMattM = new THREE.Color('#8893A0');
    const cDuvN = new THREE.Color('#314362');
    const cDuvD = new THREE.Color('#5A6470');
    const cDuvM = new THREE.Color('#6B7785');
    const cPilN = new THREE.Color('#7D8B9F');
    const cPilD = new THREE.Color('#C5CDD6');
    const cPilM = new THREE.Color('#DCE3EB');
    for (const b of twoBedMats) {
      b.mFrame.color.copy(cFrameN).lerp(cFrameD, dawnMix).lerp(cFrameM, morningMix);
      b.mMatt.color.copy(cMattN).lerp(cMattD, dawnMix).lerp(cMattM, morningMix);
      b.mDuv.color.copy(cDuvN).lerp(cDuvD, dawnMix).lerp(cDuvM, morningMix);
      b.mPil.color.copy(cPilN).lerp(cPilD, dawnMix).lerp(cPilM, morningMix);
    }

    drawTwoBedBackWall(dawnMix, morningMix);

    // Leo thumb scroll flick animation at 31.50s, 32.80s, 33.90s
    let thumbP = 0, scrollOff = 0;
    for (const [st, base] of [[31.50, 0], [32.80, 1], [33.90, 2]]) {
      if (T >= st && T < st + 0.36) {
        thumbP = Math.sin(seg(T, st, st + 0.36) * Math.PI);
        scrollOff = base + seg(T, st, st + 0.36);
      } else if (T >= st + 0.36) {
        scrollOff = base + 1;
      }
    }

    // Scene 9 continuous sit-up transition (no pop, zero double-exposure ghosting!)
    // Zico wakes up first (36.20 -> 37.35), Leo pushes up stiffly later (37.55 -> 39.15)
    const zRiseK = T >= 36.20 ? seg(T, 36.20, 37.35) : 0;
    const lRiseK = T >= 37.55 ? seg(T, 37.55, 39.15) : 0;

    sleepZicoCard.visible = T < 36.20;
    if (sleepZicoCard.visible) {
      drawSleepingZicoBed(dawnMix);
      sleepZicoCard.material.opacity = 1;
      sleepZicoCard.position.set(-0.54, 0.60, 0.18);
      sleepZicoCard.rotation.z = 0;
    }

    leoBedCard.visible = T < 37.55;
    if (leoBedCard.visible) {
      drawLeoBed(dawnMix, thumbP, scrollOff, T >= 36.00 ? 1 : 0);
      leoBedCard.material.opacity = 1;
      leoBedCard.position.set(0.56, 0.63, 0.18);
      leoBedCard.rotation.z = 0;
    }

    // Persistent dark phone resting on upper edge of Leo's mattress in Scenes 9-12 (shifts at 37.8 s!)
    leoSheetPhone.visible = T >= 36.00;
    if (leoSheetPhone.visible) {
      const shiftK = smooth(seg(T, 37.65, 38.45));
      leoSheetPhone.position.set(0.32 - shiftK * 0.025, 0.48, 0.26 + shiftK * 0.02);
      leoSheetPhone.rotation.z = shiftK * 0.16;
    }

    // Seated Zico (Scenes 9 -> 12): continuously rotates from lying (-90deg) to seated upright (0deg)
    sitZicoCard.visible = T >= 36.20;
    if (sitZicoCard.visible) {
      const stretchK = T >= 37.55 && T < 39.25 ? Math.sin(seg(T, 37.55, 39.25) * Math.PI) : 0;
      const breathK = T >= 40.20 && T < 41.20 ? Math.sin(seg(T, 40.20, 41.20) * Math.PI) : 0;
      const lookR = T >= EV.zico_turn ? smooth(seg(T, EV.zico_turn, 45.20)) : 0;
      const zBlink = (T >= 40.60 && T < 40.88) ? Math.sin(seg(T, 40.60, 40.88) * Math.PI) : 0;
      const sitEase = easeInOutSine(zRiseK);
      sitZicoCard.material.opacity = 1;
      sitZicoCard.position.set(-0.56, lerp(0.66, 0.88, sitEase), lerp(0.20, 0.28, sitEase));
      sitZicoCard.scale.set(1, 1, 1);
      drawSittingZico(stretchK, lookR * 9, -lookR * 0.05, zBlink, breathK, zRiseK);
    }

    // Seated Leo (Scenes 9 -> 12): continuously rotates sluggishly from lying (+90deg) to upright (0deg)
    sitLeoCard.visible = T >= 37.55;
    if (sitLeoCard.visible) {
      let handRub = 0;
      if (T >= 41.60 && T < 44.00) {
        handRub = smooth(seg(T, 41.65, 42.45));
      } else if (T >= 44.00 && T < 45.60) {
        handRub = 1.0;
      } else if (T >= 45.60 && T < 46.30) {
        handRub = 1.0 - smooth(seg(T, 45.60, 46.30));
      }
      const rubCycle = T >= 42.45 && T < 44.00 ? (T - 42.45) * 6.5 : 0;
      const exhaleDrop = T >= EV.leo_exhale && T < 43.80 ? Math.sin(seg(T, EV.leo_exhale, 43.80) * Math.PI) : 0;
      const lookL = T >= EV.leo_turn ? smooth(seg(T, EV.leo_turn, 46.35)) : 0;
      const lEase = smooth(lRiseK);
      sitLeoCard.material.opacity = 1;
      sitLeoCard.position.set(0.56, lerp(0.64, 0.88, lEase), lerp(0.20, 0.28, lEase));
      sitLeoCard.scale.set(1, 1, 1);
      drawSittingLeo({
        slump: lerp(1.30, 1.0, lEase) - lookL * 0.25,
        handRub,
        rubCycle,
        eyeCircles: 1.0,
        furrow: 1.0 - lookL * 0.35,
        lookLeft: lookL,
        exhaleDrop,
        riseK: lRiseK,
      });
    }

    // Phone cyan glow disappears cleanly into dawn
    leoGlowCard.visible = dawnMix < 0.92;
    leoGlowCard.material.opacity = (1 - dawnMix) * (0.78 + Math.sin(T * 5.2) * 0.08);
    leoGlowCard.position.set(0.46, 0.74, 0.36);

    // Wide ceiling fan spins continuously at top of room in Shot 8 -> Scene 12 (never freeze-frames!)
    wideFanMount.visible = T >= 34.45;
    wideFanMesh.rotation.z = -(T - 25.50) * Math.PI * 2.0 * 0.55;

    // Lighting per beat: Night -> Cold Dawn -> Soft Morning Daylight (slightly cooler shadow in 10B Leo CU)
    const isLeoCU = T >= EV.shot10b && T < EV.shot11;
    const isZicoCU = T >= EV.shot10a && T < EV.shot10b;
    const baseAmb = new THREE.Color('#3A4E70').lerp(new THREE.Color('#BCC4CC'), dawnMix).lerp(new THREE.Color('#D8E2EB'), morningMix);
    const baseKey = new THREE.Color('#7EA4CE').lerp(new THREE.Color('#DFE5EB'), dawnMix).lerp(new THREE.Color('#F3F7FB'), morningMix);
    if (isLeoCU) {
      ambLight.color.set('#9EACB8');
      ambLight.intensity = 0.82;
      keyLight.color.set('#C9D5E0');
      keyLight.intensity = 0.68;
      keyLight.position.set(-1.8, 2.2, 1.8);
    } else if (isZicoCU) {
      ambLight.color.set('#DCE5EE');
      ambLight.intensity = 1.08;
      keyLight.color.set('#FFF8EE');
      keyLight.intensity = 0.96;
      keyLight.position.set(-0.6, 2.2, 3.0);
    } else {
      ambLight.color.copy(baseAmb);
      ambLight.intensity = lerp(lerp(0.55, 0.95, dawnMix), 1.06, morningMix);
      keyLight.color.copy(baseKey);
      keyLight.intensity = lerp(lerp(0.55, 0.88, dawnMix), 0.95, morningMix);
      keyLight.position.set(-1.5, 2.4, 2.8);
    }
    rimLight.color.set('#7FB3D5');
    rimLight.position.set(0.45, 0.85, 0.65);
    rimLight.intensity = (1 - dawnMix) * 2.1;
    accentLight.intensity = 0.0;
  }

  // =========================================================================
  // DOM Overlay Controls (Captions, 2:14 AM, Vignette, End Card, Fade Black)
  // =========================================================================
  for (const c of capEls) {
    const on = T >= c.t0 && T <= c.t1 + 0.14;
    c.el.style.display = on ? 'block' : 'none';
    if (on) {
      c.el.style.opacity = String(smooth(seg(T, c.t0, c.t0 + 0.12)) * (1 - smooth(seg(T, c.t1, c.t1 + 0.14))));
      for (const ws of c.wordSpans) {
        const spoken = T >= ws.t0;
        const active = T >= ws.t0 && T <= ws.t1;
        ws.el.style.opacity = spoken ? '1' : '0.42';
        ws.el.style.transform = `scale(${active ? 1.07 : 1.0})`;
      }
    }
  }

  // Shot 7: understated white 2:14 AM timestamp fading in at 32.0s, dissolving cleanly out before dawn veil peaks
  if (T >= EV.clock_fade_in && T < 34.75) {
    const fin = smooth(seg(T, EV.clock_fade_in, EV.clock_fade_in + 0.70));
    const fout = 1 - smooth(seg(T, 34.15, 34.72));
    clockEl.style.opacity = String(fin * fout);
  } else {
    clockEl.style.opacity = '0';
  }

  // Shot 7 -> Shot 8 Dawn Light-Veil Overlay
  dawnVeilEl.style.opacity = String(dawnVeilK * 0.92);

  // Scene 12: smooth 45% dark vignette (47.5 -> 50.5s)
  vigEl.style.opacity = T >= EV.vignette_in ? String(smooth(seg(T, EV.vignette_in, 50.50))) : '0';

  // Scene 12: kinetic ending title animation (47.95 -> 51.90 s)
  const titleStart = 47.95;
  if (T >= titleStart) {
    const exitK = smooth(seg(T, 50.90, 51.85));
    const drift = smooth(seg(T, titleStart, 51.60));
    endCardEl.style.opacity = String(1 - exitK);
    endCardEl.style.transform = `translateY(${(-exitK * 14).toFixed(2)}px) scale(${lerp(1.0, 1.03, exitK).toFixed(4)})`;
    endCardEl.style.filter = exitK > 0.005 ? `blur(${(exitK * 2.8).toFixed(2)}px)` : 'none';

    endTitleEl.style.letterSpacing = `${lerp(1.4, 3.0, drift).toFixed(2)}px`;
    endTitleEl.style.transform = `scale(${lerp(0.985, 1.02, drift).toFixed(4)})`;

    const wordStarts = [47.95, 48.13, 48.31];
    for (let i = 0; i < endWordEls.length; i++) {
      const u = easeOutCubic(seg(T, wordStarts[i], wordStarts[i] + 0.58));
      const el = endWordEls[i];
      el.style.transform = `translateY(${((1 - u) * 115).toFixed(2)}%)`;
      el.style.opacity = String(u);
      el.style.filter = u < 0.995 ? `blur(${((1 - u) * 4.0).toFixed(2)}px)` : 'none';
    }

    const ru = easeOutCubic(seg(T, 48.45, 49.05));
    endRuleEl.style.transform = `scaleX(${ru.toFixed(4)})`;
    endRuleEl.style.opacity = String(ru * 0.92);

    for (let i = 0; i < subWordEls.length; i++) {
      const s0 = 48.72 + i * 0.075;
      const su = easeOutCubic(seg(T, s0, s0 + 0.48));
      const el = subWordEls[i];
      el.style.transform = `translateY(${((1 - su) * 18).toFixed(2)}px)`;
      el.style.opacity = String(su);
      el.style.filter = su < 0.995 ? `blur(${((1 - su) * 3.0).toFixed(2)}px)` : 'none';
    }

    if (subAccentEl) {
      const ak = smooth(seg(T, 49.35, 50.10));
      const r = Math.round(lerp(212, 248, ak));
      const g = Math.round(lerp(219, 229, ak));
      const b = Math.round(lerp(228, 178, ak));
      subAccentEl.style.color = `rgb(${r}, ${g}, ${b})`;
      subAccentEl.style.textShadow = `0 3px 16px rgba(0, 0, 0, 0.85), 0 0 ${(ak * 18).toFixed(1)}px rgba(244, 180, 0, ${(ak * 0.35).toFixed(3)})`;
    }
  } else {
    endCardEl.style.opacity = '0';
  }

  // Final fade to black (51.0 -> 52.0 s)
  fadeBlackEl.style.opacity = T >= EV.fade_black_start ? String(smooth(seg(T, EV.fade_black_start, DUR))) : '0';

  // Optical cinema transitions (open fade-in, door close, hall cut, eyelid blackouts, morning micro-breaths)
  let transFade = T < 0.45 ? easeOutCubic(seg(T, 0.00, 0.45)) : 1.0;
  const dips = [
    [5.22, 5.50, 5.76, 0.92],   // Shot 1 -> Shot 2 door closes into dark room
    [15.36, 15.50, 15.64, 0.78], // Shot 3 -> Shot 4 hallway transition
    [22.62, 23.00, 23.38, 1.00], // Shot 5 -> Shot 6A eyes closed blackout
    [25.18, 25.50, 25.82, 1.00], // Shot 6A -> Shot 6B heavy eyelid blink into POV
    [28.18, 28.50, 28.82, 0.88], // Shot 6B -> Shot 7 dark dissolve into wide bedroom
    [39.42, 39.50, 39.58, 0.14], // Scene 10A editorial cut micro-breath
    [41.42, 41.50, 41.58, 0.14], // Scene 10B editorial cut micro-breath
    [43.92, 44.00, 44.08, 0.14], // Scene 11 editorial cut micro-breath
  ];
  for (const [a, m, b, depth] of dips) {
    if (T >= a && T <= b) {
      const w = T < m ? smooth(seg(T, a, m)) : 1.0 - smooth(seg(T, m, b));
      transFade *= 1.0 - depth * w;
    }
  }

  let cutSettle = 0.0;
  for (const ct of [39.50, 41.50, 44.00]) {
    if (T >= ct && T < ct + 0.16) {
      cutSettle = Math.max(cutSettle, 1.0 - smooth(seg(T, ct, ct + 0.16)));
    }
  }

  const endFocusK = T >= EV.vignette_in ? smooth(seg(T, EV.vignette_in, 49.40)) : 0.0;
  const baseFocus = T >= 15.50 && T < 17.50 ? 4.10 : camera.position.z - endFocusK * 1.35;
  const baseAper = T >= 15.50 && T < 17.50 ? 6.5 : lerp(3.2, 5.0, endFocusK);
  const baseCoc = T >= 15.50 && T < 17.50 ? 12.0 : Math.max(lerp(5.0, 7.5, endFocusK), 4.5 + cutSettle * 4.0);

  post.dof.focus = baseFocus;
  post.dof.aper = baseAper;
  post.dof.maxCoc = Math.max(baseCoc, dawnVeilK * 10.0);
  post.bloom.strength = 0.20 + dawnVeilK * 0.38;
  post.vig.uniforms.fade.value = transFade;
  post.vig.uniforms.amt.value = 0.26;
  post.vig.uniforms.warm.value = T < 5.50 ? 0.14 : (T >= 15.50 && T < 23.00 ? 0.18 : 0.0);
  post.composer.render();
};

window.render(0);
window.READY = true;
