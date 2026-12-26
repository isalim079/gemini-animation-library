// MindFable — "Which Glass Has More Water?" · 983_27-dec-26_which_glass_has_more_water
// three.js r170 · 2D Lit Paper Diorama · 1080x1920 · 60 fps · 15.00 s seamless loop
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const DUR = TL.duration;
const W = 1080;
const H = 1920;
const FPS = 60;

window.DUR = DUR;
await document.fonts.load('900 60px Nunito');
await document.fonts.load('800 42px Nunito');

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutBack = (k) => {
  const x = clamp(k) - 1;
  const c1 = 1.70158;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};
const step12 = (T) => Math.floor(T * 12 + 1e-6) / 12;
const srgbHex = (h) => new THREE.Color(h);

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
// Renderer & Post-Processing (NeutralToneMapping ONLY — preserves Zico gold!)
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
scene.background = srgbHex('#10141C');
scene.fog = new THREE.FogExp2('#182030', 0.025);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Matte Paper Textures & Lit-Card Shader (STYLE_SHEET §14.4)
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
  const { cv, ctx, tex } = canvasTex(512, 512);
  const img = ctx.createImageData(512, 512);
  const r = mulberry32(983);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 244 + (r() - 0.5) * 22 + (r() < 0.02 ? -10 : 0);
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

function paperMat(hex, rep = 2, rough = 0.90) {
  const t = grainTex.clone();
  t.repeat.set(rep, rep);
  t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color: srgbHex(hex), map: t, roughness: rough, metalness: 0 });
}

const cardMats = [];
function cardMaterial(tex, opts = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex },
      tint: { value: new THREE.Color(1, 1, 1) },
      gain: { value: 0.94 },
      rimCol: { value: new THREE.Color('#FFE6B8') },
      rimAmt: { value: 0.26 },
      rimDir: { value: new THREE.Vector2(-1, 0.35) },
      texel: { value: 1 / 1024 },
      rimW: { value: 6 },
      cut: { value: opts.cut ?? 0.15 },
      emissive: { value: opts.emissive ?? 0 },
      opacity: { value: opts.opacity ?? 1.0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D map;
      uniform vec3 tint, rimCol;
      uniform float gain, rimAmt, texel, rimW, cut, emissive, opacity;
      uniform vec2 rimDir;
      void main() {
        vec4 a = texture2D(map, vUv);
        if (a.a < cut) discard;
        vec3 col = a.rgb * tint * gain;
        float edge = a.a * (1.0 - texture2D(map, vUv + rimDir * texel * rimW).a);
        edge = max(edge, a.a * (1.0 - texture2D(map, vUv + rimDir * texel * rimW * 0.5).a));
        col += rimCol * rimAmt * edge;
        col = min(col, a.rgb * 1.24 + emissive);
        gl_FragColor = vec4(col, a.a * opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: opts.depthWrite ?? true,
    side: THREE.DoubleSide,
  });
  cardMats.push(m);
  return m;
}

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.15, depthWrite = true } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h * 0.5, 0);
  const m = cardMaterial(tex, { cut, depthWrite });
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = castShadow;
  if (castShadow) {
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
      alphaTest: 0.45,
    });
  }
  return mesh;
}

// ---------------------------------------------------------------------------
// Lit Paper Diorama Set (L0 Backdrop, L2 Studio Room + Wainscot + Lamp + Table)
// ---------------------------------------------------------------------------
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), paperMat('#263043', 4, 0.92));
backWall.position.set(0, 1.4, -2.0);
backWall.receiveShadow = true;
scene.add(backWall);

const wainscot = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 0.08), paperMat('#3A2E24', 3, 0.90));
wainscot.position.set(0, 0.25, -1.92);
wainscot.receiveShadow = true;
scene.add(wainscot);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), paperMat('#182030', 4, 0.92));
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, -0.35, 0);
floor.receiveShadow = true;
scene.add(floor);

// Hanging Matte Paper Studio Lamp (warm overhead pool)
const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.4, 8), paperMat('#151820', 1));
lampCord.position.set(0, 2.35, 0.05);
scene.add(lampCord);

const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 18, 1, true), paperMat('#BFA98A', 1, 0.88));
lampShade.position.set(0, 1.68, 0.05);
scene.add(lampShade);

// Matte Paper Lab Table Slab (in front of Zico & Leo, holds the glasses & measuring cups!)
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.075, 0.62), paperMat('#BFA98A', 2, 0.88));
tableTop.position.set(0, 0.44, 0.22);
tableTop.receiveShadow = true;
tableTop.castShadow = true;
scene.add(tableTop);

const tableApron = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.50, 0.52), paperMat('#6E5846', 2, 0.91));
tableApron.position.set(0, 0.16, 0.20);
tableApron.receiveShadow = true;
scene.add(tableApron);

// ---------------------------------------------------------------------------
// Lighting Rig (Mandatory Front Fill for Cards + Motivated Overhead Warm Key!)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight('#C9CFD8', '#182030', 0.85);
scene.add(hemi);

const key = new THREE.DirectionalLight('#FFF1C9', 1.85);
key.position.set(1.6, 3.2, 2.4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.bias = -0.0005;
scene.add(key);

const frontFill = new THREE.DirectionalLight('#EFE9DD', 0.92);
frontFill.position.set(0, 1.2, 4.0);
scene.add(frontFill);

const rimLight = new THREE.DirectionalLight('#7FA38A', 0.45);
rimLight.position.set(-2.0, 2.2, -1.2);
scene.add(rimLight);

const ideaLight = new THREE.PointLight('#FFF1C9', 0.0, 4.5, 1.6);
ideaLight.position.set(0, 1.1, 0.65);
scene.add(ideaLight);

// ---------------------------------------------------------------------------
// L3 Action Plane: Zico (Left-Center Host) & Leo (Right-Center Contestant)
// ---------------------------------------------------------------------------
const zicoBuf = canvasTex(768, 1024);
const zicoCard = cardMesh(zicoBuf.tex, 0.88, 1.18, { pivotBottom: true, castShadow: true });
zicoCard.position.set(-0.36, 0.34, -0.18);
scene.add(zicoCard);

const leoBuf = canvasTex(768, 1024);
const leoCard = cardMesh(leoBuf.tex, 0.88, 1.18, { pivotBottom: true, castShadow: true });
leoCard.position.set(0.38, 0.34, -0.18);
scene.add(leoCard);

// ---------------------------------------------------------------------------
// L3 Action Plane: 2D Ink-Outlined Glasses, Water Streams & Measuring Cups Card
// Honest geometry: Tall (w=88, h=256 => 22,528 px^2) == Short (w=176, h=128 => 22,528 px^2)
// Measuring Cups: Both identical (w=128, filled h=176 => 22,528 px^2 == 200 mL line!)
// ---------------------------------------------------------------------------
const propsBuf = canvasTex(1024, 768);
const propsCard = cardMesh(propsBuf.tex, 0.94, 0.70, { pivotBottom: true, castShadow: false, depthWrite: false, cut: 0.04 });
propsCard.position.set(0, 0.455, 0.28);
scene.add(propsCard);

function drawGlass2D(ctx, cx, baseY, w, h, waterFrac, waterMaxH, opts = {}) {
  const { tilt = 0, liftY = 0, shiftX = 0, alpha = 1, tapPulse = 0 } = opts;
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx + shiftX, baseY - liftY);
  const sTap = 1 + tapPulse * 0.05;
  ctx.scale(sTap, sTap);
  ctx.rotate(tilt);

  const halfW = w / 2;
  const wall = 6;
  const iw = w - wall * 2;
  const waterH = Math.max(0, waterFrac * waterMaxH);

  // Soft contact shadow on tabletop (fades when lifted)
  if (liftY < 40) {
    ctx.fillStyle = `rgba(21, 24, 32, ${(1 - liftY / 40) * 0.24})`;
    ctx.beginPath();
    ctx.ellipse(0, 6, halfW + 10, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Translucent glass back tint
  ctx.fillStyle = 'rgba(225, 242, 248, 0.34)';
  ctx.beginPath();
  ctx.roundRect(-halfW, -h, w, h, [4, 4, 12, 12]);
  ctx.fill();

  // Water body (honest rectangular area + curved meniscus!)
  if (waterH > 1) {
    const wy = -waterH - 6;
    const grad = ctx.createLinearGradient(0, wy, 0, -6);
    grad.addColorStop(0, '#4CC2BC');
    grad.addColorStop(1, '#238480');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-iw / 2, wy, iw, waterH, [2, 2, 8, 8]);
    ctx.fill();

    // Bright surface meniscus ellipse
    ctx.fillStyle = '#89E3DE';
    ctx.beginPath();
    ctx.ellipse(0, wy, iw / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E6E6B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Crisp glass specular streak (matte 2D cartoon highlight)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.roundRect(-halfW + 10, -h + 14, 9, h - 28, 4);
  ctx.fill();

  // Thick comic ink outline matching Zico (#2B2B2B)
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(-halfW, -h, w, h, [4, 4, 12, 12]);
  ctx.stroke();

  // Top rim ellipse
  ctx.beginPath();
  ctx.ellipse(0, -h, halfW, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(240, 250, 255, 0.35)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMeasuringCup2D(ctx, cx, baseY, waterFrac, opts = {}) {
  const { alpha = 1, glow = 0 } = opts;
  if (alpha <= 0.01) return;
  const w = 140;
  const h = 236;
  const halfW = w / 2;
  const iw = 128; // inner width
  const waterMaxH = 176; // 128 * 176 = 22,528 px^2 == EXACT SAME AREA as both glasses!
  const waterH = Math.max(0, waterFrac * waterMaxH);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, baseY);

  // Ground shadow
  ctx.fillStyle = 'rgba(21, 24, 32, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 6, halfW + 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Handle on outer right
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(halfW - 2, -h * 0.55, 26, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  // Glass body
  ctx.fillStyle = 'rgba(235, 246, 250, 0.42)';
  ctx.beginPath();
  ctx.roundRect(-halfW, -h, w, h, [4, 4, 14, 14]);
  ctx.fill();

  // Water fill
  if (waterH > 1) {
    const wy = -waterH - 6;
    const grad = ctx.createLinearGradient(0, wy, 0, -6);
    grad.addColorStop(0, '#4CC2BC');
    grad.addColorStop(1, '#238480');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-iw / 2, wy, iw, waterH, [2, 2, 10, 10]);
    ctx.fill();

    ctx.fillStyle = '#89E3DE';
    ctx.beginPath();
    ctx.ellipse(0, wy, iw / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Calibrated measurement ticks (50, 100, 150, 200 mL)
  ctx.font = '900 18px Nunito, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 1; i <= 4; i++) {
    const ty = -6 - (waterMaxH * i) / 4;
    const isTarget = i === 4;
    ctx.strokeStyle = isTarget && glow > 0.1 ? '#FFC400' : '#2B2B2B';
    ctx.lineWidth = isTarget ? 4.5 : 3;
    ctx.beginPath();
    ctx.moveTo(-halfW + 10, ty);
    ctx.lineTo(-halfW + (isTarget ? 40 : 28), ty);
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.fillStyle = isTarget && glow > 0.1 ? '#FFC400' : '#2B2B2B';
      ctx.fillText(`${i * 50}`, -halfW + 44, ty);
    }
  }

  // Ink outline
  ctx.strokeStyle = glow > 0.1 ? '#2B2B2B' : '#2B2B2B';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.roundRect(-halfW, -h, w, h, [4, 4, 14, 14]);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -h, halfW, 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Golden confirmation glow ring when equal level reached!
  if (glow > 0.05) {
    ctx.strokeStyle = `rgba(255, 196, 0, ${glow})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-halfW - 10, -6 - waterMaxH);
    ctx.lineTo(halfW + 10, -6 - waterMaxH);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWaterStream(ctx, x0, y0, x1, y1, progress, t) {
  if (progress <= 0.02 || progress >= 0.98) return;
  const alpha = Math.sin(progress * Math.PI);
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha * 2.2);
  const mx = (x0 + x1) * 0.5 + Math.sin(t * 24) * 4;
  const my = y0 + (y1 - y0) * 0.25;
  ctx.strokeStyle = '#4CC2BC';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();

  ctx.strokeStyle = '#A8F0EC';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0 - 2, y0);
  ctx.quadraticCurveTo(mx - 2, my, x1 - 2, y1);
  ctx.stroke();

  // Animated splash droplets at cup surface
  for (let i = 0; i < 4; i++) {
    const a = t * 18 + i * 1.7;
    const dx = Math.cos(a) * (10 + (i % 2) * 8);
    const dy = -Math.abs(Math.sin(a * 1.3)) * 18;
    ctx.fillStyle = '#89E3DE';
    ctx.beginPath();
    ctx.arc(x1 + dx, y1 + dy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderProps(t) {
  const ctx = propsBuf.ctx;
  ctx.clearRect(0, 0, 1024, 768);
  const baseY = 710;

  // Seamless reset factor in Scene 6 (13.5..15.0s -> smoothly returns to exact t=0 state!)
  const resetU = smooth(seg(t, 13.55, 14.85));

  // Measuring cups appear in Scene 4 (7.0..7.5s), stay through Scene 5, exit in Scene 6
  const cupEnter = smooth(seg(t, 7.00, 7.45));
  const cupAlpha = cupEnter * (1 - smooth(seg(t, 13.55, 14.15)));
  const cupSlideY = (1 - cupEnter) * 90 + smooth(seg(t, 13.55, 14.15)) * 90;

  // Pour 1 (Tall glass -> Cup 1): 7.50..8.95s
  const p1 = smooth(seg(t, 7.50, 8.95));
  const lift1 = Math.sin(clamp(seg(t, 7.35, 9.10)) * Math.PI);
  // Pour 2 (Short glass -> Cup 2): 9.10..10.55s
  const p2 = smooth(seg(t, 9.10, 10.55));
  const lift2 = Math.sin(clamp(seg(t, 8.95, 10.70)) * Math.PI);

  // Water fractions (reset smoothly in Scene 6 back to 1.0 so frame 0 == frame 900!)
  const tallFrac = t < 13.5 ? (1 - p1) : lerp(0, 1, resetU);
  const shortFrac = t < 13.5 ? (1 - p2) : lerp(0, 1, resetU);
  const cup1Frac = p1 * (1 - resetU);
  const cup2Frac = p2 * (1 - resetU);

  // Glass positions: in Scene 4-5 glasses step back/side slightly to make room for measuring cups
  const glassSpread = cupAlpha * 145;
  const tallX = 350 - glassSpread;
  const shortX = 670 + glassSpread;

  // Subtle glass tap pulses in Scene 1 (0.18s & 0.52s)
  const tap1 = Math.exp(-Math.pow((t - 0.22) / 0.08, 2));
  const tap2 = Math.exp(-Math.pow((t - 0.56) / 0.08, 2));

  // Draw Tall Narrow Glass (left: w=100 outer / 88 inner, waterMaxH=256)
  drawGlass2D(ctx, tallX, baseY, 100, 310, tallFrac, 256, {
    liftY: lift1 * 185,
    shiftX: lift1 * 125,
    tilt: lift1 * 1.15,
    tapPulse: tap1,
  });

  // Draw Short Wide Glass (right: w=188 outer / 176 inner, waterMaxH=128 -> EXACT SAME AREA!)
  drawGlass2D(ctx, shortX, baseY, 188, 185, shortFrac, 128, {
    liftY: lift2 * 185,
    shiftX: -lift2 * 125,
    tilt: -lift2 * 1.12,
    tapPulse: tap2,
  });

  // Draw Two Identical Measuring Cups in front center
  const glow1 = smooth(seg(t, 8.95, 9.25)) * (1 - resetU);
  const glow2 = smooth(seg(t, 10.55, 10.85)) * (1 - resetU);
  if (cupAlpha > 0.01) {
    drawMeasuringCup2D(ctx, 370, baseY + cupSlideY, cup1Frac, { alpha: cupAlpha, glow: glow1 });
    drawMeasuringCup2D(ctx, 654, baseY + cupSlideY, cup2Frac, { alpha: cupAlpha, glow: glow2 });
  }

  // Animated Water Pouring Streams
  if (p1 > 0.02 && p1 < 0.98) {
    const cupSurfaceY = baseY - 6 - cup1Frac * 176;
    drawWaterStream(ctx, 355, baseY - 260, 370, cupSurfaceY, p1, t);
  }
  if (p2 > 0.02 && p2 < 0.98) {
    const cupSurfaceY = baseY - 6 - cup2Frac * 176;
    drawWaterStream(ctx, 668, baseY - 250, 654, cupSurfaceY, p2, t);
  }

  // Glowing Gold Equality Line connecting BOTH 200 mL levels (10.65..13.55s)
  const eqAlpha = smooth(seg(t, 10.65, 10.95)) * (1 - smooth(seg(t, 13.50, 13.95)));
  if (eqAlpha > 0.01) {
    const eqY = baseY - 6 - 176;
    ctx.save();
    ctx.globalAlpha = eqAlpha;
    ctx.strokeStyle = '#FFC400';
    ctx.lineWidth = 7;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(300, eqY);
    ctx.lineTo(724, eqY);
    ctx.stroke();
    ctx.setLineDash([]);

    // "=" badge centered between both cups
    ctx.fillStyle = '#FFC400';
    ctx.strokeStyle = '#151820';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(512, eqY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#151820';
    ctx.font = '900 44px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('=', 512, eqY + 2);
    ctx.restore();
  }

  propsBuf.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Character 12 fps Pose Animation (Zico & Leo) — exact loop at t=0 == t=15!
// ---------------------------------------------------------------------------
let lastPoseT = -1;
function renderCharacters(t) {
  const qt = step12(t);
  if (qt === lastPoseT) return;
  lastPoseT = qt;

  const fIdx = Math.min(TL.frames - 1, Math.floor(t * FPS));
  const zMouth = TL.rms.zico[fIdx] || 0;
  const lMouth = TL.rms.leo[fIdx] || 0;

  // Periodic loop-safe idle breath (2*PI*k/DUR so t=0 and t=15 match!)
  const zBob = Math.sin((qt / DUR) * Math.PI * 10) * 3.5;
  const lBob = Math.sin((qt / DUR) * Math.PI * 10 + 1.2) * 3.0;
  const zBlink = (qt > 1.8 && qt < 1.94) || (qt > 10.2 && qt < 10.34) ? 1 : 0;
  const lBlink = (qt > 5.2 && qt < 5.34) || (qt > 14.2 && qt < 14.34) ? 1 : 0;

  // Zico acting per scene
  let zExpr = 'curious';
  let zBadge = null;
  let zArmR = { dx: 68, dy: -96 };
  let zArmL = { dx: -56, dy: -66 };
  let zTilt = 0;
  if (t < 2.5) {
    zExpr = 'curious';
    zBadge = t < 1.8 ? '?' : null;
    zArmR = { dx: 72, dy: -102 };
  } else if (t < 7.0) {
    zExpr = 'happy';
    zArmR = { dx: 64, dy: -82 };
  } else if (t < 11.0) {
    zExpr = 'confident';
    zArmR = { dx: 76, dy: -108 };
    zTilt = 0.04;
  } else if (t < 13.5) {
    zExpr = 'excited';
    zBadge = t > 11.0 && t < 12.2 ? '!' : null;
    zArmR = { dx: 78, dy: -116 };
    zTilt = -0.04;
  } else {
    // Seamless ease back to frame 0 pose
    const u = smooth(seg(t, 13.5, 14.9));
    zExpr = u > 0.5 ? 'curious' : 'happy';
    zArmR = { dx: lerp(78, 72, u), dy: lerp(-116, -102, u) };
    zTilt = lerp(-0.04, 0, u);
  }

  zicoBuf.ctx.clearRect(0, 0, 768, 1024);
  window.MindFableZico.drawZico(zicoBuf.ctx, {
    x: 384,
    y: 860,
    scale: 2.85,
    expr: zExpr,
    mouthOpen: zMouth,
    armL: zArmL,
    armR: zArmR,
    bob: zBob,
    headTilt: zTilt,
    blink: zBlink,
    badge: zBadge,
    lookX: 3,
    lookY: t > 4 && t < 11 ? 4 : 0,
    backpack: false,
  });
  zicoBuf.tex.needsUpdate = true;

  // Leo acting per scene (facing left toward table & Zico)
  let lExpr = 'hopeful';
  let lBrow = 0;
  let lSweat = 0;
  let lArmL = null;
  let lSquash = 1.0;
  let lTilt = 0;
  if (t < 2.5) {
    lExpr = 'hopeful';
  } else if (t < 4.0) {
    // Confidently points at the tall glass!
    lExpr = 'hopeful';
    lBrow = 0.35;
    lArmL = { dx: -95, dy: -18 };
    lTilt = -0.05;
  } else if (t < 11.0) {
    lExpr = 'neutral';
    lTilt = 0.03;
  } else if (t < 13.5) {
    // Surprised reaction on reveal + "Again?"
    const boingU = seg(t, 12.50, 12.85);
    lExpr = t > 11.4 ? 'shock' : 'awe';
    lBrow = 1.0;
    lSweat = t > 11.8 && t < 13.3 ? 1 : 0;
    lSquash = 1 + Math.sin(boingU * Math.PI * 2) * 0.08 * (1 - boingU);
    lTilt = 0.06;
  } else {
    // Eagerly gestures toward glasses & resets seamlessly to frame 0
    const u = smooth(seg(t, 13.5, 14.9));
    lExpr = 'hopeful';
    lArmL = u < 0.7 ? { dx: lerp(-88, -50, u), dy: lerp(-12, 30, u) } : null;
    lTilt = lerp(0.05, 0, u);
  }

  leoBuf.ctx.clearRect(0, 0, 768, 1024);
  window.MindFableLeo.drawLeo(leoBuf.ctx, {
    x: 384,
    y: 460 + lBob,
    scale: 2.75,
    facing: -1,
    expression: lExpr,
    eyebrowRaise: lBrow,
    mouthOpen: lMouth,
    headTilt: lTilt,
    squash: lSquash,
    eyeLookX: t > 11.5 && t < 13.4 ? Math.sin(t * 9) * 3 : -2,
    sweat: lSweat,
    blink: lBlink,
    armL: lArmL,
    showLegs: true,
  });
  leoBuf.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Camera Solver (1:1 Numeric Keys from scene.json + Subtle Seeded Breath)
// ---------------------------------------------------------------------------
function evalCamera(t) {
  const s = SC.shots.find((v) => t >= v.t0 && t < v.t1) || SC.shots[SC.shots.length - 1];
  const k0 = s.keys[0];
  const k1 = s.keys[s.keys.length - 1];
  const u = smooth(seg(t, k0.t, k1.t));
  const px = lerp(k0.pos[0], k1.pos[0], u);
  const py = lerp(k0.pos[1], k1.pos[1], u);
  const pz = lerp(k0.pos[2], k1.pos[2], u);
  const tx = lerp(k0.target[0], k1.target[0], u);
  const ty = lerp(k0.target[1], k1.target[1], u);
  const tz = lerp(k0.target[2], k1.target[2], u);
  const fov = lerp(k0.fov, k1.fov, u);
  const focus = lerp(k0.focus, k1.focus, u);
  const aper = lerp(k0.aper, k1.aper, u);

  // Seamless periodic breath (sin(0) == sin(2*PI*k) == 0!)
  const bx = Math.sin((t / DUR) * Math.PI * 4) * 0.004;
  const by = Math.sin((t / DUR) * Math.PI * 6) * 0.003;

  camera.fov = fov;
  camera.position.set(px + bx, py + by, pz);
  camera.lookAt(tx, ty, tz);
  camera.updateProjectionMatrix();
  post.dof.focus = focus;
  post.dof.aper = aper * 0.45;
  post.dof.maxCoc = 8;
}

// ---------------------------------------------------------------------------
// DOM Overlays: Frame-0 Hook Header, 3-2-1 Countdown, Proof Pill & Captions
// ---------------------------------------------------------------------------
const capsEl = document.getElementById('caps');
capsEl.innerHTML = `
  <div class="hook" id="hookEl">
    <span class="l">WHICH GLASS</span>
    <span class="l">HAS <span class="k">MORE?</span></span>
    <span class="sub-pill">PIAGET · 1952</span>
  </div>
  <div class="countdown-ring" id="cdEl">3</div>
  <div class="proof-pill" id="proofEl">SAME WATER · 200 mL</div>
  <div class="cap" id="capEl"></div>
`;
const hookEl = document.getElementById('hookEl');
const cdEl = document.getElementById('cdEl');
const proofEl = document.getElementById('proofEl');
const capEl = document.getElementById('capEl');

function updateUI(t) {
  // Hook header visible at frame 0, fades gently during Scene 4 reveal, returns seamlessly at t=15!
  const hideHook = smooth(seg(t, 6.9, 7.25)) * (1 - smooth(seg(t, 13.8, 14.6)));
  hookEl.style.opacity = String(1 - hideHook);

  // Scene 3 Countdown: 3... 2... 1... (4.0..7.0s)
  if (t >= 4.0 && t < 7.0) {
    const n = 3 - Math.floor(t - 4.0);
    const sub = (t - 4.0) % 1.0;
    const pop = easeOutBack(seg(sub, 0, 0.22));
    cdEl.textContent = String(n);
    cdEl.style.opacity = '1';
    cdEl.style.transform = `translateX(-50%) scale(${0.8 + 0.2 * pop})`;
  } else {
    cdEl.style.opacity = '0';
  }

  // Scene 4–5 Proof Pill: SAME WATER · 200 mL (10.65..13.50s)
  const pAlpha = smooth(seg(t, 10.65, 10.95)) * (1 - smooth(seg(t, 13.45, 13.85)));
  proofEl.style.opacity = String(pAlpha);
  proofEl.style.transform = `translateX(-50%) scale(${0.86 + 0.14 * easeOutBack(seg(t, 10.65, 11.0))})`;

  // Timed word-pop captions (y=1365 safe band)
  const active = TL.captions.find((c) => t >= c.t0 - 0.04 && t <= c.t1);
  if (!active) {
    capEl.innerHTML = '';
    return;
  }
  const spans = active.words.map((w) => {
    const u = seg(t, w.t0, w.t0 + 0.14);
    const sc = t < w.t0 ? 0.88 : (u < 0.5 ? lerp(0.88, 1.06, u * 2) : lerp(1.06, 1.0, (u - 0.5) * 2));
    const hot = w.k && t >= w.t0;
    return `<span class="w${hot ? ' k' : ''}" style="transform:scale(${sc.toFixed(3)})">${w.w}</span>`;
  });
  capEl.innerHTML = `<span class="line">${spans.join('')}</span>`;
}

// ---------------------------------------------------------------------------
// Deterministic Render Entrypoint (window.render(t) & window.renderCover())
// ---------------------------------------------------------------------------
window.render = function render(tRaw) {
  const t = ((tRaw % DUR) + DUR) % DUR;
  // Light shifts: REVELATION warm idea light on equal-level proof (10.65..13.55s)
  const revU = smooth(seg(t, 10.65, 11.20)) * (1 - smooth(seg(t, 13.50, 14.30)));
  ideaLight.intensity = revU * 3.2;
  renderer.toneMappingExposure = 1.02 + revU * 0.10;

  evalCamera(t);
  renderCharacters(t);
  renderProps(t);
  updateUI(t);
  post.composer.render();
};

window.renderCover = function renderCover() {
  window.render(0.0);
  capEl.innerHTML = '';
};

window.render(0.0);
window.READY = true;
