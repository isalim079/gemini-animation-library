// MindFable Long Pilot — "5 Brain Tests You Can Do Right Now (Don't Lose the Hoodie)"
// 984_23-dec-26_five_brain_tests · 1920x1080 · 30 fps · three.js r170 · 2D Lit Paper Diorama
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const EV = TL.events;
const SCENES = TL.scenes;
const DUR = TL.duration;
const W = 1920;
const H = 1080;
const FPS = TL.fps || 30;

window.DUR = DUR;
window.FPS = FPS;
await document.fonts.load('900 52px Nunito');
await document.fonts.load('800 36px Nunito');

// ---------------------------------------------------------------------------
// Deterministic Math & Easing
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutExpo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
const easeOutBack = (k) => {
  const x = clamp(k) - 1;
  const c1 = 1.70158;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};
const step15 = (T) => Math.floor(T * 15 + 1e-6) / 15;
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

function lerpHex(hexA, hexB, k) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(lerp(ar, br, k));
  const g = Math.round(lerp(ag, bg, k));
  const bl = Math.round(lerp(ab, bb, k));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

// ---------------------------------------------------------------------------
// Renderer & Post-Processing (NeutralToneMapping, 1920x1080, pixelRatio 1)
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
scene.background = srgbHex('#182030');
scene.fog = new THREE.FogExp2('#182030', 0.022);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Matte Paper Textures & Lit-Card Shader (copied from MindFable 985/995)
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
  const r = mulberry32(984);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 244 + (r() - 0.5) * 20 + (r() < 0.02 ? -10 : 0);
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

function paperMat(hex, rep = 2, rough = 0.92) {
  const t = grainTex.clone();
  t.repeat.set(rep, rep);
  t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color: srgbHex(hex), map: t, roughness: rough, metalness: 0 });
}

function radialTex(inner, outer, size = 256) {
  const { ctx, tex } = canvasTex(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  tex.needsUpdate = true;
  return tex;
}

const cardMats = [];
function cardMaterial(tex, opts = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex },
      tint: { value: new THREE.Color(1, 1, 1) },
      gain: { value: 0.95 },
      rimCol: { value: new THREE.Color('#FFE6B8') },
      rimAmt: { value: opts.rimAmt ?? 0.28 },
      rimDir: { value: new THREE.Vector2(-1, 0.35) },
      texel: { value: 1 / 1024 },
      rimW: { value: 6 },
      cut: { value: opts.cut ?? 0.2 },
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

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.2, depthWrite = true, rimAmt = 0.28 } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(g, cardMaterial(tex, { cut, depthWrite, rimAmt }));
  if (castShadow) {
    mesh.castShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
      alphaTest: 0.45,
    });
  }
  return mesh;
}

// ---------------------------------------------------------------------------
// Lighting Rig — Warm Window Key LEFT, Cool Fill RIGHT, Front Fill Mandatory
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.72);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xffffff, 2.15);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -4.0, right: 4.0, top: 3.5, bottom: -2.0, near: 0.5, far: 20 });
scene.add(key, key.target);

const fill = new THREE.DirectionalLight(0xffffff, 0.68);
scene.add(fill, fill.target);

const rim = new THREE.DirectionalLight(0xffffff, 0.95);
scene.add(rim, rim.target);

const front = new THREE.DirectionalLight(0xffffff, 0.52);
scene.add(front, front.target);

const lampLight = new THREE.PointLight('#FFD49A', 4.6, 0, 2);
lampLight.position.set(-2.35, 1.38, -0.8);
scene.add(lampLight);

// ---------------------------------------------------------------------------
// 2D Multiplane Paper Diorama Room Set (L0..L4)
// ---------------------------------------------------------------------------
// L0 Backdrop (Twilight Sky through left window)
const skyTex = (() => {
  const { ctx, tex } = canvasTex(256, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#1B2840');
  g.addColorStop(0.65, '#334866');
  g.addColorStop(1, '#7D6A58');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  tex.needsUpdate = true;
  return tex;
})();
const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: skyTex }));
skyPlane.position.set(0, 1.6, -5.5);
scene.add(skyPlane);

// L1 Far Set — Gorilla Silhouette Card for S09 Rematch Tease!
const gorillaC = canvasTex(384, 384);
(() => {
  const ctx = gorillaC.ctx;
  ctx.clearRect(0, 0, 384, 384);
  ctx.fillStyle = '#141924';
  ctx.beginPath();
  // Iconic broad gorilla silhouette walking right
  ctx.ellipse(190, 185, 62, 58, -0.2, 0, Math.PI * 2); // torso
  ctx.arc(245, 130, 34, 0, Math.PI * 2);               // head
  ctx.roundRect(225, 195, 32, 120, 16);                // front arm
  ctx.roundRect(145, 225, 34, 92, 16);                 // back leg
  ctx.roundRect(185, 228, 32, 88, 16);                 // front leg
  ctx.fill();
  gorillaC.tex.needsUpdate = true;
})();
const gorillaCard = new THREE.Mesh(
  new THREE.PlaneGeometry(1.15, 1.15),
  new THREE.MeshBasicMaterial({ map: gorillaC.tex, transparent: true, opacity: 0.72 }),
);
gorillaCard.position.set(-4.2, 1.35, -3.4);
gorillaCard.visible = false;
scene.add(gorillaCard);

// L2 Mid Set — Warm Matte Slate Wall, Wood Wainscot, Window Frame, Shelf, Practical Lamp
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), paperMat('#3A2E24', 4, 0.94));
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, 0, 0);
floor.receiveShadow = true;
scene.add(floor);

// Back wall with a window cut-out on screen-left (built from 3 clean paper panels)
const wallMat = paperMat('#263043', 3, 0.92);
const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 5.5), wallMat);
wallRight.position.set(2.3, 2.5, -2.0);
wallRight.receiveShadow = true;
scene.add(wallRight);

const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.5), wallMat);
wallLeft.position.set(-5.3, 2.5, -2.0);
wallLeft.receiveShadow = true;
scene.add(wallLeft);

const wallTop = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), wallMat);
wallTop.position.set(-3.0, 4.3, -2.0);
wallTop.receiveShadow = true;
scene.add(wallTop);

const wallBot = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), wallMat);
wallBot.position.set(-3.0, 0.65, -2.0);
wallBot.receiveShadow = true;
scene.add(wallBot);

// Wainscot strip along bottom of back wall
const wainscot = new THREE.Mesh(new THREE.BoxGeometry(14, 0.82, 0.08), paperMat('#3A2E24', 3, 0.90));
wainscot.position.set(0, 0.41, -1.94);
wainscot.receiveShadow = true;
scene.add(wainscot);

// Window mullions & sill on left (motivates warm key light from screen-left!)
const trimMat = paperMat('#6E5846', 1, 0.88);
const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.09, 0.18), trimMat);
winSill.position.set(-3.0, 1.32, -1.92);
scene.add(winSill);
const winMullV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.15, 0.08), trimMat);
winMullV.position.set(-3.0, 2.38, -1.95);
scene.add(winMullV);
const winMullH = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 0.08), trimMat);
winMullH.position.set(-3.0, 2.38, -1.95);
scene.add(winMullH);

// Warm window glow shaft (soft additive plane)
const beamTex = radialTex('rgba(255,232,188,0.22)', 'rgba(255,232,188,0)');
const winBeam = new THREE.Mesh(
  new THREE.PlaneGeometry(4.2, 3.6),
  new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
);
winBeam.position.set(-1.9, 1.85, -1.75);
scene.add(winBeam);

// Right wall wooden shelf with 3 paper books (L2, no ink outlines!)
const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.24), trimMat);
shelf.position.set(2.55, 1.88, -1.85);
shelf.receiveShadow = true;
scene.add(shelf);
const bookSpecs = [
  { x: 1.95, w: 0.14, h: 0.44, col: '#4E6E9E' },
  { x: 2.13, w: 0.12, h: 0.38, col: '#7FA38A' },
  { x: 2.29, w: 0.15, h: 0.46, col: '#BFA98A' },
];
for (const b of bookSpecs) {
  const bm = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.16), paperMat(b.col, 1, 0.92));
  bm.position.set(b.x, 1.92 + b.h / 2, -1.86);
  scene.add(bm);
}

// Practical Paper Lamp on screen-left side table
const sideTable = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.65), paperMat('#524034', 1, 0.90));
sideTable.position.set(-2.35, 0.36, -1.15);
sideTable.receiveShadow = true;
scene.add(sideTable);

const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.56, 12), paperMat('#3B4760', 1, 0.88));
lampStand.position.set(-2.35, 1.00, -1.15);
scene.add(lampStand);

const lampShade = new THREE.Mesh(
  new THREE.ConeGeometry(0.24, 0.28, 18, 1, true),
  new THREE.MeshStandardMaterial({ color: '#EFE9DD', emissive: '#FFC98A', emissiveIntensity: 0.55, roughness: 0.9, side: THREE.DoubleSide }),
);
lampShade.position.set(-2.35, 1.34, -1.15);
scene.add(lampShade);

// Floating dust motes (live element in every frame!)
const dustGeo = new THREE.BufferGeometry();
const dustCount = 48;
const dustPos = new Float32Array(dustCount * 3);
const dustSeed = [];
const rng = mulberry32(9841);
for (let i = 0; i < dustCount; i++) {
  const dx = (rng() - 0.5) * 6.5;
  const dy = 0.25 + rng() * 2.4;
  const dz = -1.6 + rng() * 2.2;
  dustPos[i * 3] = dx;
  dustPos[i * 3 + 1] = dy;
  dustPos[i * 3 + 2] = dz;
  dustSeed.push({ x: dx, y: dy, z: dz, ph: rng() * Math.PI * 2, sp: 0.25 + rng() * 0.45 });
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  color: '#FFECC4',
  size: 0.032,
  transparent: true,
  opacity: 0.36,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const dustPts = new THREE.Points(dustGeo, dustMat);
scene.add(dustPts);

// L4 Foreground subtle framing vignette cards (dark, out of focus)
const fgMat = paperMat('#10141C', 1, 0.96);
const fgL = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.2), fgMat);
fgL.position.set(-3.1, 0.5, 1.45);
scene.add(fgL);
const fgR = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.2), fgMat);
fgR.position.set(3.1, 0.5, 1.45);
scene.add(fgR);

// ---------------------------------------------------------------------------
// L3 Action Plane: Zico, Leo, Contact Shadows, and Center Interactive Board
// ---------------------------------------------------------------------------
// Contact shadows under Zico & Leo
const contactTex = radialTex('rgba(16,20,28,0.44)', 'rgba(16,20,28,0)');
const zicoShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(0.82, 0.24),
  new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }),
);
zicoShadow.rotation.x = -Math.PI / 2;
zicoShadow.position.set(-1.32, 0.005, 0.05);
scene.add(zicoShadow);

const leoShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(0.82, 0.24),
  new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }),
);
leoShadow.rotation.x = -Math.PI / 2;
leoShadow.position.set(1.32, 0.005, 0.05);
scene.add(leoShadow);

// Zico Card (uses canonical MindFableZico.drawZico + story-local hoodie hue remap for Test #6!)
const zicoC = canvasTex(768, 1024);
const zicoCard = cardMesh(zicoC.tex, 1.02, 1.36, { pivotBottom: true, castShadow: true });
zicoCard.position.set(-1.32, 0.0, 0.05);
scene.add(zicoCard);

// Leo Card (uses story-local MindFableLeo.drawLeo with recolorable bomberColor!)
const leoC = canvasTex(768, 1024);
const leoCard = cardMesh(leoC.tex, 1.02, 1.36, { pivotBottom: true, castShadow: true });
leoCard.position.set(1.32, 0.0, 0.05);
scene.add(leoCard);

// Center Presentation Board (16:9 matte paper easel card, 0° off-axis for honest illusions!)
const boardC = canvasTex(1280, 720);
const boardCard = cardMesh(boardC.tex, 2.08, 1.17, { pivotBottom: false, castShadow: true, rimAmt: 0.14 });
boardCard.position.set(0.0, 1.05, -0.35);
scene.add(boardCard);

// Thumbnail Spiral Backdrop Card (only visible in renderCover)
const thumbSpiralC = canvasTex(1024, 1024);
const thumbSpiralCard = new THREE.Mesh(
  new THREE.PlaneGeometry(3.8, 3.8),
  new THREE.MeshBasicMaterial({ map: thumbSpiralC.tex, transparent: true, opacity: 0.85, depthWrite: false }),
);
thumbSpiralCard.position.set(0.0, 0.95, -0.9);
thumbSpiralCard.visible = false;
scene.add(thumbSpiralCard);

// ---------------------------------------------------------------------------
// Zico Hoodie Recolor Helper (respects protected zico_rig.js — never edits it!)
// Remaps ONLY yellow/gold hoodie pixels (#F4B400 / #DE9800) toward Leo's red (#C83737 / #9B2323)
// ---------------------------------------------------------------------------
function recolorZicoHoodie(ctx, w, h, mix) {
  if (mix <= 0.005) return;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 40) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    // Identify canonical Zico gold hoodie pixels (high R, med-high G, very low B)
    if (r > 185 && g > 115 && b < 45 && (r - b) > 155) {
      const lum = g / 180; // ~1.0 for #F4B400, ~0.84 for #DE9800 shade
      const tr = Math.round(200 * clamp(lum, 0.72, 1.04));
      const tg = Math.round(55 * clamp(lum, 0.65, 1.04));
      const tb = Math.round(55 * clamp(lum, 0.65, 1.04));
      d[i] = Math.round(lerp(r, tr, mix));
      d[i + 1] = Math.round(lerp(g, tg, mix));
      d[i + 2] = Math.round(lerp(b, tb, mix));
    }
  }
  ctx.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------------------
// Jacket Swap Schedule (locked continuity across S01..S09!)
// ---------------------------------------------------------------------------
function getSwapMix(t) {
  if (t < SCENES.S03.t0) return 0.0;
  if (t < SCENES.S04.t0) return lerp(0.0, 0.08, seg(t, SCENES.S03.t0, SCENES.S03.t1));
  if (t < SCENES.S05.t0) return lerp(0.08, 0.28, seg(t, SCENES.S04.t0, SCENES.S04.t1));
  if (t < SCENES.S06.t0) return lerp(0.28, 0.52, seg(t, SCENES.S05.t0, SCENES.S05.t1));
  if (t < SCENES.S07.t0) return lerp(0.52, 0.78, seg(t, SCENES.S06.t0, SCENES.S06.t1));
  if (t < EV.s07_stroop_start + 6.0) return lerp(0.78, 1.00, seg(t, SCENES.S07.t0, EV.s07_stroop_start + 6.0));
  return 1.0;
}

// ---------------------------------------------------------------------------
// Character Redraw Cache (15 fps stepped drawings)
// ---------------------------------------------------------------------------
let lastZicoKey = '';
function updateZico(t, opts, swapMix) {
  const keyStr = JSON.stringify({ ...opts, swap: Math.round(swapMix * 200) });
  if (keyStr === lastZicoKey) return;
  lastZicoKey = keyStr;
  const ctx = zicoC.ctx;
  ctx.clearRect(0, 0, 768, 1024);
  window.MindFableZico.drawZico(ctx, {
    x: 384,
    y: 960,
    scale: 3.15,
    backpack: true,
    ...opts,
  });
  recolorZicoHoodie(ctx, 768, 1024, swapMix);
  zicoC.tex.needsUpdate = true;
}

let lastLeoKey = '';
function updateLeo(t, opts, swapMix) {
  const bCol = lerpHex('#C83737', '#F4B400', swapMix);
  const bShd = lerpHex('#9B2323', '#DE9800', swapMix);
  const keyStr = JSON.stringify({ ...opts, bCol });
  if (keyStr === lastLeoKey) return;
  lastLeoKey = keyStr;
  const ctx = leoC.ctx;
  ctx.clearRect(0, 0, 768, 1024);
  window.MindFableLeo.drawLeo(ctx, {
    x: 384,
    y: 590,
    scale: 3.15,
    facing: -1,
    bomberColor: bCol,
    bomberShade: bShd,
    ...opts,
  });
  leoC.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Center Board Drawing Functions (S01..S09 — honest, mathematically exact!)
// ---------------------------------------------------------------------------
const DRM_WORDS = [
  'BED', 'DREAM', 'NIGHT', 'PILLOW',
  'REST', 'AWAKE', 'TIRED', 'BLANKET',
  'DOZE', 'SLUMBER', 'SNORE', 'NAP',
];

const STROOP_CARDS = [
  { word: 'GREEN', ink: '#F4B400', answer: 'YELLOW' },
  { word: 'YELLOW', ink: '#D63838', answer: 'RED' },
  { word: 'BLUE', ink: '#2E9E6B', answer: 'GREEN' },
  { word: 'ORANGE', ink: '#2E78D6', answer: 'BLUE' },
  { word: 'RED', ink: '#2E78D6', answer: 'BLUE' }, // Final clutch card!
];

function drawPaperFrame(ctx, bg = '#EFE9DD', border = '#151820') {
  ctx.clearRect(0, 0, 1280, 720);
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(16, 16, 1248, 688, 34);
  ctx.fill();
  ctx.stroke();
}

function drawArchimedesSpiral(ctx, cx, cy, maxR, angleRad) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.strokeStyle = '#182030';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    const off = arm * Math.PI;
    for (let a = 0; a < Math.PI * 12; a += 0.08) {
      const r = (a / (Math.PI * 12)) * maxR;
      const x = Math.cos(a + off) * r;
      const y = Math.sin(a + off) * r;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoard(t, activeScene) {
  const ctx = boardC.ctx;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (activeScene === 'S01') {
    drawPaperFrame(ctx, '#EFE9DD');
    // Subtle corner header
    ctx.fillStyle = '#6E5846';
    ctx.font = '900 32px Nunito, sans-serif';
    ctx.fillText('READ THIS OUT LOUD', 640, 110);

    // Classic triangle/card layout: PARIS IN THE / THE SPRING
    ctx.fillStyle = '#182030';
    ctx.font = '900 102px Nunito, sans-serif';
    ctx.fillText('PARIS IN THE', 640, 290);
    ctx.fillText('THE SPRING', 640, 445);

    // Reveal highlight around the SECOND "THE" at s01_reveal_the
    if (t >= EV.s01_reveal_the) {
      const k = easeOutBack(seg(t, EV.s01_reveal_the, EV.s01_reveal_the + 0.35));
      ctx.save();
      ctx.strokeStyle = '#C83737';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(445, 442, 128 * k, 68 * k, -0.04, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#C83737';
      ctx.font = '900 38px Nunito, sans-serif';
      ctx.fillText('TWO "THE"s!', 640, 580);
      ctx.restore();
    }
    ctx.fillStyle = '#66718A';
    ctx.font = '800 22px Nunito, sans-serif';
    ctx.fillText('Healy, 1980 · Proofreader\'s Illusion', 640, 655);
  } else if (activeScene === 'S02') {
    drawPaperFrame(ctx, '#182030', '#FFC400');
    ctx.fillStyle = '#FFC400';
    ctx.font = '900 62px Nunito, sans-serif';
    ctx.fillText('THE HOODIE BET', 640, 130);

    ctx.fillStyle = '#EFE9DD';
    ctx.font = '900 50px Nunito, sans-serif';
    ctx.fillText('5 BRAIN TESTS', 640, 255);
    ctx.fillStyle = '#F2C6A7';
    ctx.font = '900 44px Nunito, sans-serif';
    ctx.fillText('FAIL 3  →  LEO TAKES THE HOODIE', 640, 355);

    // Score boxes 1..5
    for (let i = 0; i < 5; i++) {
      const bx = 340 + i * 150;
      ctx.fillStyle = '#263043';
      ctx.strokeStyle = '#FFC400';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(bx - 48, 430, 96, 96, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 44px Nunito, sans-serif';
      ctx.fillText(String(i + 1), bx, 478);
    }

    if (t >= EV.s02_sixth_dip) {
      const k = smooth(seg(t, EV.s02_sixth_dip, EV.s02_sixth_dip + 0.5));
      ctx.save();
      ctx.globalAlpha = k;
      ctx.fillStyle = '#C83737';
      ctx.beginPath();
      ctx.roundRect(380, 565, 520, 74, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 34px Nunito, sans-serif';
      ctx.fillText('TEST #6: ALREADY STARTED...', 640, 603);
      ctx.restore();
    }
  } else if (activeScene === 'S03') {
    drawPaperFrame(ctx, '#EFE9DD');
    if (t < EV.s03_words_start) {
      ctx.fillStyle = '#2F9C95';
      ctx.font = '900 40px Nunito, sans-serif';
      ctx.fillText('TEST 1 OF 5 · MEMORY', 640, 200);
      ctx.fillStyle = '#182030';
      ctx.font = '900 72px Nunito, sans-serif';
      ctx.fillText('REMEMBER EVERY WORD', 640, 360);
      ctx.fillStyle = '#6E5846';
      ctx.font = '800 36px Nunito, sans-serif';
      ctx.fillText('12 words · watch closely', 640, 470);
    } else if (t < EV.s03_words_end) {
      const idx = clamp(Math.floor((t - EV.s03_words_start) / EV.s03_word_step), 0, 11);
      const localK = ((t - EV.s03_words_start) % EV.s03_word_step) / EV.s03_word_step;
      const pop = easeOutBack(Math.min(1, localK / 0.18));
      ctx.fillStyle = '#6E5846';
      ctx.font = '900 32px Nunito, sans-serif';
      ctx.fillText(`WORD ${idx + 1} OF 12`, 640, 130);
      ctx.save();
      ctx.translate(640, 360);
      ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
      ctx.fillStyle = '#182030';
      ctx.font = '900 132px Nunito, sans-serif';
      ctx.fillText(DRM_WORDS[idx], 0, 0);
      ctx.restore();
      // Progress dots
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i <= idx ? '#F4B400' : '#C9CFD8';
        ctx.beginPath();
        ctx.arc(310 + i * 60, 580, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (t < EV.s03_question) {
      ctx.fillStyle = '#2F9C95';
      ctx.font = '900 44px Nunito, sans-serif';
      ctx.fillText('QUICK BREAK!', 640, 260);
      ctx.fillStyle = '#182030';
      ctx.font = '900 68px Nunito, sans-serif';
      ctx.fillText('What did you eat', 640, 370);
      ctx.fillText('for breakfast?', 640, 455);
    } else if (t < EV.s03_reveal) {
      ctx.fillStyle = '#C4553A';
      ctx.font = '900 42px Nunito, sans-serif';
      ctx.fillText('ANSWER FAST!', 640, 140);
      ctx.fillStyle = '#182030';
      ctx.font = '900 72px Nunito, sans-serif';
      ctx.fillText('Was the word', 640, 270);
      ctx.fillStyle = '#C83737';
      ctx.font = '900 124px Nunito, sans-serif';
      ctx.fillText('"SLEEP"', 640, 405);
      ctx.fillStyle = '#182030';
      ctx.font = '900 64px Nunito, sans-serif';
      ctx.fillText('on the list?', 640, 530);
    } else {
      // Full 12-word proof grid!
      ctx.fillStyle = '#C83737';
      ctx.font = '900 48px Nunito, sans-serif';
      ctx.fillText('"SLEEP" WAS NOT ON THE LIST!', 640, 105);
      ctx.font = '900 42px Nunito, sans-serif';
      ctx.fillStyle = '#182030';
      for (let i = 0; i < 12; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const wx = 225 + col * 276;
        const wy = 235 + row * 125;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3B4760';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(wx - 118, wy - 40, 236, 80, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#182030';
        ctx.fillText(DRM_WORDS[i], wx, wy + 2);
      }
      ctx.fillStyle = '#66718A';
      ctx.font = '800 22px Nunito, sans-serif';
      ctx.fillText('Roediger & McDermott, 1995 · False Memory (DRM)', 640, 650);
    }
  } else if (activeScene === 'S04') {
    // Mathematically honest Troxler Fading card! Matte neutral grey + soft peripheral pastel blobs + center cross
    drawPaperFrame(ctx, '#C2C7CF', '#263043');
    const blobs = [
      '#E89BB4', '#9BC8E8', '#A5D9B5', '#E8CF9B',
      '#C9A6E8', '#9BD9D4', '#E8A89B', '#B8D99B',
      '#E89BB4', '#9BC8E8', '#A5D9B5', '#E8CF9B',
    ];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const bx = 640 + Math.cos(ang) * 245;
      const by = 360 + Math.sin(ang) * 245;
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, 72);
      g.addColorStop(0, blobs[i]);
      g.addColorStop(0.55, blobs[i] + 'AA');
      g.addColorStop(1, '#C2C7CF00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, 72, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp central fixation cross (never moves!)
    ctx.strokeStyle = '#151820';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(640 - 18, 360);
    ctx.lineTo(640 + 18, 360);
    ctx.moveTo(640, 360 - 18);
    ctx.lineTo(640, 360 + 18);
    ctx.stroke();

    ctx.fillStyle = '#3B4760';
    ctx.font = '800 22px Nunito, sans-serif';
    ctx.fillText('Troxler, 1804 · Sensory Adaptation', 640, 668);
  } else if (activeScene === 'S05') {
    drawPaperFrame(ctx, '#182030', '#2F9C95');
    ctx.fillStyle = '#A8DCCF';
    ctx.font = '900 38px Nunito, sans-serif';
    ctx.fillText('TEST 3 OF 5 · HEARING', 640, 105);

    const isBeepNow = (t >= EV.s05_beep_abs1 - 0.05 && t <= EV.s05_beep_abs1 + 0.25)
      || (t >= EV.s05_iso_beep1 - 0.05 && t <= EV.s05_iso_beep1 + 0.25)
      || (t >= EV.s05_iso_beep2 - 0.05 && t <= EV.s05_iso_beep2 + 0.25);

    // Waveform display panel
    ctx.fillStyle = '#10141C';
    ctx.strokeStyle = isBeepNow ? '#FFC400' : '#3B4760';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(110, 180, 1060, 240, 24);
    ctx.fill();
    ctx.stroke();

    // Draw deterministic waveform bars
    for (let i = 0; i < 44; i++) {
      const bx = 148 + i * 22.8;
      const inBeepSlot = i >= 26 && i <= 31;
      let bh = 16;
      if (isBeepNow && inBeepSlot) bh = 150;
      else if (t >= EV.s05_beep_play1 && t < EV.s05_viewer_pause) {
        bh = inBeepSlot ? 140 : 28 + Math.abs(Math.sin(i * 1.7 + t * 14)) * 75;
      } else if (t >= EV.s05_iso_beep1) {
        bh = inBeepSlot ? 135 : 10;
      } else {
        bh = 16 + Math.abs(Math.sin(i * 0.8 + t * 4)) * 18;
      }
      ctx.fillStyle = inBeepSlot ? '#FFC400' : '#2F9C95';
      ctx.beginPath();
      ctx.roundRect(bx, 300 - bh / 2, 13, bh, 6);
      ctx.fill();
    }

    if (t < EV.s05_reveal) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 54px Nunito, sans-serif';
      ctx.fillText(t < EV.s05_viewer_pause ? 'LISTEN TO THE WORD...' : 'WHAT SOUND DID YOU HEAR?', 640, 520);
    } else {
      ctx.fillStyle = '#FFC400';
      ctx.font = '900 52px Nunito, sans-serif';
      ctx.fillText('1000 Hz BEEP = 0% SPEECH', 640, 505);
      ctx.fillStyle = '#EFE9DD';
      ctx.font = '800 34px Nunito, sans-serif';
      ctx.fillText('Your brain filled in the missing "B" sound!', 640, 575);
    }
    ctx.fillStyle = '#9AA3B5';
    ctx.font = '800 22px Nunito, sans-serif';
    ctx.fillText('Warren, 1970 · Phonemic Restoration Effect', 640, 655);
  } else if (activeScene === 'S06') {
    drawPaperFrame(ctx, '#EFE9DD', '#182030');
    const spinT = Math.max(0, t - EV.s06_spiral_start);
    const angle = spinT * Math.PI * 2 * 1.15; // smooth 1.15 rev/s, NO flashing!
    ctx.save();
    ctx.beginPath();
    ctx.arc(640, 360, 305, 0, Math.PI * 2);
    ctx.clip();
    drawArchimedesSpiral(ctx, 640, 360, 325, angle);
    ctx.restore();

    // Crisp outer ring & center dot
    ctx.strokeStyle = '#182030';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(640, 360, 305, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#C83737';
    ctx.beginPath();
    ctx.arc(640, 360, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6E5846';
    ctx.font = '800 22px Nunito, sans-serif';
    ctx.fillText('Addams, 1834 · Motion Aftereffect (No Flashing)', 640, 686);
  } else if (activeScene === 'S07') {
    drawPaperFrame(ctx, '#EFE9DD', '#151820');
    ctx.fillStyle = '#6E5846';
    ctx.font = '900 34px Nunito, sans-serif';
    ctx.fillText('FINAL TEST · SAY THE INK COLOR, NOT THE WORD!', 640, 110);

    let cardIdx = -1;
    let rem = 1.0;
    if (t >= EV.s07_stroop_start && t < EV.s07_final_setup) {
      cardIdx = clamp(Math.floor((t - EV.s07_stroop_start) / EV.s07_card_dur), 0, 3);
      rem = 1.0 - (((t - EV.s07_stroop_start) % EV.s07_card_dur) / EV.s07_card_dur);
    } else if (t >= EV.s07_final_card) {
      cardIdx = 4;
      rem = 1.0 - seg(t, EV.s07_final_card, EV.s07_final_card + 3.2);
    }

    if (cardIdx >= 0) {
      const sc = STROOP_CARDS[cardIdx];
      ctx.fillStyle = sc.ink;
      ctx.font = '900 170px Nunito, sans-serif';
      ctx.fillText(sc.word, 640, 365);

      // Timer bar inside card
      ctx.fillStyle = '#D6D0C4';
      ctx.beginPath();
      ctx.roundRect(240, 530, 800, 26, 13);
      ctx.fill();
      ctx.fillStyle = cardIdx === 4 ? '#C83737' : '#F4B400';
      ctx.beginPath();
      ctx.roundRect(240, 530, Math.max(0, 800 * rem), 26, 13);
      ctx.fill();

      if (t >= EV.s07_verdict) {
        ctx.fillStyle = '#2E9E6B';
        ctx.font = '900 58px Nunito, sans-serif';
        ctx.fillText('CORRECT! (BLUE INK)', 640, 615);
      }
    } else {
      ctx.fillStyle = '#182030';
      ctx.font = '900 72px Nunito, sans-serif';
      ctx.fillText(t < EV.s07_stroop_start ? 'GET READY...' : 'FINAL CARD...', 640, 370);
    }
    ctx.fillStyle = '#66718A';
    ctx.font = '800 22px Nunito, sans-serif';
    ctx.fillText('Stroop, 1935 · Color-Word Interference', 640, 672);
  } else if (activeScene === 'S08') {
    drawPaperFrame(ctx, '#182030', '#FFC400');
    ctx.fillStyle = '#FFC400';
    ctx.font = '900 50px Nunito, sans-serif';
    ctx.fillText('HIDDEN TEST #6 · JACKET SWAP REWIND', 640, 100);

    const steps = [
      { label: 'S02 BET', mix: 0.00 },
      { label: 'TEST 2', mix: 0.28 },
      { label: 'TEST 3', mix: 0.52 },
      { label: 'TEST 4', mix: 0.78 },
      { label: 'TEST 5', mix: 1.00 },
    ];
    const rwProg = t < EV.s08_rewind_start ? 0 : seg(t, EV.s08_rewind_start, EV.s08_rewind_end);
    const shownCount = t < EV.s08_rewind_start ? 0 : Math.min(5, Math.floor(rwProg * 5.2) + 1);

    for (let i = 0; i < 5; i++) {
      const cx = 175 + i * 232;
      const revealed = i < shownCount;
      ctx.save();
      ctx.globalAlpha = revealed ? 1.0 : 0.22;
      ctx.fillStyle = '#263043';
      ctx.strokeStyle = revealed ? '#EFE9DD' : '#3B4760';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(cx - 98, 175, 196, 360, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EFE9DD';
      ctx.font = '900 28px Nunito, sans-serif';
      ctx.fillText(steps[i].label, cx, 218);

      // Zico hoodie swatch
      const zCol = lerpHex('#F4B400', '#C83737', steps[i].mix);
      ctx.fillStyle = zCol;
      ctx.strokeStyle = '#151820';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(cx - 66, 255, 132, 92, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#151820';
      ctx.font = '900 24px Nunito, sans-serif';
      ctx.fillText('ZICO', cx, 302);

      // Leo bomber swatch
      const lCol = lerpHex('#C83737', '#F4B400', steps[i].mix);
      ctx.fillStyle = lCol;
      ctx.beginPath();
      ctx.roundRect(cx - 66, 375, 132, 92, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#151820';
      ctx.fillText('LEO', cx, 422);

      ctx.fillStyle = '#FFC400';
      ctx.font = '900 24px Nunito, sans-serif';
      ctx.fillText(`${Math.round(steps[i].mix * 100)}%`, cx, 505);
      ctx.restore();
    }
    ctx.fillStyle = '#C9CFD8';
    ctx.font = '800 24px Nunito, sans-serif';
    ctx.fillText('Simons & Levin, 1998 · Change Blindness', 640, 645);
  } else {
    // S09 — Score Tiers + Rematch Card
    drawPaperFrame(ctx, '#182030', '#FFC400');
    ctx.fillStyle = '#FFC400';
    ctx.font = '900 54px Nunito, sans-serif';
    ctx.fillText('WHAT WAS YOUR SCORE?', 640, 105);

    const tiers = [
      { sc: '0 – 1 / 5', txt: 'Your brain ran on autopilot!', col: '#F2C6A7' },
      { sc: '2 – 3 / 5', txt: 'Sharp eyes — caught the tricks!', col: '#A8DCCF' },
      { sc: '4 – 5 / 5', txt: 'Brain test pro!', col: '#FFC400' },
      { sc: '+ SPOTTED #6', txt: 'LEGENDARY AWARENESS!', col: '#C83737' },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const ty = 215 + i * 102;
      ctx.fillStyle = '#263043';
      ctx.strokeStyle = tiers[i].col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(140, ty - 38, 1000, 76, 18);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = tiers[i].col;
      ctx.font = '900 34px Nunito, sans-serif';
      ctx.fillText(tiers[i].sc, 178, ty + 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 34px Nunito, sans-serif';
      ctx.fillText(tiers[i].txt, 465, ty + 2);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EFE9DD';
    ctx.font = '900 30px Nunito, sans-serif';
    ctx.fillText('NEXT EPISODE: CAN YOU COUNT THE PASSES?', 640, 642);
  }
  boardC.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Light Preset Application
// ---------------------------------------------------------------------------
function applyLightPreset(name, exposureMul = 1.0) {
  const L = SC.lights[name] || SC.lights.NORMAL;
  hemi.color.set(L.hemi[0]);
  hemi.groundColor.set(L.hemi[1]);
  hemi.intensity = L.hemi[2];

  key.color.set(L.key[0]);
  key.intensity = L.key[1];
  key.position.set(...L.key[2]);

  fill.color.set(L.fill[0]);
  fill.intensity = L.fill[1];
  fill.position.set(...L.fill[2]);

  rim.color.set(L.rim[0]);
  rim.intensity = L.rim[1];
  rim.position.set(...L.rim[2]);

  front.color.set(L.front[0]);
  front.intensity = L.front[1];
  front.position.set(...L.front[2]);

  scene.background.set(L.bg);
  scene.fog.color.set(L.fog[0]);
  scene.fog.density = L.fog[1];
  renderer.toneMappingExposure = L.exp * exposureMul;

  for (const m of cardMats) {
    m.uniforms.tint.value.set(L.card[0]);
    m.uniforms.gain.value = L.card[1];
    m.uniforms.rimCol.value.set(L.cardRim[0]);
    m.uniforms.rimAmt.value = L.cardRim[1];
  }
  if (post.vig && post.vig.uniforms) {
    if (post.vig.uniforms.sat) post.vig.uniforms.sat.value = L.grade.sat;
    if (post.vig.uniforms.lift) post.vig.uniforms.lift.value = L.grade.lift;
    if (post.vig.uniforms.vig) post.vig.uniforms.vig.value = L.grade.vig;
  }
  if (post.bloom) post.bloom.strength = L.grade.bloom;
}

// ---------------------------------------------------------------------------
// DOM HUD & Captions
// ---------------------------------------------------------------------------
const capsEl = document.getElementById('caps');
capsEl.innerHTML = `
  <div class="test-pill" id="testPill"></div>
  <div class="score-bug" id="scoreBug"></div>
  <div class="top-banner" id="topBanner"></div>
  <div class="cbar" id="cbar"><div class="cbar-fill" id="cbarFill"></div></div>
  <div class="cap" id="capBox"></div>
  <div class="thumb-title" id="thumbTitle" style="display:none">LOOK CLOSER</div>
  <div class="thumb-badge" id="thumbBadge" style="display:none">5 BRAIN TESTS</div>
`;
const testPillEl = document.getElementById('testPill');
const scoreBugEl = document.getElementById('scoreBug');
const topBannerEl = document.getElementById('topBanner');
const cbarEl = document.getElementById('cbar');
const cbarFillEl = document.getElementById('cbarFill');
const capBoxEl = document.getElementById('capBox');
const thumbTitleEl = document.getElementById('thumbTitle');
const thumbBadgeEl = document.getElementById('thumbBadge');

function updateCaptions(t) {
  let active = null;
  for (const c of TL.captions) {
    if (t >= c.t0 && t <= c.t1) { active = c; break; }
  }
  if (!active) {
    capBoxEl.innerHTML = '';
    return;
  }
  const tokens = active.text.split(' ');
  const words = TL.words[active.id] || [];
  const spTag = `<span class="speaker-tag ${active.speaker}">${active.speaker.toUpperCase()}</span>`;
  const htmlWords = tokens.map((tok, idx) => {
    const isKey = tok.startsWith('*') && tok.endsWith('*');
    const clean = tok.replace(/\*/g, '');
    const wt0 = words[idx] ? words[idx].t0 : active.t0 + idx * 0.14;
    const k = seg(t, wt0, wt0 + 0.14);
    const sc = k < 0.01 ? 0.86 : 0.86 + 0.14 * easeOutBack(k);
    const op = k < 0.01 ? 0.35 : 1.0;
    return `<span class="w${isKey ? ' k' : ''}" style="transform:scale(${sc.toFixed(3)});opacity:${op.toFixed(2)}">${clean}</span>`;
  }).join(' ');
  capBoxEl.innerHTML = `${spTag}<span class="line">${htmlWords}</span>`;
}

// ---------------------------------------------------------------------------
// Active Scene & Score Helper
// ---------------------------------------------------------------------------
function getActiveScene(t) {
  for (const [k, s] of Object.entries(SCENES)) {
    if (t >= s.t0 && t < s.t1) return k;
  }
  return 'S09';
}

function getScoreText(t) {
  if (t < EV.s01_score_bug) return '';
  if (t < EV.s03_reveal) return 'YOU: <span class="sc-val">0 / 5</span>';
  if (t < EV.s04_blink_return) return 'TEST 1 DONE · <span class="sc-val">? / 5</span>';
  if (t < EV.s05_reveal) return 'TEST 2 DONE · <span class="sc-val">? / 5</span>';
  if (t < EV.s06_face_cut) return 'TEST 3 DONE · <span class="sc-val">? / 5</span>';
  if (t < EV.s07_verdict) return 'TEST 4 DONE · <span class="sc-val">? / 5</span>';
  if (t < EV.s08_sixth_drop) return 'ZICO: <span class="sc-val">SAVED!</span>';
  return 'TEST #6: <span class="sc-val">LEO WINS!</span>';
}

// ---------------------------------------------------------------------------
// Deterministic Main Render Function: window.render(t)
// ---------------------------------------------------------------------------
function render(t) {
  t = clamp(t, 0, DUR);
  thumbTitleEl.style.display = 'none';
  thumbBadgeEl.style.display = 'none';
  thumbSpiralCard.visible = false;
  boardCard.visible = true;

  // Reset character default positions (renderCover nudges them slightly inward)
  zicoCard.position.set(-1.32, 0.0, 0.05);
  leoCard.position.set(1.32, 0.0, 0.05);
  zicoShadow.position.set(-1.32, 0.005, 0.05);
  leoShadow.position.set(1.32, 0.005, 0.05);

  const activeScene = getActiveScene(t);
  const swapMix = getSwapMix(t);
  const fi = clamp(Math.floor(t * FPS), 0, (TL.rms_zico.length || 1) - 1);
  const rmsZ = TL.rms_zico[fi] || 0;
  const rmsL = TL.rms_leo[fi] || 0;

  // Live dust motes
  const dp = dustGeo.attributes.position.array;
  for (let i = 0; i < dustCount; i++) {
    const s = dustSeed[i];
    dp[i * 3] = s.x + Math.sin(t * s.sp + s.ph) * 0.12;
    dp[i * 3 + 1] = s.y + Math.cos(t * s.sp * 0.8 + s.ph) * 0.08;
  }
  dustGeo.attributes.position.needsUpdate = true;

  // Gorilla silhouette tease in S09!
  if (activeScene === 'S09' && t >= EV.s09_gorilla_start) {
    const gk = seg(t, EV.s09_gorilla_start, EV.s09_gorilla_start + 4.8);
    gorillaCard.visible = gk > 0 && gk < 1;
    gorillaCard.position.set(lerp(-4.2, -1.7, gk), 1.38 + Math.abs(Math.sin(gk * Math.PI * 8)) * 0.06, -3.4);
  } else {
    gorillaCard.visible = false;
  }

  // Lighting preset per scene
  let lightName = 'NORMAL';
  if (activeScene === 'S02' && t >= EV.s02_sixth_dip) lightName = 'MYSTERIOUS';
  else if (activeScene === 'S03') lightName = t >= EV.s03_reveal ? 'REVELATION' : 'MYSTERIOUS';
  else if (activeScene === 'S04') lightName = 'DREAMLIKE';
  else if (activeScene === 'S05') lightName = 'NORMAL';
  else if (activeScene === 'S06') lightName = 'ANXIOUS';
  else if (activeScene === 'S07') lightName = t >= EV.s07_verdict ? 'REVELATION' : 'ANXIOUS';
  else if (activeScene === 'S08') lightName = t >= EV.s08_rewind_start ? 'REVELATION' : 'SHOCK';
  else if (activeScene === 'S09') lightName = 'HAPPY';
  applyLightPreset(lightName);

  // Camera 1:1 numeric blocking (locked during optical illusions; smooth moves on emotion/reveals!)
  let camPos = [0, 0.94, 4.45];
  let camLook = [0, 0.88, 0];
  let camFov = 30;
  let lockBreath = false;

  if (activeScene === 'S01') {
    const kPush = smooth(seg(t, EV.s01_reveal_the, EV.s01_reveal_the + 0.9));
    camPos = [lerp(0, -0.82, kPush), lerp(0.94, 0.78, kPush), lerp(4.45, 2.75, kPush)];
    camLook = [lerp(0, -0.95, kPush), lerp(0.88, 0.72, kPush), 0];
    camFov = lerp(30, 26, kPush);
  } else if (activeScene === 'S02') {
    const k = smooth(seg(t, EV.s02_start, EV.s02_end));
    camPos = [0, lerp(0.92, 0.88, k), lerp(4.25, 3.65, k)];
    camLook = [0, 0.84, 0];
    camFov = lerp(30, 28, k);
  } else if (activeScene === 'S03') {
    if (t >= EV.s03_words_start && t < EV.s03_words_end) {
      camPos = [0, 1.04, 3.10];
      camLook = [0, 1.04, -0.35];
      camFov = 27;
      lockBreath = true;
    } else if (t >= EV.s03_question && t < EV.s03_reveal) {
      const k = smooth(seg(t, EV.s03_question, EV.s03_question + 0.8));
      camPos = [lerp(0, -0.55, k), 0.92, lerp(4.20, 3.55, k)];
      camLook = [lerp(0, -0.60, k), 0.86, 0];
      camFov = 28;
    } else {
      camPos = [0, 0.96, 4.30];
      camLook = [0, 0.90, 0];
      camFov = 30;
    }
  } else if (activeScene === 'S04') {
    if (t >= EV.s04_stare_start && t < EV.s04_stare_end) {
      // 100% locked straight-on Troxler card!
      camPos = [0, 1.05, 2.55];
      camLook = [0, 1.05, -0.35];
      camFov = 26;
      lockBreath = true;
    } else if (t >= EV.s04_panic && t < EV.s04_blink_return) {
      const k = smooth(seg(t, EV.s04_panic, EV.s04_panic + 0.6));
      camPos = [lerp(0, -0.95, k), 0.80, lerp(3.60, 2.50, k)];
      camLook = [lerp(0, -1.15, k), 0.74, 0];
      camFov = 25;
    } else {
      camPos = [0, 0.95, 4.30];
      camLook = [0, 0.88, 0];
      camFov = 30;
    }
  } else if (activeScene === 'S05') {
    if (t >= EV.s05_beep_play1 - 0.3 && t < EV.s05_viewer_pause) {
      // Locked Leo CU with card covering mouth!
      camPos = [1.05, 0.82, 2.65];
      camLook = [1.22, 0.76, 0];
      camFov = 26;
      lockBreath = true;
    } else if (t >= EV.s05_viewer_pause && t < EV.s05_reveal) {
      camPos = [-0.95, 0.82, 2.75];
      camLook = [-1.15, 0.76, 0];
      camFov = 26;
    } else {
      camPos = [0, 0.95, 4.25];
      camLook = [0, 0.90, 0];
      camFov = 30;
    }
  } else if (activeScene === 'S06') {
    if (t >= EV.s06_spiral_start && t < EV.s06_spiral_end) {
      const k = seg(t, EV.s06_spiral_start, EV.s06_spiral_end);
      camPos = [0, 1.05, lerp(2.75, 2.42, k)];
      camLook = [0, 1.05, -0.35];
      camFov = 26;
      lockBreath = true;
    } else if (t >= EV.s06_face_cut && t < EV.s06_face_cut + 5.5) {
      // Hard cut to 100% locked static CU of Leo's face for real motion aftereffect!
      camPos = [1.28, 0.84, 2.05];
      camLook = [1.32, 0.80, 0.05];
      camFov = 24;
      lockBreath = true;
    } else {
      camPos = [0, 0.95, 4.35];
      camLook = [0, 0.88, 0];
      camFov = 30;
    }
  } else if (activeScene === 'S07') {
    if (t >= EV.s07_stroop_start && t < EV.s07_verdict) {
      const k = smooth(seg(t, EV.s07_stroop_start, EV.s07_verdict));
      camPos = [lerp(-0.22, 0.22, k), 0.98, lerp(3.60, 3.25, k)];
      camLook = [0, 0.96, -0.25];
      camFov = 28;
    } else {
      camPos = [0, 0.94, 4.35];
      camLook = [0, 0.88, 0];
      camFov = 30;
    }
  } else if (activeScene === 'S08') {
    if (t >= EV.s08_rewind_start && t < EV.s08_rewind_end) {
      camPos = [0, 1.05, 2.95];
      camLook = [0, 1.05, -0.35];
      camFov = 27;
    } else {
      const k = smooth(seg(t, EV.s08_start, EV.s08_rewind_start));
      camPos = [0, 0.92, lerp(3.70, 4.55, k)];
      camLook = [0, 0.86, 0];
      camFov = lerp(29, 31, k);
    }
  } else {
    // S09 locked hold two-shot
    camPos = [0, 0.94, 4.45];
    camLook = [0, 0.88, 0];
    camFov = 30;
  }

  // Gentle seeded breath when not locked on an optical illusion
  const bx = lockBreath ? 0 : (0.6 * Math.sin(0.9 * t) + 0.25 * Math.sin(2.3 * t + 1)) * 0.012;
  const by = lockBreath ? 0 : (0.5 * Math.sin(1.1 * t + 2) + 0.2 * Math.sin(2.9 * t)) * 0.009;
  camera.position.set(camPos[0] + bx, camPos[1] + by, camPos[2]);
  camera.lookAt(camLook[0], camLook[1], camLook[2]);
  camera.fov = camFov;
  camera.updateProjectionMatrix();

  // Character Acting (15 fps stepped drawings, blinks, breathing, expressions, lip-sync!)
  const t15 = step15(t);
  const blinkZ = ((t15 * 0.28) % 1) > 0.965 ? 1 : 0;
  const blinkL = (((t15 + 1.7) * 0.25) % 1) > 0.965 ? 1 : 0;
  const bobZ = Math.sin(t15 * 2.4) * 3.5;
  const bobL = Math.sin(t15 * 2.1 + 1.2) * 3.0;

  let zExpr = 'curious';
  let zBadge = null;
  let zArmL = { dx: -56, dy: -66 };
  let zArmR = { dx: 64, dy: -88 };
  let zTilt = 0;

  let lExpr = 'smug';
  let lCoverCard = 0;
  let lTilt = 0;

  if (activeScene === 'S01') {
    zExpr = t >= EV.s01_reveal_the ? 'surprised' : 'confident';
    zBadge = t >= EV.s01_reveal_the ? '!' : null;
    lExpr = t >= EV.s01_reveal_the ? 'laughing' : 'smug';
  } else if (activeScene === 'S02') {
    zExpr = t >= EV.s02_sixth_dip ? 'surprised' : 'thinking';
    zBadge = t >= EV.s02_sixth_dip ? '?' : null;
    // Zico clutches hoodie strings nervously!
    zArmL = { dx: -22, dy: -96 };
    zArmR = { dx: 22, dy: -96 };
    lExpr = 'smug';
  } else if (activeScene === 'S03') {
    zExpr = t >= EV.s03_reveal ? 'surprised' : (t >= EV.s03_question ? 'confident' : 'thinking');
    zBadge = t >= EV.s03_reveal ? '!' : null;
    lExpr = t >= EV.s03_reveal ? 'smug' : 'neutral';
  } else if (activeScene === 'S04') {
    zExpr = t >= EV.s04_panic ? 'surprised' : 'curious';
    zBadge = t >= EV.s04_panic ? '!' : null;
    lExpr = 'hopeful';
  } else if (activeScene === 'S05') {
    lCoverCard = (t >= EV.s05_beep_play1 - 0.5 && t < EV.s05_reveal) ? 1 : 0;
    zExpr = t >= EV.s05_iso_beep2 ? 'surprised' : 'confident';
    zBadge = t >= EV.s05_iso_beep2 ? '!' : null;
    lExpr = t >= EV.s05_reveal ? 'smug' : 'neutral';
  } else if (activeScene === 'S06') {
    zExpr = t >= EV.s06_face_cut ? 'surprised' : 'curious';
    lExpr = t >= EV.s06_face_cut && t < EV.s06_face_cut + 5.5 ? 'deadpan' : 'smug';
  } else if (activeScene === 'S07') {
    zExpr = t >= EV.s07_verdict ? 'excited' : 'thinking';
    zArmL = t >= EV.s07_verdict ? { dx: -68, dy: -140 } : { dx: -42, dy: -82 };
    zArmR = t >= EV.s07_verdict ? { dx: 68, dy: -140 } : { dx: 42, dy: -82 };
    lExpr = t >= EV.s07_verdict ? 'hopeful' : 'deadpan';
  } else if (activeScene === 'S08') {
    zExpr = 'surprised';
    zBadge = t >= EV.s08_look_down ? '!' : null;
    zTilt = t >= EV.s08_look_down && t < EV.s08_rewind_start ? 0.14 : 0;
    lExpr = 'smug';
  } else {
    zExpr = 'happy';
    lExpr = 'hopeful';
  }

  updateZico(t15, {
    expr: zExpr,
    mouthOpen: rmsZ,
    blink: blinkZ,
    bob: bobZ,
    headTilt: zTilt,
    badge: zBadge,
    armL: zArmL,
    armR: zArmR,
  }, swapMix);

  updateLeo(t15, {
    expression: lExpr,
    mouthOpen: lCoverCard > 0.5 ? 0 : rmsL,
    blink: blinkL,
    headTilt: lTilt,
    coverMouthCard: lCoverCard,
    eyebrowRaise: lExpr === 'smug' ? 0.7 : 0,
  }, swapMix);

  // Update center board texture
  drawBoard(t, activeScene);

  // Update DOM HUD
  testPillEl.style.opacity = '1';
  testPillEl.innerHTML = `<span class="acc">${activeScene}</span> · ${SCENES[activeScene].title.toUpperCase()}`;

  const scTxt = getScoreText(t);
  scoreBugEl.style.opacity = scTxt ? '1' : '0';
  scoreBugEl.innerHTML = scTxt;

  // Top banner + countdown bar for interactive pauses
  let bannerHtml = '';
  let barProg = -1;
  if (activeScene === 'S01' && t < EV.s01_reveal_the) {
    bannerHtml = '<span class="l">READ IT <span class="k">FAST!</span></span>';
  } else if (activeScene === 'S03' && t >= EV.s03_viewer_pause && t < EV.s03_viewer_pause + 4.0) {
    bannerHtml = '<span class="l">WAS <span class="k">SLEEP</span> ON THE LIST?</span>';
    barProg = 1.0 - seg(t, EV.s03_viewer_pause, EV.s03_viewer_pause + 4.0);
  } else if (activeScene === 'S04' && t >= EV.s04_stare_start && t < EV.s04_stare_end) {
    bannerHtml = '<span class="l">STARE AT THE <span class="k">CENTER CROSS</span></span>';
    barProg = 1.0 - seg(t, EV.s04_stare_start, EV.s04_stare_end);
  } else if (activeScene === 'S06' && t < EV.s06_spiral_start) {
    bannerHtml = '<span class="sub">Motion Comfort: Look away if dizzy · No flashing</span>';
  } else if (activeScene === 'S06' && t >= EV.s06_spiral_start && t < EV.s06_spiral_end) {
    bannerHtml = '<span class="l">STARE AT THE <span class="k">RED DOT</span></span>';
    barProg = 1.0 - seg(t, EV.s06_spiral_start, EV.s06_spiral_end);
  } else if (activeScene === 'S06' && t >= EV.s06_face_cut && t < EV.s06_face_cut + 5.5) {
    bannerHtml = '<span class="l">LOOK AT <span class="k">LEO\'S FACE</span> NOW!</span>';
  }

  // Hide left testPill when a wide topBanner is active so they never collide!
  testPillEl.style.opacity = bannerHtml ? '0' : '1';
  topBannerEl.style.opacity = bannerHtml ? '1' : '0';
  topBannerEl.innerHTML = bannerHtml;
  cbarEl.style.opacity = barProg >= 0 ? '1' : '0';
  if (barProg >= 0) cbarFillEl.style.transform = `scaleX(${clamp(barProg).toFixed(4)})`;

  updateCaptions(t);

  // DOF focus follows subject
  if (post.dof) {
    const focusDist = camera.position.distanceTo(new THREE.Vector3(...camLook));
    post.dof.focus = focusDist;
    post.dof.aper = lockBreath ? 12 : 34;
    post.dof.maxCoc = lockBreath ? 4 : 10;
  }

  post.composer.render();
}

// ---------------------------------------------------------------------------
// YouTube Thumbnail Renderer: window.renderCover()
// LOOK CLOSER · Zico shocked clutching yellow hoodie (#F4B400) + navy backpack
// Leo pointing in red bomber (#C83737) · Optical spiral behind!
// ---------------------------------------------------------------------------
function renderCover() {
  applyLightPreset('SHOCK', 1.04);
  boardCard.visible = false;
  gorillaCard.visible = false;

  // Draw bold subtle spiral behind them
  const sctx = thumbSpiralC.ctx;
  sctx.clearRect(0, 0, 1024, 1024);
  const rg = sctx.createRadialGradient(512, 512, 40, 512, 512, 500);
  rg.addColorStop(0, '#EFE9DD');
  rg.addColorStop(0.7, '#263043');
  rg.addColorStop(1, 'rgba(16,20,28,0)');
  sctx.fillStyle = rg;
  sctx.beginPath();
  sctx.arc(512, 512, 500, 0, Math.PI * 2);
  sctx.fill();
  drawArchimedesSpiral(sctx, 512, 512, 440, 0.5);
  thumbSpiralC.tex.needsUpdate = true;
  thumbSpiralCard.visible = true;

  // Frame Zico & Leo comfortably inside thumbnail safe area
  zicoCard.position.set(-1.12, 0.0, 0.05);
  leoCard.position.set(1.12, 0.0, 0.05);
  zicoShadow.position.set(-1.12, 0.005, 0.05);
  leoShadow.position.set(1.12, 0.005, 0.05);

  // Zico on left: yellow hoodie #F4B400 (swapMix=0), navy backpack, shocked clutching hoodie!
  updateZico(0, {
    expr: 'surprised',
    mouthOpen: 0.55,
    blink: 0,
    bob: 0,
    headTilt: -0.06,
    badge: '!',
    armL: { dx: -24, dy: -94 },
    armR: { dx: 24, dy: -94 },
  }, 0.0);

  // Leo on right: red bomber #C83737 (swapMix=0), smug grin pointing LEFT toward Zico!
  updateLeo(0, {
    expression: 'smug',
    mouthOpen: 0.25,
    blink: 0,
    eyebrowRaise: 0.9,
    armR: { dx: 82, dy: -16, countFingers: 1 },
  }, 0.0);

  camera.position.set(0, 0.86, 3.65);
  camera.lookAt(0, 0.82, 0);
  camera.fov = 29;
  camera.updateProjectionMatrix();

  testPillEl.style.opacity = '0';
  scoreBugEl.style.opacity = '0';
  topBannerEl.style.opacity = '0';
  cbarEl.style.opacity = '0';
  capBoxEl.innerHTML = '';
  thumbTitleEl.style.display = 'block';
  thumbBadgeEl.style.display = 'block';

  if (post.dof) {
    post.dof.focus = 3.35;
    post.dof.aper = 26;
    post.dof.maxCoc = 8;
  }
  post.composer.render();
}

window.render = render;
window.renderCover = renderCover;
window.READY = true;
render(0);
