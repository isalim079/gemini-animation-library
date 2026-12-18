// MindFable (@mindFable079) — "The Girl Who Fell From the Sky" (987_19-dec-26_girl_fell_from_sky)
// three.js r170 · 2D Lit Paper Diorama on multiplane camera · 1080x1920 · 30 fps (15 fps drawings) · 72.00 s seamless loop
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const DUR = TL.duration;
const W = 1080;
const H = 1920;
const FPS = TL.fps || 30;

window.DUR = DUR;
await document.fonts.load('900 78px Nunito');
await document.fonts.load('900 60px Nunito');

// ---------------------------------------------------------------------------
// Deterministic Math & Easing
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutExpo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
const easeOutBack = (k, s = 1.7) => { const x = clamp(k) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
// Ease-in-out with ease-out >= 1.25x ease-in
const easeAsym = (k) => {
  const x = clamp(k);
  return x < 0.4 ? 2.5 * x * x : 1 - Math.pow(1 - x, 2.2) * 1.48;
};
// 15 fps drawing cadence at 30 fps (2-frame holds)
const stepDraw = (T) => Math.floor(T * 15 + 1e-6) / 15;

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

function isBlinking(T, period = 3.7, offset = 0.9) {
  return ((T + offset) % period) < 0.15;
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
scene.background = new THREE.Color('#10141C');
scene.fog = new THREE.FogExp2('#182030', 0.022);
const camera = new THREE.PerspectiveCamera(32, W / H, 0.08, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Canvas & 995 Lit-Card Shader (alphaTest 0.45 silhouette shadows + rim)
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
  const r = mulberry32(987);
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

function paperMat(hex, rep = 2, rough = 0.90) {
  const t = grainTex.clone();
  t.repeat.set(rep, rep);
  t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), map: t, roughness: rough, metalness: 0 });
}

const cardMats = [];
function cardMaterial(tex, opts = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex },
      tint: { value: new THREE.Color(1, 1, 1) },
      gain: { value: 0.94 },
      rimCol: { value: new THREE.Color('#FFE6B8') },
      rimAmt: { value: 0.28 },
      rimDir: { value: new THREE.Vector2(1, 0) },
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

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.2, depthWrite = true, flat = false } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const mat = cardMaterial(tex, { cut, depthWrite });
  mat.userData.flat = flat;
  const mesh = new THREE.Mesh(g, mat);
  if (castShadow && !flat) {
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
// Lighting Rig & Presets (§6 — hemi + key + fill + rim + mandatory front fill + idea light)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.9);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 24 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.5);
scene.add(fill, fill.target);
const rim = new THREE.DirectionalLight(0xffffff, 0.9);
scene.add(rim, rim.target);
const front = new THREE.DirectionalLight(0xffffff, 0.65); // Mandatory card front fill
scene.add(front, front.target);
const ideaLight = new THREE.PointLight('#FFF1C9', 0.0, 0, 2);
ideaLight.position.set(0, 0.85, 0.5);
scene.add(ideaLight);

const PRESET = {
  NORMAL: {
    exp: 1.02, hemi: ['#EFE9DD', '#3A2E24', 0.95],
    key: ['#FFF1D6', 1.85, [0.45, 0.90, 0.65]], fill: ['#C9CFD8', 0.58, [-0.7, 0.35, 0.6]],
    rim: ['#FFF1C9', 1.15, [-0.4, 0.65, -0.75]], front: 0.60,
    fog: ['#263043', 0.018], bloom: [0.18, 0.50, 1.0], grade: [0.04, 1.02, 0.04, 0.22],
    card: ['#FFFDF9', 0.95], cardRim: ['#FFE6B8', 0.24], idea: 0.0,
  },
  HAPPY: {
    exp: 1.05, hemi: ['#FFF1C9', '#3A2E24', 1.00],
    key: ['#FFE7BA', 2.00, [0.4, 0.90, 0.65]], fill: ['#BFA98A', 0.60, [-0.7, 0.35, 0.6]],
    rim: ['#FFF1C9', 1.30, [-0.35, 0.65, -0.7]], front: 0.62,
    fog: ['#134B4F', 0.016], bloom: [0.22, 0.52, 1.0], grade: [0.05, 1.04, 0.07, 0.20],
    card: ['#FFFDF7', 0.95], cardRim: ['#FFF1C9', 0.28], idea: 0.8,
  },
  MYSTERIOUS: {
    exp: 0.94, hemi: ['#9AA3B5', '#182030', 0.78],
    key: ['#C9CFD8', 1.55, [0.5, 0.8, 0.5]], fill: ['#3B4760', 0.44, [-0.8, 0.3, 0.6]],
    rim: ['#A8DCCF', 1.45, [-0.4, 0.6, -0.75]], front: 0.52,
    fog: ['#182030', 0.024], bloom: [0.22, 0.55, 1.0], grade: [0.07, 0.95, -0.03, 0.28],
    card: ['#EDF4FC', 0.91], cardRim: ['#A8DCCF', 0.36], idea: 0.0,
  },
  ANXIOUS: {
    exp: 0.92, hemi: ['#9AA3B5', '#10141C', 0.72],
    key: ['#C9CFD8', 1.50, [0.45, 0.88, 0.55]], fill: ['#263043', 0.40, [-0.7, 0.25, 0.6]],
    rim: ['#A8DCCF', 1.60, [-0.45, 0.55, -0.8]], front: 0.50,
    fog: ['#10141C', 0.026], bloom: [0.25, 0.56, 1.0], grade: [0.09, 0.92, -0.05, 0.30],
    card: ['#EBF2FA', 0.90], cardRim: ['#A8DCCF', 0.40], idea: 0.0,
  },
  SAD: {
    exp: 0.88, hemi: ['#7FA38A', '#10141C', 0.68],
    key: ['#9AA3B5', 1.35, [0.35, 0.85, 0.50]], fill: ['#182030', 0.38, [-0.7, 0.3, 0.6]],
    rim: ['#7FA38A', 1.25, [-0.4, 0.6, -0.75]], front: 0.48,
    fog: ['#134B4F', 0.028], bloom: [0.18, 0.52, 1.0], grade: [0.06, 0.86, -0.06, 0.32],
    card: ['#E4EDF2', 0.88], cardRim: ['#9AA3B5', 0.32], idea: 0.0,
  },
  REVELATION: {
    exp: 1.06, hemi: ['#FFF1C9', '#3A2E24', 1.02],
    key: ['#FFF1C9', 2.15, [-0.15, 0.95, 0.65]], fill: ['#F2C6A7', 0.62, [0.7, 0.35, 0.6]],
    rim: ['#FFF1C9', 1.70, [0.3, 0.6, -0.75]], front: 0.62,
    fog: ['#263043', 0.018], bloom: [0.30, 0.60, 1.0], grade: [0.06, 1.05, 0.08, 0.18],
    card: ['#FFFDF7', 0.96], cardRim: ['#FFF1C9', 0.38], idea: 8.0,
  },
  DREAMLIKE: {
    // Peach (#F2C6A7) and Mint (#A8DCCF) — never pink
    exp: 1.00, hemi: ['#F2C6A7', '#134B4F', 0.92],
    key: ['#F2C6A7', 1.75, [0.4, 0.85, 0.6]], fill: ['#A8DCCF', 0.62, [-0.7, 0.35, 0.6]],
    rim: ['#A8DCCF', 1.40, [-0.35, 0.65, -0.7]], front: 0.58,
    fog: ['#134B4F', 0.020], bloom: [0.26, 0.58, 1.0], grade: [0.05, 0.98, 0.05, 0.22],
    card: ['#FBF6EE', 0.94], cardRim: ['#A8DCCF', 0.34], idea: 1.0,
  },
};

const _cA = new THREE.Color(), _cB = new THREE.Color();
function mixCol(hexA, hexB, k) {
  return _cA.set(hexA).lerp(_cB.set(hexB), k).clone();
}

function applyPresetBlend(nameA, nameB, k, anchor, camPos, expOverride = null, ideaOverride = null) {
  const A = PRESET[nameA] || PRESET.NORMAL;
  const B = PRESET[nameB] || A;
  renderer.toneMappingExposure = expOverride !== null ? expOverride : lerp(A.exp, B.exp, k);
  hemi.color.copy(mixCol(A.hemi[0], B.hemi[0], k));
  hemi.groundColor.copy(mixCol(A.hemi[1], B.hemi[1], k));
  hemi.intensity = lerp(A.hemi[2], B.hemi[2], k);

  for (const [L, sA, sB] of [[key, A.key, B.key], [fill, A.fill, B.fill], [rim, A.rim, B.rim]]) {
    L.color.copy(mixCol(sA[0], sB[0], k));
    L.intensity = lerp(sA[1], sB[1], k);
    const d = new THREE.Vector3(
      lerp(sA[2][0], sB[2][0], k),
      lerp(sA[2][1], sB[2][1], k),
      lerp(sA[2][2], sB[2][2], k),
    ).normalize();
    L.target.position.set(...anchor);
    L.position.set(anchor[0] + d.x * 10, anchor[1] + d.y * 10, anchor[2] + d.z * 10);
  }
  front.intensity = lerp(A.front, B.front, k);
  front.target.position.set(...anchor);
  front.position.copy(camPos).sub(new THREE.Vector3(...anchor)).normalize().multiplyScalar(10).add(new THREE.Vector3(...anchor));

  scene.fog.color.copy(mixCol(A.fog[0], B.fog[0], k));
  scene.fog.density = lerp(A.fog[1], B.fog[1], k);
  post.bloom.strength = lerp(A.bloom[0], B.bloom[0], k);
  post.bloom.radius = lerp(A.bloom[1], B.bloom[1], k);
  post.bloom.threshold = lerp(A.bloom[2], B.bloom[2], k);
  const u = post.vig.uniforms;
  u.contrast.value = lerp(A.grade[0], B.grade[0], k);
  u.sat.value = lerp(A.grade[1], B.grade[1], k);
  u.warm.value = lerp(A.grade[2], B.grade[2], k);
  u.amt.value = lerp(A.grade[3], B.grade[3], k);

  const cardTint = mixCol(A.card[0], B.card[0], k);
  const cardGain = lerp(A.card[1], B.card[1], k);
  const rimCol = mixCol(A.cardRim[0], B.cardRim[0], k);
  const rimAmt = lerp(A.cardRim[1], B.cardRim[1], k);
  for (const m of cardMats) {
    if (m.userData.flat) {
      m.uniforms.tint.value.set('#FFFFFF');
      m.uniforms.gain.value = 0.96;
      m.uniforms.rimAmt.value = 0.0;
    } else {
      m.uniforms.tint.value.copy(cardTint);
      m.uniforms.gain.value = cardGain;
      m.uniforms.rimCol.value.copy(rimCol);
      m.uniforms.rimAmt.value = rimAmt;
    }
  }
  ideaLight.intensity = ideaOverride !== null ? ideaOverride : lerp(A.idea, B.idea, k);
}

// ---------------------------------------------------------------------------
// L0 Backdrops (z = -12, no ink)
// ---------------------------------------------------------------------------
function makeGradientBackdrop(topHex, botHex) {
  const { ctx, tex } = canvasTex(512, 1024);
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, topHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);
  tex.needsUpdate = true;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 42),
    new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }),
  );
  m.position.set(0, 2.0, -12.5);
  return m;
}

const bgStorm = makeGradientBackdrop('#10141C', '#263043');
const bgJungle = makeGradientBackdrop('#134B4F', '#182030');
const bgNight = makeGradientBackdrop('#10141C', '#182030');
const bgDawn = makeGradientBackdrop('#BFA98A', '#134B4F');
const bgDream = makeGradientBackdrop('#F2C6A7', '#134B4F');
for (const b of [bgStorm, bgJungle, bgNight, bgDawn, bgDream]) scene.add(b);

// ---------------------------------------------------------------------------
// L1 Far Set (z = -5, silhouette cards, NO ink)
// ---------------------------------------------------------------------------
const l1Storm = new THREE.Group();
const cloudCards = [];
{
  const { ctx, tex } = canvasTex(512, 256);
  ctx.fillStyle = '#3B4760';
  ctx.beginPath();
  ctx.arc(140, 160, 80, 0, Math.PI * 2);
  ctx.arc(240, 130, 95, 0, Math.PI * 2);
  ctx.arc(350, 160, 75, 0, Math.PI * 2);
  ctx.fill();
  tex.needsUpdate = true;
  const coords = [[-2.4, 3.6, -5.2], [2.2, 1.8, -5.5], [-1.8, -0.5, -5.0], [2.6, -2.0, -5.8]];
  for (const [cx, cy, cz] of coords) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.1),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    m.position.set(cx, cy, cz);
    m.userData.baseY = cy;
    l1Storm.add(m);
    cloudCards.push(m);
  }
}
scene.add(l1Storm);

const l1Jungle = new THREE.Group();
{
  // Far trunk silhouettes (#3A2E24 umber, no ink)
  const trunkMat = paperMat('#3A2E24', 2, 0.94);
  for (const [tx, tw, tz] of [[-2.9, 0.55, -5.2], [-1.3, 0.42, -5.8], [0.9, 0.48, -5.5], [2.7, 0.62, -5.0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(tw, 9.0), trunkMat);
    m.position.set(tx, 3.0, tz);
    l1Jungle.add(m);
  }
}
scene.add(l1Jungle);

// Far river glint card (S15 plant, S21, S22, S23 dawn wide river)
const riverGlintTex = (() => {
  const { ctx, tex } = canvasTex(512, 256);
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, 'rgba(19,75,79,0.2)');
  g.addColorStop(0.5, 'rgba(201,207,216,0.92)');
  g.addColorStop(1, 'rgba(47,156,149,0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 60, 512, 120);
  ctx.fillStyle = '#FFF1C9';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(50 + i * 74, 95 + (i % 2) * 24, 48, 8);
  }
  tex.needsUpdate = true;
  return tex;
})();
const riverGlintMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(3.8, 0.8),
  new THREE.MeshBasicMaterial({ map: riverGlintTex, transparent: true, opacity: 0.85, depthWrite: false }),
);
riverGlintMesh.position.set(0.0, 0.15, -4.6);
scene.add(riverGlintMesh);

// ---------------------------------------------------------------------------
// L2 Mid Set (z = -1.8, paper slabs, undergrowth, stream, hut, broken wing)
// ---------------------------------------------------------------------------
// Paper ledge slab (y = 0, depth 0.12) for storm/void shots
const ledgeSlab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.85), paperMat('#3B4760', 3));
ledgeSlab.position.set(0, -0.06, 0);
ledgeSlab.receiveShadow = true;
scene.add(ledgeSlab);

// Jungle ground slab
const jungleFloor = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.14, 6.0), paperMat('#3A2E24', 5));
jungleFloor.position.set(0, -0.07, -0.8);
jungleFloor.receiveShadow = true;
scene.add(jungleFloor);

// L2 Jungle undergrowth cards (#7FA38A sage, no ink)
const l2Jungle = new THREE.Group();
{
  const { ctx, tex } = canvasTex(512, 256);
  ctx.fillStyle = '#7FA38A';
  ctx.beginPath();
  ctx.arc(110, 220, 100, Math.PI, 0);
  ctx.arc(256, 200, 125, Math.PI, 0);
  ctx.arc(400, 220, 95, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  tex.needsUpdate = true;
  for (const [bx, by, bz, sc] of [[-1.7, 0.55, -2.0, 1.0], [1.6, 0.50, -2.2, 1.1], [0.0, 0.40, -2.4, 1.2]]) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6 * sc, 1.3 * sc),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, roughness: 0.92 }),
    );
    m.position.set(bx, by, bz);
    l2Jungle.add(m);
  }
}
scene.add(l2Jungle);

// Stream / River strip (resizable width for S16, S18, S19, S20, S29)
const streamTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  ctx.fillStyle = '#134B4F';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#2F9C95';
  ctx.fillRect(60, 0, 392, 512);
  ctx.fillStyle = '#C9CFD8';
  for (let i = 0; i < 14; i++) {
    ctx.fillRect(85 + (i % 4) * 90, i * 36 + 10, 56, 7);
  }
  tex.needsUpdate = true;
  return tex;
})();
const streamMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(6.5, 1.2),
  new THREE.MeshStandardMaterial({ map: streamTex, roughness: 0.65, metalness: 0 }),
);
streamMesh.rotation.x = -Math.PI / 2;
streamMesh.position.set(0, 0.012, -0.15);
scene.add(streamMesh);

// Gold Thread card (S16 — drawn gold stroke revealed ahead of girl's feet)
const goldThreadCanvas = canvasTex(1024, 256);
const goldThreadMesh = cardMesh(goldThreadCanvas.tex, 4.6, 1.15, { flat: true, castShadow: false, depthWrite: false });
goldThreadMesh.position.set(0.3, 0.25, 0.18);
scene.add(goldThreadMesh);

// L2 Broken wing tip (S01/S34 top-right, fog, no ink)
const l2WingCanvas = canvasTex(512, 256);
{
  const c = l2WingCanvas.ctx;
  c.fillStyle = '#9AA3B5';
  c.beginPath();
  c.moveTo(40, 110); c.lineTo(470, 70); c.lineTo(450, 175); c.lineTo(70, 195); c.closePath();
  c.fill();
  l2WingCanvas.tex.needsUpdate = true;
}
const l2WingMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.9, 0.95),
  new THREE.MeshBasicMaterial({ map: l2WingCanvas.tex, transparent: true, opacity: 0.72, depthWrite: false }),
);
l2WingMesh.position.set(1.5, 2.8, -2.0);
l2WingMesh.rotation.z = -0.25;
scene.add(l2WingMesh);

// Additive light shafts (S09 dappled jungle light)
const shaftTex = (() => {
  const { ctx, tex } = canvasTex(256, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, 'rgba(255,241,201,0.30)');
  g.addColorStop(1, 'rgba(255,241,201,0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(90, 0); ctx.lineTo(185, 0); ctx.lineTo(250, 512); ctx.lineTo(15, 512);
  ctx.closePath();
  ctx.fill();
  tex.needsUpdate = true;
  return tex;
})();
const lightShaft = new THREE.Mesh(
  new THREE.PlaneGeometry(2.6, 5.2),
  new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
);
lightShaft.position.set(0.8, 2.2, -0.8);
lightShaft.rotation.z = 0.24;
scene.add(lightShaft);

// Additive lightning bolt (S07)
const boltTex = (() => {
  const { ctx, tex } = canvasTex(256, 512);
  ctx.strokeStyle = '#FFF1C9';
  ctx.lineWidth = 18;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(140, 0); ctx.lineTo(95, 165); ctx.lineTo(155, 210); ctx.lineTo(110, 440);
  ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const boltMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.4, 3.2),
  new THREE.MeshBasicMaterial({ map: boltTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
);
boltMesh.position.set(0.35, 2.35, 0.2);
scene.add(boltMesh);

// ---------------------------------------------------------------------------
// L3 Action Plane Cards (z = -0.3 .. +0.3, ONLY layer with #2B2B2B ink)
// ---------------------------------------------------------------------------
// Zico card (from zico_rig.js ONLY)
const zicoCv = canvasTex(768, 896);
const zicoMesh = cardMesh(zicoCv.tex, 0.94, 1.10, { pivotBottom: true });
scene.add(zicoMesh);

// Leo card (from leo_rig.js)
const leoCv = canvasTex(768, 896);
const leoMesh = cardMesh(leoCv.tex, 0.94, 1.10, { pivotBottom: true });
scene.add(leoMesh);

// Girl card (from cast_rig.js)
const girlCv = canvasTex(768, 896);
const girlMesh = cardMesh(girlCv.tex, 0.88, 1.04, { pivotBottom: true });
scene.add(girlMesh);

// Two men cards (S27)
const man1Cv = canvasTex(640, 896);
const man1Mesh = cardMesh(man1Cv.tex, 0.92, 1.24, { pivotBottom: true });
const man2Cv = canvasTex(640, 896);
const man2Mesh = cardMesh(man2Cv.tex, 0.92, 1.24, { pivotBottom: true });
scene.add(man1Mesh, man2Mesh);

// Seat row card (reused in S01, S05, S08, S09, S32, S34)
const seatCv = canvasTex(768, 512);
window.MindFableCast.drawSeatRow(seatCv.ctx, 768, 512, true);
seatCv.tex.needsUpdate = true;
const seatMesh = cardMesh(seatCv.tex, 1.65, 1.10);
scene.add(seatMesh);

// Empty seat row (S09 after girl stands up)
const seatEmptyCv = canvasTex(768, 512);
window.MindFableCast.drawSeatRow(seatEmptyCv.ctx, 768, 512, false);
seatEmptyCv.tex.needsUpdate = true;
const seatEmptyMesh = cardMesh(seatEmptyCv.tex, 1.45, 0.96);
scene.add(seatEmptyMesh);

// Plane + broken wing (S07)
const planeCv = canvasTex(768, 384);
const planeMesh = cardMesh(planeCv.tex, 2.8, 1.4);
const wingCv = canvasTex(384, 256);
window.MindFableCast.drawBrokenWing(wingCv.ctx, 384, 256);
wingCv.tex.needsUpdate = true;
const wingMesh = cardMesh(wingCv.tex, 1.1, 0.72);
scene.add(planeMesh, wingMesh);

// Open-sided hut + boat (S24, S25, S27)
const hutCv = canvasTex(1024, 640);
window.MindFableCast.drawHut(hutCv.ctx, 1024, 640, true);
hutCv.tex.needsUpdate = true;
const hutMesh = cardMesh(hutCv.tex, 3.6, 2.25, { pivotBottom: true });
scene.add(hutMesh);

// Canoe + girl + paddling man (S29)
const canoeCv = canvasTex(896, 512);
const canoeMesh = cardMesh(canoeCv.tex, 2.4, 1.38);
scene.add(canoeMesh);

// Flat graphic cards (castShadow:false, depthWrite:false): ruler, parachute, parents inset, map, mech inset
const rulerCv = canvasTex(256, 768);
window.MindFableCast.drawRuler(rulerCv.ctx, 256, 768);
rulerCv.tex.needsUpdate = true;
const rulerMesh = cardMesh(rulerCv.tex, 0.72, 2.20, { flat: true, castShadow: false, depthWrite: false });
scene.add(rulerMesh);

const paraCv = canvasTex(384, 384);
const paraMesh = cardMesh(paraCv.tex, 0.78, 0.78, { flat: true, castShadow: false, depthWrite: false });
scene.add(paraMesh);

const parentsCv = canvasTex(640, 280);
window.MindFableCast.drawParentsInset(parentsCv.ctx, 640, 280);
parentsCv.tex.needsUpdate = true;
const parentsMesh = cardMesh(parentsCv.tex, 1.15, 0.50, { flat: true, castShadow: false, depthWrite: false });
scene.add(parentsMesh);

const mapCv = canvasTex(1024, 640);
const mapMesh = cardMesh(mapCv.tex, 2.25, 1.40, { flat: true, castShadow: false, depthWrite: false });
scene.add(mapMesh);

const mechCv = canvasTex(512, 384);
const mechMesh = cardMesh(mechCv.tex, 1.20, 0.90, { flat: true, castShadow: false, depthWrite: false });
scene.add(mechMesh);

// Stump card (S12) & resting tree trunk (S21)
const stumpMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.32), paperMat('#6E5846', 2));
stumpMesh.position.set(0, 0.18, -0.08);
scene.add(stumpMesh);

const restTreeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.6, 0.25), paperMat('#3A2E24', 3));
restTreeMesh.position.set(0.38, 1.8, -0.22);
scene.add(restTreeMesh);

// ---------------------------------------------------------------------------
// L4 Foreground Cards (z = +0.85, dark, blurred by DOF, NO ink)
// ---------------------------------------------------------------------------
const rainTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  ctx.strokeStyle = 'rgba(201, 207, 216, 0.34)';
  ctx.lineWidth = 3;
  const r = mulberry32(42);
  for (let i = 0; i < 65; i++) {
    const x = r() * 512, y = r() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 16, y + 68);
    ctx.stroke();
  }
  tex.needsUpdate = true;
  return tex;
})();
const rainCard = new THREE.Mesh(
  new THREE.PlaneGeometry(5.5, 8.0),
  new THREE.MeshBasicMaterial({ map: rainTex, transparent: true, opacity: 0.75, depthWrite: false }),
);
rainCard.position.set(0, 1.2, 0.95);
scene.add(rainCard);

// Dark L4 canopy leaf cards (sweep shut in S08 17.35-17.45 & close overhead in S13)
const leafTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  ctx.fillStyle = '#0D1F22';
  ctx.beginPath();
  ctx.ellipse(256, 256, 240, 140, -0.2, 0, Math.PI * 2);
  ctx.fill();
  tex.needsUpdate = true;
  return tex;
})();
const leafL = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.4), new THREE.MeshBasicMaterial({ map: leafTex, transparent: true, depthWrite: false }));
const leafR = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.4), new THREE.MeshBasicMaterial({ map: leafTex, transparent: true, depthWrite: false }));
scene.add(leafL, leafR);

// ---------------------------------------------------------------------------
// Character Redraw Helpers (15 fps cadence — redraw only when params change)
// ---------------------------------------------------------------------------
let lastZicoKey = '';
function mapZicoExpr(e) {
  if (e === 'shocked' || e === 'surprised') return 'surprised';
  if (e === 'sad' || e === 'uneasy' || e === 'serious') return 'worried';
  if (e === 'realization' || e === 'warm') return 'thinking';
  return e || 'thinking';
}
function updateZico(opts, extraQ = 0) {
  const keyStr = JSON.stringify(opts) + '|' + extraQ.toFixed(2);
  if (keyStr === lastZicoKey) return;
  lastZicoKey = keyStr;
  const { ctx, cv, tex } = zicoCv;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const { expression, squash = 1, headTilt = 0, ...rest } = opts;
  ctx.save();
  // Feet anchored cleanly at bottom of card (y = 0.94 * H) so Zico stands solidly on ground/ledge
  const baseY = cv.height * 0.94;
  ctx.translate(cv.width * 0.5, baseY);
  ctx.scale(1 / Math.sqrt(Math.max(0.8, squash)), squash);
  window.MindFableZico.drawZico(ctx, {
    x: 0,
    y: 0,
    scale: 2.35,
    backpack: false,
    headTilt: (headTilt * Math.PI) / 180,
    expr: mapZicoExpr(expression),
    ...(extraQ > 0.5 ? { badge: '?' } : {}),
    ...rest,
  });
  ctx.restore();
  tex.needsUpdate = true;
}

let lastLeoKey = '';
function updateLeo(opts) {
  const keyStr = JSON.stringify(opts);
  if (keyStr === lastLeoKey) return;
  lastLeoKey = keyStr;
  const { ctx, cv, tex } = leoCv;
  ctx.clearRect(0, 0, cv.width, cv.height);
  window.MindFableLeo.drawLeo(ctx, {
    x: cv.width * 0.5,
    y: cv.height * 0.62,
    scale: 2.35,
    ...opts,
  });
  tex.needsUpdate = true;
}

let lastGirlKey = '';
function updateGirl(opts) {
  const keyStr = JSON.stringify(opts);
  if (keyStr === lastGirlKey) return;
  lastGirlKey = keyStr;
  const { ctx, cv, tex } = girlCv;
  ctx.clearRect(0, 0, cv.width, cv.height);
  window.MindFableCast.drawGirl(ctx, {
    x: cv.width * 0.5,
    y: cv.height * 0.62,
    scale: 2.30,
    ...opts,
  });
  tex.needsUpdate = true;
}

let lastMan1Key = '', lastMan2Key = '';
function updateMen(o1, o2) {
  const k1 = JSON.stringify(o1);
  if (k1 !== lastMan1Key) {
    lastMan1Key = k1;
    man1Cv.ctx.clearRect(0, 0, man1Cv.cv.width, man1Cv.cv.height);
    window.MindFableCast.drawMan(man1Cv.ctx, { x: 320, y: 540, scale: 2.25, shirt: '#3A2E24', ...o1 });
    man1Cv.tex.needsUpdate = true;
  }
  const k2 = JSON.stringify(o2);
  if (k2 !== lastMan2Key) {
    lastMan2Key = k2;
    man2Cv.ctx.clearRect(0, 0, man2Cv.cv.width, man2Cv.cv.height);
    window.MindFableCast.drawMan(man2Cv.ctx, { x: 320, y: 540, scale: 2.25, shirt: '#6E5846', ...o2 });
    man2Cv.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------------------
// Camera Evaluator (1:1 Numeric Keys from scene.json + Breath Shake)
// ---------------------------------------------------------------------------
function evalShotCamera(shot, T) {
  const keys = shot.keys;
  let k0 = keys[0], k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (T >= keys[i].t && T <= keys[i + 1].t) {
      k0 = keys[i];
      k1 = keys[i + 1];
      break;
    }
  }
  let u = seg(T, k0.t, k1.t);
  if (shot.move === 'PUSH_SNAP') u = easeOutExpo(u);
  else if (shot.move === 'PUSH_SLOW' || shot.move === 'TRUCK_R' || shot.move === 'PULL_OUT' || shot.move === 'LOOP_EASE') u = easeAsym(u);
  else u = smooth(u);

  const p = [lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u)];
  const l = [lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u)];
  const f = lerp(k0.f, k1.f, u);

  // Subtle seeded breath shake (0.06-0.10 deg), zeroed at exact loop boundary (t = 0 and t = DUR)
  const loopMask = Math.min(seg(T, 0, 0.25), seg(DUR - T, 0, 0.25));
  const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  const amp = 0.0032 * d * loopMask;
  p[0] += (0.6 * Math.sin(0.9 * T) + 0.25 * Math.sin(2.3 * T + 1)) * amp;
  p[1] += (0.5 * Math.sin(1.1 * T + 2) + 0.2 * Math.sin(2.9 * T)) * amp;

  camera.fov = f;
  camera.near = clamp(0.04 * d, 0.01, 0.5);
  camera.far = 60;
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  camera.updateProjectionMatrix();

  const aper = shot.shot_type === 'CU' || shot.shot_type === 'ECU' ? 42 : shot.shot_type === 'MS' || shot.shot_type === 'MCU' ? 45 : 59;
  if (post.dof && post.dof.uniforms) {
    post.dof.uniforms.focus.value = d;
    post.dof.uniforms.aperture.value = aper;
  }
  return { p, l, d };
}

// ---------------------------------------------------------------------------
// DOM Captions & Overlays
// ---------------------------------------------------------------------------
const hookEl = document.getElementById('hookText');
const pillEl = document.getElementById('topPill');
const stampEl = document.getElementById('stampBox');
const coverEl = document.getElementById('coverTitle');
const capsEl = document.getElementById('caps');
const flashEl = document.getElementById('flashOverlay');
const whipEl = document.getElementById('whipOverlay');

function renderCaptions(T) {
  let active = null;
  for (const cap of TL.captions) {
    if (T >= cap.t0 - 0.02 && T <= cap.t1 + 0.12) {
      active = cap;
      break;
    }
  }
  if (!active) {
    capsEl.innerHTML = '';
    return;
  }
  const byLine = [];
  for (const w of active.words) {
    if (!byLine[w.line]) byLine[w.line] = [];
    byLine[w.line].push(w);
  }
  let html = '<div class="cap">';
  for (const row of byLine) {
    if (!row) continue;
    html += '<span class="line">';
    for (const w of row) {
      // Pop on onset: 0.86 -> 1.06 -> 1.0 over 0.14 s
      const dt = T - w.t0;
      let sc = 1.0;
      let op = 1.0;
      if (dt < 0) {
        op = 0.0;
      } else if (dt < 0.07) {
        sc = lerp(0.86, 1.06, dt / 0.07);
      } else if (dt < 0.14) {
        sc = lerp(1.06, 1.0, (dt - 0.07) / 0.07);
      }
      const cls = w.kw ? 'w k' : 'w';
      html += `<span class="${cls}" style="opacity:${op.toFixed(2)};transform:scale(${sc.toFixed(3)})">${w.w}</span>`;
    }
    html += '</span>';
  }
  html += '</div>';
  capsEl.innerHTML = html;
}

function hideAll() {
  for (const o of [
    bgStorm, bgJungle, bgNight, bgDawn, bgDream,
    l1Storm, l1Jungle, riverGlintMesh,
    ledgeSlab, jungleFloor, l2Jungle, streamMesh, goldThreadMesh, l2WingMesh, lightShaft, boltMesh,
    zicoMesh, leoMesh, girlMesh, man1Mesh, man2Mesh, seatMesh, seatEmptyMesh,
    planeMesh, wingMesh, hutMesh, canoeMesh, rulerMesh, paraMesh, parentsMesh, mapMesh, mechMesh,
    stumpMesh, restTreeMesh, rainCard, leafL, leafR,
  ]) {
    o.visible = false;
  }
}

// ---------------------------------------------------------------------------
// Main Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
function renderFrame(T) {
  T = clamp(T, 0, DUR);
  const Td = stepDraw(T);
  coverEl.style.opacity = '0';

  // Find active shot
  let shotIdx = 0;
  for (let i = 0; i < SC.shots.length; i++) {
    if (T >= SC.shots[i].t0 && (T < SC.shots[i].t1 || i === SC.shots.length - 1)) {
      shotIdx = i;
      break;
    }
  }
  const shot = SC.shots[shotIdx];
  const sid = shot.id;
  const st = T - shot.t0;
  const sdur = Math.max(0.01, shot.t1 - shot.t0);
  const su = clamp(st / sdur);

  const zRms = getRms(TL.rms_zico, T);
  const lRms = getRms(TL.rms_leo, T);
  const zBlink = isBlinking(Td, 3.8, 0.7) ? 1 : 0;
  const lBlink = isBlinking(Td, 4.3, 1.5) ? 1 : 0;

  hideAll();
  const cam = evalShotCamera(shot, T);

  // Default UI state
  hookEl.style.opacity = '0';
  pillEl.style.opacity = '0';
  stampEl.style.opacity = '0';
  stampEl.className = '';
  flashEl.style.opacity = '0';
  whipEl.style.opacity = '0';

  // Lighting preset + motivated blend + SHOCK flashes
  let presetA = shot.preset;
  let presetB = shot.preset;
  let presetK = 0;
  let expOv = null;
  let ideaOv = null;

  if (sid === 'S08') { presetA = 'ANXIOUS'; presetB = 'SAD'; presetK = seg(T, 14.90, 16.10); }
  else if (sid === 'S16') { presetA = 'NORMAL'; presetB = 'HAPPY'; presetK = seg(T, 34.20, 35.00); }
  else if (sid === 'S23') {
    const revK = seg(T, 45.25, 46.45);
    expOv = lerp(0.92, 1.12, revK);
    ideaOv = lerp(0.0, 8.0, revK);
  } else if (sid === 'S25') { presetA = 'HAPPY'; presetB = 'SAD'; presetK = seg(T, 49.35, 49.95); }
  else if (sid === 'S27') { presetA = 'SAD'; presetB = 'HAPPY'; presetK = seg(T, 53.25, 53.85); }
  else if (sid === 'S30') { presetA = 'DREAMLIKE'; presetB = 'NORMAL'; presetK = seg(T, 62.60, 64.00); }
  else if (sid === 'S31') { presetA = 'NORMAL'; presetB = 'ANXIOUS'; presetK = seg(T, 64.10, 65.60); }

  // SHOCK flashes: 80 ms at 1.00 (S01) & 12.55 (S07); 33 ms (1 frame at 30 fps) at 3.37 (S03)
  if (Math.abs(T - 1.00) < 0.04) { expOv = 1.45; flashEl.style.opacity = '0.32'; }
  else if (Math.abs(T - 3.37) < 0.025) { expOv = 1.45; flashEl.style.opacity = '0.40'; }
  else if (Math.abs(T - 12.55) < 0.04) { expOv = 1.45; flashEl.style.opacity = '0.45'; }

  // Animate storm clouds sliding down 0.8 m/s
  for (const c of cloudCards) {
    c.position.y = ((c.userData.baseY - T * 0.8 + 4) % 8) - 2.5;
  }
  rainCard.position.y = 1.2 - ((T * 3.5) % 1.4);

  // -------------------------------------------------------------------------
  // Per-Shot Staging (S01 .. S34)
  // -------------------------------------------------------------------------
  if (sid === 'S01' || sid === 'S34') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    l2WingMesh.visible = true;
    ledgeSlab.visible = true;
    rainCard.visible = true;

    // Seat row rotating 0 -> 40 deg clockwise in S01; easing back to 0 deg at t = DUR in S34
    seatMesh.visible = true;
    seatMesh.scale.set(0.92, 0.92, 1);
    seatMesh.position.set(0.42, 1.52, -0.15);
    const rotDeg = sid === 'S01' ? lerp(0, -40, su) : lerp(-22, 0, smooth(su));
    seatMesh.rotation.z = (rotDeg * Math.PI) / 180;

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.85, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    const sq = sid === 'S01' && T >= 0.05 && T <= 0.25 ? 0.94 : 1.0;
    updateZico({ expression: 'shocked', mouthOpen: sid === 'S01' ? Math.max(0.25, zRms) : 0.25, armL: { dx: -64, dy: -46 }, blink: zBlink, squash: sq });

    leoMesh.visible = true;
    leoMesh.position.set(0.85, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({ expression: 'shock', handsOnHead: 1, mouthOpen: 0.35, blink: lBlink });

    // Frame-0 hook text fully visible at t = 0; fades back in 71.60-72.00 to match frame 0
    hookEl.style.opacity = sid === 'S01' ? '1' : String(seg(T, 71.60, 72.00));
  } else if (sid === 'S02') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    ledgeSlab.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(-0.12, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    updateZico({ expression: 'surprised', mouthOpen: zRms, blink: zBlink }, seg(T, 2.90, 3.05));
    leoMesh.visible = true;
    leoMesh.position.set(0.68, 0, 0.22);
    updateLeo({ expression: 'shock', blink: lBlink });
  } else if (sid === 'S03') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    ledgeSlab.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    const stretch = T >= 4.00 && T <= 4.35 ? 1.12 : 1.0;
    updateLeo({ expression: 'shock', mouthOpen: lRms, sweat: 1, squash: stretch, blink: lBlink });
  } else if (sid === 'S04') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    ledgeSlab.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(-0.18, 0, 0.05);
    zicoMesh.scale.set(0.88, 0.88, 1);
    const pointArm = T >= 5.20 && T <= 5.65 ? { dx: 64, dy: -22 } : null;
    updateZico({ expression: 'serious', mouthOpen: zRms, ...(pointArm ? { armR: pointArm } : {}), blink: zBlink });

    // Source pill LANSA FLIGHT 508 (4.60-6.40 <= 2 s)
    if (T >= 4.60 && T <= 6.40) {
      pillEl.textContent = 'LANSA FLIGHT 508';
      pillEl.style.opacity = '1';
    }
    if (T >= 5.00) {
      const sc = T < 5.15 ? lerp(0.88, 1.0, seg(T, 5.00, 5.15)) : 1.0;
      stampEl.innerHTML = '1971 • PERU • AGE 17';
      stampEl.style.opacity = '1';
      stampEl.style.transform = `translateX(-50%) scale(${sc.toFixed(3)})`;
    }
  } else if (sid === 'S05') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    ledgeSlab.visible = true;
    rulerMesh.visible = true;
    rulerMesh.position.set(-0.52, 0.55, -0.10);
    rulerMesh.scale.set(0.72, 0.72, 1);

    seatMesh.visible = true;
    seatMesh.scale.set(0.54, 0.54, 1);
    seatMesh.position.set(0.22, lerp(1.45, -0.05, su), 0.0);
    seatMesh.rotation.z = -su * 2.4;

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.22, -0.35, 0.12);
    zicoMesh.scale.set(0.56, 0.56, 1);
    updateZico({ expression: 'surprised', mouthOpen: zRms, armR: { dx: 54, dy: -52 }, blink: zBlink });

    stampEl.innerHTML = 'ABOUT <span class="gold">3,000 METRES</span>';
    stampEl.className = 'dark';
    stampEl.style.opacity = '1';
    stampEl.style.transform = 'translateX(-50%)';
  } else if (sid === 'S06') {
    bgStorm.visible = true;
    ledgeSlab.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0, 0.05);
    const droop = seg(T, 11.65, 12.10);
    updateLeo({ expression: droop > 0.5 ? 'doubt' : 'hopeful', armsUp: 1 - droop, mouthOpen: lRms, blink: lBlink });

    paraMesh.visible = true;
    paraMesh.position.set(0, 1.18, 0.02);
    const rx = T >= 12.12 ? easeOutBack(seg(T, 12.12, 12.15)) : 0;
    window.MindFableCast.drawParachute(paraCv.ctx, 384, 384, rx);
    paraCv.tex.needsUpdate = true;
  } else if (sid === 'S07') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    ledgeSlab.visible = true;
    rainCard.visible = true;

    const wingDetached = T >= 13.30;
    window.MindFableCast.drawPlane(planeCv.ctx, 768, 384, !wingDetached);
    planeCv.tex.needsUpdate = true;
    planeMesh.visible = true;
    const planeExit = seg(T, 13.50, 14.35);
    planeMesh.position.set(lerp(0, -1.6, planeExit), lerp(1.55, 3.8, planeExit), -0.1);
    planeMesh.rotation.z = lerp(0.05, 0.35, planeExit);

    if (T >= 12.50 && T <= 12.75) {
      boltMesh.visible = true;
      boltMesh.position.set(0.25, 2.35, 0.12);
    }
    if (wingDetached) {
      wingMesh.visible = true;
      const wu = seg(T, 13.30, 14.90);
      wingMesh.position.set(lerp(0.25, 1.85, wu), lerp(1.35, -0.4, wu), 0.05);
      wingMesh.rotation.z = -wu * 3.8;
    }

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.55, 0, 0.15);
    zicoMesh.scale.set(0.38, 0.38, 1);
    updateZico({ expression: 'uneasy', mouthOpen: zRms, blink: zBlink });
    leoMesh.visible = true;
    leoMesh.position.set(0.55, 0, 0.15);
    leoMesh.scale.set(0.38, 0.38, 1);
    updateLeo({ expression: 'dread', blink: lBlink });
  } else if (sid === 'S08') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    seatMesh.visible = true;
    seatMesh.scale.set(0.45, 0.45, 1);
    seatMesh.position.set(0, lerp(3.4, 0.4, su), 0);
    seatMesh.rotation.z = -su * 4.2;

    // Rising canopy at bottom + L4 leaf sweep 17.35-17.45
    l2Jungle.visible = true;
    l2Jungle.position.set(0, lerp(-2.2, -0.2, su), 0.5);
    const sweep = seg(T, 17.30, 17.45);
    if (sweep > 0.01) {
      leafL.visible = leafR.visible = true;
      leafL.position.set(lerp(-3.2, -0.5, sweep), 1.2, 1.2);
      leafR.position.set(lerp(3.2, 0.5, sweep), 1.2, 1.2);
    }
  } else if (sid === 'S09') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    l2Jungle.visible = true;
    l2Jungle.position.set(0, 0, 0);
    lightShaft.visible = true;

    seatEmptyMesh.visible = true;
    seatEmptyMesh.position.set(-0.95, 0.38, -0.25);
    seatEmptyMesh.rotation.z = -0.35;

    girlMesh.visible = true;
    const isSit = T < 19.20;
    const stepX = T >= 19.70 ? lerp(0.0, 0.22, seg(T, 19.70, 20.30)) : 0;
    girlMesh.position.set(stepX, 0, 0.02);
    const gSq = T >= 17.60 && T <= 17.90 ? 0.92 : 1.0;
    updateGirl({ pose: isSit ? 'sit_up' : 'stand_hurt', walkPhase: T >= 19.70 ? (Td - 19.7) * 6 : 0, squash: gSq });

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.62, 0, 0.14);
    zicoMesh.scale.set(0.85, 0.85, 1);
    updateZico({ expression: 'sad', mouthOpen: zRms, blink: zBlink });

    leoMesh.visible = true;
    leoMesh.position.set(0.82, 0, 0.14);
    leoMesh.scale.set(0.85, 0.85, 1);
    updateLeo({ expression: 'dread', headTilt: -6, blink: lBlink });

    if (T >= 17.55 && T <= 19.50) {
      pillEl.textContent = 'NEXT MORNING';
      pillEl.style.opacity = '1';
    }
  } else if (sid === 'S10') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({ expression: 'dread', eyeLookX: 4, mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S11') {
    bgJungle.visible = true;
    jungleFloor.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(-0.26, 0, 0.05);
    zicoMesh.scale.set(0.72, 0.72, 1);
    updateZico({ expression: 'sad', headTilt: 8, mouthOpen: zRms, blink: zBlink });
    leoMesh.visible = true;
    leoMesh.position.set(0.26, 0, 0.05);
    leoMesh.scale.set(0.72, 0.72, 1);
    updateLeo({ expression: 'dread', blink: lBlink });

    if (T >= 22.00) {
      stampEl.className = 'dark';
      stampEl.innerHTML = T >= 23.30 ? '92 PEOPLE<span class="sub">1 MADE IT OUT</span>' : '92 PEOPLE';
      stampEl.style.opacity = '1';
      stampEl.style.transform = 'translateX(-50%)';
    }
  } else if (sid === 'S12') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    stumpMesh.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0.08, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({ expression: T > 26.0 ? 'doubt' : 'hopeful', seated: 1, armsFolded: 1, mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S13') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    l2Jungle.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(-0.18, 0, 0.05);
    zicoMesh.scale.set(0.92, 0.92, 1);
    const shakeTilt = Math.sin(Td * 12) * 7;
    updateZico({ expression: 'serious', headTilt: shakeTilt, mouthOpen: zRms, blink: zBlink });

    // Overhead L4 canopy leaf cards closing together (no sky gap by 29.40)
    const closeK = seg(T, 27.10, 29.40);
    leafL.visible = leafR.visible = true;
    leafL.position.set(lerp(-2.2, -0.55, closeK), lerp(2.2, 1.55, closeK), 0.9);
    leafR.position.set(lerp(2.2, 0.55, closeK), lerp(2.2, 1.55, closeK), 0.9);
  } else if (sid === 'S14') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(0.06, -0.05, 0.05);
    zicoMesh.scale.set(0.82, 0.82, 1);
    updateZico({ expression: 'warm', mouthOpen: zRms, armL: { dx: -60, dy: -20 }, blink: zBlink });

    parentsMesh.visible = true;
    parentsMesh.position.set(0.0, 1.02, 0.08);
    parentsMesh.scale.set(0.78, 0.78, 1);
  } else if (sid === 'S15') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(-0.08, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    updateZico({ expression: 'serious', mouthOpen: zRms, armR: { dx: 52, dy: -56 }, blink: zBlink });

    if (T >= 32.90) {
      riverGlintMesh.visible = true;
      riverGlintMesh.position.set(0.65, 0.52, -2.5);
      riverGlintMesh.scale.set(0.32, 0.32, 1);
    }
  } else if (sid === 'S16') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    l2Jungle.visible = true;
    streamMesh.visible = true;
    streamMesh.scale.set(1.0, 0.45, 1);
    streamMesh.position.set(0.2, 0.015, 0.05);

    // Girl wading downstream x +0.2 -> +1.35
    girlMesh.visible = true;
    girlMesh.position.set(lerp(0.15, 1.35, su), 0, 0.05);
    updateGirl({ pose: 'wade_up', walkPhase: Td * 5.2 });

    // Gold Thread draws ahead of her feet (34.40-36.40)
    const gProg = seg(T, 34.40, 36.40);
    goldThreadMesh.visible = true;
    goldThreadMesh.position.set(0.55, 0.25, 0.20);
    {
      const c = goldThreadCanvas.ctx;
      c.clearRect(0, 0, 1024, 256);
      if (gProg > 0.01) {
        c.strokeStyle = '#F4B400';
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.setLineDash([960 * gProg, 1200]);
        c.beginPath();
        c.moveTo(40, 160);
        c.quadraticCurveTo(340, 80, 560, 145);
        c.quadraticCurveTo(780, 200, 980, 115);
        c.stroke();
      }
      goldThreadCanvas.tex.needsUpdate = true;
    }

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.95, 0, 0.14);
    zicoMesh.scale.set(0.85, 0.85, 1);
    updateZico({ expression: 'warm', mouthOpen: zRms, blink: zBlink });
    leoMesh.visible = true;
    leoMesh.position.set(-1.55, 0, 0.16);
    leoMesh.scale.set(0.85, 0.85, 1);
    updateLeo({ expression: 'hopeful', walkPhase: Td * 5.0, blink: lBlink });
  } else if (sid === 'S17') {
    bgJungle.visible = true;
    jungleFloor.visible = true;
    mapMesh.visible = true;
    mapMesh.position.set(0, 0.78, 0.0);
    mapMesh.scale.set(0.56, 0.56, 1);
    const pGlow = seg(T, 38.40, 38.75);
    ideaOv = lerp(0, 8.0, pGlow);
    window.MindFableCast.drawMap(mapCv.ctx, 1024, 640, smooth(seg(T, 36.75, 38.35)), pGlow);
    mapCv.tex.needsUpdate = true;

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.42, -0.30, 0.18);
    zicoMesh.scale.set(0.68, 0.68, 1);
    updateZico({ expression: 'warm', armR: { dx: 64, dy: -36 }, blink: zBlink });
    leoMesh.visible = true;
    leoMesh.position.set(0.42, -0.30, 0.18);
    leoMesh.scale.set(0.68, 0.68, 1);
    updateLeo({ expression: 'hopeful', headTilt: -8, mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S18' || sid === 'S19' || sid === 'S20') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    streamMesh.visible = true;
    const wid = sid === 'S18' ? 0.65 : sid === 'S19' ? 1.25 : 2.35;
    streamMesh.scale.set(1.0, wid, 1);

    girlMesh.visible = true;
    girlMesh.position.set(lerp(-0.25, 0.35, su), 0, 0.05);
    const gPose = sid === 'S18' ? 'wade_up' : sid === 'S19' ? 'wade_mid' : 'wade_slump';
    updateGirl({ pose: gPose, walkPhase: Td * (sid === 'S20' ? 2.6 : 4.4) });

    if (sid === 'S18' && st < 0.18) {
      whipEl.style.opacity = String(0.75 * (1 - st / 0.18));
    }
    if (sid === 'S20') {
      rainCard.visible = true;
    }

    const dayLabel = sid === 'S18' ? 'DAY 3' : sid === 'S19' ? 'DAY 5' : 'DAY 7';
    stampEl.className = 'dark';
    stampEl.innerHTML = `<span class="gold">${dayLabel}</span>`;
    stampEl.style.opacity = '1';
    stampEl.style.transform = 'translateX(-50%)';
  } else if (sid === 'S21') {
    bgNight.visible = true;
    jungleFloor.visible = true;
    restTreeMesh.visible = true;
    rainCard.visible = true;
    riverGlintMesh.visible = true;
    riverGlintMesh.position.set(1.35, 0.35, -3.5);
    riverGlintMesh.scale.set(0.55, 0.45, 1);

    girlMesh.visible = true;
    girlMesh.position.set(0.22, 0, 0.02);
    updateGirl({ pose: 'rest_tree', headBow: lerp(4, 14, su) });

    leoMesh.visible = true;
    leoMesh.position.set(-0.82, 0, 0.15);
    leoMesh.scale.set(0.88, 0.88, 1);
    updateLeo({ expression: 'dread', mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S22') {
    bgNight.visible = true;
    jungleFloor.visible = true;
    riverGlintMesh.visible = true;
    riverGlintMesh.position.set(0.95, 0.55, -3.8);
    riverGlintMesh.scale.set(0.65, 0.5, 1);

    zicoMesh.visible = true;
    zicoMesh.position.set(0, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    updateZico({ expression: 'warm', headTilt: -5, mouthOpen: zRms, blink: zBlink });
  } else if (sid === 'S23') {
    // ZICO LOOK (silent, 62.8-66.0% of runtime, REVELATION light)
    bgDawn.visible = true;
    riverGlintMesh.visible = true;
    riverGlintMesh.position.set(0, 0.40, -4.2);
    riverGlintMesh.scale.set(1.6, 0.9, 1);

    zicoMesh.visible = true;
    zicoMesh.position.set(0, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    const breathSq = T >= 45.90 && T <= 46.50 ? 1.0 + 0.03 * Math.sin(seg(T, 45.90, 46.50) * Math.PI) : 1.0;
    updateZico({ expression: 'realization', mouthOpen: 0, squash: breathSq, blink: zBlink });

    if (T >= 46.20) {
      stampEl.className = 'dark topHigh';
      stampEl.innerHTML = '<span style="color:#F4B400">DAY 9</span>';
      stampEl.style.opacity = '1';
      stampEl.style.transform = 'translateX(-50%)';
    }
  } else if (sid === 'S24') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    hutMesh.visible = true;
    hutMesh.position.set(-0.15, 0, -0.4);

    leoMesh.visible = true;
    const stopK = seg(T, 47.55, 49.10);
    leoMesh.position.set(lerp(1.85, 0.95, stopK), 0, 0.14);
    leoMesh.scale.set(0.92, 0.92, 1);
    updateLeo({ expression: 'hopeful', walkPhase: T < 49.10 ? Td * 10 : 0, mouthOpen: lRms, blink: lBlink });

    zicoMesh.visible = true;
    zicoMesh.position.set(-1.15, 0, 0.14);
    zicoMesh.scale.set(0.92, 0.92, 1);
    updateZico({ expression: 'uneasy', armR: { dx: 54, dy: -36 }, blink: zBlink });

    if (T >= 48.10) {
      stampEl.className = 'dark';
      stampEl.innerHTML = '<span class="gold">DAY 10</span>';
      stampEl.style.opacity = '1';
      stampEl.style.transform = 'translateX(-50%)';
    }
  } else if (sid === 'S25') {
    bgJungle.visible = true;
    jungleFloor.visible = true;
    hutMesh.visible = true;
    hutMesh.position.set(0, 0, -0.45);
    zicoMesh.visible = true;
    zicoMesh.position.set(-0.68, 0, 0.12);
    zicoMesh.scale.set(0.88, 0.88, 1);
    updateZico({ expression: 'sad', mouthOpen: zRms, blink: zBlink });
    leoMesh.visible = true;
    leoMesh.position.set(0.68, 0, 0.12);
    leoMesh.scale.set(0.88, 0.88, 1);
    updateLeo({ expression: 'dread', blink: lBlink });
  } else if (sid === 'S26') {
    bgJungle.visible = true;
    jungleFloor.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({ expression: 'afraid', mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S27') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    hutMesh.visible = true;
    hutMesh.position.set(0.10, 0, -0.45);

    girlMesh.visible = true;
    girlMesh.position.set(0.35, 0, 0.02);
    girlMesh.scale.set(0.84, 0.84, 1);
    updateGirl({ pose: 'hut_drink' });

    // Two men enter from left; one kneels with cup
    const enterK = smooth(seg(T, 53.25, 54.40));
    man1Mesh.visible = man2Mesh.visible = true;
    man1Mesh.position.set(lerp(-1.4, -0.22, enterK), 0, 0.06);
    man2Mesh.position.set(lerp(-1.9, -0.82, enterK), 0, 0.02);
    updateMen(
      { pose: T >= 54.40 ? 'kneel_cup' : 'walk', walkPhase: Td * 5 },
      { pose: 'walk', walkPhase: T < 54.40 ? Td * 5 + 1.5 : 0 },
    );

    zicoMesh.visible = true;
    zicoMesh.position.set(-1.15, 0, 0.18);
    zicoMesh.scale.set(0.75, 0.75, 1);
    updateZico({ expression: 'warm', mouthOpen: zRms, blink: zBlink });
    leoMesh.visible = true;
    leoMesh.position.set(1.12, 0, 0.18);
    leoMesh.scale.set(0.75, 0.75, 1);
    updateLeo({ expression: 'relief', blink: lBlink });

    stampEl.className = 'dark';
    stampEl.innerHTML = '<span class="gold">DAY 11</span>';
    stampEl.style.opacity = '1';
    stampEl.style.transform = 'translateX(-50%)';
  } else if (sid === 'S28') {
    bgJungle.visible = true;
    jungleFloor.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({ expression: 'shock', mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S29') {
    bgDream.visible = true;
    jungleFloor.visible = true;
    streamMesh.visible = true;
    streamMesh.scale.set(1.4, 2.2, 1);

    canoeMesh.visible = true;
    canoeMesh.position.set(lerp(-0.45, 0.55, su), 0.34, 0.05);
    window.MindFableCast.drawCanoe(canoeCv.ctx, 896, 512, Td * 4);
    canoeCv.tex.needsUpdate = true;

    mechMesh.visible = true;
    mechMesh.position.set(cam.l[0] - 0.35, 1.38, 0.12);
    window.MindFableCast.drawMechInset(mechCv.ctx, 512, 384, Td * 2.5);
    mechCv.tex.needsUpdate = true;
  } else if (sid === 'S30') {
    bgDream.visible = true;
    jungleFloor.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(0, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    updateZico({ expression: 'warm', mouthOpen: zRms, blink: zBlink });
  } else if (sid === 'S31') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    ledgeSlab.visible = true;
    leoMesh.visible = true;
    leoMesh.position.set(0, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({ expression: 'awe', mouthOpen: lRms, blink: lBlink });
  } else if (sid === 'S32') {
    bgStorm.visible = true;
    l1Storm.visible = true;
    seatMesh.visible = true;
    seatMesh.scale.set(0.55, 0.55, 1);
    seatMesh.position.set(0, 0.66, 0);
    seatMesh.rotation.z = -su * 2.2;
  } else if (sid === 'S33') {
    bgJungle.visible = true;
    l1Jungle.visible = true;
    jungleFloor.visible = true;
    zicoMesh.visible = true;
    zicoMesh.position.set(0, 0, 0.05);
    zicoMesh.scale.set(1, 1, 1);
    const pt = T >= 69.80 ? { dx: 54, dy: -20 } : null;
    updateZico({ expression: 'warm', mouthOpen: zRms, ...(pt ? { armR: pt } : {}), blink: zBlink });
  }

  applyPresetBlend(presetA, presetB, presetK, cam.l, camera.position, expOv, ideaOv);
  renderCaptions(T);
  post.composer.render();
}

// ---------------------------------------------------------------------------
// Dedicated Cover Renderer (§14: Zico pointing up shocked + falling seat row + 3,000 METRES)
// ---------------------------------------------------------------------------
function renderCover() {
  hideAll();
  hookEl.style.opacity = '0';
  pillEl.style.opacity = '0';
  stampEl.style.opacity = '0';
  capsEl.innerHTML = '';
  flashEl.style.opacity = '0';
  whipEl.style.opacity = '0';
  coverEl.style.opacity = '1';

  bgStorm.visible = true;
  l1Storm.visible = true;
  l2Jungle.visible = true;
  l2Jungle.position.set(0, -0.35, 0);
  ledgeSlab.visible = true;

  camera.fov = 32;
  camera.near = 0.2;
  camera.far = 60;
  camera.position.set(0, 0.85, 6.2);
  camera.lookAt(0, 0.85, 0);
  camera.updateProjectionMatrix();

  seatMesh.visible = true;
  seatMesh.scale.set(1.1, 1.1, 1);
  seatMesh.position.set(0.45, 2.05, -0.1);
  seatMesh.rotation.z = -0.35;

  zicoMesh.visible = true;
  zicoMesh.position.set(-0.72, 0, 0.15);
  zicoMesh.scale.set(1.18, 1.18, 1);
  updateZico({ expression: 'shocked', mouthOpen: 0.65, armR: { dx: 64, dy: -66 }, blink: 0 });

  applyPresetBlend('ANXIOUS', 'REVELATION', 0.35, [0, 0.85, 0], camera.position, 1.06, 2.5);
  post.composer.render();
}

window.render = renderFrame;
window.renderCover = renderCover;
window.READY = true;
renderFrame(0);
