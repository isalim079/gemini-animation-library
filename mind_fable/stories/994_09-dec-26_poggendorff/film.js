// MindFable — "Which Road Is Straight?" (Poggendorff Illusion) · 994_09-dec-26_poggendorff
// three.js r170 · 2D Lit Paper Diorama on multiplane camera · 1080x1920 · 60 fps · 22.0 s seamless loop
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
await document.fonts.load('900 60px Nunito');

// ---------------------------------------------------------------------------
// Math & Easing (Deterministic)
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOutBack = (k) => {
  const x = clamp(k) - 1;
  const c1 = 1.70158;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};
const easeOutCubic = (k) => 1 - Math.pow(1 - clamp(k), 3);
const easeOutExpo = (k) => (clamp(k) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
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
scene.background = srgbHex('#7B90A6');
scene.fog = new THREE.FogExp2('#C8C3B4', 0.018);
const camera = new THREE.PerspectiveCamera(33, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Procedural Matte Paper Textures & Lit-Card Material (MindFable §14.4)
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

function radialTex(inner, outer, size = 256, stops = [0, 1]) {
  const { ctx, tex } = canvasTex(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(stops[0], inner);
  g.addColorStop(stops[1], outer);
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
      gain: { value: 0.94 },
      rimCol: { value: new THREE.Color('#FFE6B8') },
      rimAmt: { value: 0.24 },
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
        col = min(col, a.rgb * 1.28 + emissive);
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

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.2, depthWrite = true, opacity = 1.0 } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(g, cardMaterial(tex, { cut, depthWrite, opacity }));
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
// Lighting Rig & Outdoor Daylight MindFable Presets
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x3a2e24, 1.0);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -3.0, right: 3.0, top: 3.0, bottom: -3.0, near: 0.5, far: 25 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.55);
scene.add(fill, fill.target);
const rim = new THREE.DirectionalLight(0xffffff, 1.0);
scene.add(rim, rim.target);
const front = new THREE.DirectionalLight(0xffffff, 0.48);
scene.add(front, front.target);

const ideaLight = new THREE.PointLight('#FFC94D', 0.0, 0, 2);
ideaLight.position.set(0, 1.05, 0.45);
scene.add(ideaLight);

// Tuned for warm outdoor daylight while keeping Zico face luma in 226-240 and muted slate/sand world contrast >= 60
const PRESET = {
  NORMAL: {
    exp: 0.98, hemi: ['#DDE7F0', '#4A3E32', 0.88],
    key: ['#FFE9BE', 1.80, [0.55, 0.92, 0.55]], fill: ['#C8D8E8', 0.50, [-0.7, 0.40, 0.55]],
    rim: ['#FFD992', 1.10, [-0.35, 0.70, -0.75]], front: 0.48,
    fog: ['#3A4656', 0.018], bloom: [0.20, 0.50, 1.0], grade: [0.06, 1.02, 0.05, 0.22],
    card: ['#FFFDF9', 0.92], cardRim: ['#FFE6B8', 0.26], idea: 0.0,
  },
  MYSTERIOUS: {
    exp: 0.92, hemi: ['#A5BDD6', '#263043', 0.76],
    key: ['#CFE0F2', 1.55, [0.50, 0.82, 0.52]], fill: ['#5B708C', 0.42, [-0.75, 0.35, 0.55]],
    rim: ['#9BD4CE', 1.40, [-0.40, 0.65, -0.75]], front: 0.44,
    fog: ['#263043', 0.024], bloom: [0.24, 0.54, 1.0], grade: [0.08, 0.95, -0.02, 0.27],
    card: ['#F3F7FC', 0.90], cardRim: ['#A4DCE6', 0.34], idea: 0.0,
  },
  ANXIOUS: {
    exp: 0.86, hemi: ['#8DA8C6', '#1C2434', 0.65],
    key: ['#BCD4EC', 1.35, [0.45, 0.85, 0.50]], fill: ['#445670', 0.36, [-0.7, 0.30, 0.55]],
    rim: ['#8FD0CC', 1.55, [-0.45, 0.60, -0.80]], front: 0.42,
    fog: ['#1E2736', 0.028], bloom: [0.26, 0.56, 1.0], grade: [0.10, 0.92, -0.04, 0.31],
    card: ['#ECF2FA', 0.88], cardRim: ['#9FD8E8', 0.38], idea: 0.0,
  },
  REVELATION: {
    exp: 1.03, hemi: ['#FFF3D6', '#4E3F2C', 0.96],
    key: ['#FFD982', 2.15, [-0.15, 0.95, 0.62]], fill: ['#FFE8C4', 0.58, [0.70, 0.38, 0.55]],
    rim: ['#FFE8AA', 1.60, [0.30, 0.65, -0.75]], front: 0.54,
    fog: ['#363228', 0.016], bloom: [0.30, 0.60, 1.0], grade: [0.07, 1.06, 0.09, 0.19],
    card: ['#FFFDF7', 0.94], cardRim: ['#FFE7A8', 0.38], idea: 4.2,
  },
  HAPPY: {
    exp: 1.00, hemi: ['#F6EEDB', '#4A3C2D', 0.92],
    key: ['#FFE5B4', 1.95, [0.48, 0.90, 0.60]], fill: ['#E8DEC8', 0.56, [-0.70, 0.38, 0.55]],
    rim: ['#FFD990', 1.25, [-0.35, 0.68, -0.72]], front: 0.52,
    fog: ['#353A44', 0.017], bloom: [0.22, 0.52, 1.0], grade: [0.06, 1.04, 0.07, 0.20],
    card: ['#FFFDF9', 0.93], cardRim: ['#FFD990', 0.28], idea: 1.0,
  },
};

function lerpHex(a, b, k) {
  return new THREE.Color(a).lerp(new THREE.Color(b), k);
}

function applyPresetBlend(pA, pB, k, anchor, camPos) {
  renderer.toneMappingExposure = lerp(pA.exp, pB.exp, k);
  hemi.color.copy(lerpHex(pA.hemi[0], pB.hemi[0], k));
  hemi.groundColor.copy(lerpHex(pA.hemi[1], pB.hemi[1], k));
  hemi.intensity = lerp(pA.hemi[2], pB.hemi[2], k);

  for (const [L, keyName] of [[key, 'key'], [fill, 'fill'], [rim, 'rim']]) {
    const sA = pA[keyName], sB = pB[keyName];
    L.color.copy(lerpHex(sA[0], sB[0], k));
    L.intensity = lerp(sA[1], sB[1], k);
    const d = new THREE.Vector3(
      lerp(sA[2][0], sB[2][0], k),
      lerp(sA[2][1], sB[2][1], k),
      lerp(sA[2][2], sB[2][2], k)
    ).normalize();
    L.target.position.set(...anchor);
    L.position.set(anchor[0] + d.x * 10, anchor[1] + d.y * 10, anchor[2] + d.z * 10);
  }

  front.intensity = lerp(pA.front, pB.front, k);
  front.target.position.set(...anchor);
  front.position.copy(camPos).sub(new THREE.Vector3(...anchor)).normalize().multiplyScalar(10).add(new THREE.Vector3(...anchor));

  scene.fog.color.copy(lerpHex(pA.fog[0], pB.fog[0], k));
  scene.fog.density = lerp(pA.fog[1], pB.fog[1], k);

  post.bloom.strength = lerp(pA.bloom[0], pB.bloom[0], k);
  post.bloom.radius = lerp(pA.bloom[1], pB.bloom[1], k);
  post.bloom.threshold = lerp(pA.bloom[2], pB.bloom[2], k);

  const u = post.vig.uniforms;
  u.contrast.value = lerp(pA.grade[0], pB.grade[0], k);
  u.sat.value = lerp(pA.grade[1], pB.grade[1], k);
  u.warm.value = lerp(pA.grade[2], pB.grade[2], k);
  u.amt.value = lerp(pA.grade[3], pB.grade[3], k);

  const cTint = lerpHex(pA.card[0], pB.card[0], k);
  const cGain = lerp(pA.card[1], pB.card[1], k);
  const rCol = lerpHex(pA.cardRim[0], pB.cardRim[0], k);
  const rAmt = lerp(pA.cardRim[1], pB.cardRim[1], k);
  for (const m of cardMats) {
    m.uniforms.tint.value.copy(cTint);
    m.uniforms.gain.value = cGain;
    m.uniforms.rimCol.value.copy(rCol);
    m.uniforms.rimAmt.value = rAmt;
  }
  ideaLight.intensity = lerp(pA.idea, pB.idea, k);
}

// ---------------------------------------------------------------------------
// Outdoor Lit Paper Diorama Set (Layers L0 Backdrop, L1 Far, L2 Mid, L4 FG)
// ---------------------------------------------------------------------------
const world = new THREE.Group();
scene.add(world);

// L0 Backdrop (z = -11.0): Muted daylight slate-to-parchment sky card + warm sun
const skyTex = (() => {
  const { ctx, tex } = canvasTex(1024, 1024);
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0.00, '#263043'); // MindFable slate top so top white/gold hook pops!
  g.addColorStop(0.36, '#3B4760'); // steel daylight sky
  g.addColorStop(0.68, '#66718A'); // dust horizon
  g.addColorStop(1.00, '#9AA3B5'); // soft warm mist
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft matte paper sun disc upper-right
  const sg = ctx.createRadialGradient(780, 290, 18, 780, 290, 180);
  sg.addColorStop(0, 'rgba(255, 241, 201, 0.72)');
  sg.addColorStop(0.45, 'rgba(255, 232, 178, 0.25)');
  sg.addColorStop(1, 'rgba(255, 232, 178, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(580, 90, 400, 400);
  tex.needsUpdate = true;
  return tex;
})();
const skyCard = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshBasicMaterial({ map: skyTex }));
skyCard.position.set(0, 3.2, -11.0);
world.add(skyCard);

// L1 Far Set (z = -5.6): Drifting matte paper clouds + rolling muted sage/slate hills
function makeCloudTex() {
  const { ctx, tex } = canvasTex(512, 200);
  ctx.clearRect(0, 0, 512, 200);
  ctx.fillStyle = 'rgba(239, 233, 221, 0.55)';
  ctx.beginPath();
  ctx.arc(170, 122, 54, 0, Math.PI * 2);
  ctx.arc(246, 96, 68, 0, Math.PI * 2);
  ctx.arc(328, 118, 50, 0, Math.PI * 2);
  ctx.rect(168, 118, 162, 56);
  ctx.fill();
  tex.needsUpdate = true;
  return tex;
}
const cloudTex = makeCloudTex();
const cloud1 = cardMesh(cloudTex, 3.0, 1.15, { castShadow: false, depthWrite: false, opacity: 0.72 });
const cloud2 = cardMesh(cloudTex, 2.3, 0.88, { castShadow: false, depthWrite: false, opacity: 0.58 });
cloud1.position.set(-1.6, 3.15, -7.8);
cloud2.position.set(1.8, 2.75, -7.2);
world.add(cloud1, cloud2);

// Distant paper rolling hills (no ink outlines — L1 far set!)
function makeHillsTex(colHex, peakY, phase) {
  const { ctx, tex } = canvasTex(1024, 512);
  ctx.clearRect(0, 0, 1024, 512);
  ctx.fillStyle = colHex;
  ctx.beginPath();
  ctx.moveTo(0, 512);
  for (let x = 0; x <= 1024; x += 32) {
    const u = x / 1024;
    const y = peakY + Math.sin(u * Math.PI * 2.2 + phase) * 58 + Math.cos(u * Math.PI * 4.5) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1024, 512);
  ctx.closePath();
  ctx.fill();
  tex.needsUpdate = true;
  return tex;
}
const farHill = cardMesh(makeHillsTex('#34464C', 210, 0.4), 14, 5.2, { castShadow: false, depthWrite: false });
farHill.position.set(0, 1.0, -5.8);
const midHill = cardMesh(makeHillsTex('#485E55', 250, 2.2), 12, 4.4, { castShadow: false, depthWrite: false });
midHill.position.set(0, 0.6, -4.2);
world.add(farHill, midHill);

// Small distant muted paper-silhouette bird gliding in L1 sky during Shot 6 (per script)
const birdTex = (() => {
  const { ctx, tex } = canvasTex(128, 64);
  ctx.clearRect(0, 0, 128, 64);
  ctx.strokeStyle = '#EFE9DD';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, 36);
  ctx.quadraticCurveTo(42, 14, 64, 34);
  ctx.quadraticCurveTo(86, 14, 110, 36);
  ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const birdCard = cardMesh(birdTex, 0.42, 0.21, { castShadow: false, depthWrite: false, opacity: 0.78 });
birdCard.position.set(-4.0, 2.35, -4.8);
world.add(birdCard);

// L2 Mid Set (z = -2.2): Paper cypress/bushes flanking the scene + warm matte ground slab
function makeBushTex(colHex) {
  const { ctx, tex } = canvasTex(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = colHex;
  ctx.beginPath();
  ctx.arc(88, 178, 58, 0, Math.PI * 2);
  ctx.arc(146, 152, 68, 0, Math.PI * 2);
  ctx.arc(192, 186, 48, 0, Math.PI * 2);
  ctx.fill();
  tex.needsUpdate = true;
  return tex;
}
const bushL = cardMesh(makeBushTex('#3D534B'), 1.8, 1.8, { pivotBottom: true, castShadow: false, depthWrite: false });
bushL.position.set(-1.55, -0.05, -2.0);
const bushR = cardMesh(makeBushTex('#3D534B'), 1.9, 1.9, { pivotBottom: true, castShadow: false, depthWrite: false });
bushR.position.set(1.62, -0.05, -2.2);
world.add(bushL, bushR);

// Ground matte paper slab (sand/umber meadow ground receiving Zico's soft shadow)
const groundSlab = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.16, 8.0), paperMat('#5C4E3E', 5, 0.94));
groundSlab.position.set(0, -0.08, 0.0);
groundSlab.receiveShadow = true;
world.add(groundSlab);

// Subtle contact shadow ellipse under Zico's feet
const shadowTex = radialTex('rgba(16, 20, 28, 0.55)', 'rgba(16, 20, 28, 0.0)', 256, [0.15, 1.0]);
const zicoShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(0.68, 0.24),
  new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
);
zicoShadow.rotation.x = -Math.PI / 2;
zicoShadow.position.set(0.0, 0.004, 0.22);
world.add(zicoShadow);

// ---------------------------------------------------------------------------
// L3 Action Plane: CALIBRATED 52-DEG Poggendorff Road + Clean Vertical Fence
// ---------------------------------------------------------------------------
// Straight-on 2D canvas cards at z = -0.08 so perspective NEVER distorts collinearity!
const BOARD_W = 2.24;
const BOARD_H = 2.08;
const BOARD_Y = 0.88;

// Exact shared canvas coordinate math (1600 x 1480 px, flat horizontal meadow bands -> ZERO diagonal cues!):
// Single slender straight road crosses bottom-left to top-right at THETA = 52 deg (38 deg acute angle with
// vertical fence = peak Weintraub & Krantz Poggendorff illusion!).
// Tall vertical wooden fence occludes x in [600, 1000] (width = 400 px).
// Road asphalt = 40 px (half 20 px) -> slender & crisp so eye cannot bridge across fence.
// Segment B is parallel to A, shifted straight UP with clean wide gap (2.35x road-width perp = 152.7 px vertical)
// so B lands dead-center on the human brain's false continuation and A looks unmistakably too low!
const CW = 1600, CH = 1480;
// v2 (Dec 8 fix): the Poggendorff error makes the road look SHALLOWER across the fence (the acute
// angle with the fence edge is over-estimated), so the brain expects the exit LOWER than the truth.
// The decoy B therefore sits BELOW the true road A; true A looks "too high" and B looks right.
// Steeper road (54 deg = 36 deg to the vertical fence) grows the error; junctions lifted clear of Zico.
const CX = 800, CY_TRUE = 787;
const THETA = (54 * Math.PI) / 180;
const M = Math.tan(THETA);
const yTrue = (x) => CY_TRUE - M * (x - CX);
const ROAD_HALF_W = 14;           // 28 px slim road: thin lines give the strongest Poggendorff error
const PERP_SEP = 44;              // perp centre-to-centre (16 px meadow gap between A and B)
const DY_B = PERP_SEP / Math.cos(THETA); // +74.9 px straight DOWN = where the brain expects the road
const yDecoyB = (x) => yTrue(x) + DY_B;
const FENCE_X0 = 600;
const FENCE_X1 = 1000;

function drawRoadRibbon(ctx, x0, y0, x1, y1, { fill = '#252E3E', border = '#151922', dashCol = '#FFFFFF', glow = false } = {}) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;

  ctx.save();
  if (glow) {
    ctx.shadowColor = '#FFC400';
    ctx.shadowBlur = 24;
  }
  ctx.beginPath();
  ctx.moveTo(x0 + nx * ROAD_HALF_W, y0 + ny * ROAD_HALF_W);
  ctx.lineTo(x1 + nx * ROAD_HALF_W, y1 + ny * ROAD_HALF_W);
  ctx.lineTo(x1 - nx * ROAD_HALF_W, y1 - ny * ROAD_HALF_W);
  ctx.lineTo(x0 - nx * ROAD_HALF_W, y0 - ny * ROAD_HALF_W);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  // Crisp dark ink curbs along both edges of the road
  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(x0 + nx * ROAD_HALF_W, y0 + ny * ROAD_HALF_W);
  ctx.lineTo(x1 + nx * ROAD_HALF_W, y1 + ny * ROAD_HALF_W);
  ctx.moveTo(x0 - nx * ROAD_HALF_W, y0 - ny * ROAD_HALF_W);
  ctx.lineTo(x1 - nx * ROAD_HALF_W, y1 - ny * ROAD_HALF_W);
  ctx.stroke();

  // Crisp white dashed centerline (exact geometric center of the road)
  ctx.strokeStyle = dashCol;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([22, 18]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// 1. Main True Road Card (CLEAN HORIZONTAL paper meadow bands — ZERO diagonal cues — + TRUE unbroken straight road Left -> A)
const trueRoadTex = (() => {
  const { ctx, tex } = canvasTex(CW, CH);
  ctx.clearRect(0, 0, CW, CH);

  // Strictly horizontal matte paper meadow & sage bands so NO background line guides the eye across the fence!
  ctx.save();
  ctx.fillStyle = '#BDB29B';
  ctx.fillRect(0, 220, CW, CH - 220);

  ctx.fillStyle = '#9EA992';
  ctx.fillRect(0, 1040, CW, CH - 1040);

  // Subtle horizontal ink horizon line at the grass edge
  ctx.strokeStyle = 'rgba(43, 43, 43, 0.14)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 1040); ctx.lineTo(CW, 1040);
  ctx.stroke();

  // Minimal ink grass tufts tucked well away from the road junctions
  ctx.strokeStyle = '#4B5B4A';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [gx, gy] of [[310, 520], [420, 640], [1260, 860], [1160, 1140]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx - 9, gy - 20);
    ctx.moveTo(gx, gy); ctx.lineTo(gx + 2, gy - 26);
    ctx.moveTo(gx, gy); ctx.lineTo(gx + 12, gy - 18);
    ctx.stroke();
  }

  // DRAW THE SINGLE TRUE STRAIGHT ROAD from bottom-left to top-right (exact same angle & centerline!)
  drawRoadRibbon(ctx, 0, yTrue(0), CW, yTrue(CW));
  ctx.restore();

  tex.needsUpdate = true;
  return tex;
})();
const trueRoadCard = cardMesh(trueRoadTex, BOARD_W, BOARD_H, { castShadow: false, depthWrite: true });
trueRoadCard.position.set(0.0, BOARD_Y, -0.08);
trueRoadCard.renderOrder = 1;
scene.add(trueRoadCard);

// 2. Decoy Road B Card (right side only; vanishes cleanly to 0% opacity when the fence lifts in Shot 4!)
const decoyRoadBTex = (() => {
  const { ctx, tex } = canvasTex(CW, CH);
  ctx.clearRect(0, 0, CW, CH);
  // Drawn from x = 900 (hidden behind fence) to right edge with matching dash rhythm
  drawRoadRibbon(ctx, 900, yDecoyB(900), CW, yDecoyB(CW));
  tex.needsUpdate = true;
  return tex;
})();
const decoyRoadBCard = cardMesh(decoyRoadBTex, BOARD_W, BOARD_H, { castShadow: false, depthWrite: true, opacity: 1.0 });
decoyRoadBCard.position.set(0.0, BOARD_Y, -0.068);
decoyRoadBCard.renderOrder = 2;
scene.add(decoyRoadBCard);

// 3. Gold Thread / Glowing True Road Proof Overlay (lights up in Shot 4 & Shot 5!)
const goldRoadTex = (() => {
  const { ctx, tex } = canvasTex(CW, CH);
  ctx.clearRect(0, 0, CW, CH);
  drawRoadRibbon(ctx, 0, yTrue(0), CW, yTrue(CW), {
    fill: '#F4B400',
    border: '#FFF3B8',
    dashCol: '#FFFFFF',
    glow: true,
  });
  tex.needsUpdate = true;
  return tex;
})();
const goldRoadCard = cardMesh(goldRoadTex, BOARD_W, BOARD_H, { castShadow: false, depthWrite: false, opacity: 0.0 });
goldRoadCard.material.uniforms.emissive.value = 0.24;
goldRoadCard.position.set(0.0, BOARD_Y, -0.056);
goldRoadCard.renderOrder = 3;
scene.add(goldRoadCard);

// 4. Tall Vertical Wooden Fence Card (clean straight vertical edges, cross-rails near top & bottom away from road junctions!)
const fenceTex = (() => {
  const { ctx, tex } = canvasTex(512, 1024);
  ctx.clearRect(0, 0, 512, 1024);

  // 5 tall vertical matte wooden planks with crisp dark vertical edges
  const planks = 5;
  const pw = 88;
  const xStart = 36;
  const tones = ['#7B614B', '#6E5846', '#765D48', '#685240', '#7B614B'];
  for (let i = 0; i < planks; i++) {
    const px = xStart + i * pw;
    ctx.fillStyle = tones[i];
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(px, 64);
    ctx.lineTo(px + pw / 2, 22);
    ctx.lineTo(px + pw, 64);
    ctx.lineTo(px + pw, 996);
    ctx.lineTo(px, 996);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle matte wood grain lines
    ctx.strokeStyle = 'rgba(43, 33, 25, 0.24)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.35, 100); ctx.lineTo(px + pw * 0.35, 960);
    ctx.moveTo(px + pw * 0.70, 140); ctx.lineTo(px + pw * 0.70, 930);
    ctx.stroke();
  }

  // Cross-rails tucked high (y=120) and low (y=880) so middle fence edges stay 100% clean for the Poggendorff T-junctions!
  for (const ry of [120, 880]) {
    ctx.fillStyle = '#584434';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8;
    ctx.fillRect(36, ry, 440, 48);
    ctx.strokeRect(36, ry, 440, 48);
    ctx.fillStyle = '#2B2B2B';
    for (let i = 0; i < planks; i++) {
      ctx.beginPath();
      ctx.arc(xStart + i * pw + pw / 2, ry + 24, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  tex.needsUpdate = true;
  return tex;
})();
const FENCE_W = 0.56;
const FENCE_H = 1.62;
const fenceCard = cardMesh(fenceTex, FENCE_W, FENCE_H, { castShadow: false, depthWrite: true });
fenceCard.position.set(0.0, BOARD_Y + 0.04, 0.02);
fenceCard.renderOrder = 4;
scene.add(fenceCard);

// 5. Crisp "A" (low) and "B" (high) Road Marker Badges
function makeLetterBadgeTex(letter, bg = '#EFE9DD', fg = '#151820') {
  const { ctx, tex } = canvasTex(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(16, 20, 28, 0.32)';
  ctx.beginPath(); ctx.arc(132, 136, 98, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#151820';
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '900 128px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 136);
  tex.needsUpdate = true;
  return tex;
}
const badgeATex = makeLetterBadgeTex('A', '#EFE9DD', '#151820');
const badgeAGoldTex = makeLetterBadgeTex('A', '#FFC400', '#151820');
const badgeBTex = makeLetterBadgeTex('B', '#EFE9DD', '#151820');
const badgeBGoldTex = makeLetterBadgeTex('B', '#FFC400', '#151820');

// Convert canvas coords (cx, cy) on road board to world coords
const boardToWorld = (px, py) => [
  (px / CW - 0.5) * BOARD_W,
  BOARD_Y + (0.5 - py / CH) * BOARD_H,
];
const NSX = Math.sin(THETA), NSY = Math.cos(THETA); // unit normal pointing down-right of the roads
const posA = boardToWorld(1150, 205); // free pocket right of the hook's STRAIGHT?, above-left of true road A
const posB = boardToWorld(1040 + 112 * NSX, yDecoyB(1040) + 112 * NSY); // below-right of decoy B (lower)

const badgeACard = cardMesh(badgeATex, 0.20, 0.20, { castShadow: false, depthWrite: true });
badgeACard.position.set(posA[0], posA[1], 0.05);
badgeACard.renderOrder = 5;
scene.add(badgeACard);

const badgeBCard = cardMesh(badgeBTex, 0.20, 0.20, { castShadow: false, depthWrite: true });
badgeBCard.position.set(posB[0], posB[1], 0.05);
badgeBCard.renderOrder = 5;
scene.add(badgeBCard);

// ---------------------------------------------------------------------------
// Zico Canonical 2D Lit-Card (characters/zico_rig.js)
// Sized at 0.80 m so his head stays cleanly inside the fence width and NEVER
// obscures the sharp left/right Poggendorff T-junctions!
// ---------------------------------------------------------------------------
const zicoC = canvasTex(1024, 1024);
const zicoCard = cardMesh(zicoC.tex, 0.80, 0.80, { pivotBottom: true, castShadow: true });
zicoCard.position.set(0.0, 0.0, 0.22);
zicoCard.renderOrder = 6;
scene.add(zicoCard);

function drawZicoPose(state) {
  const g = zicoC.ctx;
  g.clearRect(0, 0, 1024, 1024);
  window.MindFableZico.drawZico(g, {
    x: 512,
    y: 960,
    scale: 2.75,
    backpack: true,
    ...state,
  });
  zicoC.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// L4 Foreground Framing Foliage + Floating Sunlit Dust Motes
// ---------------------------------------------------------------------------
const fgLeafL = cardMesh(makeBushTex('#1D282A'), 1.15, 1.15, { pivotBottom: true, castShadow: false, depthWrite: false });
fgLeafL.position.set(-1.35, -0.35, 1.25);
const fgLeafR = cardMesh(makeBushTex('#1D282A'), 1.15, 1.15, { pivotBottom: true, castShadow: false, depthWrite: false });
fgLeafR.position.set(1.38, -0.35, 1.25);
world.add(fgLeafL, fgLeafR);

const moteTex = radialTex('rgba(255, 241, 201, 0.90)', 'rgba(255, 241, 201, 0)', 64, [0.1, 1.0]);
const motes = [];
const rng = mulberry32(1860);
for (let i = 0; i < 16; i++) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.032, 0.032),
    new THREE.MeshBasicMaterial({ map: moteTex, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  const bx = (rng() - 0.5) * 3.0;
  const by = 0.25 + rng() * 2.1;
  const bz = -0.8 + rng() * 1.4;
  const spd = 0.35 + rng() * 0.45;
  const ph = rng() * Math.PI * 2;
  m.position.set(bx, by, bz);
  m.userData = { bx, by, bz, spd, ph };
  m.renderOrder = 7;
  scene.add(m);
  motes.push(m);
}

// ---------------------------------------------------------------------------
// 1:1 Numeric Camera Sampling (multi-key spline interpolation + seeded breath)
// ---------------------------------------------------------------------------
function evalShotCamera(t) {
  const shots = SC.shots;
  let shIdx = shots.length - 1;
  for (let i = 0; i < shots.length; i++) {
    if (t >= shots[i].t0 && t < shots[i].t1) { shIdx = i; break; }
  }
  const sh = shots[shIdx];
  const ks = sh.keys;
  let k0 = ks[0], k1 = ks[ks.length - 1];
  for (let i = 0; i < ks.length - 1; i++) {
    if (t >= ks[i].t && t <= ks[i + 1].t) { k0 = ks[i]; k1 = ks[i + 1]; break; }
  }
  // Use easeOutExpo for Shot 3 PUSH_SNAP, smoothstep otherwise
  const rawU = seg(t, k0.t, k1.t);
  const u = sh.move === 'PUSH_SNAP' && k0 === ks[0] ? easeOutExpo(rawU) : smooth(rawU);

  const pos = [0, 1, 2].map((i) => lerp(k0.pos[i], k1.pos[i], u));
  const tgt = [0, 1, 2].map((i) => lerp(k0.target[i], k1.target[i], u));
  const fov = lerp(k0.fov, k1.fov, u);
  const roll = lerp(k0.roll || 0, k1.roll || 0, u);
  const focus = lerp(k0.focus, k1.focus, u);
  const aper = lerp(k0.aper, k1.aper, u);

  // Subtle deterministic handheld breath (tapers to 0 at t=0 and t=DUR for clean loop)
  const loopFade = Math.min(smooth(seg(t, 0.0, 0.4)), 1 - smooth(seg(t, DUR - 0.4, DUR)));
  const d = Math.hypot(pos[0] - tgt[0], pos[1] - tgt[1], pos[2] - tgt[2]);
  const amp = 0.0038 * d * loopFade;
  pos[0] += (0.6 * Math.sin(0.9 * t) + 0.25 * Math.sin(2.3 * t + 1.0)) * amp;
  pos[1] += (0.5 * Math.sin(1.1 * t + 2.0) + 0.2 * Math.sin(2.9 * t)) * amp;

  return { sh, shIdx, pos, tgt, fov, roll, focus, aper };
}

// ---------------------------------------------------------------------------
// UI Overlays: Frame-0 Hook, Countdown Bar, Big Callouts, Pills, Captions
// ---------------------------------------------------------------------------
const capsRoot = document.getElementById('caps');

const hookEl = document.createElement('div');
hookEl.className = 'hook';
hookEl.id = 'hook';
hookEl.innerHTML = `<span class="l">WHICH ROAD IS</span><span class="l"><span class="k">STRAIGHT?</span></span><span class="sub">A or B?</span>`;
capsRoot.appendChild(hookEl);

const cbarWrap = document.createElement('div');
cbarWrap.className = 'cbar-wrap';
cbarWrap.innerHTML = `<div class="cbar"><div class="cbar-fill"></div></div><div class="cbar-lbl">PICK ONE!</div>`;
capsRoot.appendChild(cbarWrap);
const cbarFill = cbarWrap.querySelector('.cbar-fill');

const calloutEl = document.createElement('div');
calloutEl.className = 'callout';
capsRoot.appendChild(calloutEl);

const pillEl = document.createElement('div');
pillEl.className = 'pill';
capsRoot.appendChild(pillEl);

function parseTokens(ln) {
  const out = [];
  const re = /\*([^*]+)\*/g;
  let last = 0, m;
  const push = (txt, isKey) => {
    for (const w of txt.trim().split(/\s+/)) if (w) out.push({ text: w, isKey });
  };
  while ((m = re.exec(ln)) !== null) {
    if (m.index > last) push(ln.slice(last, m.index), false);
    push(m[1], true);
    last = re.lastIndex;
  }
  if (last < ln.length) push(ln.slice(last), false);
  return out;
}

const ALL_WORDS = Object.values(TL.words).flat().sort((a, b) => a.t0 - b.t0);
const capEls = TL.captions.map((c) => {
  const el = document.createElement('div');
  el.className = 'cap';
  const words = [];
  for (const ln of c.lines) {
    const lEl = document.createElement('span');
    lEl.className = 'line';
    for (const tok of parseTokens(ln)) {
      const sp = document.createElement('span');
      sp.className = tok.isKey ? 'w k' : 'w';
      sp.textContent = tok.text;
      lEl.appendChild(sp);
      words.push(sp);
    }
    el.appendChild(lEl);
  }
  const spanWords = ALL_WORDS.filter((w) => w.t0 >= c.t0 - 0.12 && w.t0 <= c.t1);
  words.forEach((sp, i) => {
    const fallback = c.t0 + i * 0.14;
    sp._tOn = spanWords[i] ? Math.min(spanWords[i].t0, c.t1 - 0.15) : fallback;
  });
  el.style.display = 'none';
  capsRoot.appendChild(el);
  return { ...c, el, words };
});

function updateUI(t) {
  // Shot 1 Hook (fully visible at t = 0.00, fades in smoothly at t=21.4..22.0 for loop)
  if (t < 1.40 || t >= 21.35) {
    hookEl.style.display = 'block';
    const op = t < 1.40 ? (1 - smooth(seg(t, 1.28, 1.40))) : smooth(seg(t, 21.35, 21.85));
    hookEl.style.opacity = op.toFixed(3);
  } else {
    hookEl.style.display = 'none';
  }

  // Shot 2 Countdown Bar (1.40 - 4.40, fills across bottom)
  if (t >= 1.40 && t < 4.40) {
    cbarWrap.style.display = 'block';
    const fillFrac = clamp((t - 1.40) / 3.00, 0, 1);
    cbarFill.style.transform = `scaleX(${fillFrac.toFixed(4)})`;
    cbarWrap.style.opacity = (1 - smooth(seg(t, 4.25, 4.40))).toFixed(3);
  } else {
    cbarWrap.style.display = 'none';
  }

  // Big Callouts (Shot 3 "B!", Shot 4 "IT WAS A!", Shot 7 "ANOTHER BRAIN TEST TOMORROW")
  if (t >= 4.75 && t < 7.10) {
    calloutEl.style.display = 'block';
    calloutEl.className = 'callout huge';
    calloutEl.innerHTML = 'B!';
    const pop = easeOutBack(seg(t, 4.75, 5.00));
    const fadeOut = 1 - smooth(seg(t, 6.95, 7.10));
    calloutEl.style.transform = `scale(${pop.toFixed(3)})`;
    calloutEl.style.opacity = fadeOut.toFixed(3);
  } else if (t >= 7.75 && t < 11.85) {
    calloutEl.style.display = 'block';
    calloutEl.className = 'callout';
    calloutEl.innerHTML = 'IT WAS <span class="k">A!</span>';
    const pop = easeOutBack(seg(t, 7.75, 8.05));
    // Pulses twice as the fence lifts
    const pulse = 1 + 0.08 * Math.sin(clamp((t - 8.05) / 1.4, 0, 1) * Math.PI * 4) * (t < 9.5 ? 1 : 0);
    const fadeOut = 1 - smooth(seg(t, 11.65, 11.85));
    calloutEl.style.transform = `scale(${(pop * pulse).toFixed(3)})`;
    calloutEl.style.opacity = fadeOut.toFixed(3);
  } else if (t >= 19.15 && t < 21.30) {
    calloutEl.style.display = 'block';
    calloutEl.className = 'callout end';
    calloutEl.innerHTML = 'ANOTHER <span class="k">BRAIN TEST</span><br>TOMORROW';
    const pop = easeOutBack(seg(t, 19.15, 19.40));
    const fadeOut = 1 - smooth(seg(t, 21.05, 21.30));
    calloutEl.style.transform = `scale(${pop.toFixed(3)})`;
    calloutEl.style.opacity = fadeOut.toFixed(3);
  } else {
    calloutEl.style.display = 'none';
  }

  // Informational pills (Shot 5 "The fence tricks your eyes.", Shot 6 "Look again...")
  if (t >= 12.45 && t < 15.80) {
    pillEl.style.display = 'block';
    pillEl.textContent = 'The fence tricks your eyes.';
    const op = Math.min(smooth(seg(t, 12.45, 12.70)), 1 - smooth(seg(t, 15.55, 15.80)));
    pillEl.style.opacity = op.toFixed(3);
  } else if (t >= 16.20 && t < 18.85) {
    pillEl.style.display = 'block';
    pillEl.textContent = 'Look again...';
    const op = Math.min(smooth(seg(t, 16.20, 16.45)), 1 - smooth(seg(t, 18.60, 18.85)));
    pillEl.style.opacity = op.toFixed(3);
  } else {
    pillEl.style.display = 'none';
  }

  // Lower-center Captions
  for (const c of capEls) {
    if (t < c.t0 - 0.04 || t > c.t1 + 0.06) {
      c.el.style.display = 'none';
      continue;
    }
    c.el.style.display = 'block';
    const fadeOut = 1 - smooth(seg(t, c.t1 - 0.08, c.t1));
    c.el.style.opacity = fadeOut.toFixed(3);
    c.words.forEach((w) => {
      const wt = t - w._tOn;
      const p = clamp(wt / 0.14, 0, 1);
      const s = p < 0.7 ? lerp(0.86, 1.06, p / 0.7) : lerp(1.06, 1.0, (p - 0.7) / 0.3);
      w.style.opacity = clamp(p * 1.6, 0, 1).toFixed(3);
      w.style.transform = `scale(${s.toFixed(3)})`;
    });
  }
}

// ---------------------------------------------------------------------------
// Deterministic Frame Renderer: window.render(T)
// ---------------------------------------------------------------------------
window.render = function render(T) {
  const t = clamp(T, 0, DUR);
  const ts = step12(t);
  const frameIdx = clamp(Math.round(t * FPS), 0, TL.rms.length - 1);
  const mouthOpen = TL.rms[frameIdx] || 0;

  // 1. 1:1 Numeric Camera + Smooth Lighting Preset Transitions
  const cam = evalShotCamera(t);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.tgt);
  camera.rotation.z += (cam.roll * Math.PI) / 180;
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  post.dof.focus = cam.focus;
  post.dof.aper = cam.aper;
  post.dof.maxCoc = 14;

  const prevLight = cam.shIdx > 0 ? SC.shots[cam.shIdx - 1].light : cam.sh.light;
  const blendK = smooth(seg(t, cam.sh.t0, cam.sh.t0 + 0.55));
  applyPresetBlend(PRESET[prevLight] || PRESET.NORMAL, PRESET[cam.sh.light] || PRESET.NORMAL, blendK, cam.tgt, camera.position);

  // 2. Live Background Elements (clouds, sunlit dust motes, Shot 6 distant bird)
  cloud1.position.x = -1.6 + Math.sin((t / DUR) * Math.PI * 2) * 0.45;
  cloud2.position.x = 1.8 - Math.sin((t / DUR) * Math.PI * 2) * 0.38;

  for (const m of motes) {
    const u = m.userData;
    m.position.x = u.bx + Math.sin(t * u.spd + u.ph) * 0.14;
    m.position.y = u.by + Math.cos(t * u.spd * 0.8 + u.ph) * 0.10;
  }

  // Shot 6 small distant paper bird glides past L1 sky
  if (t >= 16.30 && t <= 18.90) {
    birdCard.visible = true;
    const bp = seg(t, 16.30, 18.90);
    birdCard.position.set(lerp(-2.6, 2.8, bp), 2.15 + Math.sin(bp * Math.PI * 3) * 0.12, -4.8);
    birdCard.scale.y = 0.75 + 0.35 * Math.sin(t * 11);
  } else {
    birdCard.visible = false;
  }

  // 3. Poggendorff Fence Lift, Road B Ghost Fade, Gold Road Glow & A/B Badges
  // Fence lifts cleanly at t = 7.70..8.65, returns softly semi-transparent in Shot 5 (12.0..16.0),
  // returns solid for Shot 6 ("Look again...") & Shot 7 loop!
  let fenceY = BOARD_Y + 0.04;
  let fenceOpacity = 1.0;
  let decoyBOpacity = 1.0;
  let goldOpacity = 0.0;

  if (t >= 7.55 && t < 7.70) {
    // Anticipation dip before lift
    fenceY -= smooth(seg(t, 7.55, 7.70)) * 0.04;
  } else if (t >= 7.70 && t < 12.00) {
    const lift = easeOutCubic(seg(t, 7.70, 8.65));
    fenceY = lerp(BOARD_Y, BOARD_Y + 2.35, lift);
    // Decoy B vanishes completely (0% opacity) as the fence lifts — NO floating broken stub!
    decoyBOpacity = lerp(1.0, 0.0, smooth(seg(t, 7.75, 8.35)));
    goldOpacity = lerp(0.0, 0.88, smooth(seg(t, 7.85, 8.55))) * (0.90 + 0.10 * Math.sin((t - 7.85) * 7));
  } else if (t >= 12.00 && t < 16.00) {
    // Shot 5: fence slides gently back to semi-transparent while ONLY the true straight gold road shines behind it!
    const drop = easeOutCubic(seg(t, 12.00, 12.45));
    fenceY = lerp(BOARD_Y + 2.35, BOARD_Y + 0.04, drop);
    fenceOpacity = 0.44;
    decoyBOpacity = 0.0;
    const glowPulse = 0.65 + 0.25 * Math.sin((t - 12.0) * 4.5);
    goldOpacity = glowPulse * (1 - smooth(seg(t, 15.50, 16.00)));
  } else if (t >= 16.00) {
    // Shot 6 & 7: fence & decoy B return cleanly so illusion re-engages ("Look again...") & matches t=0!
    fenceY = BOARD_Y + 0.04;
    fenceOpacity = lerp(0.44, 1.0, smooth(seg(t, 16.00, 16.35)));
    decoyBOpacity = lerp(0.0, 1.0, smooth(seg(t, 16.00, 16.35)));
    goldOpacity = 0.0;
  }

  fenceCard.position.y = fenceY;
  fenceCard.material.uniforms.opacity.value = fenceOpacity;
  decoyRoadBCard.material.uniforms.opacity.value = decoyBOpacity;
  goldRoadCard.material.uniforms.opacity.value = goldOpacity;

  // A / B Badge Highlighting & Pop
  let scA = 0.92, scB = 0.92;
  badgeACard.material.uniforms.map.value = badgeATex;
  badgeBCard.material.uniforms.map.value = badgeBTex;
  if (t >= 1.55 && t < 2.30) {
    scA = 0.92 + 0.24 * Math.sin(seg(t, 1.55, 2.30) * Math.PI);
    badgeACard.material.uniforms.map.value = badgeAGoldTex;
  } else if (t >= 2.30 && t < 3.15) {
    scB = 0.92 + 0.24 * Math.sin(seg(t, 2.30, 3.15) * Math.PI);
    badgeBCard.material.uniforms.map.value = badgeBGoldTex;
  } else if (t >= 4.75 && t < 7.20) {
    scB = 1.15;
    badgeBCard.material.uniforms.map.value = badgeBGoldTex;
  } else if (t >= 7.75 && t < 15.60) {
    scA = 1.18 + 0.08 * Math.sin((t - 7.75) * 6);
    badgeACard.material.uniforms.map.value = badgeAGoldTex;
    badgeBCard.material.uniforms.opacity.value = 0.30;
  } else {
    badgeBCard.material.uniforms.opacity.value = 1.0;
  }
  badgeACard.scale.set(scA, scA, 1);
  badgeBCard.scale.set(scB, scB, 1);

  // 4. Zico 12 fps Stepped Acting + Lip-Sync
  let zExpr = 'excited';
  let zBadge = '';
  let zTilt = 0;
  let zBob = Math.sin(ts * 3.8) * 3;
  let zPosX = 0.0;
  let zPosY = 0.0;
  let zScaleX = 1.0;
  let armL = { dx: -86, dy: -102 };
  let armR = { dx: 86, dy: -102 };
  let lookX = 0, lookY = 0;

  if (t < 1.40) {
    // Shot 1: Bounces once on toes, arms out, excited
    zExpr = 'excited';
    const b = Math.sin(seg(ts, 0.05, 0.55) * Math.PI);
    zPosY = b * 0.065;
    armL = { dx: -96, dy: -112 - b * 14 };
    armR = { dx: 96, dy: -112 - b * 14 };
    lookY = 0;
  } else if (t < 4.40) {
    // Shot 2: Points at A (high right), then B (lower right), then holds both hands up waiting
    zExpr = 'curious';
    if (t < 2.25) {
      const p = smooth(seg(ts, 1.45, 1.75));
      armL = { dx: -72, dy: -84 };
      armR = { dx: lerp(86, 114, p), dy: lerp(-102, -142, p) };
      lookX = 4; lookY = -6;
    } else if (t < 3.05) {
      const p = smooth(seg(ts, 2.25, 2.50));
      armL = { dx: -72, dy: -84 };
      armR = { dx: 114, dy: lerp(-142, -96, p) };
      lookX = 4; lookY = -2;
    } else {
      zBadge = '?';
      armL = { dx: -90, dy: -124 };
      armR = { dx: 90, dy: -124 };
      lookX = 0; lookY = 0;
    }
  } else if (t < 7.20) {
    // Shot 3: Confident grin, points hard at B, nods twice sure of himself
    zExpr = 'confident';
    const nod1 = Math.sin(seg(ts, 5.45, 5.90) * Math.PI);
    const nod2 = Math.sin(seg(ts, 6.05, 6.50) * Math.PI);
    zBob = (nod1 + nod2) * 14;
    zTilt = (nod1 + nod2) * 0.06;
    armL = { dx: -68, dy: -76 };
    armR = { dx: 116, dy: -144 };
    lookX = 2; lookY = -2;
  } else if (t < 12.00) {
    // Shot 4: Jaw drops, huge eyes, stumbles one step back as fence lifts!
    zExpr = 'surprised';
    const stumble = easeOutCubic(seg(ts, 7.75, 8.35));
    zPosX = -stumble * 0.14;
    zBadge = t >= 7.80 && t < 10.60 ? '!' : '';
    zTilt = -stumble * 0.08 + (t >= 7.75 && t < 8.40 ? Math.sin(ts * 24) * 0.04 : 0);
    armL = { dx: -98, dy: -142 };
    armR = { dx: 98, dy: -142 };
    lookY = -6;
  } else if (t < 16.00) {
    // Shot 5: Walks back to fence, taps fence, taps eyes, traces straight road in air
    zExpr = 'confident';
    const back = easeOutCubic(seg(ts, 12.00, 12.45));
    zPosX = lerp(-0.14, 0.0, back);
    if (t < 13.20) {
      // Taps fence behind him
      const tap = Math.sin(seg(ts, 12.45, 12.85) * Math.PI);
      armL = { dx: -76, dy: -92 };
      armR = { dx: 78, dy: -120 - tap * 16 };
      lookX = 2;
    } else if (t < 14.10) {
      // Taps his own eyes
      armL = { dx: -42, dy: -138 };
      armR = { dx: 42, dy: -138 };
      lookX = 0;
    } else {
      // Traces straight diagonal road line from left-low to right-high!
      const tr = smooth(seg(ts, 14.10, 15.65));
      armL = { dx: -74, dy: -82 };
      armR = { dx: lerp(-40, 118, tr), dy: lerp(-86, -138, tr) };
      lookX = lerp(-4, 4, tr);
    }
  } else if (t < 19.00) {
    // Shot 6: Squints, frames gap with hands, then drops hands and laughs at himself
    if (t < 17.55) {
      zExpr = 'thinking';
      armL = { dx: -54, dy: -134 };
      armR = { dx: 54, dy: -134 };
      lookY = -5;
    } else {
      zExpr = 'happy';
      zBob = Math.sin(ts * 12) * 5;
      armL = { dx: -82, dy: -88 };
      armR = { dx: 82, dy: -88 };
      zTilt = Math.sin(ts * 7) * 0.05;
    }
  } else {
    // Shot 7: Leans in pointing at viewer ("Another brain test tomorrow"), waves, eases back to Frame 0 pose!
    zExpr = 'excited';
    if (t < 20.65) {
      armL = { dx: -76, dy: -86 };
      armR = { dx: 92, dy: -128 };
      lookX = 0; lookY = 0;
    } else {
      const p = smooth(seg(ts, 20.65, 21.95));
      const wave = Math.sin(seg(ts, 20.65, 21.35) * Math.PI * 3) * (1 - p);
      armL = { dx: lerp(-76, -96, p), dy: lerp(-86, -112, p) };
      armR = { dx: lerp(92, 96, p) + wave * 12, dy: lerp(-128, -112, p) };
      zPosY = Math.abs(Math.sin(p * Math.PI * 2)) * 0.03 * (1 - p);
    }
  }

  zicoCard.position.set(zPosX, zPosY, 0.22);
  zicoCard.scale.x = zScaleX;
  zicoShadow.position.x = zPosX;

  const blink = (ts % 3.6) > 3.44 ? 1 : 0;
  drawZicoPose({
    expr: zExpr,
    mouthOpen,
    blink,
    lookX,
    lookY,
    headTilt: zTilt,
    bob: zBob,
    armL,
    armR,
    badge: zBadge,
  });

  // Render via lemo_post
  post.composer.render();
  updateUI(t);
};

// Cover helper for qa/cover.mjs
window.renderCover = function renderCover(t = 0.42) {
  window.render(t);
};

window.render(0);
window.READY = true;
