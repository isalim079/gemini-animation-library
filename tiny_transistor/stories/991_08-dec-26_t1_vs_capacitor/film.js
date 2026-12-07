// Tiny Transistor Ep. 4 — "T1 vs Capacitor — BIG Mistake!"
// three.js 0.170 · 1080x1920 · 1:1 continuous camera · 12 fps 2D cel rigs in connected 3D workshop arena
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const TL = await (await fetch('./timeline.json')).json();
const EV = TL.events;
const DUR = TL.duration;
window.DUR = DUR;

const W = 1080;
const H = 1920;

// ---------------------------------------------------------------------------
// Deterministic Helpers
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (t) => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};
const seg = (t, a, b) => smooth((t - a) / Math.max(1e-5, b - a));
const step12 = (t) => Math.floor(t * 12 + 1e-5) / 12;
const pulse = (t, t0, dur) => (t >= t0 && t < t0 + dur ? 1 - (t - t0) / dur : 0);
const hash1 = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

// C1 cubic-Hermite spline for 1:1 camera keys
function hermite(k0, k1, m0, m1, u) {
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * k1 + (u3 - u2) * m1;
}

function sampleCam(t) {
  const keys = TL.cameraKeys;
  if (t <= keys[0].t) return keys[0];
  const last = keys[keys.length - 1];
  if (t >= last.t) return last;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  const kp = keys[Math.max(0, i - 1)];
  const kn = keys[Math.min(keys.length - 1, i + 2)];
  const dt = k1.t - k0.t;
  const u = (t - k0.t) / dt;
  const evalScalar = (fn) => {
    const v0 = fn(k0), v1 = fn(k1), vp = fn(kp), vn = fn(kn);
    const m0 = i === 0 ? (v1 - v0) : ((v1 - vp) / Math.max(0.01, k1.t - kp.t)) * dt;
    const m1 = i === keys.length - 2 ? (v1 - v0) : ((vn - v0) / Math.max(0.01, kn.t - k0.t)) * dt;
    return hermite(v0, v1, m0 * 0.68, m1 * 0.68, u);
  };
  return {
    p: [evalScalar((k) => k.p[0]), evalScalar((k) => k.p[1]), evalScalar((k) => k.p[2])],
    l: [evalScalar((k) => k.l[0]), evalScalar((k) => k.l[1]), evalScalar((k) => k.l[2])],
    f: evalScalar((k) => k.f),
  };
}

// ---------------------------------------------------------------------------
// Renderer, Connected 3D Workshop Arena & Lighting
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#131720');
scene.fog = new THREE.FogExp2('#151a24', 0.14);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.24;

const camera = new THREE.PerspectiveCamera(38, W / H, 0.01, 30);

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

// 1. Dark Slate Lab Back Wall + Equipment Silhouettes (depth z = -1.35)
{
  const { ctx, tex } = canvasTex(1024, 768);
  const grad = ctx.createLinearGradient(0, 0, 0, 768);
  grad.addColorStop(0, '#141922');
  grad.addColorStop(0.65, '#1D2430');
  grad.addColorStop(1, '#2B2219');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 768);
  // Subtle industrial pegboard / instrument grid
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 80; y < 520; y += 36) {
    for (let x = 80; x < 960; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 5.2),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 })
  );
  backWall.position.set(0, 1.85, -1.38);
  backWall.receiveShadow = true;
  scene.add(backWall);

  // Blurred lab equipment rack boxes on shelf
  const rackMat = new THREE.MeshStandardMaterial({ color: '#28303D', roughness: 0.55, metalness: 0.35 });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.06, 0.42), new THREE.MeshStandardMaterial({ color: '#3E2A1A', roughness: 0.7 }));
  shelf.position.set(0, 1.32, -1.16);
  scene.add(shelf);
  for (const [bx, bw, bh] of [[-1.35, 0.55, 0.42], [-0.55, 0.48, 0.34], [0.75, 0.62, 0.44], [1.45, 0.42, 0.32]]) {
    const box = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, 0.30, 3, 0.02), rackMat);
    box.position.set(bx, 1.35 + bh * 0.5, -1.14);
    scene.add(box);
  }
}

// 2. Oak Workbench & Detailed PCB Arena Battle Mat
const pcbTex = (() => {
  const { ctx, tex } = canvasTex(1536, 1024);
  ctx.fillStyle = '#183C2E';
  ctx.fillRect(0, 0, 1536, 1024);
  // Subtle copper circuit traces
  ctx.strokeStyle = '#255A44';
  ctx.lineWidth = 8;
  for (let i = 0; i < 18; i++) {
    const y = 70 + i * 52;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(360 + (i % 4) * 90, y);
    ctx.lineTo(440 + (i % 4) * 90, y + 32);
    ctx.lineTo(1496, y + 32);
    ctx.stroke();
  }
  // Copper ring & solder pads
  ctx.strokeStyle = '#C8923C';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 1488, 976);
  for (const [px, py] of [[420, 480], [1120, 480], [420, 560], [1120, 560]]) {
    ctx.fillStyle = '#E6B955';
    ctx.beginPath();
    ctx.arc(px, py, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#183C2E';
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(235, 242, 232, 0.34)';
  ctx.font = '800 32px monospace';
  ctx.fillText('Q1  MOSFET', 290, 410);
  ctx.fillText('C1  470uF  50V', 980, 410);
  tex.needsUpdate = true;
  return tex;
})();

{
  // Wood bench
  const { ctx, tex } = canvasTex(1024, 512);
  ctx.fillStyle = '#5B3D24';
  ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(25, 14, 6, ${0.08 + hash1(i) * 0.14})`;
    ctx.lineWidth = 2 + hash1(i + 3) * 4;
    ctx.beginPath();
    const y = (i / 90) * 512;
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y + (hash1(i + 9) - 0.5) * 14);
    ctx.stroke();
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  const bench = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 4.8),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
  );
  bench.rotation.x = -Math.PI / 2;
  bench.position.set(0, 0, 0.5);
  bench.receiveShadow = true;
  scene.add(bench);

  const pcbMatMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 0.016, 1.55),
    new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.42, metalness: 0.12 })
  );
  pcbMatMesh.position.set(-0.08, 0.008, -0.02);
  pcbMatMesh.receiveShadow = true;
  scene.add(pcbMatMesh);
}

// 3. Left Corner Metal Bulkhead Wall (T1 slams here at 9.55s and slides down!)
const wallGroup = new THREE.Group();
wallGroup.position.set(-0.92, 0, -0.20);
wallGroup.rotation.y = 0.44;
scene.add(wallGroup);
{
  const panelTex = (() => {
    const { ctx, tex } = canvasTex(512, 768);
    ctx.fillStyle = '#333B48';
    ctx.fillRect(0, 0, 512, 768);
    ctx.strokeStyle = '#1E242E';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 748);
    // Hazard stripe trim at base
    ctx.fillStyle = '#D99E1E';
    ctx.fillRect(10, 690, 492, 56);
    ctx.fillStyle = '#1C2029';
    for (let x = -40; x < 540; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 690);
      ctx.lineTo(x + 28, 690);
      ctx.lineTo(x + 8, 746);
      ctx.lineTo(x - 20, 746);
      ctx.closePath();
      ctx.fill();
    }
    tex.needsUpdate = true;
    return tex;
  })();
  const wallMesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.86, 1.38, 0.08, 2, 0.012),
    new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.48, metalness: 0.38 })
  );
  wallMesh.position.set(0, 0.69, 0);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  wallGroup.add(wallMesh);
}

// Lights
const hemi = new THREE.HemisphereLight('#9DBBFF', '#2A211B', 0.62);
scene.add(hemi);

const keySpot = new THREE.SpotLight('#FFF0D4', 4.6, 12, Math.PI * 0.28, 0.45, 1.2);
keySpot.position.set(0.3, 2.75, 1.85);
keySpot.castShadow = true;
keySpot.shadow.mapSize.set(2048, 2048);
keySpot.shadow.bias = -0.0005;
scene.add(keySpot);
scene.add(keySpot.target);

const elecLight = new THREE.PointLight('#38C8FF', 0, 4.5, 1.6);
elecLight.position.set(0.42, 0.55, 0.25);
scene.add(elecLight);

const beamLight = new THREE.PointLight('#FFE27A', 0, 3.8, 1.6);
beamLight.position.set(-0.08, 0.52, 0.25);
scene.add(beamLight);

// ---------------------------------------------------------------------------
// 2D Canonical Character Cards (TinyT1Rig + TinyC1Rig on 12fps CanvasTexture)
// ---------------------------------------------------------------------------
function makeCharCard(worldSize) {
  const { cv, ctx, tex } = canvasTex(768, 768);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize), mat);
  mesh.renderOrder = 4;
  return { cv, ctx, tex, mesh };
}

const t1Card = makeCharCard(1.12);
scene.add(t1Card.mesh);

const c1Card = makeCharCard(1.24);
scene.add(c1Card.mesh);

// Ground soft contact shadows under T1 & C1
function makeShadowDisc() {
  const { ctx, tex } = canvasTex(256, 256);
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 120);
  g.addColorStop(0, 'rgba(8, 10, 14, 0.62)');
  g.addColorStop(1, 'rgba(8, 10, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.24),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.018;
  m.renderOrder = 2;
  return m;
}
const t1Shadow = makeShadowDisc();
const c1Shadow = makeShadowDisc();
c1Shadow.scale.set(1.15, 1.15, 1);
scene.add(t1Shadow, c1Shadow);

// Helper to draw T1 with Ep. 4 extra facial states ('dazed', 'scream', 'angry') over TinyT1Rig
function renderT1Texture(ts, opts) {
  const { ctx, cv, tex } = t1Card;
  ctx.clearRect(0, 0, cv.width, cv.height);
  const { epExpr = 'happy', dizzyT = 0, sparks = false, ...rigOpts } = opts;

  // Map extra Ep 4 expressions to closest canonical base rig expression cleanly
  let baseExpr = epExpr;
  if (epExpr === 'dazed') baseExpr = 'curious';
  else if (epExpr === 'scream') baseExpr = 'alarmed';
  else if (epExpr === 'angry') baseExpr = 'hero';

  ctx.save();
  const px = 384;
  const py = 540;
  window.TinyT1Rig.drawT1(ctx, { px, py, scale: 1.56, expr: baseExpr, ...rigOpts });

  // Custom Ep. 4 Exaggerated Face Overlays (swirling dizzy eyes + stars, huge terror mouth)
  if (epExpr === 'dazed') {
    ctx.save();
    ctx.translate(px, py - 125);
    ctx.rotate(((rigOpts.rot || 0) * Math.PI) / 180);
    // Floating dizzy yellow/cyan sparks & stars above mounting tab
    for (let i = 0; i < 3; i++) {
      const a = dizzyT * 6.5 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 78;
      const sy = -112 + Math.sin(a * 2) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#FFC400' : '#5CE1FF';
      ctx.strokeStyle = '#151820';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let p = 0; p < 8; p++) {
        const rad = p % 2 === 0 ? 15 : 6;
        const pa = a + (p * Math.PI) / 4;
        if (p === 0) ctx.moveTo(sx + Math.cos(pa) * rad, sy + Math.sin(pa) * rad);
        else ctx.lineTo(sx + Math.cos(pa) * rad, sy + Math.sin(pa) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Swirling X/spiral eyes overlay inside T1 eye sockets
    for (const ex of [-31, 31]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#151820';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(ex, -16, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#151820';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let k = 0; k < 22; k++) {
        const th = k * 0.45 + dizzyT * 10;
        const rr = k * 0.65;
        const xx = ex + Math.cos(th) * rr;
        const yy = -16 + Math.sin(th) * rr;
        if (k === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // Note: 'scream' uses TinyT1Rig's single large alarmed mouth cleanly without drawing a duplicate mouth!
  if (sparks) {
    ctx.save();
    ctx.translate(px, py - 135);
    ctx.strokeStyle = '#6EE7FF';
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + hash1(ts * 19 + i) * 0.8;
      const r0 = 76;
      const r1 = 104 + hash1(ts * 23 + i) * 26;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang + 0.14) * ((r0 + r1) * 0.5), Math.sin(ang + 0.14) * ((r0 + r1) * 0.5));
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
  tex.needsUpdate = true;
}

function renderC1Texture(opts) {
  const { ctx, cv, tex } = c1Card;
  ctx.clearRect(0, 0, cv.width, cv.height);
  window.TinyC1Rig.drawC1(ctx, { px: 384, py: 540, scale: 1.56, ...opts });
  tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// 3D Volumetric Jagged Lightning Arcs & Shockwaves
// ---------------------------------------------------------------------------
function makeBoltPool(count, colHex, radius) {
  const group = new THREE.Group();
  scene.add(group);
  const mat = new THREE.MeshBasicMaterial({ color: colHex });
  const meshes = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    m.visible = false;
    group.add(m);
    meshes.push(m);
  }
  return { group, meshes, radius };
}

function updateBoltPool(pool, visible, pStart, pEnd, jitterAmp, seedTime, radiusOverride = null) {
  pool.meshes.forEach((m, idx) => {
    if (!visible) {
      m.visible = false;
      return;
    }
    m.visible = true;
    const pts = [];
    const steps = 14;
    const fStep = Math.floor(seedTime * 28);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = lerp(pStart[0], pEnd[0], u);
      const y = lerp(pStart[1], pEnd[1], u);
      const z = lerp(pStart[2], pEnd[2], u);
      const env = Math.sin(u * Math.PI);
      const jx = (hash1(idx * 31 + s * 7 + fStep * 3.1) - 0.5) * 2 * jitterAmp * env;
      const jy = (hash1(idx * 47 + s * 11 + fStep * 5.7) - 0.5) * 2 * jitterAmp * env;
      const jz = (hash1(idx * 61 + s * 13 + fStep * 7.3) - 0.5) * 0.4 * jitterAmp * env;
      pts.push(new THREE.Vector3(x + jx, y + jy, z + jz));
    }
    // Sharp piecewise linear lightning path (crisp electric Z-bends, never blobby!)
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) {
      path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    }
    m.geometry.dispose();
    m.geometry = new THREE.TubeGeometry(path, 28, radiusOverride || pool.radius, 5, false);
  });
}

const beamGoldPool = makeBoltPool(3, '#FFE770', 0.007);
const blastCyanPool = makeBoltPool(5, '#5CE8FF', 0.011);
const blastCorePool = makeBoltPool(3, '#FFFFFF', 0.0055);
const tinyZapPool = makeBoltPool(2, '#78F4FF', 0.005);

// Soft radial plasma shockwave sprite (replaces flat chunky annulus)
const waveRingTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  const g = ctx.createRadialGradient(256, 256, 70, 256, 256, 245);
  g.addColorStop(0.0, 'rgba(110, 238, 255, 0)');
  g.addColorStop(0.55, 'rgba(110, 238, 255, 0.14)');
  g.addColorStop(0.78, 'rgba(200, 252, 255, 0.85)');
  g.addColorStop(0.90, 'rgba(92, 225, 255, 0.35)');
  g.addColorStop(1.0, 'rgba(92, 225, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  tex.needsUpdate = true;
  return tex;
})();
const waveRingMat = new THREE.MeshBasicMaterial({
  map: waveRingTex,
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const waveRing = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), waveRingMat);
waveRing.position.set(0.18, 0.42, 0.08);
scene.add(waveRing);

// Floating Dust & Electric Spark Motes
const sparkCount = 48;
const sparkPos = new Float32Array(sparkCount * 3);
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
const sparkMat = new THREE.PointsMaterial({
  color: '#9CF4FF',
  size: 0.032,
  transparent: true,
  opacity: 0.65,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
scene.add(sparkPoints);

// ---------------------------------------------------------------------------
// Post-Processing Composer (Render -> Bokeh -> UnrealBloom -> Grade -> Output)
// ---------------------------------------------------------------------------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));

const bokehPass = new BokehPass(scene, camera, { focus: 2.35, aperture: 0.0007, maxblur: 0.005 });
composer.addPass(bokehPass);

const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.38, 0.55, 0.85);
composer.addPass(bloomPass);

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uCold: { value: 0 },
    uFlash: { value: 0 },
    uFlashCol: { value: new THREE.Vector3(0.45, 0.88, 1.0) },
    uVig: { value: 0.28 },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uCold, uFlash, uVig, uTime;
    uniform vec3 uFlashCol;
    varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      // Warm lifted shadows + optional cold tension desat
      c = c * 0.95 + vec3(0.024, 0.020, 0.022);
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(c, mix(c, vec3(lum) * vec3(0.82, 0.92, 1.08), 0.55), uCold);
      c = mix(c, uFlashCol, clamp(uFlash, 0.0, 0.72));
      float d = distance(vUv, vec2(0.5));
      c *= 1.0 - smoothstep(0.44, 0.94, d) * uVig;
      float g = (h(floor(vUv * vec2(540.0, 960.0)) + floor(uTime * 24.0)) - 0.5) * 0.015;
      gl_FragColor = vec4(clamp(c + g, 0.0, 1.0), 1.0);
    }
  `,
};
const gradePass = new ShaderPass(gradeShader);
composer.addPass(gradePass);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------------------
// DOM Banners & Dialogue Subtitles
// ---------------------------------------------------------------------------
const capsRoot = document.getElementById('caps');

const bannerEls = TL.banners.map((b) => {
  const el = document.createElement('div');
  el.className = `banner ${b.cls || ''}`;
  el.style.top = `${b.top}px`;
  el.style.display = 'none';
  el.innerHTML = b.html;
  capsRoot.appendChild(el);
  return { ...b, el };
});

const spkEls = TL.spans.map((sp) => {
  const el = document.createElement('div');
  el.className = `spk ${sp.speaker}`;
  el.style.display = 'none';
  const tag = document.createElement('span');
  tag.className = 'tag';
  tag.textContent = sp.speaker === 't1' ? 'T1' : 'C1';
  el.appendChild(tag);
  const words = [];
  for (const w of sp.words) {
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w.w;
    s._t0 = w.t0;
    s._t1 = w.t1;
    el.appendChild(s);
    words.push(s);
  }
  capsRoot.appendChild(el);
  return { ...sp, el, words };
});

function updateUI(t) {
  // Banners
  for (const b of bannerEls) {
    if (t < b.t0 || t > b.t1) {
      b.el.style.display = 'none';
      continue;
    }
    b.el.style.display = 'block';
    const fi = seg(t, b.t0, b.t0 + 0.14);
    const fo = 1 - seg(t, b.t1 - 0.12, b.t1);
    const sc = b.t0 === 0 && t < 0.25 ? 1.0 : lerp(0.84, 1.0, fi);
    b.el.style.opacity = Math.min(fi === 0 ? 1 : fi, fo).toFixed(3);
    if (t < 0.14 && b.t0 === 0) b.el.style.opacity = '1'; // Instant frame 0 hook banner!
    b.el.style.transform = `scale(${sc.toFixed(3)})`;
  }

  // Spoken word captions (STRICTLY HIDDEN in 10.50..14.66 clean silence/tension!)
  const cleanSilenceScreen = t >= 10.50 && t < 14.66;
  for (const sp of spkEls) {
    if (cleanSilenceScreen || t < sp.T0 - 0.03 || t > sp.T1 + 0.10) {
      sp.el.style.display = 'none';
      continue;
    }
    sp.el.style.display = 'block';
    sp.el.style.opacity = (1 - seg(t, sp.T1 - 0.06, sp.T1 + 0.08)).toFixed(3);
    for (const w of sp.words) {
      const p = clamp((t - w._t0) / 0.12, 0, 1);
      w.style.opacity = clamp(p * 1.6, 0, 1).toFixed(3);
      w.style.transform = `scale(${lerp(0.88, 1.0, p).toFixed(3)})`;
    }
  }
}

// ---------------------------------------------------------------------------
// Deterministic Choreographed State at Time t (with exact 0.00s === 20.50s loop!)
// ---------------------------------------------------------------------------
function evalScene(t) {
  const ts = step12(t);
  const fi = clamp(Math.floor(t * TL.fps), 0, TL.t1Rms.length - 1);
  const t1Mouth = TL.t1Rms[fi] || 0;
  const c1Mouth = TL.c1Rms[fi] || 0;

  // Defaults (kept comfortably inside 9:16 [-0.55, +0.55] arena width!)
  let t1x = -0.26, t1y = 0.0, t1Rot = 0, t1Sx = 1.0, t1Sy = 1.0;
  let t1Expr = 'happy', t1On = 0.3, t1Sparks = false, dizzyT = 0;
  let t1HandL = { dx: -72, dy: -66, ang: 15 }, t1HandR = { dx: 72, dy: -66, ang: -15 };
  let t1FootL = { dx: -22, dy: 0, ang: 0 }, t1FootR = { dx: 22, dy: 0, ang: 0 };

  let c1x = 0.28, c1y = 0.0, c1Rot = 0, c1Sx = 1.0, c1Sy = 1.0;
  let c1Expr = 'proud', c1Charge = 0.5, c1Glow = 1.0, c1Over = 0.0, c1Tap = 0.0;
  let c1HandL = { dx: -76, dy: -68, ang: 12 }, c1HandR = { dx: 76, dy: -68, ang: -12 };

  // Shared exact airborne loop-match pose helper (u=0 -> exact frame 0 / 20.5s!)
  const setT1AirborneFlyBack = (u, rotBase = -24) => {
    t1x = lerp(-0.24, -0.36, u);
    t1y = lerp(0.22, 0.0, u);
    t1Rot = lerp(rotBase, -4, u);
    t1Expr = 'scream';
    t1On = 0.0;
    t1Sparks = true;
    t1HandL = { dx: -82, dy: -116, ang: -35 };
    t1HandR = { dx: 84, dy: -112, ang: 35 };
    t1FootL = { dx: -36, dy: -14, ang: -24 };
    t1FootR = { dx: 18, dy: -6, ang: -12 };
  };

  if (t < 2.38) {
    // 1. Cold Open: ALREADY flying backward mid-air from C1 shockwave!
    const u = smooth(seg(ts, 0.00, 1.85));
    setT1AirborneFlyBack(u);
    c1Charge = lerp(0.55, 0.50, u);
    c1Glow = 1.0;
    c1Expr = 'proud';
    c1HandL = { dx: -88, dy: -94, ang: -15 };
  } else if (t < 7.75) {
    // 2. The Reveal: T1 stops shocked; C1 calm, meter visibly rises 50% -> 65%!
    t1x = -0.36;
    t1Expr = 'alarmed';
    t1HandL = { dx: -68, dy: -88, ang: -10 };
    t1HandR = { dx: 68, dy: -88, ang: 10 };
    const fill = smooth(seg(t, 2.40, 7.65));
    c1Charge = lerp(0.50, 0.65, fill);
    c1Glow = 1.0 + 0.25 * Math.sin(t * 9);
    c1Expr = 'calm';
  } else if (t < 10.50) {
    // 3. T1 Makes the Mistake: fires double beam -> C1 shoots 65% -> 100% -> OVERCHARGE RED/WHITE!
    const atk = seg(t, 7.75, 8.05);
    t1x = lerp(-0.36, -0.32, atk);
    t1Expr = t >= 7.95 ? 'angry' : 'hero';
    t1On = 1.0;
    t1HandR = { dx: 92, dy: -86, ang: -12 };
    t1HandL = { dx: 82, dy: -68, ang: -12 };
    const abs = smooth(seg(t, 7.86, 9.60));
    c1Charge = lerp(0.65, 1.0, abs);
    c1Glow = 1.0 + abs * 1.4;
    c1Over = seg(t, 9.35, 10.48) * (0.55 + 0.45 * Math.sin(t * 28));
    c1Expr = 'determined';
    c1HandL = { dx: -84, dy: -105, ang: -10 };
    c1HandR = { dx: 84, dy: -105, ang: 10 };
  } else if (t < 14.68) {
    // 4. Silence / "My turn": DEAD STOP at 10.50! C1 outer glow snaps OFF; T1 blinks!
    t1x = -0.32;
    t1Expr = 'curious';
    t1On = 0.0;
    t1HandL = { dx: -62, dy: -56, ang: 10 };
    t1HandR = { dx: 62, dy: -56, ang: -10 };
    c1Charge = 1.0;
    c1Glow = 0.0; // Outer glow snapped dead OFF!
    c1Expr = t >= 13.60 ? 'evilGrin' : 'calm';
    c1HandL = { dx: -72, dy: -58, ang: 8 };
  } else if (t < 18.10) {
    // 5. Massive Payoff: GIGANTIC release! T1 launched spinning into corner wall (-0.78) & slides down!
    c1Glow = lerp(1.8, 0.0, seg(t, 14.68, 16.10));
    c1Charge = lerp(1.0, 0.0, seg(t, 14.68, 16.05));
    c1Expr = t < 16.10 ? 'evilGrin' : 'empty';
    c1HandL = { dx: -96, dy: -94, ang: -20 };
    c1HandR = { dx: 94, dy: -96, ang: 20 };

    if (t < 16.08) {
      const f = seg(ts, 14.68, 16.08);
      t1x = lerp(-0.32, -0.78, f);
      t1y = Math.sin(f * Math.PI) * 0.40 + 0.14;
      t1Rot = -f * 540;
      t1Expr = 'scream';
      t1Sparks = true;
    } else if (t < 16.45) {
      const s = seg(t, 16.08, 16.42);
      t1x = -0.78;
      t1y = lerp(0.32, 0.28, s);
      t1Rot = -12;
      t1Sx = lerp(0.74, 1.0, s);
      t1Sy = lerp(1.26, 1.0, s);
      t1Expr = 'alarmed';
      t1Sparks = true;
    } else {
      const sl = seg(ts, 16.45, 17.95);
      t1x = lerp(-0.78, -0.68, sl);
      t1y = lerp(0.28, 0.0, sl);
      t1Rot = lerp(-12, 0, sl);
      t1Expr = 'dazed';
      dizzyT = t - 16.45;
    }
  } else if (t < 24.55) {
    // 6. Simple Explanation: T1 wobbles cleanly into frame center-left (-0.28) while C1 sits empty (0%)!
    const w = seg(ts, 18.10, 20.40);
    t1x = lerp(-0.66, -0.28, w) + Math.sin(ts * 6.0) * 0.032;
    t1y = Math.abs(Math.sin(ts * 7.5)) * 0.025;
    t1Rot = Math.sin(ts * 6.0) * 6.5;
    t1Expr = t < 20.90 ? 'dazed' : 'curious';
    t1Sparks = t < 20.80;
    dizzyT = t - 18.10;
    t1FootL = { dx: -22 + Math.sin(ts * 10) * 10, dy: Math.max(0, -Math.sin(ts * 10) * 10), ang: 0 };
    t1FootR = { dx: 22 - Math.sin(ts * 10) * 10, dy: Math.max(0, Math.sin(ts * 10) * 10), ang: 0 };
    t1HandL = { dx: -70, dy: -66 + Math.sin(ts * 8) * 16, ang: 15 };
    t1HandR = { dx: 70, dy: -66 - Math.sin(ts * 8) * 16, ang: -15 };
    c1Charge = 0.0;
    c1Glow = 0.0;
    c1Expr = 'empty';
  } else if (t < 27.55) {
    // 7. Viewer Choice: T1 steps forward toward camera, points directly at viewer!
    const step = seg(ts, 24.55, 25.50);
    t1x = lerp(-0.28, -0.10, step);
    t1y = Math.sin(step * Math.PI) * 0.04;
    t1Sx = lerp(1.0, 1.12, step);
    t1Sy = lerp(1.0, 1.12, step);
    t1Expr = 'hero';
    t1On = 0.65;
    t1HandR = { dx: 54, dy: -82 + Math.sin(ts * 9) * 8, ang: -24 };
    t1HandL = { dx: -72, dy: -56, ang: 10 };
    c1Charge = 0.04;
    c1Glow = 0.0;
    c1Expr = 'proud';
  } else {
    // 8. Final Joke + Exact Seam-Locked Loop!
    const back = seg(ts, 27.55, 28.45);
    c1Charge = 0.08;
    c1Glow = 0.35;
    c1Expr = 'evilGrin';

    if (t < 31.70) {
      t1x = lerp(-0.10, -0.02, back);
      t1Sx = lerp(1.12, 1.0, back);
      t1Sy = lerp(1.12, 1.0, back);
      t1Expr = t >= 30.65 ? 'alarmed' : 'curious';
      if (t >= 31.05) {
        c1Tap = Math.sin(seg(t, 31.05, 31.65) * Math.PI * 3);
        c1HandL = { dx: -52, dy: -56 + c1Tap * 12, ang: 20 };
      }
    } else {
      // 31.70 -> 33.00: leftover spark ZAPS T1 straight into EXACT t = 0.00 airborne pose!
      const zapMove = smooth(seg(ts, 31.72, 33.00));
      t1x = lerp(-0.02, -0.24, zapMove);
      t1y = lerp(0.0, 0.22, zapMove);
      t1Rot = lerp(0, -24, zapMove);
      t1Expr = 'scream';
      t1Sparks = true;
      t1HandL = { dx: -82, dy: -116, ang: -35 };
      t1HandR = { dx: 84, dy: -112, ang: 35 };
      t1FootL = { dx: -36, dy: -14, ang: -24 };
      t1FootR = { dx: 18, dy: -6, ang: -12 };
      c1Charge = lerp(0.08, 0.55, zapMove);
      c1Glow = lerp(0.4, 1.0, zapMove);
      c1Expr = 'proud';
      c1HandL = { dx: -88, dy: -94, ang: -15 };
    }
  }

  return {
    ts,
    t1: { x: t1x, y: t1y, rot: t1Rot, sx: t1Sx, sy: t1Sy, epExpr: t1Expr, onEnergy: t1On, sparks: t1Sparks, dizzyT, mouthOpen: t1Mouth, handL: t1HandL, handR: t1HandR, footL: t1FootL, footR: t1FootR },
    c1: { x: c1x, y: c1y, rot: c1Rot, sx: c1Sx, sy: c1Sy, expr: c1Expr, charge: c1Charge, glow: c1Glow, overchargePulse: c1Over, tapPulse: c1Tap, mouthOpen: c1Mouth, handL: c1HandL, handR: c1HandR },
  };
}

// ---------------------------------------------------------------------------
// Master Render Entrypoint (Deterministic Pure Function of t)
// ---------------------------------------------------------------------------
window.render = function render(t) {
  t = clamp(t, 0, DUR);
  const st = evalScene(t);
  const cam = sampleCam(t);

  // Distance-scaled handheld breath (dead STILL during 10.50..11.34 silence freeze!)
  const d = Math.hypot(cam.p[0] - cam.l[0], cam.p[1] - cam.l[1], cam.p[2] - cam.l[2]);
  const inSilence = t >= 10.50 && t < 11.34;
  const breath = inSilence ? 0.0 : 0.0038 * d;
  const shake =
    pulse(t, 0.00, 0.40) * 0.024 +
    pulse(t, 7.86, 2.50) * 0.006 +
    pulse(t, 14.68, 0.90) * 0.036 +
    pulse(t, 16.08, 0.35) * 0.028 +
    pulse(t, 31.70, 0.45) * 0.022;

  camera.position.set(
    cam.p[0] + Math.sin(t * 1.1) * breath + Math.sin(t * 88) * shake,
    cam.p[1] + Math.cos(t * 1.4) * breath + Math.cos(t * 73) * shake,
    cam.p[2]
  );
  camera.fov = cam.f;
  camera.near = clamp(0.04 * d, 0.002, 0.05);
  camera.lookAt(cam.l[0], cam.l[1], cam.l[2]);
  camera.updateProjectionMatrix();

  bokehPass.uniforms.focus.value = d;
  bokehPass.uniforms.aperture.value = clamp(0.0014 / Math.max(0.4, d), 0.0004, 0.04);

  // Place & render 12 fps 2D Character Cards (never blink mid-scream!)
  const inScream = st.t1.epExpr === 'scream' || st.t1.epExpr === 'alarmed';
  const t1Blink = !inScream && (((st.ts % 2.9) > 2.75 && !(inSilence && t < 11.1)) || (t > 10.65 && t < 10.85)) ? 1 : 0;
  renderT1Texture(st.ts, {
    rot: st.t1.rot,
    sx: st.t1.sx,
    sy: st.t1.sy,
    epExpr: st.t1.epExpr,
    onEnergy: st.t1.onEnergy,
    sparks: st.t1.sparks,
    dizzyT: st.t1.dizzyT,
    screamOpen: st.t1.mouthOpen,
    blink: t1Blink,
    lookX: t > 24.55 && t < 27.55 ? 0 : 0.6,
    lookY: 0,
    handL: st.t1.handL,
    handR: st.t1.handR,
    footL: st.t1.footL,
    footR: st.t1.footR,
    pivotCenter: true,
  });
  t1Card.mesh.position.set(st.t1.x, st.t1.y + 0.32, t > 24.55 && t < 27.55 ? 0.24 : 0.02);
  t1Shadow.position.set(st.t1.x, 0.018, t > 24.55 && t < 27.55 ? 0.24 : 0.02);
  t1Shadow.material.opacity = clamp(0.75 - st.t1.y * 1.4, 0.15, 0.75);

  const c1Blink = (st.ts % 3.6) > 3.44 ? 1 : 0;
  renderC1Texture({
    rot: st.c1.rot,
    sx: st.c1.sx,
    sy: st.c1.sy,
    expr: st.c1.expr,
    charge: st.c1.charge,
    glow: st.c1.glow,
    overchargePulse: st.c1.overchargePulse,
    tapPulse: st.c1.tapPulse,
    mouthOpen: st.c1.mouthOpen,
    blink: c1Blink,
    lookX: -0.6,
    lookY: 0,
    handL: st.c1.handL,
    handR: st.c1.handR,
  });
  c1Card.mesh.position.set(st.c1.x, st.c1.y + 0.36, -0.02);
  c1Shadow.position.set(st.c1.x, 0.018, -0.02);

  // Lightning Beams & Shockwave Rings
  const inDoubleBeam = t >= 7.86 && t < 10.48;
  updateBoltPool(beamGoldPool, inDoubleBeam, [st.t1.x + 0.14, st.t1.y + 0.42, 0.05], [st.c1.x - 0.10, st.c1.y + 0.46, 0.02], 0.08, t);

  const inHugeBlast = t >= 14.68 && t < 16.05;
  const inColdShock = t < 0.55 || t >= 31.76;
  updateBoltPool(
    blastCyanPool,
    inHugeBlast || inColdShock,
    [st.c1.x - 0.12, st.c1.y + 0.46, 0.04],
    [st.t1.x + 0.08, st.t1.y + 0.38, 0.05],
    inHugeBlast ? 0.16 : 0.09,
    t,
    inHugeBlast ? 0.015 : 0.009
  );
  updateBoltPool(
    blastCorePool,
    inHugeBlast || inColdShock,
    [st.c1.x - 0.12, st.c1.y + 0.46, 0.06],
    [st.t1.x + 0.08, st.t1.y + 0.38, 0.07],
    0.08,
    t
  );

  // Expanding Shockwave Ring (0.0s, 14.68s, 31.76s)
  let ringP = 0;
  if (t < 0.55) ringP = 0.25 + (t / 0.55) * 0.75;
  else if (t >= 14.68 && t < 15.55) ringP = (t - 14.68) / 0.87;
  else if (t >= 31.76) ringP = ((t - 31.76) / 1.24) * 0.25;
  if (ringP > 0) {
    waveRing.visible = true;
    const sc = lerp(0.5, inHugeBlast ? 3.8 : 2.1, ringP);
    waveRing.scale.set(sc, sc, 1);
    waveRing.position.set(inHugeBlast ? 0.04 : 0.14, 0.42, 0.08);
    waveRingMat.opacity = (1 - Math.pow(ringP, 1.3)) * 0.72;
  } else {
    waveRing.visible = false;
  }

  // Dynamic Lighting, Bloom & Grade
  const elecInt = inHugeBlast ? 6.5 : (inDoubleBeam ? 3.6 + st.c1.overchargePulse * 2.5 : (inColdShock ? 3.6 : st.c1.glow * 1.2));
  elecLight.intensity = elecInt;
  elecLight.color.set(st.c1.overchargePulse > 0.5 ? '#FF5050' : '#40D0FF');
  beamLight.intensity = inDoubleBeam ? 2.8 : (inHugeBlast ? 4.2 : 0.0);

  keySpot.intensity = inSilence ? 1.8 : 4.6;
  hemi.intensity = inSilence ? 0.26 : 0.62;
  bloomPass.strength = 0.28 + (inHugeBlast ? 0.36 : 0) + st.c1.overchargePulse * 0.28 + (inColdShock ? 0.14 : 0);

  gradePass.uniforms.uCold.value = inSilence ? 0.85 : 0.0;
  gradePass.uniforms.uFlash.value = Math.max(
    pulse(t, 0.00, 0.10) * 0.14,
    pulse(t, 14.68, 0.14) * 0.28,
    pulse(t, 16.08, 0.12) * 0.20,
    pulse(t, 31.70, 0.10) * 0.16
  );
  gradePass.uniforms.uTime.value = t;

  // Spark particles update
  const posAttr = sparkGeo.getAttribute('position');
  for (let i = 0; i < sparkCount; i++) {
    const a = hash1(i * 17 + 1) * Math.PI * 2;
    const sp = 0.4 + hash1(i * 19) * 0.8;
    const rad = ((t * sp + hash1(i * 23)) % 1.0) * (inHugeBlast ? 1.3 : 0.85);
    posAttr.setXYZ(i, Math.cos(a) * rad, 0.35 + Math.sin(a * 1.7 + t * 2) * 0.35, -0.15 + hash1(i * 29) * 0.4);
  }
  posAttr.needsUpdate = true;

  // Hide additive points/wave during BokehPass depth sample so no blurry haze occurs
  sparkPoints.visible = false;
  composer.render();
  sparkPoints.visible = true;

  updateUI(t);
};

// Dedicated Thumbnail Render (T1 left terrified, C1 right glowing massively 100%, huge blast, "IT STORED IT?!")
window.renderCover = function renderCover() {
  camera.position.set(0.0, 0.72, 2.84);
  camera.fov = 39;
  camera.near = 0.02;
  camera.lookAt(0.0, 0.44, 0.0);
  camera.updateProjectionMatrix();

  renderT1Texture(0.1, {
    rot: -18, sx: 1.04, sy: 1.04, epExpr: 'scream', onEnergy: 0, sparks: true, screamOpen: 0.9, blink: 0,
    lookX: 0.7, handL: { dx: -86, dy: -120, ang: -35 }, handR: { dx: 82, dy: -116, ang: 35 },
    footL: { dx: -30, dy: -8, ang: -20 }, footR: { dx: 20, dy: 0, ang: -10 }, pivotCenter: true,
  });
  t1Card.mesh.position.set(-0.30, 0.38, 0.04);

  renderC1Texture({
    rot: 0, sx: 1.04, sy: 1.04, expr: 'evilGrin', charge: 1.0, glow: 2.0, overchargePulse: 0.22,
    mouthOpen: 0, blink: 0, lookX: -0.7,
    handL: { dx: -94, dy: -102, ang: -20 }, handR: { dx: 84, dy: -98, ang: 20 },
  });
  c1Card.mesh.position.set(0.30, 0.36, 0.0);

  updateBoltPool(beamGoldPool, false, [0, 0, 0], [0, 0, 0], 0, 0);
  updateBoltPool(blastCyanPool, true, [0.22, 0.46, 0.04], [-0.20, 0.40, 0.06], 0.14, 4.2, 0.014);
  updateBoltPool(blastCorePool, true, [0.22, 0.46, 0.06], [-0.20, 0.40, 0.08], 0.08, 4.2);
  waveRing.visible = true;
  waveRing.scale.set(1.8, 1.8, 1);
  waveRing.position.set(0.02, 0.44, 0.08);
  waveRingMat.opacity = 0.75;

  elecLight.intensity = 6.2;
  elecLight.color.set('#4CE8FF');
  bloomPass.strength = 0.48;
  gradePass.uniforms.uCold.value = 0;
  gradePass.uniforms.uFlash.value = 0.04;

  composer.render();

  capsRoot.innerHTML =
    `<div style="position:absolute;left:40px;width:1000px;top:310px;text-align:center;font-family:'Avenir Next',Arial,sans-serif;font-weight:900;font-size:122px;line-height:130px;color:#FFFFFF;-webkit-text-stroke:16px #151820;paint-order:stroke fill;text-shadow:0 12px 30px rgba(0,0,0,0.75)">` +
    `IT <span style="color:#5CE1FF">STORED</span> IT?!</div>`;
};

window.render(0);
window.READY = true;
