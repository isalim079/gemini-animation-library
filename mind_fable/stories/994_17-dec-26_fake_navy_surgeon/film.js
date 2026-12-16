// MindFable — "Fake Doctor Did Real Surgery" (Ferdinand Demara, 36.00 s, 12 shots)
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
const easeOutBack = (k, s = 1.65) => {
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

function isBlinking(T, period = 3.3, offset = 0.65) {
  const m = (T + offset) % period;
  return m < 0.13 ? 1 : 0;
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(a, 0, 1).toFixed(3)})`;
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
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#16283F');
scene.fog = new THREE.FogExp2('#16283F', 0.012);
const camera = new THREE.PerspectiveCamera(32, W / H, 0.08, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Lighting Rig (Max 4 lights per budget: ambient + key + fill + front/rim)
// ---------------------------------------------------------------------------
const ambientLight = new THREE.AmbientLight('#16283F', 0.42);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight('#FFD98A', 1.0);
keyLight.position.set(0.0, 3.2, 2.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight('#7FB2D9', 0.28);
fillLight.position.set(-2.8, 1.4, 2.2);
scene.add(fillLight);

// Mandatory front fill so 2D cards stay luminous and Zico's #F4B400 hoodie pops
const frontFill = new THREE.DirectionalLight('#FFF8EC', 1.05);
frontFill.position.set(0.0, 0.9, 5.2);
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
  const r = mulberry32(994);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 245 + (r() - 0.5) * 16 + (r() < 0.015 ? -10 : 0);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v + 2;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
})();

function paperMat(hex, rep = 2, rough = 0.90, opts = {}) {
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
        blending: opts.blending ?? THREE.NormalBlending,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: opts.alphaTest ?? 0.08,
        roughness: opts.rough ?? 0.88,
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

function makeGlowSprite(hex, w, h, opacity = 0.5) {
  const { ctx, tex } = canvasTex(256, 256);
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, rgba(hex, 0.95));
  g.addColorStop(0.35, rgba(hex, 0.45));
  g.addColorStop(0.75, rgba(hex, 0.12));
  g.addColorStop(1, rgba(hex, 0.0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  tex.needsUpdate = true;
  return makeCard(w, h, tex, {
    unlit: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function makeContactShadow(rx = 0.34, rz = 0.075, opacity = 0.42) {
  const { ctx, tex } = canvasTex(256, 128);
  const g = ctx.createRadialGradient(128, 64, 10, 128, 64, 118);
  g.addColorStop(0, 'rgba(5, 10, 20, 0.85)');
  g.addColorStop(0.55, 'rgba(5, 10, 20, 0.40)');
  g.addColorStop(1, 'rgba(5, 10, 20, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  tex.needsUpdate = true;
  const m = makeCard(rx * 2, rz * 2, tex, { unlit: true, opacity, depthWrite: false });
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.006;
  return m;
}

function createCharCard(w = 1.05, h = 1.24, res = 768) {
  const { cv, ctx, tex } = canvasTex(res, Math.round(res * (h / w)));
  const mesh = makeCard(w, h, tex, { pivotBottom: true, castShadow: true, alphaTest: 0.10 });
  return { cv, ctx, tex, mesh };
}

// ---------------------------------------------------------------------------
// Directional Flat-Character Shading Helper (Binding Lighting Plot Method)
// Applies clipped shadow-side gradient, key-facing highlight & rim stroke
// parented directly to the character's 2D canvas (follows squash/stretch/cap).
// ---------------------------------------------------------------------------
function applyCharLighting(ctx, cvW, cvH, opts = {}) {
  const {
    darkSide = 'left',      // 'left' | 'right' | 'both'
    shadowHex = '#0E1B2C',
    shadowAlpha = 0.34,
    keyHex = '#FFD98A',
    keyAlpha = 0.16,
    rimHex = '#FFE3A3',
    rimAlpha = 0.32,
    coldTintHex = null,
    coldTintAlpha = 0.0,
    shiftPx = 0,            // +-18px shift with swinging lamp
  } = opts;

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  // 1. Directional shadow-side gradient (clipped to character silhouette)
  const midX = cvW * 0.5 + shiftPx;
  if (darkSide === 'left') {
    const g = ctx.createLinearGradient(cvW * 0.12, 0, midX + cvW * 0.08, 0);
    g.addColorStop(0, rgba(shadowHex, clamp(shadowAlpha, 0, 0.38)));
    g.addColorStop(0.65, rgba(shadowHex, clamp(shadowAlpha * 0.45, 0, 0.20)));
    g.addColorStop(1, rgba(shadowHex, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cvW, cvH);
  } else if (darkSide === 'right') {
    const g = ctx.createLinearGradient(cvW * 0.88, 0, midX - cvW * 0.08, 0);
    g.addColorStop(0, rgba(shadowHex, clamp(shadowAlpha, 0, 0.44)));
    g.addColorStop(0.65, rgba(shadowHex, clamp(shadowAlpha * 0.45, 0, 0.22)));
    g.addColorStop(1, rgba(shadowHex, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cvW, cvH);
  }

  // 2. Soft key-facing cheek/shoulder highlight ellipse
  if (keyAlpha > 0.01) {
    const hx = darkSide === 'left' ? cvW * 0.62 + shiftPx * 0.6 : cvW * 0.38 + shiftPx * 0.6;
    const hy = cvH * 0.38;
    const hg = ctx.createRadialGradient(hx, hy, 12, hx, hy, cvW * 0.36);
    hg.addColorStop(0, rgba(keyHex, keyAlpha));
    hg.addColorStop(1, rgba(keyHex, 0));
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, cvW, cvH);
  }

  // 3. Top/edge rim glow
  if (rimAlpha > 0.01) {
    const rg = ctx.createLinearGradient(0, cvH * 0.04, 0, cvH * 0.28);
    rg.addColorStop(0, rgba(rimHex, rimAlpha));
    rg.addColorStop(1, rgba(rimHex, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, cvW, cvH);
  }

  // 4. Optional cold overlay (B10 jail only, capped so yellow hoodie stays readable)
  if (coldTintHex && coldTintAlpha > 0.01) {
    ctx.fillStyle = rgba(coldTintHex, clamp(coldTintAlpha, 0, 0.18));
    ctx.fillRect(0, 0, cvW, cvH);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2D Drawn Props (Same #2B2B2B Ink Weight as Zico & Leo)
// ---------------------------------------------------------------------------

/** Oversized teal surgeon cap drawn directly over Zico's hair */
function drawSurgeonCap2D(ctx, cx, cy, scale = 1, slipAngle = -0.14, slipY = 0) {
  ctx.save();
  ctx.translate(cx, cy + slipY);
  ctx.rotate(slipAngle);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Cap dome (oversized teal surgical cloth)
  ctx.beginPath();
  ctx.moveTo(-78, 6);
  ctx.bezierCurveTo(-84, -46, -54, -76, 0, -78);
  ctx.bezierCurveTo(54, -76, 84, -46, 78, 6);
  ctx.quadraticCurveTo(0, 22, -78, 6);
  ctx.closePath();
  ctx.fillStyle = '#3A8E95';
  ctx.fill();
  ctx.lineWidth = 5.2;
  ctx.strokeStyle = '#2B2B2B';
  ctx.stroke();

  // Folded brim band
  ctx.beginPath();
  ctx.moveTo(-80, -6);
  ctx.quadraticCurveTo(0, 12, 80, -6);
  ctx.lineTo(76, 14);
  ctx.quadraticCurveTo(0, 28, -76, 14);
  ctx.closePath();
  ctx.fillStyle = '#2D737A';
  ctx.fill();
  ctx.stroke();

  // Soft cloth highlight crease
  ctx.beginPath();
  ctx.moveTo(-36, -52);
  ctx.quadraticCurveTo(4, -64, 42, -46);
  ctx.strokeStyle = '#75C3CA';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Small white medical cross badge on cap front
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, -28, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#C83737';
  ctx.fillRect(-4, -38, 8, 20);
  ctx.fillRect(-10, -32, 20, 8);

  ctx.restore();
}

/** Open medical textbook with animated flipping pages */
function drawTextbook2D(ctx, cx, cy, scale = 1, flipPhase = 0, blurMode = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Hardcover navy-red binding
  ctx.fillStyle = '#243C5A';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.moveTo(-98, 28);
  ctx.lineTo(-4, 44);
  ctx.lineTo(98, 28);
  ctx.lineTo(90, -22);
  ctx.lineTo(0, -10);
  ctx.lineTo(-90, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left & right open page blocks
  ctx.fillStyle = '#FFF6DC';
  ctx.beginPath();
  ctx.moveTo(-88, 18);
  ctx.quadraticCurveTo(-45, 2, -2, 30);
  ctx.lineTo(-2, -24);
  ctx.quadraticCurveTo(-45, -42, -84, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F2E4C2';
  ctx.beginPath();
  ctx.moveTo(88, 18);
  ctx.quadraticCurveTo(45, 2, 2, 30);
  ctx.lineTo(2, -24);
  ctx.quadraticCurveTo(45, -42, 84, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagram lines on pages (no readable fake text)
  ctx.strokeStyle = '#8A6B3A';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-72, -14 + i * 9);
    ctx.lineTo(-18, -6 + i * 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -6 + i * 9);
    ctx.lineTo(72, -14 + i * 9);
    ctx.stroke();
  }

  // Flipping page arc(s)
  const nFlips = blurMode ? 3 : 1;
  for (let f = 0; f < nFlips; f++) {
    const p = (flipPhase + f * 0.33) % 1;
    const ang = lerp(-Math.PI * 0.85, -Math.PI * 0.15, p);
    const px = Math.cos(ang) * 78;
    const py = Math.sin(ang) * 62 - 6;
    ctx.fillStyle = p < 0.5 ? '#FFF9E8' : '#E5D3A8';
    ctx.globalAlpha = blurMode ? 0.72 : 0.96;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(px * 0.5, py - 24, px, py);
    ctx.lineTo(px * 0.92, py + 42);
    ctx.quadraticCurveTo(px * 0.45, py + 24, 0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.8;
    ctx.strokeStyle = '#2B2B2B';
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** Blank framed diploma prop (B3 — No Training) */
function drawBlankDiploma2D(ctx, cx, cy, scale = 1, tilt = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // Frame
  ctx.fillStyle = '#6E4C2E';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-126, -86, 252, 172, 12);
  ctx.fill();
  ctx.stroke();
  // Blank cream paper interior (flat, empty — no text, emptiness reads)
  ctx.fillStyle = '#EDE6D6';
  ctx.beginPath();
  ctx.roundRect(-106, -66, 212, 132, 6);
  ctx.fill();
  ctx.stroke();
  // Subtle left edge shadow gradient
  const g = ctx.createLinearGradient(-106, 0, -40, 0);
  g.addColorStop(0, 'rgba(14, 27, 44, 0.28)');
  g.addColorStop(1, 'rgba(14, 27, 44, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(-106, -66, 66, 132);
  // Subtle "?" watermark in very faint grey
  ctx.fillStyle = 'rgba(120, 110, 96, 0.22)';
  ctx.font = '900 72px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, 4);
  ctx.restore();
}

/** Covered patient silhouette under blanket (NO gore, NO blood, NO wounds) */
function drawCoveredBed2D(ctx, cx, cy, scale = 1, breath = 0, pulsePhase = -1, flashAmt = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Simple navy steel ship cot frame
  ctx.fillStyle = '#1E3148';
  ctx.strokeStyle = '#0D1726';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-170, 26, 340, 28, 8);
  ctx.fill();
  ctx.stroke();
  // Legs
  ctx.fillRect(-155, 50, 18, 65);
  ctx.fillRect(137, 50, 18, 65);

  // Covered patient silhouette under blanket (chest rises with breath)
  const chestLift = breath * 10;
  ctx.beginPath();
  ctx.moveTo(-155, 28);
  ctx.quadraticCurveTo(-148, -28, -110, -34); // pillow + covered head lump
  ctx.quadraticCurveTo(-78, -36, -65, -18);
  ctx.quadraticCurveTo(-18, -42 - chestLift, 46, -24 - chestLift * 0.5); // rising chest
  ctx.quadraticCurveTo(118, -12, 155, 28);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, -45, 0, 32);
  bg.addColorStop(0, '#3F5472');
  bg.addColorStop(0.55, '#1D2F47');
  bg.addColorStop(1, '#0C1626');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0A1220';
  ctx.stroke();

  // Top blanket warm rim highlight
  ctx.beginPath();
  ctx.moveTo(-132, -26);
  ctx.quadraticCurveTo(-18, -42 - chestLift, 118, -8);
  ctx.strokeStyle = 'rgba(255, 217, 138, 0.45)';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Optional green ECG pulse line above bed (B4)
  if (pulsePhase >= 0) {
    const drawW = 240 * clamp(pulsePhase, 0, 1);
    const x0 = -120;
    const y0 = -105;
    ctx.save();
    ctx.strokeStyle = flashAmt > 0.1 ? '#8CFFBF' : '#3DDC84';
    ctx.lineWidth = 7 + flashAmt * 4;
    ctx.shadowColor = '#3DDC84';
    ctx.shadowBlur = 14 + flashAmt * 18;
    ctx.beginPath();
    const pts = [
      [0, 0], [55, 0], [72, -10], [84, 10], [98, -48], [112, 26], [126, 0], [168, 0], [182, -14], [198, 0], [240, 0],
    ];
    ctx.moveTo(x0, y0);
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i];
      if (px <= drawW) {
        ctx.lineTo(x0 + px, y0 + py);
      } else {
        const [ox, oy] = pts[i - 1];
        const k = clamp((drawW - ox) / Math.max(1, px - ox));
        ctx.lineTo(x0 + lerp(ox, px, k), y0 + lerp(oy, py, k));
        break;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Adult Demara silhouette in navy uniform + surgeon cap (face always in 3/4 shadow) */
function drawDemaraSilhouette2D(ctx, cx, cy, scale = 1, opts = {}) {
  const {
    reading = false,
    headDart = 0,
    waving = false,
    wavePhase = 0,
    facing = 1,
    rimSide = 'right', // 'right' | 'left' | 'both'
    rimHex = '#FFD98A',
    rimAlpha = 0.65,
    shadowAlpha = 0.62,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Navy uniform torso
  ctx.beginPath();
  ctx.moveTo(-72, 190);
  ctx.lineTo(-84, 15);
  ctx.quadraticCurveTo(-84, -36, -34, -46);
  ctx.lineTo(34, -46);
  ctx.quadraticCurveTo(84, -36, 84, 15);
  ctx.lineTo(72, 190);
  ctx.closePath();
  ctx.fillStyle = '#182A42';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0A1322';
  ctx.stroke();

  // Subtle brass collar stripe (reads as navy officer silhouette)
  ctx.strokeStyle = '#9E824A';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-24, -42);
  ctx.lineTo(0, -14);
  ctx.lineTo(24, -42);
  ctx.stroke();

  // Arms
  if (waving) {
    const wy = -95 + Math.sin(wavePhase * 10) * 16;
    ctx.beginPath();
    ctx.moveTo(64, -10);
    ctx.quadraticCurveTo(106, -42, 114, wy);
    ctx.lineWidth = 30;
    ctx.strokeStyle = '#182A42';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(114, wy, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#243854';
    ctx.fill();
  } else if (reading) {
    ctx.beginPath();
    ctx.moveTo(-68, 5);
    ctx.quadraticCurveTo(-92, 72, -46, 110);
    ctx.moveTo(68, 5);
    ctx.quadraticCurveTo(92, 72, 46, 110);
    ctx.lineWidth = 28;
    ctx.strokeStyle = '#182A42';
    ctx.stroke();
  }

  // Head silhouette (three-quarter shadow — no likeness claim)
  ctx.save();
  ctx.translate(headDart * 8, -96);
  ctx.rotate(headDart * 0.08);
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#142338';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#081120';
  ctx.stroke();

  // Surgeon cap on Demara
  ctx.beginPath();
  ctx.moveTo(-50, -20);
  ctx.bezierCurveTo(-54, -56, -28, -72, 0, -72);
  ctx.bezierCurveTo(28, -72, 54, -56, 50, -20);
  ctx.quadraticCurveTo(0, -10, -50, -20);
  ctx.closePath();
  ctx.fillStyle = '#2B6E75';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Deep 3/4 shadow overlay on dark side
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const sg = ctx.createLinearGradient(rimSide === 'left' ? 75 : -75, 0, rimSide === 'left' ? -25 : 25, 0);
  sg.addColorStop(0, rgba('#081120', shadowAlpha));
  sg.addColorStop(1, 'rgba(8, 17, 32, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(-150, -200, 300, 420);
  ctx.restore();

  // Rim highlight stroke along lit edge
  ctx.save();
  ctx.strokeStyle = rgba(rimHex, rimAlpha);
  ctx.lineWidth = 7;
  if (rimSide === 'right' || rimSide === 'both') {
    ctx.beginPath();
    ctx.moveTo(46, -125);
    ctx.quadraticCurveTo(56, -95, 40, -52);
    ctx.quadraticCurveTo(86, -34, 82, 40);
    ctx.stroke();
  }
  if (rimSide === 'left' || rimSide === 'both') {
    ctx.beginPath();
    ctx.moveTo(-46, -125);
    ctx.quadraticCurveTo(-56, -95, -40, -52);
    ctx.quadraticCurveTo(-86, -34, -82, 40);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/** Mother silhouette far-left pointing (B8) */
function drawMotherSilhouette2D(ctx, cx, cy, scale = 1, pointAmt = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Backlit dark silhouette #0D1828
  ctx.fillStyle = '#0D1828';
  // Torso/coat
  ctx.beginPath();
  ctx.moveTo(-66, 200);
  ctx.lineTo(-58, -10);
  ctx.quadraticCurveTo(-52, -50, 0, -54);
  ctx.quadraticCurveTo(52, -50, 58, -10);
  ctx.lineTo(68, 200);
  ctx.closePath();
  ctx.fill();

  // Head + neat hair bun
  ctx.beginPath();
  ctx.ellipse(2, -104, 42, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-44, -108, 22, 0, Math.PI * 2);
  ctx.fill();

  // Pointing arm extended right
  const reach = lerp(65, 162, pointAmt);
  ctx.beginPath();
  ctx.moveTo(34, -18);
  ctx.quadraticCurveTo(96, -32, reach, -44);
  ctx.lineWidth = 26;
  ctx.strokeStyle = '#0D1828';
  ctx.stroke();
  // Pointing finger
  ctx.beginPath();
  ctx.moveTo(reach - 4, -44);
  ctx.lineTo(reach + 26, -48);
  ctx.lineWidth = 10;
  ctx.stroke();

  // Cool doorway rim highlight along top/right edge (#DCEBF7)
  ctx.strokeStyle = 'rgba(220, 235, 247, 0.58)';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(2, -104, 43, -Math.PI * 0.72, -Math.PI * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(46, -34);
  ctx.quadraticCurveTo(100, -45, reach + 22, -53);
  ctx.stroke();

  ctx.restore();
}

/** Newspaper prop (B7/B8): cream #F2E6C9, photo box with Demara silhouette, abstract headline bars (NO fake readable text) */
function drawNewspaper2D(ctx, cx, cy, scale = 1, opts = {}) {
  const { sweep = 0, tapGlow = 0, splitAmt = 0 } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';

  // Cast shadow behind paper
  ctx.fillStyle = 'rgba(8, 16, 28, 0.38)';
  ctx.beginPath();
  ctx.roundRect(-210 - 16, -152 + 22, 420, 304, 10);
  ctx.fill();

  // Paper body
  ctx.fillStyle = '#F2E6C9';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-210, -152, 420, 304, 8);
  ctx.fill();
  ctx.stroke();

  // Masthead bar (abstract thick dark bar — no fake readable headline text)
  ctx.fillStyle = '#2E2E2E';
  ctx.fillRect(-182, -128, 364, 24);
  ctx.fillStyle = '#555148';
  ctx.fillRect(-182, -94, 240, 12);
  ctx.fillRect(-182, -74, 195, 10);

  // Photo box with Demara silhouette
  const px = -182 + splitAmt * 12;
  ctx.fillStyle = '#22344E';
  ctx.fillRect(px, -50, 186, 174);
  ctx.strokeStyle = '#151820';
  ctx.lineWidth = 4;
  ctx.strokeRect(px, -50, 186, 174);

  // Demara silhouette inside photo box
  ctx.save();
  ctx.beginPath();
  ctx.rect(px + 2, -48, 182, 170);
  ctx.clip();
  drawDemaraSilhouette2D(ctx, px + 93, 98, 0.62, {
    rimSide: 'right',
    rimHex: '#E8DCC0',
    rimAlpha: 0.40,
    shadowAlpha: 0.55,
  });
  ctx.restore();

  // Abstract column bars on right half
  ctx.fillStyle = '#4B4840';
  for (let i = 0; i < 8; i++) {
    const w = i % 3 === 2 ? 115 : 155;
    ctx.fillRect(24, -44 + i * 20, w, 9);
  }

  // Edge curl shadows
  const lg = ctx.createLinearGradient(-210, 0, -172, 0);
  lg.addColorStop(0, 'rgba(30, 24, 16, 0.28)');
  lg.addColorStop(1, 'rgba(30, 24, 16, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-210, -152, 38, 304);

  const rg = ctx.createLinearGradient(210, 0, 172, 0);
  rg.addColorStop(0, 'rgba(30, 24, 16, 0.28)');
  rg.addColorStop(1, 'rgba(30, 24, 16, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(172, -152, 38, 304);

  // Flap settle highlight sweep
  if (sweep > 0.01 && sweep < 0.99) {
    const sx = lerp(-240, 240, sweep);
    const sg = ctx.createLinearGradient(sx - 60, -152, sx + 60, 152);
    sg.addColorStop(0, 'rgba(255, 252, 236, 0)');
    sg.addColorStop(0.5, 'rgba(255, 252, 236, 0.30)');
    sg.addColorStop(1, 'rgba(255, 252, 236, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-208, -150, 416, 300);
  }

  // Tap pulse highlight
  if (tapGlow > 0.01) {
    ctx.fillStyle = rgba('#FFF9E6', tapGlow * 0.22);
    ctx.fillRect(px, -50, 186, 174);
  }

  ctx.restore();
}

/** Spinning ship clock (B5 & B6) */
function drawClock2D(ctx, cx, cy, radius, spinAngle) {
  ctx.save();
  ctx.translate(cx, cy);
  // Outer brass/steel rim
  ctx.fillStyle = '#2A405A';
  ctx.strokeStyle = '#0D1726';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clock face (#D8DEE6)
  ctx.fillStyle = '#D8DEE6';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
  ctx.fill();

  // Hour ticks
  ctx.strokeStyle = '#1A2433';
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.68, Math.sin(a) * radius * 0.68);
    ctx.lineTo(Math.cos(a) * radius * 0.80, Math.sin(a) * radius * 0.80);
    ctx.stroke();
  }

  // Spinning hands
  ctx.strokeStyle = '#151820';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(spinAngle * 0.25 - Math.PI / 2) * radius * 0.44, Math.sin(spinAngle * 0.25 - Math.PI / 2) * radius * 0.44);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(spinAngle - Math.PI / 2) * radius * 0.64, Math.sin(spinAngle - Math.PI / 2) * radius * 0.64);
  ctx.stroke();

  ctx.fillStyle = '#151820';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  // Top rim glow
  ctx.strokeStyle = 'rgba(255, 227, 163, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 3, -Math.PI * 0.8, -Math.PI * 0.2);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scene Multiplane Layers (Shared Ship Sickbay + Per-Shot Props)
// ---------------------------------------------------------------------------
const shipRoot = new THREE.Group();
scene.add(shipRoot);

// L0 Far Backdrop Wall (z = -6)
const farWallMat = paperMat('#16283F', 3, 0.94);
const farWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), farWallMat);
farWall.position.set(0, 1.0, -6.0);
farWall.receiveShadow = true;
shipRoot.add(farWall);

// L1 Far Porthole with animated sea (left side, z = -5.6)
const portholeTexObj = canvasTex(512, 512);
const portholeCard = makeCard(1.15, 1.15, portholeTexObj.tex, { unlit: true, depthWrite: false });
portholeCard.position.set(-1.12, 1.25, -5.5);
shipRoot.add(portholeCard);

const portholeGlow = makeGlowSprite('#4A7FA5', 2.4, 2.4, 0.30);
portholeGlow.position.set(-1.12, 1.25, -5.3);
shipRoot.add(portholeGlow);

function drawPorthole(seaRoll) {
  const { ctx } = portholeTexObj;
  ctx.clearRect(0, 0, 512, 512);
  ctx.save();
  ctx.translate(256, 256);
  // Clip interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 190, 0, Math.PI * 2);
  ctx.clip();
  // Night sky
  const sk = ctx.createLinearGradient(0, -190, 0, 190);
  sk.addColorStop(0, '#1D3A57');
  sk.addColorStop(0.55, '#37678E');
  sk.addColorStop(1, '#102438');
  ctx.fillStyle = sk;
  ctx.fillRect(-200, -200, 400, 400);
  // Rocking sea horizon
  ctx.rotate(seaRoll);
  ctx.fillStyle = '#0F273E';
  ctx.fillRect(-240, 20, 480, 220);
  ctx.fillStyle = 'rgba(127, 178, 217, 0.32)';
  ctx.fillRect(-240, 20, 480, 12);
  ctx.fillRect(-140, 52, 180, 7);
  ctx.fillRect(20, 82, 140, 6);
  ctx.restore();

  // Steel porthole ring + rivets
  ctx.strokeStyle = '#2B425C';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(0, 0, 204, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#0D1726';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 188, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 220, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#536E8A';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 204, Math.sin(a) * 204, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  portholeTexObj.tex.needsUpdate = true;
}

// L2 Mid-Plane Teal Steel Bulkhead Panels (z = -3.0)
const midWallTexObj = canvasTex(1024, 1024);
(() => {
  const { ctx } = midWallTexObj;
  ctx.fillStyle = '#2A5A6B';
  ctx.fillRect(0, 0, 1024, 1024);
  // Subtle ship bulkhead seams + dado rail
  ctx.fillStyle = '#1E4352';
  ctx.fillRect(0, 680, 1024, 344);
  ctx.fillStyle = '#142E3B';
  ctx.fillRect(0, 668, 1024, 18);
  ctx.strokeStyle = 'rgba(10, 22, 34, 0.45)';
  ctx.lineWidth = 6;
  for (const vx of [180, 512, 844]) {
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.lineTo(vx, 1024);
    ctx.stroke();
  }
  // Covered instrument tray silhouette on right counter (no open tools/gore)
  ctx.fillStyle = '#1B3847';
  ctx.fillRect(720, 610, 210, 58);
  ctx.fillStyle = '#8FA6B3';
  ctx.beginPath();
  ctx.roundRect(745, 594, 160, 20, 8);
  ctx.fill();
  midWallTexObj.tex.needsUpdate = true;
})();
const midWallMat = new THREE.MeshStandardMaterial({
  map: midWallTexObj.tex,
  roughness: 0.90,
  metalness: 0.0,
  color: '#A5BCC6',
});
const midWall = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 4.6), midWallMat);
midWall.position.set(0, 0.95, -3.0);
midWall.receiveShadow = true;
shipRoot.add(midWall);

// Floor plane (z around 0, y = 0)
const floorMat = paperMat('#101E30', 3, 0.95);
const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), floorMat);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.set(0, 0, -1.5);
floorMesh.receiveShadow = true;
shipRoot.add(floorMesh);

// Swinging Operating Lamp Practical (z = -0.95, pivots from ceiling y = 2.55)
const lampPivot = new THREE.Group();
lampPivot.position.set(0, 2.55, -0.95);
shipRoot.add(lampPivot);

const lampTexObj = canvasTex(512, 512);
(() => {
  const { ctx } = lampTexObj;
  // Cord
  ctx.strokeStyle = '#101824';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 330);
  ctx.stroke();
  // Lamp dome housing
  ctx.fillStyle = '#2B425C';
  ctx.strokeStyle = '#101824';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(118, 395);
  ctx.quadraticCurveTo(256, 285, 394, 395);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Warm bulb inner glow rim
  ctx.fillStyle = '#FFE8B0';
  ctx.beginPath();
  ctx.ellipse(256, 396, 128, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  lampTexObj.tex.needsUpdate = true;
})();
const lampHeadCard = makeCard(1.05, 1.05, lampTexObj.tex, { unlit: true, depthWrite: false });
lampHeadCard.position.set(0, -0.52, 0);
lampPivot.add(lampHeadCard);

const lampGlow = makeGlowSprite('#FFB35C', 1.85, 1.85, 0.50);
lampGlow.position.set(0, -0.86, 0.04);
lampPivot.add(lampGlow);

// Translucent lamp light cone polygon (never washes lower-third captions)
const coneTexObj = canvasTex(512, 512);
(() => {
  const { ctx } = coneTexObj;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, 'rgba(255, 217, 138, 0.92)');
  g.addColorStop(0.55, 'rgba(255, 217, 138, 0.35)');
  g.addColorStop(0.88, 'rgba(255, 217, 138, 0.05)');
  g.addColorStop(1, 'rgba(255, 217, 138, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(192, 0);
  ctx.lineTo(320, 0);
  ctx.lineTo(500, 512);
  ctx.lineTo(12, 512);
  ctx.closePath();
  ctx.fill();
  coneTexObj.tex.needsUpdate = true;
})();
const lampCone = makeCard(2.1, 2.25, coneTexObj.tex, {
  unlit: true,
  opacity: 0.16,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
lampCone.position.set(0, -1.96, 0.02);
lampPivot.add(lampCone);

// ---------------------------------------------------------------------------
// Story Props & Special Shot Cards
// ---------------------------------------------------------------------------

// Covered patient silhouette far-right (B1, B2, B12)
const singleBedTex = canvasTex(512, 320);
drawCoveredBed2D(singleBedTex.ctx, 256, 175, 1.0, 0, -1, 0);
singleBedTex.tex.needsUpdate = true;
const singleBedCard = makeCard(1.35, 0.85, singleBedTex.tex, { unlit: false, alphaTest: 0.08 });
singleBedCard.position.set(1.05, 0.42, -1.65);
shipRoot.add(singleBedCard);

// B2 Map graphic card mid-left
const mapTex = canvasTex(512, 384);
(() => {
  const { ctx } = mapTex;
  ctx.fillStyle = '#E8DCC0';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 356, 12);
  ctx.fill();
  ctx.stroke();
  // Stylized Korean peninsula + sea contour
  ctx.fillStyle = '#C9B896';
  ctx.beginPath();
  ctx.moveTo(175, 40);
  ctx.bezierCurveTo(245, 70, 295, 155, 285, 250);
  ctx.bezierCurveTo(265, 310, 210, 315, 188, 265);
  ctx.bezierCurveTo(170, 200, 155, 120, 175, 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6E5846';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Dotted naval route + red pin
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = '#8E2F2F';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(390, 290);
  ctx.quadraticCurveTo(340, 210, 285, 175);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#C83737';
  ctx.beginPath();
  ctx.arc(285, 175, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#151820';
  ctx.lineWidth = 4;
  ctx.stroke();
  mapTex.tex.needsUpdate = true;
})();
const mapCard = makeCard(1.05, 0.78, mapTex.tex, { unlit: false, alphaTest: 0.08 });
mapCard.position.set(-0.78, 1.24, -1.65);
shipRoot.add(mapCard);

// B3 Heartbeat red pulse dot
const hbGlow = makeGlowSprite('#C0392B', 0.9, 0.9, 0.0);
hbGlow.position.set(-0.72, 1.38, -0.5);
shipRoot.add(hbGlow);

// B4 Three covered beds row (mid-plane)
const bedsGroup = new THREE.Group();
shipRoot.add(bedsGroup);
const bedCards = [];
for (let i = 0; i < 3; i++) {
  const btex = canvasTex(512, 360);
  const bc = makeCard(1.12, 0.79, btex.tex, { unlit: false, alphaTest: 0.06 });
  bc.position.set(-1.15 + i * 1.15, 0.68, -1.45);
  bedsGroup.add(bc);
  const bsh = makeContactShadow(0.45, 0.09, 0.44);
  bsh.position.set(-1.15 + i * 1.15 + (i - 1) * 0.08, 0.006, -1.45);
  bedsGroup.add(bsh);
  bedCards.push({ texObj: btex, card: bc, shadow: bsh });
}

// B5 & B6 Clock card
const clockTex = canvasTex(512, 512);
const clockCard = makeCard(0.95, 0.95, clockTex.tex, { unlit: true, depthWrite: false });
shipRoot.add(clockCard);
const clockHalo = makeGlowSprite('#FFD98A', 1.6, 1.6, 0.14);
shipRoot.add(clockHalo);

// B6 Vertical split seam shadow (x = 0)
const seamTex = canvasTex(128, 512);
(() => {
  const { ctx } = seamTex;
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, 'rgba(8, 14, 24, 0)');
  g.addColorStop(0.5, 'rgba(8, 14, 24, 0.65)');
  g.addColorStop(1, 'rgba(8, 14, 24, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 512);
  seamTex.tex.needsUpdate = true;
})();
const splitSeamCard = makeCard(0.32, 3.8, seamTex.tex, { unlit: true, opacity: 0.75, depthWrite: false });
splitSeamCard.position.set(0, 1.0, -0.5);
shipRoot.add(splitSeamCard);

// Demara Silhouette Card (used in B5, B6, B10, B11)
const demaraCardObj = createCharCard(1.15, 1.48, 768);
shipRoot.add(demaraCardObj.mesh);
const demaraShadow = makeContactShadow(0.36, 0.08, 0.48);
shipRoot.add(demaraShadow);

// B7/B8 Newspaper Card
const newsTex = canvasTex(768, 560);
const newsCard = makeCard(1.24, 0.90, newsTex.tex, { unlit: false, alphaTest: 0.05 });
shipRoot.add(newsCard);

// B8 Mother Silhouette Card (far-left backlit)
const motherTex = canvasTex(512, 640);
const motherCard = makeCard(1.05, 1.32, motherTex.tex, { unlit: true, depthWrite: false });
shipRoot.add(motherCard);
const motherBackGlow = makeGlowSprite('#A9C6DE', 2.0, 2.4, 0.55);
shipRoot.add(motherBackGlow);

// B10/B11 Foreground Jail Bars (z = +1.05) + Bar shadow stripes on mid-plane
const barsTex = canvasTex(768, 1024);
(() => {
  const { ctx } = barsTex;
  ctx.fillStyle = '#1B2838';
  ctx.strokeStyle = '#070D17';
  ctx.lineWidth = 6;
  // Top & bottom crossbars
  ctx.fillRect(0, 40, 768, 36);
  ctx.strokeRect(0, 40, 768, 36);
  ctx.fillRect(0, 948, 768, 36);
  ctx.strokeRect(0, 948, 768, 36);
  // 5 vertical bars with cold rim highlight
  for (let i = 0; i < 5; i++) {
    const x = 96 + i * 144;
    ctx.fillStyle = '#203146';
    ctx.fillRect(x - 16, 40, 32, 944);
    ctx.strokeRect(x - 16, 40, 32, 944);
    ctx.fillStyle = 'rgba(185, 207, 224, 0.48)';
    ctx.fillRect(x - 12, 44, 6, 936);
  }
  barsTex.tex.needsUpdate = true;
})();
const barsCard = makeCard(2.6, 3.2, barsTex.tex, { unlit: true, depthWrite: false });
shipRoot.add(barsCard);

const barShadowsTex = canvasTex(768, 1024);
(() => {
  const { ctx } = barShadowsTex;
  ctx.fillStyle = 'rgba(5, 11, 22, 0.58)';
  for (let i = 0; i < 5; i++) {
    const x = 96 + i * 144;
    ctx.fillRect(x - 18, 0, 36, 1024);
  }
  barShadowsTex.tex.needsUpdate = true;
})();
const barShadowsCard = makeCard(2.8, 3.4, barShadowsTex.tex, { unlit: true, opacity: 0.58, depthWrite: false });
barShadowsCard.position.set(0, 0.95, -0.35);
shipRoot.add(barShadowsCard);

// B11 Warm Exit Door Practical (far-left) + shaft + floor pool
const doorTex = canvasTex(512, 768);
(() => {
  const { ctx } = doorTex;
  // Door frame
  ctx.fillStyle = '#1E3148';
  ctx.strokeStyle = '#0A1322';
  ctx.lineWidth = 10;
  ctx.fillRect(56, 36, 400, 710);
  ctx.strokeRect(56, 36, 400, 710);
  // Warm bright daylight interior
  const dg = ctx.createLinearGradient(80, 60, 430, 720);
  dg.addColorStop(0, '#FFF5D6');
  dg.addColorStop(0.5, '#FFE7B8');
  dg.addColorStop(1, '#FFC773');
  ctx.fillStyle = dg;
  ctx.fillRect(84, 64, 344, 660);
  doorTex.tex.needsUpdate = true;
})();
const doorCard = makeCard(1.18, 1.78, doorTex.tex, { unlit: true, depthWrite: false });
doorCard.position.set(-1.38, 0.89, -2.55);
shipRoot.add(doorCard);

const doorGlow = makeGlowSprite('#FFB35C', 2.8, 2.8, 0.55);
doorGlow.position.set(-1.38, 0.95, -2.4);
shipRoot.add(doorGlow);

const doorPoolTex = canvasTex(512, 256);
(() => {
  const { ctx } = doorPoolTex;
  const g = ctx.createRadialGradient(256, 128, 16, 256, 128, 240);
  g.addColorStop(0, 'rgba(255, 217, 138, 0.85)');
  g.addColorStop(0.6, 'rgba(255, 217, 138, 0.35)');
  g.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  doorPoolTex.tex.needsUpdate = true;
})();
const doorFloorPool = makeCard(2.8, 0.72, doorPoolTex.tex, {
  unlit: true,
  opacity: 0.28,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
doorFloorPool.rotation.x = -Math.PI / 2;
doorFloorPool.position.set(-0.62, 0.012, -0.3);
shipRoot.add(doorFloorPool);

// Falling Cap Prop (B11)
const fallCapTex = canvasTex(256, 256);
drawSurgeonCap2D(fallCapTex.ctx, 128, 148, 1.15, 0.25, 0);
fallCapTex.tex.needsUpdate = true;
const fallCapCard = makeCard(0.46, 0.46, fallCapTex.tex, { unlit: false, alphaTest: 0.08 });
shipRoot.add(fallCapCard);

// ---------------------------------------------------------------------------
// Character Cards (Zico & Leo, Action Plane z = 0)
// ---------------------------------------------------------------------------
const zicoCard = createCharCard(1.12, 1.32, 768);
shipRoot.add(zicoCard.mesh);
const zicoShadow = makeContactShadow(0.36, 0.075, 0.42);
shipRoot.add(zicoShadow);

const leoCard = createCharCard(1.12, 1.32, 768);
shipRoot.add(leoCard.mesh);
const leoShadow = makeContactShadow(0.36, 0.075, 0.42);
shipRoot.add(leoShadow);

// ---------------------------------------------------------------------------
// UI Elements & Captions Setup
// ---------------------------------------------------------------------------
const hookEl = document.getElementById('hookText');
const hwEls = [0, 1, 2, 3].map((i) => document.getElementById(`hw${i}`));
const numBadgeEl = document.getElementById('numBadge');
const koreaStampEl = document.getElementById('koreaStamp');
const minutesEl = document.getElementById('minutesText');
const bubbleEl = document.getElementById('motherBubble');
const realDocEl = document.getElementById('realDocCard');
const payoffEl = document.getElementById('payoffText');
const shareEl = document.getElementById('shareText');
const coverTitleEl = document.getElementById('coverTitle');
const flashEl = document.getElementById('flashOverlay');
const capsEl = document.getElementById('caps');

const capEls = TL.captions.map((c) => {
  const el = document.createElement('div');
  el.className = 'cap';
  el.style.display = 'none';
  const lines = Array.from({ length: c.lines }, () => {
    const ln = document.createElement('span');
    ln.className = 'line';
    el.appendChild(ln);
    return ln;
  });
  const wordSpans = c.words.map((w) => {
    const sp = document.createElement('span');
    sp.className = 'w' + (w.kw ? ' k' : '');
    sp.textContent = w.w;
    lines[w.line].appendChild(sp);
    return { el: sp, t0: w.t0, t1: w.t1 };
  });
  capsEl.appendChild(el);
  return { el, t0: c.t0, t1: c.t1, wordSpans };
});

// ---------------------------------------------------------------------------
// 1:1 Numeric Camera Evaluator (Hermite-like smooth interpolation + breath)
// ---------------------------------------------------------------------------
function evalCamera(T) {
  let shot = SC.shots[SC.shots.length - 1];
  for (const s of SC.shots) {
    if (T >= s.t0 && T < s.t1) { shot = s; break; }
  }
  const keys = shot.keys;
  let k0 = keys[0];
  let k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (T >= keys[i].t && T <= keys[i + 1].t) {
      k0 = keys[i];
      k1 = keys[i + 1];
      break;
    }
  }
  const u = smooth(seg(T, k0.t, k1.t));
  const p = [lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u)];
  const l = [lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u)];
  const f = lerp(k0.f, k1.f, u);

  // Subtle deterministic breath shake (zero at loop boundaries t=0 & t=36)
  const loopFade = smooth(seg(T, 0, 0.25)) * (1 - smooth(seg(T, DUR - 0.35, DUR)));
  const bx = Math.sin(T * 1.9) * 0.008 * loopFade;
  const by = Math.cos(T * 1.35) * 0.006 * loopFade;
  camera.fov = f;
  camera.position.set(p[0] + bx, p[1] + by, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  camera.updateProjectionMatrix();
  return Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
}

// ---------------------------------------------------------------------------
// Character Redraw Helpers (12 fps stepped)
// ---------------------------------------------------------------------------
function drawZicoFrame(opts, lightOpts) {
  const { cv, ctx, tex } = zicoCard;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const cx = cv.width * 0.5;
  const cy = cv.height * 0.87;
  const sx = opts.squashX ?? 1.0;
  const sy = opts.squashY ?? 1.0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.translate(-cx, -cy);

  window.MindFableZico.drawZico(ctx, {
    x: cx,
    y: cy,
    scale: opts.scale ?? 2.35,
    facing: opts.facing ?? 1,
    expr: opts.expr ?? 'curious',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
    headTilt: opts.headTilt ?? 0,
    backpack: true,
    armL: opts.armL ?? { dx: -52, dy: -66 },
    armR: opts.armR ?? { dx: 52, dy: -66 },
    badge: opts.badge ?? null,
  });

  // Surgeon cap over hair (B1-B10, B12; absent B11 after it falls)
  if (opts.capOn) {
    const capY = cy - (opts.scale ?? 2.35) * 204;
    const capX = cx + (opts.headTilt ?? 0) * 65;
    drawSurgeonCap2D(ctx, capX, capY, (opts.scale ?? 2.35) * 0.50, opts.capSlip ?? -0.15, opts.capSlipY ?? 0);
  }

  // Props held in Zico's hands
  if (opts.holdBook) {
    drawTextbook2D(ctx, cx + 10, cy - 175, 1.32, opts.bookFlip ?? 0, false);
  }
  if (opts.holdDiploma) {
    drawBlankDiploma2D(ctx, cx + 110, cy - 230, 0.88, -0.05);
  }
  if (opts.holdTags) {
    const swap = opts.tagSwap ?? 0;
    const lx = lerp(cx - 112, cx + 112, swap);
    const rx = lerp(cx + 112, cx - 112, swap);
    const ly = cy - 220 - Math.sin(swap * Math.PI) * 48;
    const ry = cy - 220 + Math.sin(swap * Math.PI) * 48;
    const drawTag = (tx, ty, label, bright, glint) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = bright ? '#F4ECD8' : '#CFC5AE';
      ctx.strokeStyle = '#2B2B2B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-66, -34, 132, 68, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#16283F';
      ctx.fillRect(-54, -24, 108, 14);
      ctx.fillStyle = '#2B2B2B';
      ctx.font = '900 22px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, 0, 16);
      if (glint > 0.05) {
        ctx.strokeStyle = rgba('#FFFDF2', glint * 0.85);
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-48, -28);
        ctx.lineTo(48, 28);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawTag(lx, ly, 'DR CYR', swap < 0.5, opts.tagGlint ?? 0);
    drawTag(rx, ry, 'DEMARA', swap >= 0.5, opts.tagGlint ?? 0);
  }
  if (opts.countFingers > 0) {
    // Bold raised finger badge near Zico's hand
    const n = opts.countFingers;
    ctx.save();
    ctx.translate(cx + 128, cy - 275);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const fx = (i - (n - 1) * 0.5) * 18;
      ctx.beginPath();
      ctx.roundRect(fx - 6, -54, 12, 40, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();

  // Apply directional lighting overlay clipped to Zico
  applyCharLighting(ctx, cv.width, cv.height, lightOpts);
  tex.needsUpdate = true;
}

function drawLeoFrame(opts, lightOpts) {
  const { cv, ctx, tex } = leoCard;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const cx = cv.width * 0.5;
  const cy = cv.height * 0.61;
  const sx = opts.squashX ?? 1.0;
  const sy = opts.squashY ?? 1.0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.translate(-cx, -cy);

  window.MindFableLeo.drawLeo(ctx, {
    x: cx,
    y: cy,
    scale: opts.scale ?? 2.08,
    facing: opts.facing ?? -1,
    expression: opts.expression ?? 'smug',
    eyebrowRaise: opts.eyebrowRaise ?? 0,
    mouthOpen: opts.mouthOpen ?? 0,
    headTilt: opts.headTilt ?? 0,
    blink: opts.blink ?? 0,
    armL: opts.armL ?? null,
    armR: opts.armR ?? null,
    handOnChest: opts.handOnChest ?? 0,
  });

  // Extra dramatic eye-pop whites for B4 / side-eye for B11
  if (opts.eyePop) {
    ctx.save();
    ctx.translate(cx, cy - (opts.scale ?? 2.08) * 18);
    for (const ex of [-40, 40]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#2B2B2B';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(ex, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#151820';
      ctx.beginPath();
      ctx.arc(ex - 4, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();

  applyCharLighting(ctx, cv.width, cv.height, lightOpts);
  tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Main Deterministic Render Function (window.render(t))
// ---------------------------------------------------------------------------
let lastStep = -1;

window.render = function (rawT) {
  const T = clamp(rawT, 0, DUR);
  const sT = step12(T);
  const shotIdx = Math.min(11, Math.floor(T / 3.0)); // 0..11 for B1..B12
  const localT = T - shotIdx * 3.0;

  const d = evalCamera(T);

  // Reset per-shot visibility
  singleBedCard.visible = false;
  mapCard.visible = false;
  hbGlow.visible = false;
  bedsGroup.visible = false;
  clockCard.visible = false;
  clockHalo.visible = false;
  splitSeamCard.visible = false;
  demaraCardObj.mesh.visible = false;
  demaraShadow.visible = false;
  newsCard.visible = false;
  motherCard.visible = false;
  motherBackGlow.visible = false;
  barsCard.visible = false;
  barShadowsCard.visible = false;
  doorCard.visible = false;
  doorGlow.visible = false;
  doorFloorPool.visible = false;
  fallCapCard.visible = false;
  zicoCard.mesh.visible = true;
  zicoShadow.visible = true;
  leoCard.mesh.visible = true;
  leoShadow.visible = true;
  portholeCard.visible = true;
  portholeGlow.visible = true;
  lampPivot.visible = true;
  coverTitleEl.style.opacity = '0';

  // Pendulum swing phase: exact match at t=0 and t=36 (period = 3.0s -> sin(2*pi*T/3))
  const lampSwing = Math.sin((T / 3.0) * Math.PI * 2) * (8 * Math.PI / 180);
  const swingPx = Math.sin((T / 3.0) * Math.PI * 2) * 18;
  const shadowShift = -Math.sin((T / 3.0) * Math.PI * 2) * 0.06;

  // Ship rock (B2 only)
  const shipRock = shotIdx === 1 ? Math.sin((localT / 3.0) * Math.PI * 2) * (1.2 * Math.PI / 180) : 0;
  shipRoot.rotation.z = shipRock;
  drawPorthole(shipRock * 3.5 + Math.sin(T * 1.4) * 0.08);

  // Default lamp position & cone
  lampPivot.position.set(0, 2.55, -0.95);
  lampPivot.rotation.z = lampSwing;
  lampGlow.material.opacity = 0.50;
  lampCone.material.opacity = 0.16;
  lampCone.scale.set(1, 1, 1);

  // Default light & palette (Shot 1 baseline)
  let bgHex = '#16283F';
  let midColor = '#A5BCC6';
  let ambHex = '#16283F';
  let ambInt = 0.42;
  let keyHex = '#FFD98A';
  let keyInt = 1.00;
  let fillHex = '#7FB2D9';
  let fillInt = 0.28;
  let frontInt = 1.08;
  let exp = 1.08;
  let portholeOp = 0.30;

  let zicoLight = { darkSide: 'left', shadowHex: '#0E1B2C', shadowAlpha: 0.34, keyHex: '#FFD98A', keyAlpha: 0.16, rimHex: '#FFE3A3', rimAlpha: 0.36, shiftPx: swingPx };
  let leoLight = { darkSide: 'right', shadowHex: '#101826', shadowAlpha: 0.36, keyHex: '#FFD98A', keyAlpha: 0.16, rimHex: '#FFE3A3', rimAlpha: 0.36, shiftPx: swingPx };

  const rmsZ = getRms(TL.rms_zico, T);
  const rmsL = getRms(TL.rms_leo, T);
  const blinkZ = isBlinking(T, 3.2, 0.5);
  const blinkL = isBlinking(T, 3.7, 1.4);
  const idleBreath = Math.sin(T * 2.8) * 0.014;

  // Default character placement (9:16 portrait-safe framing)
  zicoCard.mesh.position.set(-0.36, 0.0, 0.0);
  leoCard.mesh.position.set(0.38, 0.0, 0.0);
  zicoShadow.position.set(-0.42 + shadowShift, 0.006, 0.0);
  leoShadow.position.set(0.44 + shadowShift, 0.006, 0.0);
  zicoShadow.material.opacity = 0.42;
  leoShadow.material.opacity = 0.42;
  newsCard.scale.set(1, 1, 1);

  let zicoOpts = {
    expr: 'surprised',
    mouthOpen: rmsZ * 0.9,
    blink: blinkZ,
    capOn: true,
    capSlip: -0.16,
    capSlipY: 6,
    squashX: 1 - idleBreath * 0.5,
    squashY: 1 + idleBreath,
  };
  let leoOpts = {
    expression: 'smug',
    mouthOpen: rmsL * 0.9,
    blink: blinkL,
    squashX: 1 - idleBreath * 0.4,
    squashY: 1 + idleBreath * 0.8,
  };

  let flashOp = 0;

  // =========================================================================
  // PER-SHOT STAGING, ACTING & BINDING LIGHTING PLOT (B1 – B12)
  // =========================================================================
  if (shotIdx === 0) {
    // SHOT 1 (0.0–3.0): Wide sickbay HOOK
    singleBedCard.visible = true;
    // Lamp flicker dip at 0.40s for 3 frames (0.05s)
    if (T >= 0.40 && T < 0.45) {
      keyInt = 0.82;
      lampGlow.material.opacity = 0.36;
      lampCone.material.opacity = 0.12;
    }
    const flipCycle = (T * 1.45) % 1;
    const crouch = Math.sin(flipCycle * Math.PI * 2) * 0.04;
    zicoOpts = {
      ...zicoOpts,
      expr: 'surprised',
      holdBook: true,
      bookFlip: flipCycle,
      capOn: true,
      capSlip: -0.18 + Math.sin(T * 2.1) * 0.05,
      capSlipY: 10,
      headTilt: -0.06,
      squashX: 1 + crouch,
      squashY: 1 - crouch,
      armL: { dx: -54, dy: -52 },
      armR: { dx: 62, dy: -52 },
    };
    leoOpts = {
      ...leoOpts,
      expression: 'smug',
      headTilt: 0.09,
      eyebrowRaise: 0.75,
      handOnChest: 1.0, // arms crossed smug
      armL: { dx: -38, dy: -52 },
      armR: { dx: 36, dy: -50 },
    };
  } else if (shotIdx === 1) {
    // SHOT 2 (3.0–6.0): Medium two-shot STAKES
    singleBedCard.visible = true;
    mapCard.visible = true;
    lampPivot.position.set(0.08, 2.55, -0.95);
    lampPivot.rotation.z = Math.sin(((T - 0.15) / 3.0) * Math.PI * 2) * (6 * Math.PI / 180);
    keyHex = T > 3.5 ? '#F5D9A0' : '#FFD98A';
    keyInt = 0.95;
    fillInt = 0.34 + Math.sin((localT / 3.0) * Math.PI * 2) * 0.06;
    portholeOp = 0.26 + Math.sin((localT / 3.0) * Math.PI) * 0.10;
    zicoLight.shadowAlpha = 0.32;
    leoLight.shadowAlpha = 0.38;

    const leanIn = easeOutCubic(seg(localT, 0.2, 1.1));
    zicoCard.mesh.position.set(-0.32, 0.0, 0.0);
    leoCard.mesh.position.set(lerp(0.38, 0.30, leanIn), 0.0, 0.0);
    zicoOpts = {
      ...zicoOpts,
      expr: 'worried',
      capOn: true,
      capSlip: -0.10,
      headTilt: 0.04,
      armL: { dx: -46, dy: -58 },
      armR: { dx: 96, dy: -102 }, // points at covered patient
    };
    leoOpts = {
      ...leoOpts,
      expression: 'deadpan',
      eyebrowRaise: 0.9,
      headTilt: lerp(0.08, -0.08, leanIn),
      armL: { dx: -68, dy: -66 }, // uncrossed arms leaning in
      armR: { dx: 54, dy: -62 },
    };
  } else if (shotIdx === 2) {
    // SHOT 3 (6.0–9.0): Medium Zico ESCALATION 1 — NO TRAINING
    const coolK = smooth(seg(localT, 0.0, 1.0));
    bgHex = '#101F33';
    midColor = '#6B828E';
    ambHex = '#122238';
    ambInt = 0.36;
    keyHex = '#E8D8B8';
    keyInt = lerp(0.95, 0.80, coolK);
    fillHex = '#6FA3C8';
    fillInt = 0.30;
    portholeOp = 0.24;
    lampPivot.position.set(0.22, 2.55, -0.95);
    lampGlow.material.opacity = 0.38;
    lampCone.material.opacity = 0.13;

    // Heartbeat pulse dot on beats
    let hbAmt = 0;
    for (const hbt of [EV.b3_hb1, EV.b3_hb2, EV.b3_hb3]) {
      const dt = T - hbt;
      if (dt >= 0 && dt < 0.28) hbAmt = Math.max(hbAmt, Math.sin((dt / 0.28) * Math.PI));
    }
    hbGlow.visible = hbAmt > 0.02;
    hbGlow.material.opacity = hbAmt * 0.45;

    zicoLight = { darkSide: 'left', shadowHex: '#0E1B2C', shadowAlpha: 0.38, keyHex: '#E8D8B8', keyAlpha: 0.14, rimHex: '#D9C9A3', rimAlpha: 0.28, shiftPx: 6 };
    leoLight = { darkSide: 'right', shadowHex: '#0A1220', shadowAlpha: 0.44, keyHex: '#E8D8B8', keyAlpha: 0.12, rimHex: '#D9C9A3', rimAlpha: 0.24, shiftPx: 6 };

    zicoCard.mesh.position.set(-0.22, 0.0, 0.0);
    leoCard.mesh.position.set(0.42, 0.0, 0.0);
    zicoShadow.position.set(-0.28, 0.006, 0.0);
    leoShadow.position.set(0.48, 0.006, 0.0);
    zicoShadow.material.opacity = 0.46;
    leoShadow.material.opacity = 0.46;

    const shake = Math.sin(localT * 5.2) * 0.09;
    zicoOpts = {
      ...zicoOpts,
      expr: 'worried',
      holdDiploma: true,
      capOn: true,
      capSlip: -0.10,
      headTilt: shake,
      squashY: 0.96, // shoulders drop
      squashX: 1.03,
      armL: { dx: -44, dy: -60 },
      armR: { dx: 74, dy: -88 },
    };
    leoOpts = {
      ...leoOpts,
      expression: 'stunned',
      mouthOpen: Math.max(rmsL, 0.55), // jaw drops
      headTilt: 0.05,
    };
  } else if (shotIdx === 3) {
    // SHOT 4 (9.0–12.0): Wide three beds ESCALATION 2 — THREE LIVED
    bedsGroup.visible = true;
    const warmK = smooth(seg(localT, 0.0, 1.0));
    bgHex = '#1B3049';
    midColor = '#A8C2CC';
    ambHex = '#182C44';
    ambInt = 0.46;
    keyHex = '#FFE0A0';
    keyInt = lerp(0.80, 1.05, warmK);
    fillHex = '#D9E6E8';
    fillInt = 0.22;
    lampCone.scale.set(1.38, 1.0, 1.0); // widened 46° cone
    lampCone.material.opacity = 0.18;

    // Redraw 3 breathing beds + pulse lines + beep flashes
    const beepTimes = [EV.b4_beep1, EV.b4_beep2, EV.b4_beep3];
    for (let i = 0; i < 3; i++) {
      const breath = 0.5 + 0.5 * Math.sin(T * 3.1 + i * 1.1);
      const pulseProg = seg(T, beepTimes[i] - 0.35, beepTimes[i] + 0.35);
      const flash = (T >= beepTimes[i] && T < beepTimes[i] + 0.08) ? 1.0 : 0.0;
      const { ctx, tex } = bedCards[i].texObj;
      ctx.clearRect(0, 0, 512, 360);
      drawCoveredBed2D(ctx, 256, 200, 0.92, breath, pulseProg, flash);
      tex.needsUpdate = true;
    }

    zicoCard.mesh.position.set(-0.54, 0.0, 0.15);
    leoCard.mesh.position.set(0.54, 0.0, 0.15);
    zicoShadow.position.set(-0.60, 0.006, 0.15);
    leoShadow.position.set(0.60, 0.006, 0.15);

    const countN = T < EV.b4_beep1 ? 1 : T < EV.b4_beep2 ? 2 : 3;
    const bounce = Math.abs(Math.sin(localT * 6.5)) * 0.04;
    zicoOpts = {
      ...zicoOpts,
      expr: 'excited',
      capOn: true,
      capSlip: -0.12,
      countFingers: countN,
      squashY: 1 + bounce,
      squashX: 1 - bounce * 0.5,
      armR: { dx: 82, dy: -118 },
    };
    leoOpts = {
      ...leoOpts,
      expression: 'stunned',
      eyePop: true,
      mouthOpen: Math.max(rmsL, 0.62),
      headTilt: -0.06,
    };
  } else if (shotIdx === 4) {
    // SHOT 5 (12.0–15.0): Medium Demara silhouette HOW?
    portholeCard.visible = false;
    portholeGlow.visible = false;
    lampPivot.visible = false; // desk lamp practical is screen-right
    clockCard.visible = true;
    clockHalo.visible = true;
    demaraCardObj.mesh.visible = true;
    demaraShadow.visible = true;
    leoCard.mesh.visible = false;
    leoShadow.visible = false;

    bgHex = '#122238';
    midColor = '#6B8294';
    ambHex = '#101E31';
    ambInt = 0.34;
    keyHex = '#FFC978';
    // Micro-pulse +0.06 on page flips
    const flipPulse = Math.pow(Math.abs(Math.sin(localT * 10.5)), 6) * 0.06;
    keyInt = 0.92 + flipPulse;
    fillHex = '#5B8AB5';
    fillInt = 0.24;
    // Whip pan exposure dip 15% during 12.0–12.25s
    if (localT < 0.25) exp = 0.92;

    // Spinning clock far
    clockCard.position.set(0.0, 1.48, -2.55);
    clockHalo.position.set(0.0, 1.48, -2.62);
    clockTex.ctx.clearRect(0, 0, 512, 512);
    drawClock2D(clockTex.ctx, 256, 256, 210, localT * 11.5);
    clockTex.tex.needsUpdate = true;

    // Demara speed-reading centre
    demaraCardObj.mesh.position.set(0.10, 0.02, -0.15);
    demaraShadow.position.set(-0.08, 0.006, -0.15); // offset screen-left away from right desk lamp
    const { cv: dcv, ctx: dctx, tex: dtex } = demaraCardObj;
    dctx.clearRect(0, 0, dcv.width, dcv.height);
    const dart = Math.sin(localT * 14.0);
    drawDemaraSilhouette2D(dctx, dcv.width * 0.5, dcv.height * 0.55, 1.85, {
      reading: true,
      headDart: dart,
      rimSide: 'right',
      rimHex: '#FFD98A',
      rimAlpha: 0.68,
      shadowAlpha: 0.62,
    });
    drawTextbook2D(dctx, dcv.width * 0.5, dcv.height * 0.78, 1.65, (localT * 3.8) % 1, true);
    dtex.needsUpdate = true;

    // Zico edge-left miming fast page turns
    zicoCard.mesh.position.set(-0.96, 0.0, 0.20);
    zicoShadow.position.set(-1.05, 0.006, 0.20);
    zicoLight = { darkSide: 'left', shadowHex: '#081120', shadowAlpha: 0.38, keyHex: '#FFC978', keyAlpha: 0.20, rimHex: '#FFD98A', rimAlpha: 0.45, shiftPx: 14 };
    const mime = Math.sin(localT * 16.0);
    zicoOpts = {
      ...zicoOpts,
      expr: 'excited',
      capOn: true,
      capSlip: -0.18,
      armL: { dx: -30 + mime * 24, dy: -85 },
      armR: { dx: 76 - mime * 24, dy: -92 },
    };
  } else if (shotIdx === 5) {
    // SHOT 6 (15.0–18.0): Split clock/lamp ESCALATION 3 — MINUTES BEFORE
    portholeCard.visible = false;
    portholeGlow.visible = false;
    clockCard.visible = true;
    clockHalo.visible = false;
    splitSeamCard.visible = true;
    singleBedCard.visible = true;
    demaraCardObj.mesh.visible = true;
    demaraShadow.visible = true;
    zicoCard.mesh.visible = false;
    zicoShadow.visible = false;

    const clicked = T >= EV.b6_lamp_click;
    const still = T >= EV.b6_silence_start;
    bgHex = '#14243A';
    midColor = '#849BA8';
    ambHex = '#0E1B2C';
    ambInt = 0.30;
    keyHex = '#FFD98A';
    // Lamp click snaps 0.65 -> 1.10 in 2 frames at 16.20s
    keyInt = clicked ? 1.10 : 0.65;
    fillHex = '#B9CFE0';
    fillInt = 0.20;

    lampPivot.position.set(0.55, 2.55, -0.95);
    lampPivot.rotation.z = 0;
    lampGlow.material.opacity = clicked ? 0.58 : 0.28;
    lampCone.material.opacity = clicked ? 0.20 : 0.10;
    const narrowK = smooth(seg(localT, 0.0, 2.2));
    lampCone.scale.set(lerp(1.0, 0.72, narrowK), 1.0, 1.0);

    // Left clock stops ticking on lamp click
    clockCard.position.set(-0.76, 1.12, -1.55);
    clockTex.ctx.clearRect(0, 0, 512, 512);
    const clkAng = clicked ? 11.5 * 1.2 : localT * 6.5;
    drawClock2D(clockTex.ctx, 256, 256, 200, clkAng);
    clockTex.tex.needsUpdate = true;

    // Right covered patient breathing softly
    singleBedCard.position.set(0.76, 0.48, -1.55);
    singleBedTex.ctx.clearRect(0, 0, 512, 320);
    drawCoveredBed2D(singleBedTex.ctx, 256, 175, 0.96, 0.5 + 0.5 * Math.sin(T * 2.4), -1, 0);
    singleBedTex.tex.needsUpdate = true;

    // Demara steps forward from shadow into lamp cone
    const stepK = smooth(seg(localT, 0.2, 1.4));
    demaraCardObj.mesh.position.set(lerp(-0.14, 0.18, stepK), 0.0, -0.25);
    demaraShadow.position.set(lerp(-0.14, 0.18, stepK), 0.006, -0.25);
    const { cv: dcv, ctx: dctx, tex: dtex } = demaraCardObj;
    dctx.clearRect(0, 0, dcv.width, dcv.height);
    drawDemaraSilhouette2D(dctx, dcv.width * 0.5, dcv.height * 0.56, 1.75, {
      rimSide: clicked ? 'both' : 'right',
      rimHex: '#FFE3A3',
      rimAlpha: clicked ? 0.62 : 0.30,
      shadowAlpha: clicked ? 0.48 : 0.58,
    });
    dtex.needsUpdate = true;

    // Leo foreground right hands-on-head panic tremble
    const tremble = still ? 0 : Math.sin(localT * 28.0) * 0.012;
    leoCard.mesh.position.set(0.46 + tremble, 0.0, 0.25);
    leoShadow.position.set(0.52, 0.006, 0.25);
    leoLight = { darkSide: 'right', shadowHex: '#0A1220', shadowAlpha: 0.42, keyHex: '#FFD98A', keyAlpha: 0.18, rimHex: '#FFE3A3', rimAlpha: 0.35, shiftPx: 8 };
    leoOpts = {
      ...leoOpts,
      expression: 'stunned',
      mouthOpen: Math.max(rmsL, 0.35),
      armL: { dx: -52, dy: -158 }, // hands on head!
      armR: { dx: 52, dy: -158 },
    };
  } else if (shotIdx === 6) {
    // SHOT 7 (18.0–21.0): Medium newspaper WHO CAUGHT HIM?
    newsCard.visible = true;
    bgHex = '#1E3049';
    midColor = '#9EB0B8';
    ambHex = '#1E2A3A';
    ambInt = 0.44;
    keyHex = '#F2E6C9'; // newspaper bounce front key
    keyInt = 0.88;
    fillHex = '#7FB2D9';
    fillInt = 0.20;
    portholeOp = 0.20;
    lampGlow.material.opacity = 0.24;
    lampCone.material.opacity = 0.08;

    const flyK = easeOutBack(seg(localT, 0.0, 0.45), 1.3);
    const sweep = seg(localT, 0.15, 0.55);
    const tap1 = (T >= EV.b7_tap1 && T < EV.b7_tap1 + 0.14) ? 1 : 0;
    const tap2 = (T >= EV.b7_tap2 && T < EV.b7_tap2 + 0.14) ? 1 : 0;
    const tapGlow = Math.max(tap1, tap2);

    newsCard.position.set(0.0, lerp(1.55, 0.92, flyK), 0.18);
    newsCard.scale.set(0.68, 0.68, 1);
    newsCard.rotation.z = lerp(-0.18, -0.02, flyK);
    newsTex.ctx.clearRect(0, 0, 768, 560);
    drawNewspaper2D(newsTex.ctx, 384, 280, 1.48, { sweep, tapGlow });
    newsTex.tex.needsUpdate = true;

    zicoLight = { darkSide: 'left', shadowHex: '#0E1B2C', shadowAlpha: 0.30, keyHex: '#F2E6C9', keyAlpha: 0.22, rimHex: '#FFF6DC', rimAlpha: 0.35, shiftPx: 4 };
    leoLight = { darkSide: 'right', shadowHex: '#101826', shadowAlpha: 0.34, keyHex: '#F2E6C9', keyAlpha: 0.22, rimHex: '#FFF6DC', rimAlpha: 0.35, shiftPx: -4 };

    zicoCard.mesh.position.set(-0.34, 0.0, -0.05);
    leoCard.mesh.position.set(0.36, 0.0, -0.05);
    zicoOpts = {
      ...zicoOpts,
      expr: 'curious',
      capOn: true,
      capSlip: -0.10,
      squashY: tapGlow ? 0.94 : 1.0,
      armR: { dx: tapGlow ? 105 : 86, dy: tapGlow ? -104 : -92 }, // taps photo x2
    };
    leoOpts = {
      ...leoOpts,
      expression: 'deadpan',
      eyebrowRaise: 0.45,
      headTilt: -0.10, // squints leaning close
    };
  } else if (shotIdx === 7) {
    // SHOT 8 (21.0–24.0): Close two-shot + bubble TWIST
    newsCard.visible = true;
    motherCard.visible = true;
    motherBackGlow.visible = true;
    portholeCard.visible = false;
    portholeGlow.visible = false;

    bgHex = '#14263E';
    midColor = '#7C8E9E';
    ambHex = '#1A283C';
    ambInt = 0.42;
    keyHex = '#F2E6C9';
    keyInt = 0.92;
    fillHex = '#A9C6DE';
    fillInt = 0.36;
    lampGlow.material.opacity = 0.20;
    lampCone.material.opacity = 0.06;

    // 8% exposure micro-dip for 3 frames at paper tear (21.85s)
    if (T >= EV.b8_tear && T < EV.b8_tear + 0.05) {
      exp = 0.98;
      flashOp = 0.14;
    }

    // Mother silhouette far-left backlit
    const momK = easeOutBack(seg(T, EV.b8_tear, EV.b8_bubble + 0.15), 1.2);
    motherCard.position.set(lerp(-1.10, -0.58, momK), 0.88, -1.25);
    motherBackGlow.position.set(-0.68, 0.94, -1.45);
    motherTex.ctx.clearRect(0, 0, 512, 640);
    drawMotherSilhouette2D(motherTex.ctx, 210, 360, 1.24, momK);
    motherTex.tex.needsUpdate = true;

    newsCard.position.set(0.0, 0.36, 0.22);
    newsCard.scale.set(0.54, 0.54, 1);
    newsTex.ctx.clearRect(0, 0, 768, 560);
    drawNewspaper2D(newsTex.ctx, 384, 280, 1.48, { splitAmt: momK });
    newsTex.tex.needsUpdate = true;

    const recoilK = easeOutBack(seg(T, EV.b8_bubble, EV.b8_bubble + 0.32), 1.5);
    zicoCard.mesh.position.set(-0.24, 0.0, 0.0);
    leoCard.mesh.position.set(lerp(0.28, 0.38, recoilK), 0.0, 0.0);

    zicoLight = { darkSide: 'left', shadowHex: '#0E1B2C', shadowAlpha: 0.32, keyHex: '#F2E6C9', keyAlpha: 0.22, rimHex: '#FFE3A3', rimAlpha: 0.32, shiftPx: 0 };
    leoLight = { darkSide: 'right', shadowHex: '#101826', shadowAlpha: 0.40, keyHex: '#F2E6C9', keyAlpha: 0.20, rimHex: '#FFE3A3', rimAlpha: 0.28, shiftPx: 0 };

    zicoOpts = {
      ...zicoOpts,
      expr: 'happy',
      capOn: true,
      capSlip: -0.10,
      headTilt: Math.sin(localT * 3.5) * 0.08, // slow amused nod
    };
    leoOpts = {
      ...leoOpts,
      expression: 'stunned',
      headTilt: lerp(-0.06, 0.14, recoilK),
      squashX: 1 - recoilK * 0.06,
      squashY: 1 + recoilK * 0.07, // stretch-back recoil
      mouthOpen: Math.max(rmsL, recoilK * 0.55),
    };
  } else if (shotIdx === 8) {
    // SHOT 9 (24.0–27.0): Medium name tags REAL DOCTOR (Exposure Reference Shot)
    bgHex = '#1B3049';
    midColor = '#A5BAC4';
    ambHex = '#1C2C42';
    ambInt = 0.44;
    keyHex = '#EFE3C8';
    keyInt = 0.82;
    fillHex = '#7FB2D9';
    fillInt = 0.22;
    portholeOp = 0.24;
    lampGlow.material.opacity = 0.34;
    lampCone.material.opacity = 0.12;

    const swapK = smooth(seg(T, EV.b9_clink - 0.15, EV.b9_clink + 0.35));
    const glint = (T >= EV.b9_clink && T < EV.b9_clink + 0.06) ? 1.0 : 0.0;
    const holdStill = T >= 26.2;

    zicoCard.mesh.position.set(-0.18, 0.0, 0.0);
    leoCard.mesh.position.set(0.42, 0.0, 0.0);
    zicoShadow.position.set(-0.20, 0.006, 0.0);
    leoShadow.position.set(0.46, 0.006, 0.0);
    zicoShadow.material.opacity = 0.38;
    leoShadow.material.opacity = 0.38;

    zicoLight = { darkSide: 'left', shadowHex: '#0E1B2C', shadowAlpha: 0.26, keyHex: '#EFE3C8', keyAlpha: 0.20, rimHex: '#FFE3A3', rimAlpha: 0.38, shiftPx: 0 };
    leoLight = { darkSide: 'right', shadowHex: '#101826', shadowAlpha: 0.36, keyHex: '#EFE3C8', keyAlpha: 0.18, rimHex: '#FFE3A3', rimAlpha: 0.30, shiftPx: 0 };

    zicoOpts = {
      ...zicoOpts,
      expr: 'curious',
      capOn: true,
      capSlip: -0.08,
      holdTags: true,
      tagSwap: swapK,
      tagGlint: glint,
      headTilt: holdStill ? 0.06 : 0.0, // shrug & hold 0.4s stillness
      armL: { dx: -72, dy: -88 },
      armR: { dx: 72, dy: -88 },
    };
    leoOpts = {
      ...leoOpts,
      expression: 'deadpan',
      blink: (T >= 25.7 && T <= 26.05) ? 1 : 0, // slow processing blink
    };
  } else if (shotIdx === 9) {
    // SHOT 10 (27.0–30.0): Medium bars JAIL? (Warm lamp OFF, Cold 7000K top light)
    lampPivot.visible = false; // warm lamp OFF
    demaraCardObj.mesh.visible = true;
    demaraShadow.visible = true;
    barsCard.visible = true;
    barShadowsCard.visible = true;
    zicoCard.mesh.visible = false;
    zicoShadow.visible = false;

    bgHex = '#0F2036';
    midColor = '#546E85';
    ambHex = '#0D1A2B';
    ambInt = 0.32;
    keyHex = '#5B7FA6'; // cold 7000K top light
    const clangPulse = (T >= EV.b10_bars_clang && T < EV.b10_bars_clang + 0.10)
      ? Math.sin(((T - EV.b10_bars_clang) / 0.10) * Math.PI) * 0.10
      : 0;
    keyInt = 0.78 + clangPulse;
    fillHex = '#8FA9C4';
    fillInt = 0.18;
    portholeOp = 0.18;

    const dropK = easeOutCubic(seg(localT, 0.0, 0.24));
    const jitter = clangPulse > 0 ? Math.sin(T * 120) * 0.015 : 0;
    barsCard.position.set(jitter, lerp(2.85, 0.95, dropK), 0.78);
    barShadowsCard.position.set(jitter, lerp(2.85, 0.95, dropK), -0.35);
    barShadowsCard.material.opacity = 0.58 * dropK;

    demaraCardObj.mesh.position.set(-0.22, 0.0, -0.65);
    demaraShadow.position.set(-0.22, 0.006, -0.65);
    const { cv: dcv, ctx: dctx, tex: dtex } = demaraCardObj;
    dctx.clearRect(0, 0, dcv.width, dcv.height);
    drawDemaraSilhouette2D(dctx, dcv.width * 0.5, dcv.height * 0.56, 1.72, {
      rimSide: 'both',
      rimHex: '#B9CFE0',
      rimAlpha: 0.45,
      shadowAlpha: 0.55,
    });
    dtex.needsUpdate = true;

    leoCard.mesh.position.set(0.38, 0.0, 0.12);
    leoShadow.position.set(0.40, 0.006, 0.12);
    leoLight = { darkSide: 'right', shadowHex: '#050B16', shadowAlpha: 0.44, keyHex: '#5B7FA6', keyAlpha: 0.18, rimHex: '#B9CFE0', rimAlpha: 0.34, coldTintHex: '#5B7FA6', coldTintAlpha: 0.16, shiftPx: 0 };
    const nod = Math.sin(localT * 5.0) * 0.06;
    leoOpts = {
      ...leoOpts,
      expression: 'smug',
      headTilt: nod,
      handOnChest: 1.0, // arms crossed satisfied again
    };
  } else if (shotIdx === 10) {
    // SHOT 11 (30.0–33.0): Wide door PAYOFF — NO CHARGES
    doorCard.visible = true;
    doorGlow.visible = true;
    doorFloorPool.visible = true;
    demaraCardObj.mesh.visible = true;
    demaraShadow.visible = true;
    barsCard.visible = localT < 0.55;
    barShadowsCard.visible = localT < 0.55;
    fallCapCard.visible = true;
    portholeCard.visible = false;
    portholeGlow.visible = false;

    const doorRamp = smooth(seg(localT, 0.0, 0.8));
    bgHex = '#243A55';
    midColor = '#B2C6CE';
    ambHex = '#22364F';
    ambInt = 0.50;
    keyHex = '#FFE7B8';
    keyInt = lerp(0.35, 1.15, doorRamp);
    fillHex = '#D9E6E8';
    fillInt = 0.22;
    lampGlow.material.opacity = 0.22;
    lampCone.material.opacity = 0.08;
    doorGlow.material.opacity = 0.55 * doorRamp;
    doorFloorPool.material.opacity = 0.28 * doorRamp;

    // Bars slide up & vanish
    const liftK = easeOutCubic(seg(localT, 0.0, 0.45));
    barsCard.position.set(0, lerp(0.95, 3.35, liftK), 0.78);
    barShadowsCard.material.opacity = 0.58 * (1 - liftK);

    // Demara walks out screen-left into warm door light, waving
    const exitK = smooth(seg(localT, 0.25, 2.55));
    const dx = lerp(-0.18, -1.32, exitK);
    const dy = Math.abs(Math.sin(localT * 7.5)) * 0.03 * (1 - smooth(seg(localT, 2.4, 2.6)));
    demaraCardObj.mesh.position.set(dx, dy, -1.15);
    demaraCardObj.mesh.material.opacity = 1 - smooth(seg(localT, 2.25, 2.65));
    demaraShadow.position.set(dx + lerp(0.32, 0.12, exitK), 0.006, -1.15);
    demaraShadow.material.opacity = 0.40 * (1 - smooth(seg(localT, 2.25, 2.65)));

    const { cv: dcv, ctx: dctx, tex: dtex } = demaraCardObj;
    dctx.clearRect(0, 0, dcv.width, dcv.height);
    drawDemaraSilhouette2D(dctx, dcv.width * 0.5, dcv.height * 0.56, 1.55, {
      facing: -1,
      waving: true,
      wavePhase: localT,
      rimSide: 'right', // flipped by facing:-1 so screen-left toward door is rim-lit!
      rimHex: '#FFF0C4',
      rimAlpha: 0.72,
      shadowAlpha: 0.52,
    });
    dtex.needsUpdate = true;

    // Zico near-centre stunned, cap falls off! (door left -> Zico dark side is screen-RIGHT!)
    zicoCard.mesh.position.set(0.02, 0.0, 0.05);
    zicoShadow.position.set(0.16, 0.006, 0.05); // stretched screen-right away from door
    zicoLight = { darkSide: 'right', shadowHex: '#101C2E', shadowAlpha: 0.34, keyHex: '#FFE7B8', keyAlpha: 0.24, rimHex: '#FFF0C4', rimAlpha: 0.42, shiftPx: -10 };
    zicoOpts = {
      ...zicoOpts,
      expr: 'surprised',
      capOn: false, // cap falls off in B11!
      mouthOpen: Math.max(rmsZ, 0.55),
      armL: { dx: -68, dy: -98 },
      armR: { dx: 68, dy: -98 },
    };

    // Falling cap arc
    const fallK = easeOutCubic(seg(localT, 0.25, 0.85));
    fallCapCard.position.set(lerp(0.02, 0.24, fallK), lerp(1.18, 0.14, fallK * fallK), 0.12);
    fallCapCard.rotation.z = lerp(-0.15, -1.15, fallK);

    // Leo near-right jaw on floor -> defeated side-eye
    leoCard.mesh.position.set(0.56, 0.0, 0.05);
    leoShadow.position.set(0.68, 0.006, 0.05);
    leoLight = { darkSide: 'right', shadowHex: '#101826', shadowAlpha: 0.40, keyHex: '#FFE7B8', keyAlpha: 0.20, rimHex: '#FFF0C4', rimAlpha: 0.32, shiftPx: -10 };
    leoOpts = {
      ...leoOpts,
      expression: localT < 1.6 ? 'stunned' : 'deadpan',
      mouthOpen: localT < 1.6 ? 0.82 : 0.08,
      headTilt: localT < 1.6 ? 0.06 : -0.05,
    };
  } else {
    // SHOT 12 (33.0–36.0): MCU = B1 framing SHARE + SEAMLESS LOOP
    singleBedCard.visible = true;
    const loopK = smooth(seg(localT, 2.1, 2.95)); // ease back to exact frame-0 pose!
    const flipCycle = (T * 1.45) % 1;
    const crouch = Math.sin(flipCycle * Math.PI * 2) * 0.04;
    zicoOpts = {
      ...zicoOpts,
      expr: 'surprised',
      holdBook: true,
      bookFlip: flipCycle,
      capOn: true, // cap back on for loop!
      capSlip: -0.18 + Math.sin(T * 2.1) * 0.05,
      capSlipY: 10,
      headTilt: -0.06,
      squashX: 1 + crouch,
      squashY: 1 - crouch,
      armL: { dx: -54, dy: -52 },
      armR: { dx: 62, dy: -52 },
    };
    // Leo points at camera, then blends back to B1 smug arms-crossed at t=36.0
    leoOpts = {
      ...leoOpts,
      expression: 'smug',
      headTilt: lerp(-0.04, 0.09, loopK),
      eyebrowRaise: 0.75,
      handOnChest: loopK,
      armL: { dx: lerp(-96, -38, loopK), dy: lerp(-92, -52, loopK) }, // point toward camera -> arms crossed
      armR: { dx: 36, dy: -50 },
    };
  }

  // Apply three.js lighting & backdrop state
  scene.background.set(bgHex);
  scene.fog.color.set(bgHex);
  farWallMat.color.set(bgHex);
  midWallMat.color.set(midColor);
  ambientLight.color.set(ambHex);
  ambientLight.intensity = ambInt;
  keyLight.color.set(keyHex);
  keyLight.intensity = keyInt;
  fillLight.color.set(fillHex);
  fillLight.intensity = fillInt;
  frontFill.intensity = frontInt;
  portholeGlow.material.opacity = portholeOp;
  renderer.toneMappingExposure = exp;
  flashEl.style.opacity = String(flashOp);

  // Redraw character cards on 12 fps cadence (or whenever time jumps)
  if (sT !== lastStep || rawT === 0) {
    lastStep = sT;
    if (zicoCard.mesh.visible) drawZicoFrame(zicoOpts, zicoLight);
    if (leoCard.mesh.visible) drawLeoFrame(leoOpts, leoLight);
  }

  // =========================================================================
  // UI OVERLAYS & WORD-POP CAPTIONS
  // =========================================================================

  // B1 Hook Text: FAKE DOCTOR. REAL SURGERY. (visible frame 0, word-pop 0.0–1.0s)
  if (shotIdx === 0 && T < 2.85) {
    hookEl.style.opacity = String(1 - smooth(seg(T, 2.55, 2.85)));
    const popStarts = [0.0, 0.18, 0.42, 0.65];
    for (let i = 0; i < 4; i++) {
      const k = easeOutBack(seg(T, popStarts[i], popStarts[i] + 0.18), 1.5);
      hwEls[i].style.transform = `scale(${lerp(0.84, 1.0, k).toFixed(4)})`;
    }
  } else {
    hookEl.style.opacity = '0';
  }

  // B2 Stamp: KOREA 1951
  if (shotIdx === 1 && T >= EV.b2_stamp) {
    const k = easeOutBack(seg(T, EV.b2_stamp, EV.b2_stamp + 0.18), 1.6);
    koreaStampEl.style.opacity = '1';
    koreaStampEl.style.transform = `rotate(-5deg) scale(${lerp(1.38, 1.0, k).toFixed(4)})`;
  } else {
    koreaStampEl.style.opacity = '0';
  }

  // Numbered Badges 1 / 2 / 3 (B3 6.2s, B4 9.2s, B6 15.2s)
  if (shotIdx === 2 && T >= EV.b3_badge1) {
    numBadgeEl.textContent = '1';
    const k = easeOutBack(seg(T, EV.b3_badge1, EV.b3_badge1 + 0.20), 1.7);
    numBadgeEl.style.opacity = '1';
    numBadgeEl.style.transform = `scale(${lerp(0.5, 1.0, k).toFixed(4)})`;
  } else if (shotIdx === 3 && T >= EV.b4_badge2) {
    numBadgeEl.textContent = '2';
    const k = easeOutBack(seg(T, EV.b4_badge2, EV.b4_badge2 + 0.20), 1.7);
    numBadgeEl.style.opacity = '1';
    numBadgeEl.style.transform = `scale(${lerp(0.5, 1.0, k).toFixed(4)})`;
  } else if (shotIdx === 5 && T >= EV.b6_badge3) {
    numBadgeEl.textContent = '3';
    const k = easeOutBack(seg(T, EV.b6_badge3, EV.b6_badge3 + 0.20), 1.7);
    numBadgeEl.style.opacity = '1';
    numBadgeEl.style.transform = `scale(${lerp(0.5, 1.0, k).toFixed(4)})`;
  } else {
    numBadgeEl.style.opacity = '0';
  }

  // B6 MINUTES BEFORE
  minutesEl.style.opacity = (shotIdx === 5 && T >= EV.b6_text)
    ? String(smooth(seg(T, EV.b6_text, EV.b6_text + 0.20)))
    : '0';

  // B8 NOT MY SON! speech bubble
  if (shotIdx === 7 && T >= EV.b8_bubble) {
    const k = easeOutBack(seg(T, EV.b8_bubble, EV.b8_bubble + 0.20), 1.8);
    bubbleEl.style.opacity = '1';
    bubbleEl.style.transform = `scale(${lerp(0.55, 1.0, k).toFixed(4)})`;
  } else {
    bubbleEl.style.opacity = '0';
  }

  // B9 DR JOSEPH CYR — THE REAL ONE
  if (shotIdx === 8 && T >= EV.b9_stamp) {
    const k = easeOutBack(seg(T, EV.b9_stamp, EV.b9_stamp + 0.18), 1.5);
    realDocEl.style.opacity = '1';
    realDocEl.style.transform = `scale(${lerp(1.22, 1.0, k).toFixed(4)})`;
  } else {
    realDocEl.style.opacity = '0';
  }

  // B11 NO CHARGES.
  if (shotIdx === 10 && T >= EV.b11_no_charges) {
    const k = easeOutBack(seg(T, EV.b11_no_charges, EV.b11_no_charges + 0.22), 1.6);
    payoffEl.style.opacity = '1';
    payoffEl.style.transform = `scale(${lerp(0.70, 1.0, k).toFixed(4)})`;
  } else {
    payoffEl.style.opacity = '0';
  }

  // B12 Send this to your fake-it friend. (fades cleanly before loop frame 36.0)
  if (shotIdx === 11 && T >= EV.b12_share_txt && T < 35.65) {
    const k = easeOutBack(seg(T, EV.b12_share_txt, EV.b12_share_txt + 0.20), 1.5);
    const fadeOut = 1 - smooth(seg(T, 35.35, 35.65));
    shareEl.style.opacity = String(fadeOut);
    shareEl.style.transform = `scale(${lerp(0.84, 1.0, k).toFixed(4)})`;
  } else {
    shareEl.style.opacity = '0';
  }

  // Word-pop lower-third captions (max 4 words on screen)
  for (const c of capEls) {
    const on = T >= c.t0 && T <= c.t1 + 0.14;
    c.el.style.display = on ? 'block' : 'none';
    if (on) {
      c.el.style.opacity = String(smooth(seg(T, c.t0, c.t0 + 0.06)) * (1 - smooth(seg(T, c.t1, c.t1 + 0.14))));
      for (const ws of c.wordSpans) {
        const spoken = T >= ws.t0;
        const popK = easeOutBack(seg(T, ws.t0, ws.t0 + 0.14));
        ws.el.style.opacity = spoken ? '1' : '0.32';
        ws.el.style.transform = `scale(${spoken ? lerp(0.86, 1.0, popK).toFixed(4) : '0.92'})`;
      }
    }
  }

  post.dof.focus = d;
  post.dof.aper = shotIdx === 7 ? 42 : shotIdx === 0 || shotIdx === 3 || shotIdx === 10 ? 58 : 48;
  post.dof.maxCoc = 4.2;
  post.bloom.strength = shotIdx === 10 ? 0.24 : 0.16;
  post.vig.uniforms.fade.value = 1.0;
  post.vig.uniforms.amt.value = shotIdx === 9 ? 0.24 : 0.16;
  post.vig.uniforms.warm.value = shotIdx === 6 || shotIdx === 10 ? 0.08 : 0.02;
  post.composer.render();
};

// ---------------------------------------------------------------------------
// Dedicated Cover / Thumbnail Renderer (window.renderCover)
// Chibi Zico shocked, oversized surgeon cap slipping, giant textbook,
// Leo side-eye, 3 words max: FAKE DOCTOR?!
// ---------------------------------------------------------------------------
window.renderCover = function () {
  window.render(0.5);
  hookEl.style.opacity = '0';
  numBadgeEl.style.opacity = '0';
  koreaStampEl.style.opacity = '0';
  minutesEl.style.opacity = '0';
  bubbleEl.style.opacity = '0';
  realDocEl.style.opacity = '0';
  payoffEl.style.opacity = '0';
  shareEl.style.opacity = '0';
  for (const c of capEls) c.el.style.display = 'none';
  coverTitleEl.style.opacity = '1';

  singleBedCard.visible = false;
  lampPivot.position.set(0, 2.55, -0.95);
  lampPivot.rotation.z = -0.10;
  lampGlow.material.opacity = 0.62;
  lampCone.material.opacity = 0.20;

  zicoCard.mesh.position.set(-0.24, 0.02, 0.18);
  leoCard.mesh.position.set(0.36, 0.0, -0.08);

  drawZicoFrame({
    expr: 'surprised',
    mouthOpen: 0.85,
    blink: 0,
    capOn: true,
    capSlip: -0.24,
    capSlipY: 16,
    holdBook: true,
    bookFlip: 0.35,
    scale: 2.55,
    headTilt: -0.07,
    badge: '!',
    armL: { dx: -62, dy: -58 },
    armR: { dx: 66, dy: -58 },
  }, { darkSide: 'left', shadowHex: '#0E1B2C', shadowAlpha: 0.28, keyHex: '#FFD98A', keyAlpha: 0.22, rimHex: '#FFE3A3', rimAlpha: 0.45, shiftPx: 6 });

  drawLeoFrame({
    expression: 'smug',
    eyebrowRaise: 0.85,
    headTilt: 0.10,
    handOnChest: 1.0,
    scale: 2.35,
  }, { darkSide: 'right', shadowHex: '#101826', shadowAlpha: 0.34, keyHex: '#FFD98A', keyAlpha: 0.16, rimHex: '#FFE3A3', rimAlpha: 0.32, shiftPx: -6 });

  camera.fov = 28;
  camera.position.set(0.0, 0.66, 3.65);
  camera.lookAt(0.0, 0.64, 0.0);
  camera.updateProjectionMatrix();

  post.dof.focus = 3.65;
  post.dof.aper = 50;
  post.dof.maxCoc = 3.0;
  post.bloom.strength = 0.22;
  post.composer.render();
};

window.render(0);
window.READY = true;
