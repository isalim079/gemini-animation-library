// MindFable (@mindFable079) — "Why One Small 'Yes' Feels So Heavy" (986_20-dec-26_small_yes_heavy)
// three.js r170 · 2D Lit Paper Diorama on multiplane camera · 1080x1920 · 60 fps · 60.00 s seamless loop
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const DUR = TL.duration;
const W = 1080;
const H = 1920;
const FPS = TL.fps || 60;

window.DUR = DUR;
await document.fonts.load('900 88px Nunito');
await document.fonts.load('900 60px Nunito');
await document.fonts.load('900 40px Nunito');

// ---------------------------------------------------------------------------
// Deterministic Math & Easing
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutExpo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
const easeOutBack = (k, s = 1.7) => { const x = clamp(k) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
const easeAsym = (k) => {
  const x = clamp(k);
  return x < 0.4 ? 2.5 * x * x : 1 - Math.pow(1 - x, 2.2) * 1.48;
};
// 12 fps character drawing cadence (redraw on stepped time)
const stepDraw = (T) => Math.floor(T * 12 + 1e-6) / 12;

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
  return ((T + offset) % period) < 0.13;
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
scene.fog = new THREE.FogExp2('#182030', 0.014);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Canvas & Lit-Card Shader (alphaTest 0.45 silhouette shadows + rim)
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
  const r = mulberry32(986);
  for (let i = 0; i < 512 * 512; i++) {
    const v = 244 + (r() - 0.5) * 18 + (r() < 0.02 ? -10 : 0);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v - 2;
    img.data[i * 4 + 2] = v - 5;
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
  if (opts.flat) m.userData.flat = true;
  cardMats.push(m);
  return m;
}

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.2, depthWrite = true, flat = false } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const mat = cardMaterial(tex, { cut, depthWrite, flat });
  mat.userData.flat = flat;
  mat.uniforms.tint.value.set('#FFFFFF');
  if (flat) { mat.uniforms.gain.value = 1.0; mat.uniforms.rimAmt.value = 0.0; }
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
// Lighting Rig & Presets (warm kitchen key vs cool blue shadow)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.9);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -4, near: 0.5, far: 26 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.5);
scene.add(fill, fill.target);
const rim = new THREE.DirectionalLight(0xffffff, 0.9);
scene.add(rim, rim.target);
const front = new THREE.DirectionalLight(0xffffff, 0.65);
scene.add(front, front.target);
const ideaLight = new THREE.PointLight('#FFF1C9', 0.0, 0, 2);
ideaLight.position.set(0, 0.95, 0.55);
scene.add(ideaLight);

const PRESET = {
  NORMAL: {
    exp: 1.02, hemi: ['#F2E2C4', '#2A3550', 0.92],
    key: ['#FFE2B0', 1.95, [-0.5, 0.85, 0.65]], fill: ['#8FA8D0', 0.55, [0.75, 0.35, 0.6]],
    rim: ['#FFF1C9', 1.10, [0.45, 0.65, -0.75]], front: 0.60,
    fog: ['#1B2434', 0.014], bloom: [0.18, 0.50, 1.0], grade: [0.04, 1.02, 0.03, 0.22],
    card: ['#FFFDF9', 0.95], cardRim: ['#FFE6B8', 0.24], idea: 0.0,
  },
  HAPPY: {
    exp: 1.06, hemi: ['#FFE6BC', '#33405A', 1.00],
    key: ['#FFD79A', 2.10, [-0.45, 0.88, 0.65]], fill: ['#A9BCE0', 0.60, [0.72, 0.38, 0.6]],
    rim: ['#FFF1C9', 1.30, [0.4, 0.65, -0.7]], front: 0.64,
    fog: ['#263043', 0.012], bloom: [0.22, 0.52, 1.0], grade: [0.05, 1.04, 0.06, 0.20],
    card: ['#FFFDF7', 0.96], cardRim: ['#FFF1C9', 0.30], idea: 1.6,
  },
  MYSTERIOUS: {
    exp: 0.95, hemi: ['#A9B6D2', '#182030', 0.80],
    key: ['#D9C7AC', 1.60, [-0.5, 0.8, 0.5]], fill: ['#3B4E74', 0.48, [0.8, 0.3, 0.6]],
    rim: ['#A8DCCF', 1.40, [0.4, 0.6, -0.75]], front: 0.54,
    fog: ['#182030', 0.018], bloom: [0.22, 0.55, 1.0], grade: [0.07, 0.95, -0.03, 0.28],
    card: ['#EDF2FC', 0.92], cardRim: ['#A8DCCF', 0.34], idea: 0.0,
  },
  ANXIOUS: {
    exp: 0.92, hemi: ['#93A6C8', '#10141C', 0.74],
    key: ['#C9CFE0', 1.55, [-0.45, 0.88, 0.55]], fill: ['#26365A', 0.44, [0.7, 0.25, 0.6]],
    rim: ['#A8DCCF', 1.55, [0.45, 0.55, -0.8]], front: 0.52,
    fog: ['#10141C', 0.020], bloom: [0.25, 0.56, 1.0], grade: [0.09, 0.92, -0.05, 0.30],
    card: ['#EBF0FA', 0.90], cardRim: ['#A8DCCF', 0.40], idea: 0.0,
  },
  SAD: {
    exp: 0.88, hemi: ['#7F9CC0', '#10141C', 0.70],
    key: ['#9FB2D2', 1.35, [-0.35, 0.85, 0.50]], fill: ['#1E2C4A', 0.40, [0.7, 0.3, 0.6]],
    rim: ['#7FA8C8', 1.25, [0.4, 0.6, -0.75]], front: 0.50,
    fog: ['#134B4F', 0.022], bloom: [0.18, 0.52, 1.0], grade: [0.06, 0.86, -0.06, 0.32],
    card: ['#E4ECF6', 0.88], cardRim: ['#9AA3B5', 0.32], idea: 0.0,
  },
  REVELATION: {
    exp: 1.06, hemi: ['#FFEFC8', '#3A2E24', 1.02],
    key: ['#FFEFC2', 2.15, [0.15, 0.95, 0.65]], fill: ['#F2C6A7', 0.62, [-0.7, 0.35, 0.6]],
    rim: ['#FFF1C9', 1.70, [-0.3, 0.6, -0.75]], front: 0.64,
    fog: ['#263043', 0.012], bloom: [0.30, 0.60, 1.0], grade: [0.06, 1.05, 0.08, 0.18],
    card: ['#FFFDF7', 0.97], cardRim: ['#FFF1C9', 0.38], idea: 5.0,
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
    if (m.userData.pure) {
      // Feathers: pure white, never tinted by preset
      m.uniforms.tint.value.set('#FFFFFF');
      m.uniforms.gain.value = 1.04;
      m.uniforms.rimCol.value.set('#FFFFFF');
      m.uniforms.rimAmt.value = 0.10;
    } else if (m.userData.flat) {
      m.uniforms.tint.value.set('#FFFFFF');
      m.uniforms.gain.value = 1.0;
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
// L0 Backdrops (z = -12.5, no ink)
// ---------------------------------------------------------------------------
function makeGradientBackdrop(topHex, botHex) {
  const { ctx, tex } = canvasTex(512, 1024);
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, topHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);
  // subtle paper vignette
  const rg = ctx.createRadialGradient(256, 380, 60, 256, 440, 700);
  rg.addColorStop(0, 'rgba(255,220,160,0.10)');
  rg.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 1024);
  tex.needsUpdate = true;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 42),
    new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }),
  );
  m.position.set(0, 2.0, -12.5);
  return m;
}

const bgNight = makeGradientBackdrop('#141C2E', '#0D121C');
const bgKitchen = makeGradientBackdrop('#3C2D20', '#1A2336');
const bgHope = makeGradientBackdrop('#5A4228', '#243250');
const bgSad = makeGradientBackdrop('#1A2233', '#0F1522');
for (const b of [bgNight, bgKitchen, bgHope, bgSad]) scene.add(b);

// ---------------------------------------------------------------------------
// L1 Far Kitchen Silhouette (z = -5.4, no ink)
// ---------------------------------------------------------------------------
const l1Kitchen = new THREE.Group();
{
  const { ctx, tex } = canvasTex(1024, 384);
  ctx.fillStyle = '#241B14';
  // upper cabinets left
  ctx.fillRect(40, 60, 300, 190);
  ctx.fillRect(368, 84, 150, 166);
  ctx.fillRect(742, 54, 250, 196);
  // shelves right
  ctx.fillRect(760, 100, 210, 12);
  ctx.fillRect(760, 150, 210, 12);
  // hanging pots
  ctx.fillRect(540, 0, 10, 120);
  ctx.beginPath(); ctx.arc(545, 150, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(610, 0, 8, 90);
  ctx.beginPath(); ctx.arc(614, 112, 30, 0, Math.PI * 2); ctx.fill();
  tex.needsUpdate = true;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 3.94),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false }),
  );
  m.position.set(0, 2.55, -5.4);
  l1Kitchen.add(m);
}
scene.add(l1Kitchen);

// ---------------------------------------------------------------------------
// L2 Kitchen Wall Card (z = -1.6, no ink) + Floor Slab
// ---------------------------------------------------------------------------
const wallCv = canvasTex(1024, 1024); // world 4.8 x 4.8, centre (0, 1.3, -1.6)
{
  const c = wallCv.ctx;
  const wx = (x) => ((x + 2.4) / 4.8) * 1024;
  const wy = (y) => ((3.7 - y) / 4.8) * 1024;
  // wall base: warm ochre upper, deep teal-blue wainscot lower
  const g = c.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#6E5236');
  g.addColorStop(0.55, '#7C5C3B');
  g.addColorStop(0.62, '#2E3E56');
  g.addColorStop(1, '#1D2839');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  // wallpaper vertical stripes (subtle)
  c.fillStyle = 'rgba(255,225,170,0.05)';
  for (let x = 0; x < 1024; x += 64) c.fillRect(x, 0, 26, 1024);
  // wainscot rail
  c.fillStyle = '#D9C8A6';
  c.fillRect(0, wy(0.92) - 7, 1024, 14);
  c.fillStyle = '#2B2B2B';
  c.fillRect(0, wy(0.92) + 7, 1024, 4);
  // backsplash tiles strip around counter height y 0.98..1.42, x -1.35..0.42
  const tx0 = wx(-1.36), tx1 = wx(0.42), ty0 = wy(1.44), ty1 = wy(0.98);
  c.fillStyle = '#C9B48C';
  c.fillRect(tx0, ty0, tx1 - tx0, ty1 - ty0);
  c.strokeStyle = 'rgba(43,43,43,0.30)';
  c.lineWidth = 3;
  for (let yy = ty0; yy <= ty1 + 1; yy += 34) { c.beginPath(); c.moveTo(tx0, yy); c.lineTo(tx1, yy); c.stroke(); }
  for (let xx = tx0; xx <= tx1 + 1; xx += 46) { c.beginPath(); c.moveTo(xx, ty0); c.lineTo(xx, ty1); c.stroke(); }

  // window left: cool blue night panes + cream frame
  const winX = wx(-1.42), winY = wy(2.62), winW = 196, winH = 208;
  c.fillStyle = '#3A2A1E';
  c.fillRect(winX - 12, winY - 12, winW + 24, winH + 24);
  const wg = c.createLinearGradient(0, winY, 0, winY + winH);
  wg.addColorStop(0, '#1B2E52');
  wg.addColorStop(1, '#3A5A8C');
  c.fillStyle = wg;
  c.fillRect(winX, winY, winW, winH);
  // moon
  c.fillStyle = '#FFF1C9';
  c.beginPath(); c.arc(winX + winW * 0.72, winY + winH * 0.26, 22, 0, Math.PI * 2); c.fill();
  // muntins
  c.fillStyle = '#3A2A1E';
  c.fillRect(winX + winW / 2 - 5, winY, 10, winH);
  c.fillRect(winX, winY + winH / 2 - 5, winW, 10);
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 5; c.strokeRect(winX - 12, winY - 12, winW + 24, winH + 24);
  // windowsill
  c.fillStyle = '#D9C8A6';
  c.fillRect(winX - 24, winY + winH + 12, winW + 48, 16);
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 4; c.strokeRect(winX - 24, winY + winH + 12, winW + 48, 16);

  // open shelf with jars, x 0.34..1.18, y 1.82
  const sx0 = wx(0.26), sx1 = wx(1.22), sy = wy(1.80);
  c.fillStyle = '#3A2A1E';
  c.fillRect(sx0, sy, sx1 - sx0, 16);
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 4; c.strokeRect(sx0, sy, sx1 - sx0, 16);
  const jars = [[0.40, 0.24, '#C4553A'], [0.58, 0.30, '#D9A85B'], [0.80, 0.22, '#5FA39A'], [1.00, 0.27, '#E8D9B8']];
  for (const [jx, jh, jc] of jars) {
    const px = wx(jx), ph = jh * 150, pw = 44;
    c.fillStyle = jc;
    c.beginPath(); c.roundRect(px - pw / 2, sy - ph, pw, ph, 10); c.fill();
    c.strokeStyle = '#2B2B2B'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#3A2A1E';
    c.fillRect(px - pw / 2 - 2, sy - ph - 10, pw + 4, 12);
  }
  // hanging paper lamp cone (centre-left), cord from top, warm cone
  const lx = wx(-0.28), ly = wy(3.05);
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly); c.stroke();
  c.fillStyle = '#E8C27A';
  c.beginPath(); c.moveTo(lx - 20, ly); c.lineTo(lx + 20, ly); c.lineTo(lx + 74, ly + 96); c.lineTo(lx - 74, ly + 96); c.closePath();
  c.fill();
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#FFF1C9';
  c.beginPath(); c.ellipse(lx, ly + 96, 50, 14, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 4; c.stroke();
  // warm lamp glow (radial)
  const lg = c.createRadialGradient(lx, ly + 120, 10, lx, ly + 120, 260);
  lg.addColorStop(0, 'rgba(255,220,150,0.30)');
  lg.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = lg; c.fillRect(lx - 280, ly - 40, 560, 480);

  // doorway right: centred x = 0.90, width 0.56, height 1.36
  const dx0 = wx(0.62), dx1 = wx(1.18), dy0 = wy(1.38), dy1 = wy(-0.02);
  c.fillStyle = '#3A2A1E';
  c.fillRect(dx0 - 16, dy0 - 16, dx1 - dx0 + 32, dy1 - dy0 + 16);
  const dg = c.createLinearGradient(0, dy0, 0, dy1);
  dg.addColorStop(0, '#2A3E62');
  dg.addColorStop(1, '#131C30');
  c.fillStyle = dg;
  c.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
  // light spill on doorway floor
  const ds = c.createLinearGradient(0, dy1 - 70, 0, dy1);
  ds.addColorStop(0, 'rgba(255,220,150,0)');
  ds.addColorStop(1, 'rgba(255,220,150,0.28)');
  c.fillStyle = ds;
  c.beginPath(); c.moveTo(dx0, dy1 - 70); c.lineTo(dx1, dy1 - 70); c.lineTo(dx1 + 30, dy1); c.lineTo(dx0 - 30, dy1); c.closePath(); c.fill();
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 7;
  c.strokeRect(dx0 - 16, dy0 - 16, dx1 - dx0 + 32, dy1 - dy0 + 16);
  c.strokeRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
  // door knob side
  c.fillStyle = '#D9C8A6';
  c.fillRect(dx1 - 26, (dy0 + dy1) / 2, 10, 40);

  // counter/cabinet silhouette along left wall (x -2.4..0.5), top at y 0.96
  const cx1 = wx(0.5), cy0 = wy(0.96);
  c.fillStyle = '#2F3F58';
  c.fillRect(0, cy0, cx1, wy(0) - cy0);
  c.fillStyle = '#C9A66B';
  c.fillRect(0, cy0 - 14, cx1 + 10, 20);
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 5;
  c.strokeRect(0, cy0 - 14, cx1 + 10, 20);
  c.strokeRect(0, cy0 + 6, cx1, wy(0) - cy0 - 6);
  for (let px = 36; px < cx1; px += 120) {
    c.strokeStyle = 'rgba(43,43,43,0.65)'; c.lineWidth = 4;
    c.strokeRect(px, cy0 + 22, 100, 96);
    c.fillStyle = '#D9C8A6'; c.beginPath(); c.arc(px + 84, cy0 + 70, 7, 0, Math.PI * 2); c.fill();
  }
  // upper wall cabinet silhouettes on wall (left of window)
  c.fillStyle = '#4A3626';
  c.beginPath(); c.roundRect(wx(-2.4), wy(3.6), wx(-1.52) - wx(-2.4), wy(2.84) - wy(3.6), 8); c.fill();
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 6; c.stroke();
  wallCv.tex.needsUpdate = true;
}
const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), new THREE.MeshBasicMaterial({ map: wallCv.tex, depthWrite: true }));
wallMesh.position.set(0, 1.3, -1.6);
scene.add(wallMesh);

// Floor slab
const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.14, 5.2), paperMat('#33271D', 5));
floorSlab.position.set(0, -0.07, -0.7);
floorSlab.receiveShadow = true;
scene.add(floorSlab);

// Warm light pool on wall (additive card behind characters, z=-1.45)
const poolTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
  g.addColorStop(0, 'rgba(255,206,130,0.34)');
  g.addColorStop(0.5, 'rgba(255,190,110,0.14)');
  g.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
  tex.needsUpdate = true;
  return tex;
})();
const warmPool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
warmPool.position.set(-0.15, 1.05, -1.45);
scene.add(warmPool);

// ---------------------------------------------------------------------------
// L3 Table Card — flat graphic canvas with live states: crack / bend / pile
// canvas 1024x300 -> world 2.6 x 0.76, centre (0, 0.26, 0.16): y_world = 0.64 - py/300*0.76
// ---------------------------------------------------------------------------
const TABLE = { w: 2.6, h: 0.64, x: 0, y: 0.08, z: 0.16 };
const tableCv = canvasTex(1024, 300);
const tableMesh = cardMesh(tableCv.tex, TABLE.w, TABLE.h, { flat: true, castShadow: false, depthWrite: false });
tableMesh.position.set(TABLE.x, TABLE.y, TABLE.z);
scene.add(tableMesh);

const CRACK_BRANCHES = [
  [[0, 0], [26, -10], [44, -2], [72, -14], [98, -6], [132, -18], [168, -8]],
  [[0, 0], [-24, -8], [-46, -1], [-74, -12], [-104, -4], [-140, -14], [-176, -6]],
  [[0, 0], [18, 10], [34, 20], [60, 26], [84, 38], [116, 44]],
  [[0, 0], [-18, 12], [-36, 22], [-64, 28], [-92, 40], [-118, 48]],
  [[0, 0], [10, -20], [28, -30], [40, -48], [62, -58]],
  [[0, 0], [-12, -18], [-30, -28], [-46, -42], [-70, -50]],
  [[72, -14], [88, -28], [110, -34], [128, -46]],
  [[-74, -12], [-92, -26], [-112, -32], [-132, -42]],
  [[34, 20], [52, 12], [74, 16], [96, 10]],
  [[-36, 22], [-56, 14], [-78, 18], [-100, 12]],
];

function drawFeatherMini(c, x, y, rot, s, alpha = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  c.globalAlpha = alpha;
  c.beginPath();
  c.moveTo(0, 20);
  c.quadraticCurveTo(-16, 6, -13, -12);
  c.quadraticCurveTo(-10, -24, 0, -30);
  c.quadraticCurveTo(10, -24, 13, -12);
  c.quadraticCurveTo(16, 6, 0, 20);
  c.closePath();
  c.fillStyle = '#FFFFFF';
  c.fill();
  c.strokeStyle = 'rgba(43,43,43,0.82)';
  c.lineWidth = 2.6;
  c.stroke();
  c.strokeStyle = '#C9D6E8';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 15); c.lineTo(0, -24); c.stroke();
  c.restore();
}

function drawTableState(st) {
  const { ctx: c, cv, tex } = tableCv;
  const { crack = 0, bend = 0, pile = 0, glow = 0 } = st;
  c.clearRect(0, 0, cv.width, cv.height);
  const sagB = bend * 24;      // back edge drop (px)
  const sagF = bend * 54;      // front edge drop at corners
  const midF = bend * 66;       // front edge extra drop at centre
  const INK = '#2B2B2B';

  // legs first (fixed to floor y ~ 0 -> py 186) — dark blue steel frame under glass
  for (const lx of [108, 916]) {
    c.fillStyle = '#2D3F5E';
    c.beginPath(); c.roundRect(lx - 18, 148, 36, 40, 5); c.fill();
    c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    c.fillStyle = '#4E658F';
    c.fillRect(lx - 11, 154, 8, 30);
  }
  // stretcher rail
  c.fillStyle = '#243349';
  c.fillRect(124, 160, 776, 13);
  c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(124, 160, 776, 13);

  // top surface path with bend
  const bl = [150, 74], br = [874, 74];
  const cBl = [512, 74 + sagB], cBr = [512, 74 + sagB];
  const fr = [966, 150 + sagF], fl = [58, 150 + sagF];
  const cFrontY = 150 + sagF + midF * 2 - midF; // control point for quadratic mid drop
  // front edge quadratic from fr to fl passing mid at 150+midF? control y = 2*(150+midF) - (150+sagF) = 150 + 2*midF - sagF
  const ctrlF = [512, 150 + 2 * 44 * bend - sagF + 30 * bend];
  const ctrlB = [512, 74 + 2 * sagB];

  // front thickness band — thick glass slab edge
  c.beginPath();
  c.moveTo(fr[0], fr[1]);
  c.quadraticCurveTo(ctrlF[0], ctrlF[1], fl[0], fl[1]);
  c.lineTo(fl[0], fl[1] + 25);
  c.quadraticCurveTo(ctrlF[0], ctrlF[1] + 25, fr[0], fr[1] + 25);
  c.closePath();
  const eg = c.createLinearGradient(0, 140, 0, 190 + sagF);
  eg.addColorStop(0, '#7E9BC4');
  eg.addColorStop(0.55, '#5877A6');
  eg.addColorStop(1, '#3F5A86');
  c.fillStyle = eg;
  c.fill();
  c.save();
  c.clip();
  // internal refraction glints in the glass edge
  c.strokeStyle = 'rgba(228,240,255,0.55)';
  c.lineWidth = 3;
  for (const gx of [150, 300, 470, 640, 800, 900]) {
    c.beginPath();
    c.moveTo(gx, 150 + sagF * 0.3);
    c.lineTo(gx - 14, 190 + sagF);
    c.stroke();
  }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke();

  // top surface — cool blue glass slab catching the warm kitchen key
  c.beginPath();
  c.moveTo(bl[0], bl[1]);
  c.quadraticCurveTo(ctrlB[0], ctrlB[1], br[0], br[1]);
  c.lineTo(fr[0], fr[1]);
  c.quadraticCurveTo(ctrlF[0], ctrlF[1], fl[0], fl[1]);
  c.closePath();
  const g = c.createLinearGradient(0, 70, 0, 160 + midF);
  g.addColorStop(0, '#A9C0DC');
  g.addColorStop(0.5, '#89A5C9');
  g.addColorStop(1, '#6F8DB6');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  // warm kitchen reflection sweeping from upper-left
  const wg = c.createLinearGradient(120, 60, 720, 180);
  wg.addColorStop(0, 'rgba(255,231,180,0.58)');
  wg.addColorStop(0.42, 'rgba(255,224,166,0.22)');
  wg.addColorStop(1, 'rgba(255,224,166,0)');
  c.fillStyle = wg;
  c.fillRect(0, 40, 1024, 320);
  // diagonal specular sheen streaks (glass)
  const streak = (x0, w, a) => {
    c.save();
    c.translate(x0, 70 + bend * 24);
    c.rotate(-0.36);
    c.fillStyle = `rgba(255,255,255,${a})`;
    c.fillRect(-160, 0, w, 240);
    c.restore();
  };
  streak(250, 56, 0.30);
  streak(330, 18, 0.22);
  streak(640, 42, 0.18);
  streak(712, 14, 0.15);
  // cool shadow on right side
  const sg = c.createLinearGradient(620, 0, 1000, 0);
  sg.addColorStop(0, 'rgba(22,40,78,0)');
  sg.addColorStop(1, 'rgba(22,40,78,0.38)');
  c.fillStyle = sg;
  c.fillRect(0, 40, 1024, 320);
  // back edge specular highlight
  c.strokeStyle = 'rgba(255,246,228,0.62)';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(bl[0] + 26, bl[1] + 7);
  c.quadraticCurveTo(ctrlB[0], ctrlB[1] + 7, br[0] - 26, br[1] + 7);
  c.stroke();

  // feather pile mound (drawn inside tabletop clip so it sits on the surface)
  if (pile > 0.01) {
    const r = mulberry32(4242);
    const n = Math.round(clamp(pile) * 56);
    const items = [];
    for (let i = 0; i < 56; i++) {
      const u = i / 56;
      const ang = r() * Math.PI * 2;
      const rad = Math.sqrt(r());
      const heightK = 1 - u * 0.72;
      const px = 512 + Math.cos(ang) * rad * 210 * (0.5 + 0.5 * heightK);
      const py = 128 + bend * 30 * Math.cos((px - 512) / 420) - u * (58 + bend * 16) + Math.sin(ang) * rad * 12;
      items.push({ i, px, py, rot: (r() - 0.5) * 2.2 + Math.PI / 2, s: 0.82 + r() * 0.42 });
    }
    items.sort((a, b) => a.py - b.py);
    for (const it of items) {
      if (it.i >= n) continue;
      drawFeatherMini(c, it.px, it.py, it.rot, it.s);
    }
  }
  c.restore();
  // contour on top surface
  c.beginPath();
  c.moveTo(bl[0], bl[1]);
  c.quadraticCurveTo(ctrlB[0], ctrlB[1], br[0], br[1]);
  c.lineTo(fr[0], fr[1]);
  c.quadraticCurveTo(ctrlF[0], ctrlF[1], fl[0], fl[1]);
  c.closePath();
  c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke();

  // glow ring (S8 landing / S7 whole): soft warm highlight at centre
  if (glow > 0.01) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const rg = c.createRadialGradient(512, 118, 4, 512, 118, 130 * (0.6 + 0.4 * glow));
    rg.addColorStop(0, `rgba(255,240,200,${0.55 * glow})`);
    rg.addColorStop(0.5, `rgba(255,220,150,${0.22 * glow})`);
    rg.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = rg;
    c.fillRect(300, 40, 424, 190);
    c.restore();
  }

  // cracks: bright white jagged lines radiating from impact point (512, 118)
  if (crack > 0.01) {
    c.save();
    c.lineJoin = 'miter';
    c.lineCap = 'round';
    const prog = clamp(crack, 0, 1.35);
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = '#FFFFFF';
      c.shadowColor = '#FFFFFF';
      c.shadowBlur = pass === 0 ? 20 : 0;
      for (let bi = 0; bi < CRACK_BRANCHES.length; bi++) {
        const br_ = CRACK_BRANCHES[bi];
        const startK = bi < 2 ? 0 : bi < 6 ? 0.28 : 0.55;
        if (prog < startK + 0.04) continue;
        const frac = clamp((prog - startK) / (1.05 - startK));
        const segs = (br_.length - 1) * frac;
        c.lineWidth = (pass === 0 ? 6.5 : 3.2) * (bi < 2 ? 1.0 : 0.78);
        const s = bi === 0 || bi === 2 ? 1 : bi === 1 || bi === 3 ? -1 : bi === 4 || bi === 5 ? 1 : -1;
        c.beginPath();
        c.moveTo(512, 118);
        for (let k = 1; k <= Math.ceil(segs); k++) {
          const p0 = br_[k - 1], p1 = br_[k];
          const kk = clamp(segs - (k - 1));
          c.lineTo(512 + s * lerp(p0[0], p1[0], kk), 118 + lerp(p0[1], p1[1], kk) + bend * 16 * Math.abs(p1[0]) / 170);
        }
        c.stroke();
      }
    }
    c.restore();
  }
  tex.needsUpdate = true;
}

// Feather card (pure white, inked) — used for falling / floating / lifted feathers
const featherCv = canvasTex(160, 224);
{
  const c = featherCv.ctx;
  c.clearRect(0, 0, 160, 224);
  // body: quill at bottom (82, 214), tip at top (80, 14)
  c.beginPath();
  c.moveTo(82, 214);
  c.bezierCurveTo(48, 178, 24, 140, 30, 92);
  c.bezierCurveTo(34, 54, 60, 26, 80, 12);
  c.bezierCurveTo(100, 26, 126, 54, 130, 92);
  c.bezierCurveTo(136, 140, 112, 178, 82, 214);
  c.closePath();
  c.fillStyle = '#FFFFFF';
  c.fill();
  // soft cool shade on right half
  c.save();
  c.clip();
  c.fillStyle = '#E4ECF6';
  c.beginPath();
  c.moveTo(84, 214); c.bezierCurveTo(104, 120, 96, 50, 80, 12);
  c.lineTo(150, 10); c.lineTo(150, 220); c.lineTo(70, 220); c.closePath();
  c.fill();
  // barb lines
  c.strokeStyle = '#C4D2E6';
  c.lineWidth = 2.4;
  for (let i = 0; i < 11; i++) {
    const y = 42 + i * 15;
    c.beginPath(); c.moveTo(81, y + 8); c.lineTo(38, y + 22 - i * 0.8); c.stroke();
    c.beginPath(); c.moveTo(83, y + 8); c.lineTo(124, y + 22 - i * 0.8); c.stroke();
  }
  c.restore();
  // outline
  c.strokeStyle = '#2B2B2B';
  c.lineWidth = 5;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(82, 214);
  c.bezierCurveTo(48, 178, 24, 140, 30, 92);
  c.bezierCurveTo(34, 54, 60, 26, 80, 12);
  c.bezierCurveTo(100, 26, 126, 54, 130, 92);
  c.bezierCurveTo(136, 140, 112, 178, 82, 214);
  c.closePath();
  c.stroke();
  // shaft
  c.strokeStyle = '#B9C8DC';
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(82, 220); c.quadraticCurveTo(78, 110, 80, 16); c.stroke();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(81, 214); c.quadraticCurveTo(77, 110, 79, 18); c.stroke();
  featherCv.tex.needsUpdate = true;
}

const FEATHER_W = 0.155, FEATHER_H = 0.217;
function makeFeatherMesh() {
  const m = cardMesh(featherCv.tex, FEATHER_W, FEATHER_H, { cut: 0.25, castShadow: false, depthWrite: false });
  m.material.userData.pure = true;
  m.material.uniforms.emissive.value = 0.05;
  m.renderOrder = 4;
  scene.add(m);
  return m;
}
// Main single feather (S1 fall, S5 lift, S7 float, S8 land) + rain pool (S4)
const featherMain = makeFeatherMesh();
const rainFeathers = [];
for (let i = 0; i < 10; i++) rainFeathers.push(makeFeatherMesh());

// ---------------------------------------------------------------------------
// Scoreboard Card (S4): YES ×1 … ×10 with red ticks
// ---------------------------------------------------------------------------
const boardCv = canvasTex(512, 640);
let boardTicks = -1;
function drawBoard(ticks) {
  if (ticks === boardTicks) return;
  boardTicks = ticks;
  const c = boardCv.ctx;
  c.clearRect(0, 0, 512, 640);
  c.fillStyle = '#1B2536';
  c.beginPath(); c.roundRect(14, 14, 484, 612, 34); c.fill();
  c.strokeStyle = '#EFE9DD'; c.lineWidth = 10; c.stroke();
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(24, 24, 464, 592, 26); c.stroke();
  // header
  c.font = '900 118px Nunito, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = '#151820'; c.lineWidth = 14;
  c.strokeText('YES', 256, 100);
  c.fillStyle = '#F4B400';
  c.fillText('YES', 256, 100);
  c.fillStyle = '#EFE9DD';
  c.fillRect(70, 168, 372, 5);
  // rows ×1..×10 in 2 columns of 5
  for (let i = 0; i < 10; i++) {
    const col = i < 5 ? 0 : 1;
    const row = i % 5;
    const x = 64 + col * 210;
    const y = 224 + row * 78;
    const on = i < ticks;
    c.font = '900 62px Nunito, sans-serif';
    c.textAlign = 'left';
    c.fillStyle = on ? '#FFFFFF' : 'rgba(239,233,221,0.28)';
    c.fillText('×' + (i + 1), x, y);
    if (on) {
      // red tick
      c.strokeStyle = '#E8604A';
      c.lineWidth = 11;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x + 106, y - 4);
      c.lineTo(x + 122, y + 14);
      c.lineTo(x + 150, y - 22);
      c.stroke();
    }
  }
  boardCv.tex.needsUpdate = true;
}
const boardMesh = cardMesh(boardCv.tex, 0.48, 0.60, { flat: true, castShadow: false, depthWrite: false });
boardMesh.position.set(0.0, 1.06, 0.26);
scene.add(boardMesh);

// ---------------------------------------------------------------------------
// Hands cards (S1 frame edges): Zico yellow sleeve left, Leo red sleeve right
// ---------------------------------------------------------------------------
function makeHandCanvas(sleeveHex, shadeHex, flip) {
  const cv = canvasTex(256, 192);
  const c = cv.ctx;
  c.save();
  if (flip) { c.translate(256, 0); c.scale(-1, 1); }
  c.lineJoin = 'round'; c.lineCap = 'round';
  // sleeve from bottom-left corner to wrist
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 62;
  c.beginPath(); c.moveTo(-10, 210); c.lineTo(78, 122); c.stroke();
  c.strokeStyle = sleeveHex; c.lineWidth = 50;
  c.beginPath(); c.moveTo(-10, 210); c.lineTo(78, 122); c.stroke();
  c.strokeStyle = shadeHex; c.lineWidth = 16;
  c.beginPath(); c.moveTo(20, 182); c.lineTo(70, 132); c.stroke();
  // cuff
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 14;
  c.beginPath(); c.moveTo(56, 146); c.lineTo(92, 110); c.stroke();
  // hand: white mitten blob with finger bumps
  c.fillStyle = '#FFFFFF'; c.strokeStyle = '#2B2B2B'; c.lineWidth = 8;
  c.beginPath();
  c.ellipse(132, 98, 56, 44, -0.72, 0, Math.PI * 2);
  c.fill(); c.stroke();
  // finger bumps along top
  for (let i = 0; i < 4; i++) {
    const fx = 106 + i * 24, fy = 78 - i * 3;
    c.beginPath(); c.ellipse(fx, fy, 15, 12, -0.5, 0, Math.PI * 2);
    c.fill(); c.stroke();
  }
  // finger sep lines
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(118 + i * 24, 70); c.lineTo(112 + i * 24, 96); c.stroke();
  }
  c.restore();
  cv.tex.needsUpdate = true;
  return cv;
}
const handL = cardMesh(makeHandCanvas('#F4B400', '#C98F00', false).tex, 0.31, 0.232, { cut: 0.3, castShadow: false, depthWrite: false });
const handR = cardMesh(makeHandCanvas('#C4553A', '#8E3524', true).tex, 0.31, 0.232, { cut: 0.3, castShadow: false, depthWrite: false });
handL.position.set(-0.172, 0.235, 0.25);
handR.position.set(0.172, 0.235, 0.25);
scene.add(handL, handR);

// ---------------------------------------------------------------------------
// "NO" Sign card (S6 Leo mime), "MAYBE." card not used
// ---------------------------------------------------------------------------
const noCv = canvasTex(256, 256);
{
  const c = noCv.ctx;
  c.clearRect(0, 0, 256, 256);
  c.save();
  c.translate(128, 128); c.rotate(-0.10);
  c.fillStyle = '#EFE9DD';
  c.beginPath(); c.roundRect(-104, -104, 208, 208, 18); c.fill();
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 12; c.stroke();
  c.font = '900 128px Nunito, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 16;
  c.strokeText('NO', 0, 6);
  c.fillStyle = '#C4553A';
  c.fillText('NO', 0, 6);
  c.restore();
  noCv.tex.needsUpdate = true;
}
const noSign = cardMesh(noCv.tex, 0.40, 0.40, { cut: 0.25, castShadow: false, depthWrite: false });
noSign.position.set(0.06, 1.34, 0.32);
scene.add(noSign);

// ---------------------------------------------------------------------------
// Character Redraw Helpers (rig-only identity, redraw only when params change)
// ---------------------------------------------------------------------------
const zicoCv = canvasTex(768, 896);
const zicoMesh = cardMesh(zicoCv.tex, 0.94, 1.10, { pivotBottom: true });
scene.add(zicoMesh);

const leoCv = canvasTex(768, 896);
const leoMesh = cardMesh(leoCv.tex, 0.94, 1.10, { pivotBottom: true });
scene.add(leoMesh);

const mayaCv = canvasTex(768, 896);
const mayaMesh = cardMesh(mayaCv.tex, 0.94, 1.10, { pivotBottom: true });
scene.add(mayaMesh);

let lastZicoKey = '';
function updateZico(opts) {
  const keyStr = JSON.stringify(opts);
  if (keyStr === lastZicoKey) return;
  lastZicoKey = keyStr;
  const { ctx, cv, tex } = zicoCv;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const { squash = 1, headTilt = 0, ...rest } = opts;
  ctx.save();
  const baseY = cv.height * 0.94;
  ctx.translate(cv.width * 0.5, baseY);
  ctx.scale(1 / Math.sqrt(Math.max(0.8, squash)), squash);
  window.MindFableZico.drawZico(ctx, {
    x: 0, y: 0, scale: 2.35, backpack: true,
    headTilt: (headTilt * Math.PI) / 180,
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
    x: cv.width * 0.5, y: cv.height * 0.62, scale: 2.35, ...opts,
  });
  tex.needsUpdate = true;
}

let lastMayaKey = '';
function updateMaya(opts) {
  const keyStr = JSON.stringify(opts);
  if (keyStr === lastMayaKey) return;
  lastMayaKey = keyStr;
  const { ctx, cv, tex } = mayaCv;
  ctx.clearRect(0, 0, cv.width, cv.height);
  window.MindFableMaya.drawMaya(ctx, {
    x: cv.width * 0.5, y: cv.height * 0.94, scale: 2.15, ...opts,
  });
  tex.needsUpdate = true;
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
  else if (shot.move === 'PUSH_SLOW' || shot.move === 'PULL_OUT') u = easeAsym(u);
  else u = smooth(u);

  const p = [lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u)];
  const l = [lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u)];
  const f = lerp(k0.f, k1.f, u);

  // Subtle seeded breath shake, zeroed at exact loop boundary (t = 0 and t = DUR)
  const loopMask = Math.min(seg(T, 0, 0.25), seg(DUR - T, 0, 0.25));
  const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  const amp = 0.0030 * d * loopMask;
  p[0] += (0.6 * Math.sin(0.9 * T) + 0.25 * Math.sin(2.3 * T + 1)) * amp;
  p[1] += (0.5 * Math.sin(1.1 * T + 2) + 0.2 * Math.sin(2.9 * T)) * amp;

  // S1 crack jolt: camera snaps down 1.0-1.35 (impact)
  if (T >= 0.99 && T < 1.6) {
    const k = Math.exp(-(T - 1.0) * 7.0) * (T >= 1.0 ? 1 : seg(T, 0.99, 1.0));
    p[1] -= 0.012 * k * Math.sin((T - 1.0) * 46);
    p[0] += 0.006 * k * Math.cos((T - 1.0) * 38);
  }

  camera.fov = f;
  camera.near = clamp(0.03 * d, 0.01, 0.5);
  camera.far = 60;
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  camera.updateProjectionMatrix();

  const aper = shot.shot_type === 'CU' || shot.shot_type === 'ECU' ? 38 : shot.shot_type === 'MS' || shot.shot_type === 'MCU' ? 46 : 60;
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
      const dt = T - w.t0;
      let sc = 1.0, op = 1.0;
      if (dt < 0) op = 0.0;
      else if (dt < 0.07) sc = lerp(0.86, 1.06, dt / 0.07);
      else if (dt < 0.14) sc = lerp(1.06, 1.0, (dt - 0.07) / 0.07);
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
    bgNight, bgKitchen, bgHope, bgSad, l1Kitchen, wallMesh, floorSlab, warmPool,
    tableMesh, featherMain, ...rainFeathers, boardMesh, handL, handR, noSign,
    zicoMesh, leoMesh, mayaMesh,
  ]) {
    o.visible = false;
  }
}

// Table state cache
let tableKey = '';
function setTable(st) {
  const q = {
    crack: Math.round(st.crack * 40) / 40,
    bend: Math.round(st.bend * 40) / 40,
    pile: Math.round(st.pile * 50) / 50,
    glow: Math.round(st.glow * 20) / 20,
  };
  const k = `${q.crack}|${q.bend}|${q.pile}|${q.glow}`;
  tableMesh.visible = true;
  if (k === tableKey) return;
  tableKey = k;
  drawTableState(q);
}

// ---------------------------------------------------------------------------
// Main Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
const THUDS = [16.35, 16.95, 17.50, 18.05, 18.60, 19.15, 19.70, 20.25, 20.80, 21.35];
const TICKS = [15.95, 16.40, 16.85, 17.30, 17.75, 18.20, 18.65, 19.10, 19.55, 20.00];
// deterministic landing slots for rain feathers
const RAIN_X = [-0.05, 0.12, -0.16, 0.02, 0.17, -0.10, 0.07, -0.13, 0.10, -0.02];
const RAIN_R = [-1.1, -0.7, -1.3, -0.5, -1.0, -1.4, -0.8, -1.15, -0.6, -1.25];

function rainFeatherPose(i, T) {
  const land = THUDS[i];
  const dur = 0.56;
  const t0 = land - dur;
  if (T < t0 || T >= land) return null;
  const k = seg(T, t0, land);
  const ke = k * k * (0.55 + 0.45 * k);
  const x0 = RAIN_X[i] * 2.1 + 0.25 * Math.sin(i * 1.7);
  const x = lerp(x0, RAIN_X[i], k) + 0.03 * Math.sin(T * 6 + i) * (1 - k);
  const y = lerp(1.55, 0.27, ke);
  const rot = lerp(0.4 * Math.sin(i * 2.1), RAIN_R[i], k) + 0.5 * Math.sin(T * 5.0 + i * 1.3) * (1 - k);
  return { x, y, rot };
}

function renderFrame(T) {
  T = clamp(T, 0, DUR);

  let shotIdx = 0;
  for (let i = 0; i < SC.shots.length; i++) {
    if (T >= SC.shots[i].t0 && (T < SC.shots[i].t1 || i === SC.shots.length - 1)) {
      shotIdx = i;
      break;
    }
  }
  let shot = SC.shots[shotIdx];
  let sid = shot.id;
  // Loop match-cut: last 0.30 s of S08 hard-cuts to S01's exact opening tableau
  // (feather falling from the top toward the glass, table whole), so the wrap to t=0 is seamless.
  if (sid === 'S08' && T >= 59.70) {
    T = T - 59.70;
    shot = SC.shots[0];
    sid = 'S01';
  }
  const Td = stepDraw(T);
  coverEl.style.opacity = '0';

  const st = T - shot.t0;
  const sdur = Math.max(0.01, shot.t1 - shot.t0);
  const su = clamp(st / sdur);

  const zRms = getRms(TL.rms_zico, T);
  const lRms = getRms(TL.rms_leo, T);
  const mRms = getRms(TL.rms_maya, T);
  const zBlink = isBlinking(Td, 3.8, 0.7) ? 1 : 0;
  const lBlink = isBlinking(Td, 4.3, 1.5) ? 1 : 0;
  const mBlink = isBlinking(Td, 4.1, 2.2) ? 1 : 0;

  hideAll();
  const cam = evalShotCamera(shot, T);

  hookEl.style.opacity = '0';
  pillEl.style.opacity = '0';
  stampEl.style.opacity = '0';
  stampEl.className = '';
  flashEl.style.opacity = '0';
  whipEl.style.opacity = '0';

  let presetA = shot.preset;
  let presetB = shot.preset;
  let presetK = 0;
  let expOv = null;
  let ideaOv = null;
  let camJolt = 0;

  // =========================================================================
  // S01 — 0.00–3.00  ECU glass table. Feather falls, touches 0.95, CRACK 1.00
  // =========================================================================
  if (sid === 'S01') {
    bgNight.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;

    const crack = T < 1.0 ? 0 : 0.56 + 0.24 * seg(T, 1.0, 1.18) + 0.26 * seg(T, 1.18, 2.15);
    const impact = T >= 1.0 ? Math.exp(-(T - 1.0) * 6.0) : 0;
    setTable({ crack, bend: 0, pile: 0, glow: 0 });

    featherMain.visible = true;
    if (T < 0.95) {
      const k = seg(T, 0, 0.95);
      const ke = 0.45 * k + 0.55 * k * k;
      featherMain.position.set(lerp(0.07, 0.012, k) + 0.014 * Math.sin(T * 5.2) * (1 - k * 0.6), lerp(0.345, 0.175, ke), 0.24);
      featherMain.rotation.z = lerp(-0.32, -1.02, k) + 0.10 * Math.sin(T * 4.0);
    } else {
      const dt = T - 0.95;
      featherMain.position.set(0.012, 0.175 + 0.010 * Math.sin(dt * 34) * Math.exp(-dt * 6), 0.24);
      featherMain.rotation.z = -1.02 - 0.05 * Math.sin(dt * 26) * Math.exp(-dt * 6);
    }

    // hands at frame edges flinch on crack
    handL.visible = true; handR.visible = true;
    handL.position.set(-0.172, 0.235 + 0.014 * impact, 0.25);
    handR.position.set(0.172, 0.235 + 0.014 * impact, 0.25);
    handL.rotation.z = 0.04 * impact; handR.rotation.z = -0.04 * impact;

    hookEl.style.opacity = T < 2.62 ? '1' : String(1 - seg(T, 2.62, 2.98));
    if (T >= 1.0 && T < 1.14) flashEl.style.opacity = String(0.38 * (1 - seg(T, 1.0, 1.14)));
    expOv = 0.90 + 0.32 * impact;
    presetA = 'ANXIOUS'; presetB = 'ANXIOUS';
  }

  // =========================================================================
  // S02 — 3.00–10.20  MS two-shot Zico (left) / Leo (right), slow push-in
  // =========================================================================
  else if (sid === 'S02') {
    bgKitchen.visible = true;
    l1Kitchen.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    warmPool.visible = true;
    setTable({ crack: 0, bend: 0, pile: 0, glow: 0.12 * seg(T, 3.3, 4.6) });

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.27, 0, 0.03);
    zicoMesh.scale.set(1, 1, 1);
    let zOpts;
    if (T < 6.62) {
      // zico_01: "Do you know why one small yes feels so heavy?" — curious, hand explaining
      const talk = seg(T, 3.0, 3.2) * (1 - seg(T, 6.5, 6.6));
      const gest = Math.sin((T - 3.05) * 3.6) * 0.5 + 0.5;
      zOpts = {
        expr: 'curious', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 3, lookY: 0,
        headTilt: 5 * Math.sin(T * 1.4),
        bob: -2.0 * Math.abs(Math.sin(T * 4.2)) * talk,
        armR: T > 3.15 && T < 6.35 ? { dx: 86 + 14 * gest, dy: -128 - 22 * gest } : { dx: 64, dy: -88 },
      };
    } else if (T < 7.82) {
      // listening to Leo: "Seriously?? How??"
      zOpts = { expr: 'surprised', mouthOpen: 0, blink: zBlink, lookX: 6, lookY: 0, headTilt: 4, backpack: true };
    } else {
      // zico_02: "Was it? Or was it the tenth yes today?" — confident, finger-up beat
      const talk = seg(T, 8.0, 8.15) * (1 - seg(T, 9.65, 9.8));
      const beat = Math.abs(Math.sin((T - 8.05) * 5.2));
      zOpts = {
        expr: 'confident', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 4, lookY: 0,
        bob: -2.6 * beat * talk,
        armR: { dx: 92, dy: -150 - 10 * beat },
      };
    }
    updateZico(zOpts);

    leoMesh.visible = true;
    leoMesh.position.set(0.29, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    let lOpts;
    if (T < 6.62) {
      lOpts = { expression: 'neutral', mouthOpen: 0, blink: lBlink, facing: -1, eyebrowRaise: 0.3 };
    } else if (T < 7.85) {
      lOpts = { expression: 'shock', mouthOpen: lRms * 0.95, blink: lBlink, facing: -1, eyebrowRaise: 1, squash: 1.03 };
    } else {
      lOpts = { expression: 'doubt', mouthOpen: 0, blink: lBlink, facing: -1, eyebrowRaise: 0.8, armsFolded: 1, headTilt: 0.06, hmm: 0 };
    }
    updateLeo(lOpts);

    presetA = 'MYSTERIOUS'; presetB = 'NORMAL'; presetK = seg(T, 3.2, 5.4);
  }

  // =========================================================================
  // S03 — 10.20–15.15  WS: Maya enters right doorway with phone, asks; Zico turns
  // =========================================================================
  else if (sid === 'S03') {
    bgKitchen.visible = true;
    l1Kitchen.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    warmPool.visible = true;
    setTable({ crack: 0, bend: 0, pile: 0, glow: 0.10 });

    // Maya enters 10.20–10.86 from x 1.72 -> 0.80
    const mk = seg(T, 10.20, 10.86);
    const me = 1 - Math.pow(1 - mk, 3);
    const mx = lerp(1.72, 0.80, me);
    const moving = mk < 1 ? 1 : 0;
    const buzz = T >= 10.52 && T <= 10.98 ? Math.sin((T - 10.52) * 58) * 0.008 : 0;
    mayaMesh.visible = true;
    mayaMesh.position.set(mx + buzz, 0.014 * Math.abs(Math.sin(T * 14)) * moving, -0.10);
    mayaMesh.scale.set(1, 1, 1);
    updateMaya({
      expr: T > 13.55 ? 'bright' : 'ask',
      mouthOpen: mRms * 0.95,
      phone: T < 12.7 ? 0.9 : lerp(0.9, 0.35, seg(T, 12.7, 13.2)),
      blink: mBlink, headTilt: 0.06, bob: 0,
    });

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.34, 0, 0.03);
    zicoMesh.scale.set(1, 1, 1);
    let zO;
    if (T < 12.86) {
      zO = { expr: 'curious', mouthOpen: 0, blink: zBlink, lookX: 8, lookY: 1, headTilt: 3, armR: { dx: 64, dy: -88 } };
    } else if (T < 13.72) {
      zO = { expr: 'surprised', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 7, lookY: 0, armR: { dx: 72, dy: -110 } };
    } else {
      const nod = T > 13.75 && T < 14.45 ? Math.abs(Math.sin((T - 13.75) * 9.0)) : 0;
      zO = { expr: 'happy', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 7, lookY: 0, bob: -2.2 * nod, armR: { dx: 84, dy: -128 } };
    }
    updateZico(zO);

    leoMesh.visible = true;
    leoMesh.position.set(0.08, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    updateLeo({
      expression: T < 13.9 ? 'smug' : 'doubt', mouthOpen: 0, blink: lBlink, facing: 1,
      armsFolded: 1, headTilt: 0.05, eyebrowRaise: 0.6,
    });

    presetA = 'NORMAL'; presetB = 'NORMAL';
  }

  // =========================================================================
  // S04 — 15.15–22.40  MS: Leo mocks, scoreboard YES ×1…×10, feathers rain,
  //                     table bends, crack grows, Leo "Tenth?"
  // =========================================================================
  else if (sid === 'S04') {
    bgKitchen.visible = true;
    l1Kitchen.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    warmPool.visible = true;

    let nLanded = 0;
    for (let i = 0; i < THUDS.length; i++) if (T >= THUDS[i]) nLanded++;
    let nTicks = 0;
    for (let i = 0; i < TICKS.length; i++) if (T >= TICKS[i]) nTicks++;
    let fallingK = 0;
    for (let i = 0; i < THUDS.length; i++) {
      if (T >= THUDS[i] - 0.56 && T < THUDS[i]) fallingK = seg(T, THUDS[i] - 0.56, THUDS[i]);
    }
    const pile = clamp((nLanded + (fallingK > 0 ? 0.55 * fallingK : 0)) / 10);
    const bend = smooth(seg(T, 16.25, 21.9));
    const crack = smooth(seg(T, 18.15, 22.05)) * 1.15;
    setTable({ crack, bend, pile, glow: 0 });

    // falling feathers
    let jolt = 0;
    for (let i = 0; i < 10; i++) {
      const pose = rainFeatherPose(i, T);
      if (pose) {
        const m = rainFeathers[i];
        m.visible = true;
        m.position.set(pose.x, pose.y, 0.20 + i * 0.002);
        m.rotation.z = pose.rot;
      }
      if (T >= THUDS[i] && T < THUDS[i] + 0.3) {
        jolt = Math.max(jolt, Math.exp(-(T - THUDS[i]) * 14));
      }
    }
    camJolt = -0.006 * jolt;
    if (jolt > 0.6) expOv = 0.94 + 0.08 * jolt;

    // scoreboard
    if (T >= 15.55) {
      boardMesh.visible = true;
      const bk = easeOutBack(seg(T, 15.55, 15.82), 2.4);
      boardMesh.scale.set(bk, bk, 1);
      boardMesh.rotation.z = -0.03;
      drawBoard(nTicks);
    }

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.28, -0.012 * bend, 0.03);
    zicoMesh.scale.set(1, 1, 1);
    let zO;
    if (T < 17.9) {
      zO = { expr: 'thinking', mouthOpen: 0, blink: zBlink, lookX: 3, lookY: -3, headTilt: -4 };
    } else if (T < 20.72) {
      const beat = Math.abs(Math.sin((T - 17.95) * 5.0));
      zO = {
        expr: 'thinking', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 2, lookY: 0,
        bob: -2.0 * beat,
        armR: T > 18.45 && T < 20.5 ? { dx: 88, dy: -122 - 10 * beat } : { dx: 64, dy: -88 },
      };
    } else {
      zO = { expr: 'curious', mouthOpen: 0, blink: zBlink, lookX: 5, lookY: 0, headTilt: 3 };
    }
    updateZico(zO);

    leoMesh.visible = true;
    leoMesh.position.set(0.30, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    let lOpts;
    if (T < 17.2) {
      const beat = Math.abs(Math.sin((T - 15.35) * 6.0));
      lOpts = {
        expression: 'mocking', mouthOpen: lRms * 0.95, blink: lBlink, facing: -1,
        armR: { dx: 72, dy: -140 - 14 * beat }, eyebrowRaise: 1, squash: 1 + 0.025 * beat,
      };
    } else if (T < 21.12) {
      lOpts = { expression: 'smug', mouthOpen: 0, blink: lBlink, facing: -1, armsFolded: 1, headTilt: -0.05, eyebrowRaise: 0.8 };
    } else {
      lOpts = { expression: 'doubt', mouthOpen: lRms * 0.95, blink: lBlink, facing: -1, eyebrowRaise: 1, headTilt: 0.08, handsOnHead: 0 };
    }
    updateLeo(lOpts);

    presetA = 'MYSTERIOUS'; presetB = 'ANXIOUS'; presetK = seg(T, 15.2, 17.8);
    if (expOv === null) expOv = lerp(0.95, 0.90, seg(T, 15.2, 22.4));
  }

  // =========================================================================
  // S05 — 22.40–30.55  ECU hands/glass: lift top feather, table still bent
  // =========================================================================
  else if (sid === 'S05') {
    bgSad.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    setTable({ crack: 1.15, bend: 1.0, pile: 1.0, glow: 0 });

    // Zico hand (left) reaches in 23.28–23.80, lifts feather 23.80–24.35
    const reach = seg(T, 23.28, 23.80);
    const re = smooth(reach);
    const lift = smooth(seg(T, 23.82, 24.40));
    const holdBob = Math.sin((T - 24.4) * 1.7) * 0.006 * lift;
    const hx = lerp(-0.36, -0.075, re);
    const hy = lerp(0.14, 0.265, re) + 0.085 * lift + holdBob;
    handL.visible = T >= 23.28;
    handL.scale.set(0.72, 0.72, 1);
    handL.position.set(hx, hy, 0.30);
    handL.rotation.z = 0.0;

    featherMain.visible = true;
    if (T < 23.82) {
      featherMain.position.set(0.010, 0.228, 0.26);
      featherMain.rotation.z = -1.02;
    } else {
      featherMain.position.set(lerp(0.010, 0.032, lift), lerp(0.228, 0.398, lift) + holdBob, 0.29);
      featherMain.rotation.z = lerp(-1.02, -0.42, lift) + 0.05 * Math.sin((T - 24.4) * 1.3) * lift;
    }

    presetA = 'SAD'; presetB = 'SAD';
    expOv = 0.88 - 0.035 * seg(T, 26.0, 30.55);
  }

  // =========================================================================
  // S06 — 30.55–39.70  MWS: wrong fix. 1 s silence, breath, 3 piano notes.
  //                     Leo mimes "NO" 33.30, Zico shakes head 35.05, "maybe"
  // =========================================================================
  else if (sid === 'S06') {
    bgSad.visible = true;
    l1Kitchen.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    warmPool.visible = T > 31.6 ? true : false;
    warmPool.material.opacity = 0.35 + 0.65 * seg(T, 31.6, 36.6);
    setTable({ crack: 1.15, bend: 1.0, pile: 1.0, glow: 0 });

    const breathK = T >= 31.55 && T < 32.4 ? Math.sin(seg(T, 31.55, 32.15) * Math.PI) : 0;
    const shakeK = T >= 35.05 && T < 35.62 ? Math.sin((T - 35.05) * 17.0) * (1 - seg(T, 35.05, 35.62)) : 0;

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.30, 0.006 * breathK - 0.012, 0.03);
    zicoMesh.scale.set(1, 1, 1);
    let zO;
    if (T < 35.05) {
      zO = { expr: 'thinking', mouthOpen: 0, blink: T > 30.9 && T < 32.6 ? 1 : zBlink, lookX: 2, lookY: 2, headTilt: -2 + 2 * breathK };
    } else if (T < 35.65) {
      zO = { expr: 'thinking', mouthOpen: 0, blink: zBlink, lookX: 2, lookY: 0, headTilt: 7 * shakeK, lookX: 2 + 5 * shakeK };
    } else {
      const talk = seg(T, 35.6, 35.72) * (1 - seg(T, 38.75, 38.9));
      const palm = smooth(seg(T, 36.45, 36.95));
      zO = {
        expr: 'confident', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 4, lookY: -1,
        headTilt: 2,
        armR: { dx: lerp(64, 98, palm), dy: lerp(-88, -148, palm) },
        bob: -1.6 * Math.abs(Math.sin((T - 35.65) * 4.6)) * talk,
      };
    }
    updateZico(zO);

    leoMesh.visible = true;
    leoMesh.position.set(0.30, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    let lOpts;
    if (T < 31.55) {
      lOpts = { expression: 'dread', mouthOpen: 0, blink: 0, facing: -1, eyebrowRaise: 0.7, sweat: 0 };
    } else if (T < 33.1) {
      lOpts = { expression: 'hopeful', mouthOpen: 0, blink: lBlink, facing: -1, eyebrowRaise: 0.9 };
    } else if (T < 35.02) {
      const raise = smooth(seg(T, 32.95, 33.28));
      lOpts = {
        expression: 'hopeful', mouthOpen: lRms * 0.95, blink: lBlink, facing: -1,
        armR: { dx: lerp(64, 112, raise), dy: lerp(-88, -150, raise) }, eyebrowRaise: 1, squash: 1.02,
      };
    } else {
      const lower = smooth(seg(T, 35.02, 35.60));
      lOpts = {
        expression: T < 36.4 ? 'stunned' : T < 37.6 ? 'doubt' : 'hopeful', mouthOpen: 0, blink: lBlink, facing: -1, eyebrowRaise: 0.6,
      };
      if (lower < 0.999) lOpts.armR = { dx: lerp(112, 50, lower), dy: lerp(-150, 64, lower) };
    }
    updateLeo(lOpts);

    // NO sign pops at 33.30, drops 35.02–35.3
    if (T >= 33.30 && T < 35.32) {
      noSign.visible = true;
      const inK = easeOutBack(seg(T, 33.30, 33.56), 2.2);
      const outK = 1 - smooth(seg(T, 35.02, 35.30));
      const sc = inK * outK;
      noSign.scale.set(sc, sc, 1);
      noSign.position.set(0.22 + 0.14 * (1 - inK), 1.10 + 0.008 * Math.sin(T * 5.0), 0.32);
      noSign.rotation.z = -0.14 + 0.03 * Math.sin(T * 6.0);
    }

    presetA = 'SAD'; presetB = 'REVELATION'; presetK = seg(T, 36.35, 37.35) * 0.62;
    expOv = 0.87 + 0.10 * seg(T, 36.2, 37.4) + 0.02 * breathK;
    ideaOv = 1.6 * seg(T, 36.5, 37.4);
  }

  // =========================================================================
  // S07 — 39.70–50.20  WS callback to S03: Maya asks again, feather floats,
  //                     table WHOLE, soft piano note; Zico "Maybe."
  // =========================================================================
  else if (sid === 'S07') {
    bgKitchen.visible = true;
    l1Kitchen.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    warmPool.visible = true;
    warmPool.material.opacity = 1.0;
    const pianoGlow = T >= 41.15 ? 0.55 * Math.exp(-Math.max(0, T - 41.2) * 1.1) + 0.12 : 0.08;
    const wholeGlow = T >= 46.58 ? 0.7 * Math.exp(-(T - 46.6) * 1.7) : 0;
    setTable({ crack: 0, bend: 0, pile: 0, glow: Math.max(pianoGlow, wholeGlow) });

    mayaMesh.visible = true;
    mayaMesh.position.set(0.80, 0.010 * Math.abs(Math.sin(T * 2.4)) * (T < 42.1 ? 1 : 0.3), -0.10);
    mayaMesh.scale.set(1, 1, 1);
    updateMaya({
      expr: T < 45.4 ? 'ask' : 'bright',
      mouthOpen: mRms * 0.95,
      phone: 0,
      wave: 0.25 + 0.08 * Math.sin(T * 2.2),
      wavePhase: 0, blink: mBlink, headTilt: 0.06,
    });

    // floating feather: drifts in from the right and floats above the gap between Zico and Leo
    const fk = smooth(seg(T, 39.70, 40.80));
    featherMain.visible = true;
    featherMain.position.set(
      lerp(-0.08, -0.14, fk) + 0.016 * Math.sin((T - 39.7) * 1.55) * fk,
      lerp(1.04, 0.70, fk) + 0.024 * Math.sin((T - 39.7) * 1.95) * fk,
      0.24,
    );
    featherMain.rotation.z = lerp(0.5, -0.16, fk) + 0.24 * Math.sin((T - 39.7) * 1.35) * fk;

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.34, 0, 0.03);
    zicoMesh.scale.set(1, 1, 1);
    let zO;
    if (T < 42.5) {
      zO = { expr: 'thinking', mouthOpen: 0, blink: zBlink, lookX: 7, lookY: 1, headTilt: 3 };
    } else if (T < 45.72) {
      const k = seg(T, 42.55, 42.9);
      const beat = Math.abs(Math.sin((T - 42.6) * 4.4));
      zO = {
        expr: 'confident', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 5,
        headTilt: 2, bob: -1.6 * beat,
        armR: { dx: 88, dy: -132 - 8 * beat },
        lookY: lerp(0, -3, seg(T, 43.3, 43.9)),
      };
    } else {
      zO = { expr: 'happy', mouthOpen: 0, blink: zBlink, lookX: 6, lookY: 0, headTilt: 3 };
    }
    updateZico(zO);

    leoMesh.visible = true;
    leoMesh.position.set(0.08, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    let lOpts;
    if (T < 42.3) {
      lOpts = { expression: 'doubt', mouthOpen: 0, blink: lBlink, facing: 1, eyebrowRaise: 0.5, armsFolded: 1 };
    } else if (T < 47.0) {
      lOpts = { expression: T < 45.7 ? 'awe' : 'hopeful', mouthOpen: 0, blink: lBlink, facing: 1, eyebrowRaise: 0.7 };
    } else if (T < 49.3) {
      const pt = smooth(seg(T, 47.0, 47.25));
      lOpts = {
        expression: 'awe', mouthOpen: lRms * 0.95, blink: lBlink, facing: 1,
        armR: { dx: lerp(52, 74, pt), dy: lerp(60, -18, pt) }, eyebrowRaise: 1,
      };
    } else {
      lOpts = { expression: 'hopeful', mouthOpen: 0, blink: lBlink, facing: 1, eyebrowRaise: 0.8 };
    }
    updateLeo(lOpts);

    presetA = 'NORMAL'; presetB = 'HAPPY'; presetK = seg(T, 42.4, 48.6);
    ideaOv = 2.2 * seg(T, 41.15, 41.6) * (0.4 + 0.6 * seg(T, 43.0, 47.0)) + 1.8 * wholeGlow;
  }

  // =========================================================================
  // S08 — 50.20–60.00  Ending: slow pull-back, feather lands gently 51.10,
  //                     table whole, shared shadow, Maya waves 56.20, push in
  // =========================================================================
  else if (sid === 'S08') {
    bgHope.visible = true;
    l1Kitchen.visible = true;
    wallMesh.visible = true;
    floorSlab.visible = true;
    warmPool.visible = true;
    warmPool.material.opacity = 1.0;

    // feather: descends 50.20 -> lands 51.10, settles, rests
    featherMain.visible = true;
    if (T < 51.10) {
      const k = seg(T, 50.20, 51.10);
      const ke = 0.4 * k + 0.6 * k * k;
      const f50 = (tt) => ({
        x: -0.14 + 0.016 * Math.sin((tt - 39.7) * 1.55),
        y: 0.70 + 0.024 * Math.sin((tt - 39.7) * 1.95),
        r: -0.16 + 0.24 * Math.sin((tt - 39.7) * 1.35),
      });
      const p0 = f50(50.20);
      featherMain.position.set(lerp(p0.x, 0.012, k) + 0.016 * Math.sin(T * 4.4) * (1 - k), lerp(p0.y, 0.175, ke), 0.24);
      featherMain.rotation.z = lerp(p0.r, -1.02, k) + 0.10 * Math.sin(T * 4.8) * (1 - k);
    } else {
      const dt = T - 51.10;
      featherMain.position.set(0.012, 0.175 + 0.008 * Math.sin(dt * 30) * Math.exp(-dt * 7), 0.24);
      featherMain.rotation.z = -1.02 - 0.035 * Math.sin(dt * 24) * Math.exp(-dt * 7);
    }
    const landGlow = T >= 51.10 ? Math.exp(-(T - 51.10) * 0.85) : 0;
    const pushGlow = 0.25 * seg(T, 59.2, 59.9);
    setTable({ crack: 0, bend: 0, pile: 0, glow: Math.max(landGlow, pushGlow, 0.10) });

    zicoMesh.visible = true;
    zicoMesh.position.set(-0.34, 0, 0.03);
    zicoMesh.scale.set(1, 1, 1);
    let zO;
    if (T < 51.30) {
      zO = { expr: 'happy', mouthOpen: 0, blink: zBlink, lookX: 1, lookY: 2, headTilt: 2 };
    } else if (T < 55.15) {
      const beat = Math.abs(Math.sin((T - 51.4) * 4.2));
      const raise = smooth(seg(T, 51.35, 51.75)) * (1 - smooth(seg(T, 54.6, 55.1)));
      zO = {
        expr: T < 53.7 ? 'happy' : 'confident', mouthOpen: zRms * 0.95, blink: zBlink, lookX: 2, lookY: 0,
        bob: -1.8 * beat * seg(T, 51.35, 51.6),
        armR: { dx: lerp(64, 92, raise), dy: lerp(-88, -150, raise) },
      };
    } else {
      zO = { expr: 'happy', mouthOpen: 0, blink: zBlink, lookX: 1, lookY: 0, headTilt: 2 };
    }
    updateZico(zO);

    leoMesh.visible = true;
    leoMesh.position.set(0.08, 0, 0.05);
    leoMesh.scale.set(1, 1, 1);
    let lOpts;
    if (T < 55.7) {
      lOpts = { expression: T < 53.4 ? 'awe' : 'relief', mouthOpen: 0, blink: lBlink, facing: 1, eyebrowRaise: 0.5 };
    } else if (T < 58.62) {
      const pt = smooth(seg(T, 55.75, 56.1));
      lOpts = {
        expression: 'mocking', mouthOpen: lRms * 0.95, blink: lBlink, facing: 1,
        armR: { dx: lerp(52, 80, pt), dy: lerp(60, 4, pt) }, eyebrowRaise: 1, squash: 1.02,
      };
    } else {
      lOpts = { expression: 'laughing', mouthOpen: 0, blink: lBlink, facing: 1, eyebrowRaise: 0.7 };
    }
    updateLeo(lOpts);

    mayaMesh.visible = true;
    const waveK = smooth(seg(T, 56.15, 56.55));
    mayaMesh.position.set(0.80, 0.012 * waveK * Math.abs(Math.sin((T - 56.2) * 4.5)), -0.10);
    mayaMesh.scale.set(1, 1, 1);
    updateMaya({
      expr: 'bright', mouthOpen: 0, phone: 0,
      wave: waveK, wavePhase: (T - 56.2) * 11.0, blink: mBlink, headTilt: 0.05 * waveK,
    });

    // (loop match-cut to S01 at 59.70 is handled at the top of renderFrame)

    presetA = 'HAPPY'; presetB = 'HAPPY';
    ideaOv = 2.2 + 1.4 * landGlow;
    expOv = 1.05 + 0.07 * landGlow;
  }

  if (sid === 'S04') camera.position.y += camJolt;

  applyPresetBlend(presetA, presetB, presetK, cam.l, camera.position, expOv, ideaOv);
  renderCaptions(T);
  post.composer.render();
}

// ---------------------------------------------------------------------------
// Dedicated Cover Renderer: Zico + Leo + cracked table, "SO HEAVY?!"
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

  bgNight.visible = true;
  wallMesh.visible = true;
  floorSlab.visible = true;
  warmPool.visible = true;
  setTable({ crack: 1.15, bend: 0.55, pile: 0.5, glow: 0.2 });

  camera.fov = 29;
  camera.near = 0.1;
  camera.far = 60;
  camera.position.set(0, 0.60, 4.55);
  camera.lookAt(0, 0.74, 0);
  camera.updateProjectionMatrix();

  zicoMesh.visible = true;
  zicoMesh.position.set(-0.30, 0.02, 0.03);
  zicoMesh.scale.set(1.14, 1.14, 1);
  updateZico({ expr: 'surprised', mouthOpen: 0.55, blink: 0, lookX: 2, lookY: -3, armR: { dx: 86, dy: -152 }, armL: { dx: -62, dy: -112 } });

  leoMesh.visible = true;
  leoMesh.position.set(0.30, 0.02, 0.05);
  leoMesh.scale.set(1.14, 1.14, 1);
  updateLeo({ expression: 'shock', mouthOpen: 0.5, blink: 0, facing: 1, eyebrowRaise: 1, handsOnHead: 0 });

  // big feather hovering above the cracked table
  featherMain.visible = true;
  featherMain.position.set(0.02, 0.47, 0.24);
  featherMain.rotation.z = -0.42;
  featherMain.scale.set(1.35, 1.35, 1);

  applyPresetBlend('ANXIOUS', 'REVELATION', 0.3, [0, 0.74, 0], camera.position, 1.05, 2.0);
  post.composer.render();
}

window.render = renderFrame;
window.renderCover = renderCover;
window.READY = true;
renderFrame(0);
