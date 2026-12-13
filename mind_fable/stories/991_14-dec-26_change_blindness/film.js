// MindFable — "Spot the 3 Changes. Don't Blink." (Change Blindness) · 991_14-dec-26_change_blindness
// three.js r170 · 2D Lit Paper Diorama on multiplane camera · 1080x1920 · 60 fps · 24.00 s seamless loop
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
scene.background = srgbHex('#10141C');
scene.fog = new THREE.FogExp2('#182030', 0.022);
const camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 60);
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
  const r = mulberry32(991);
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

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.2, depthWrite = true, opacity = 1.0, emissive = 0 } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(g, cardMaterial(tex, { cut, depthWrite, opacity, emissive }));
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
// Lighting Rig & Late-Night Diner Presets (keeps Zico face luma crisp & hoodie gold)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x263043, 0.9);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 25 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.55);
scene.add(fill, fill.target);
const rim = new THREE.DirectionalLight(0xffffff, 1.0);
scene.add(rim, rim.target);
const front = new THREE.DirectionalLight(0xffffff, 0.55);
scene.add(front, front.target);

const ideaLight = new THREE.PointLight('#FFC94D', 0.0, 0, 2);
ideaLight.position.set(0, 1.35, 0.45);
scene.add(ideaLight);

const dinerLampLight = new THREE.PointLight('#FFD49A', 1.6, 8, 1.6);
dinerLampLight.position.set(0, 1.90, 0.15);
scene.add(dinerLampLight);

const PRESET = {
  MYSTERIOUS: {
    exp: 0.96, hemi: ['#9BB4CE', '#263043', 0.80],
    key: ['#FFE2B8', 1.70, [0.15, 0.95, 0.60]], fill: ['#6F84A4', 0.48, [-0.70, 0.35, 0.55]],
    rim: ['#A8DCE0', 1.25, [-0.20, 0.65, -0.75]], front: 0.54,
    fog: ['#182030', 0.022], bloom: [0.24, 0.52, 0.95], grade: [0.07, 1.00, 0.02, 0.28],
    card: ['#FFFDF9', 0.94], cardRim: ['#FFE6B8', 0.28], idea: 0.0,
  },
  ANXIOUS: {
    exp: 0.90, hemi: ['#88A2C2', '#1C2434', 0.72],
    key: ['#C9DCF2', 1.48, [0.20, 0.92, 0.58]], fill: ['#566B8A', 0.42, [-0.70, 0.32, 0.55]],
    rim: ['#9BD4CE', 1.40, [-0.25, 0.65, -0.80]], front: 0.50,
    fog: ['#141B29', 0.025], bloom: [0.25, 0.55, 0.95], grade: [0.09, 0.96, -0.02, 0.31],
    card: ['#F6F9FE', 0.92], cardRim: ['#A4DCE6', 0.32], idea: 0.0,
  },
  SHOCK: {
    exp: 1.04, hemi: ['#E9F0F8', '#2A3346', 0.90],
    key: ['#FFE9BE', 1.95, [0.15, 0.95, 0.65]], fill: ['#B8CBE0', 0.54, [-0.65, 0.38, 0.55]],
    rim: ['#FFE6B8', 1.35, [-0.20, 0.65, -0.75]], front: 0.58,
    fog: ['#1E283A', 0.020], bloom: [0.26, 0.52, 0.95], grade: [0.08, 1.04, 0.04, 0.24],
    card: ['#FFFFFF', 0.96], cardRim: ['#FFF1C9', 0.30], idea: 0.6,
  },
  REVELATION: {
    exp: 1.04, hemi: ['#FFF3D6', '#3A2E24', 0.94],
    key: ['#FFD982', 2.05, [-0.10, 0.95, 0.65]], fill: ['#FFE8C4', 0.56, [0.65, 0.38, 0.55]],
    rim: ['#FFE8AA', 1.45, [0.20, 0.65, -0.75]], front: 0.56,
    fog: ['#2C2824', 0.018], bloom: [0.28, 0.56, 0.95], grade: [0.07, 1.05, 0.08, 0.22],
    card: ['#FFFDF7', 0.95], cardRim: ['#FFE7A8', 0.35], idea: 3.5,
  },
};

function lerpHex(a, b, k) {
  return new THREE.Color(a).lerp(new THREE.Color(b), k);
}

// Flicker envelope: returns brightness multiplier in [0.24..1.0] during ~100 ms ceiling light dips
const FLICKER_TIMES = [EV.flicker_1, EV.flicker_2, EV.flicker_3, EV.flicker_4];
function evalFlickerMult(t) {
  let m = 1.0;
  for (const ft of FLICKER_TIMES) {
    const dt = t - ft;
    if (dt >= 0 && dt <= 0.115) {
      // Quick drop to dark on dt in [0.015..0.075], then snap back
      const k = dt < 0.02 ? lerp(1.0, 0.22, dt / 0.02)
        : dt < 0.08 ? 0.22
          : lerp(0.22, 1.0, (dt - 0.08) / 0.035);
      m = Math.min(m, k);
    }
  }
  return m;
}
function hasChanged(t, ft) {
  return t >= ft + 0.025 && t < EV.flicker_4 + 0.025;
}

function applyPresetBlend(pA, pB, k, anchor, camPos, flickerMult) {
  renderer.toneMappingExposure = lerp(pA.exp, pB.exp, k) * lerp(0.32, 1.0, flickerMult);
  hemi.color.copy(lerpHex(pA.hemi[0], pB.hemi[0], k));
  hemi.groundColor.copy(lerpHex(pA.hemi[1], pB.hemi[1], k));
  hemi.intensity = lerp(pA.hemi[2], pB.hemi[2], k) * lerp(0.35, 1.0, flickerMult);

  for (const [L, keyName] of [[key, 'key'], [fill, 'fill'], [rim, 'rim']]) {
    const sA = pA[keyName], sB = pB[keyName];
    L.color.copy(lerpHex(sA[0], sB[0], k));
    L.intensity = lerp(sA[1], sB[1], k) * flickerMult;
    const d = new THREE.Vector3(
      lerp(sA[2][0], sB[2][0], k),
      lerp(sA[2][1], sB[2][1], k),
      lerp(sA[2][2], sB[2][2], k)
    ).normalize();
    L.target.position.set(...anchor);
    L.position.set(anchor[0] + d.x * 10, anchor[1] + d.y * 10, anchor[2] + d.z * 10);
  }

  front.intensity = lerp(pA.front, pB.front, k) * lerp(0.45, 1.0, flickerMult);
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
  const cGain = lerp(pA.card[1], pB.card[1], k) * lerp(0.40, 1.0, flickerMult);
  const rCol = lerpHex(pA.cardRim[0], pB.cardRim[0], k);
  const rAmt = lerp(pA.cardRim[1], pB.cardRim[1], k) * flickerMult;
  for (const m of cardMats) {
    m.uniforms.tint.value.copy(cTint);
    m.uniforms.gain.value = cGain;
    m.uniforms.rimCol.value.copy(rCol);
    m.uniforms.rimAmt.value = rAmt;
  }
  ideaLight.intensity = lerp(pA.idea, pB.idea, k) * flickerMult;
  dinerLampLight.intensity = 1.45 * flickerMult;
}

// ---------------------------------------------------------------------------
// Late-Night Diner Multiplane Set (L0 Backdrop -> L4 Foreground)
// ---------------------------------------------------------------------------
const world = new THREE.Group();
scene.add(world);

// L0 (z = -10.5): Night sky outside the diner window
const skyTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#10141C');
  g.addColorStop(0.6, '#182030');
  g.addColorStop(1.0, '#263043');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  tex.needsUpdate = true;
  return tex;
})();
const skyCard = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: skyTex }));
skyCard.position.set(0, 2.2, -10.5);
world.add(skyCard);

// L1 (z = -4.8): Distant night city skyline silhouettes + streetlamps (no ink outline)
const cityTex = (() => {
  const { ctx, tex } = canvasTex(1024, 512);
  ctx.clearRect(0, 0, 1024, 512);
  ctx.fillStyle = '#141B29';
  const bldgs = [
    [20, 140, 110, 372], [140, 90, 120, 422], [270, 170, 95, 342],
    [380, 110, 140, 402], [535, 160, 115, 352], [665, 80, 130, 432],
    [810, 135, 110, 377], [930, 180, 90, 332],
  ];
  for (const [bx, by, bw, bh] of bldgs) {
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#2B3A52';
    for (let wy = by + 24; wy < 460; wy += 36) {
      for (let wx = bx + 18; wx < bx + bw - 22; wx += 28) {
        if ((wx + wy) % 3 === 0) ctx.fillRect(wx, wy, 12, 16);
      }
    }
    ctx.fillStyle = '#141B29';
  }
  tex.needsUpdate = true;
  return tex;
})();
const cityCard = cardMesh(cityTex, 7.2, 3.6, { castShadow: false, depthWrite: false });
cityCard.position.set(0, 1.5, -4.8);
world.add(cityCard);

// L2 (z = -1.65): Diner back wall with window cutout, wainscot, rain streaks
const wallTex = (() => {
  const { ctx, tex } = canvasTex(1024, 1400);
  // Upper slate wall
  ctx.fillStyle = '#263043';
  ctx.fillRect(0, 0, 1024, 920);
  // Subtle vertical wallpaper stripes
  ctx.fillStyle = 'rgba(24, 32, 48, 0.25)';
  for (let x = 0; x < 1024; x += 64) ctx.fillRect(x, 0, 32, 920);
  // Lower warm wood wainscot
  ctx.fillStyle = '#3A2E24';
  ctx.fillRect(0, 920, 1024, 480);
  ctx.fillStyle = '#6E5846';
  ctx.fillRect(0, 908, 1024, 18);
  // Clear window opening (center)
  ctx.clearRect(170, 260, 684, 540);
  // Window wooden frame
  ctx.strokeStyle = '#6E5846';
  ctx.lineWidth = 22;
  ctx.strokeRect(170, 260, 684, 540);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(512, 260); ctx.lineTo(512, 800);
  ctx.stroke();
  // Window sill ledge
  ctx.fillStyle = '#BFA98A';
  ctx.fillRect(142, 796, 740, 26);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4;
  ctx.strokeRect(142, 796, 740, 26);
  tex.needsUpdate = true;
  return tex;
})();
const wallCard = cardMesh(wallTex, 4.6, 6.2, { castShadow: false, depthWrite: true });
wallCard.position.set(0, 1.35, -1.65);
world.add(wallCard);

// Rain streaks on window glass (60 fps animated canvas texture at z = -1.72)
const rainC = canvasTex(512, 384);
const rainCard = cardMesh(rainC.tex, 3.05, 2.38, { castShadow: false, depthWrite: false, opacity: 0.42 });
rainCard.position.set(0, 1.65, -1.72);
world.add(rainCard);

function drawRain(t) {
  const g = rainC.ctx;
  g.clearRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(201, 207, 216, 0.55)';
  g.lineWidth = 2.5;
  g.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const rx = (i * 73 + 19) % 512;
    const speed = 130 + (i % 5) * 35;
    const ry = ((i * 53 + t * speed) % 420) - 30;
    g.beginPath();
    g.moveTo(rx, ry);
    g.lineTo(rx - 8, ry + 26);
    g.stroke();
  }
  rainC.tex.needsUpdate = true;
}

// Hanging Diner Neon OPEN Sign (subtle flicker from frame 0 so ceiling flicker reads natural!)
const openC = canvasTex(256, 128);
const openCard = cardMesh(openC.tex, 0.62, 0.31, { castShadow: false, depthWrite: false, emissive: 0.25 });
openCard.position.set(-0.56, 1.56, -1.50);
world.add(openCard);

function drawOpenSign(t) {
  const g = openC.ctx;
  g.clearRect(0, 0, 256, 128);
  // Subtle organic neon buzz
  const s = Math.sin(t * 27) * Math.cos(t * 43);
  const bright = s > 0.72 ? 0.55 : 1.0;
  g.fillStyle = '#182030';
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(14, 18, 228, 92, 18);
  g.fill();
  g.stroke();

  g.strokeStyle = `rgba(196, 85, 58, ${0.85 * bright})`;
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(24, 28, 208, 72, 12);
  g.stroke();

  g.font = '900 50px "Nunito", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = `rgba(255, 196, 110, ${bright})`;
  g.fillText('OPEN', 128, 66);
  openC.tex.needsUpdate = true;
}

// Diner Wall Clock (right of window, ticking second hand)
const clockC = canvasTex(256, 256);
const clockCard = cardMesh(clockC.tex, 0.42, 0.42, { castShadow: false, depthWrite: false });
clockCard.position.set(1.36, 1.72, -1.52);
world.add(clockCard);

function drawClock(t) {
  const g = clockC.ctx;
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#EFE9DD';
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 10;
  g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
    g.lineTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
    g.lineWidth = 5;
    g.stroke();
  }
  // Hour & minute
  g.lineCap = 'round';
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 8;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 44, 108); g.stroke();
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 38, 72); g.stroke();
  // Ticking second hand
  const secAngle = -Math.PI / 2 + (Math.floor(t * 1.25) / 30) * Math.PI * 2;
  g.strokeStyle = '#B3262E';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(128, 128);
  g.lineTo(128 + Math.cos(secAngle) * 82, 128 + Math.sin(secAngle) * 82);
  g.stroke();
  clockC.tex.needsUpdate = true;
}

// Overhead Paper Pendant Lamp Shade (top center of diner booth)
const lampTex = (() => {
  const { ctx, tex } = canvasTex(256, 160);
  ctx.clearRect(0, 0, 256, 160);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, 44); ctx.stroke();
  ctx.fillStyle = '#3A2E24';
  ctx.beginPath();
  ctx.moveTo(86, 44); ctx.lineTo(170, 44); ctx.lineTo(222, 118); ctx.lineTo(34, 118);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Warm underside glow
  ctx.fillStyle = '#FFE2B8';
  ctx.beginPath(); ctx.ellipse(128, 118, 86, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const lampCard = cardMesh(lampTex, 0.72, 0.45, { castShadow: false, depthWrite: false, emissive: 0.12 });
lampCard.position.set(0, 2.02, -0.05);
world.add(lampCard);

// Change B: Potted Plant on the Window Sill (L2/L3 boundary, z = -1.36, x = +0.52)
const plantTex = (() => {
  const { ctx, tex } = canvasTex(256, 280);
  ctx.clearRect(0, 0, 256, 280);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  // Leaves (sage green #7FA38A + darker #486954)
  const leaves = [
    [128, 150, 82, 72, -0.45],
    [128, 150, 174, 76, 0.45],
    [128, 140, 128, 40, 0.0],
    [128, 160, 60, 122, -0.8],
    [128, 160, 196, 124, 0.8],
  ];
  for (const [x0, y0, x1, y1, ang] of leaves) {
    ctx.save();
    ctx.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5);
    ctx.rotate(ang);
    ctx.fillStyle = ang === 0 ? '#7FA38A' : '#5E856A';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 44, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // Terracotta pot
  ctx.fillStyle = '#C4553A';
  ctx.beginPath();
  ctx.moveTo(84, 166); ctx.lineTo(172, 166); ctx.lineTo(156, 254); ctx.lineTo(100, 254);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D96B4F';
  ctx.beginPath(); ctx.roundRect(76, 152, 104, 24, 6); ctx.fill(); ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const plantCard = cardMesh(plantTex, 0.40, 0.44, { pivotBottom: true, castShadow: true });
plantCard.position.set(0.56, 0.90, -1.36);
world.add(plantCard);

// ---------------------------------------------------------------------------
// L3 Action Plane: Booth Benches, Zico, Leo, Diner Table & Props
// ---------------------------------------------------------------------------
// Booth back cushions (behind Zico and Leo)
function makeBoothTex(flip = false) {
  const { ctx, tex } = canvasTex(320, 512);
  ctx.clearRect(0, 0, 320, 512);
  ctx.fillStyle = '#4B3632';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 8;
  const rx = flip ? 40 : 20;
  ctx.beginPath();
  ctx.roundRect(rx, 40, 260, 450, 28);
  ctx.fill(); ctx.stroke();
  // Ribbed diner booth stitching
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4;
  for (let x = rx + 65; x < rx + 240; x += 65) {
    ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x, 470); ctx.stroke();
  }
  tex.needsUpdate = true;
  return tex;
}
const boothL = cardMesh(makeBoothTex(false), 0.72, 1.15, { pivotBottom: true, castShadow: true });
boothL.position.set(-0.76, 0.0, -0.22);
const boothR = cardMesh(makeBoothTex(true), 0.72, 1.15, { pivotBottom: true, castShadow: true });
boothR.position.set(0.76, 0.0, -0.22);
world.add(boothL, boothR);

// Floor slab
const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 6), paperMat('#2A221B', 4, 0.95));
floorSlab.position.set(0, -0.07, 0);
floorSlab.receiveShadow = true;
world.add(floorSlab);

// Zico Card (Left, seated, backpack: false, 2D ink eyelid-propping / tears / flail overlays)
const zicoC = canvasTex(1024, 1024);
const zicoCard = cardMesh(zicoC.tex, 0.98, 0.98, { pivotBottom: true, castShadow: true });
zicoCard.position.set(-0.56, 0.14, 0.02);
zicoCard.renderOrder = 4;
scene.add(zicoCard);

function drawZicoDiner(opts) {
  const g = zicoC.ctx;
  g.clearRect(0, 0, 1024, 1024);
  const {
    propEyes = 0,
    tearPhase = 0,
    squintFlail = 0,
    sweat = 0,
    ...rigOpts
  } = opts;

  window.MindFableZico.drawZico(g, {
    x: 512,
    y: 940,
    scale: 2.95,
    backpack: false,
    ...rigOpts,
  });

  // Same-ink (#2B2B2B) story-specific 2D overlays on Zico's head (scaled cleanly around head center)
  g.save();
  g.translate(512, 940 + (rigOpts.bob || 0) * 2.95);
  g.scale(2.95, 2.95);
  g.translate(0, -172);
  g.rotate(rigOpts.headTilt || 0);

  if (propEyes > 0.5) {
    // Wide strained eyes with fingers propping eyelids open + glistening tears!
    for (const sx of [-1, 1]) {
      const ex = sx * 22 + (rigOpts.lookX || 0);
      const ey = 2 + (rigOpts.lookY || 0);
      // Enlarged white eyeball + pinpoint pupil
      g.fillStyle = '#FFFFFF';
      g.strokeStyle = '#2B2B2B';
      g.lineWidth = 3.8;
      g.beginPath(); g.ellipse(ex, ey, 11.5, 13.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#2B2B2B';
      g.beginPath(); g.arc(ex, ey, 4.4, 0, Math.PI * 2); g.fill();

      // Fingers pinching upper/lower lids at outer edge
      g.fillStyle = '#FFFFFF';
      g.lineWidth = 3.6;
      g.beginPath(); g.roundRect(ex + sx * 8 - 5, ey - 15, 11, 9, 4); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(ex + sx * 8 - 5, ey + 6, 11, 9, 4); g.fill(); g.stroke();

      // Animated tears streaming down cheeks
      g.fillStyle = '#CBE7FF';
      g.strokeStyle = '#2B2B2B';
      g.lineWidth = 2.4;
      const dropY = (tearPhase * 28) % 24;
      g.beginPath();
      g.ellipse(ex + sx * 3, ey + 16 + dropY * 0.45, 3.6, 5.8, 0, 0, Math.PI * 2);
      g.fill(); g.stroke();
    }
  } else if (squintFlail > 0.5) {
    // Squeezed > < eyes when Zico flails ("My eyes!!")
    g.fillStyle = '#FFFFFF';
    g.fillRect(-38, -14, 76, 30);
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 4.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-30, -8); g.lineTo(-14, 2); g.lineTo(-30, 12);
    g.moveTo(30, -8); g.lineTo(14, 2); g.lineTo(30, 12);
    g.stroke();
  }

  if (sweat > 0.5) {
    g.fillStyle = '#CBE7FF';
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(-54, -22);
    g.quadraticCurveTo(-60, -10, -54, -6);
    g.quadraticCurveTo(-48, -10, -54, -22);
    g.closePath();
    g.fill(); g.stroke();
  }
  g.restore();
  zicoC.tex.needsUpdate = true;
}

// Leo Card (Right, seated, extended local leo_rig.js)
const leoC = canvasTex(1024, 1024);
const leoCard = cardMesh(leoC.tex, 0.98, 0.98, { pivotBottom: true, castShadow: true });
leoCard.position.set(0.56, 0.14, 0.02);
leoCard.renderOrder = 4;
scene.add(leoCard);

function drawLeoDiner(opts) {
  const g = leoC.ctx;
  g.clearRect(0, 0, 1024, 1024);
  window.MindFableLeo.drawLeo(g, {
    x: 512,
    y: 590,
    scale: 2.95,
    facing: 1,
    showLegs: true,
    ...opts,
  });
  leoC.tex.needsUpdate = true;
}

// Diner Table (paper slab across foreground of Zico & Leo so they sit behind it, z = +0.20)
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.48), paperMat('#EFE9DD', 2, 0.88));
tableTop.position.set(0, 0.40, 0.20);
tableTop.castShadow = true;
tableTop.receiveShadow = true;
const tableEdge = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.035, 0.50), paperMat('#BFA98A', 2, 0.90));
tableEdge.position.set(0, 0.365, 0.20);
const tablePedestal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), paperMat('#3B4760', 1, 0.90));
tablePedestal.position.set(0, 0.18, 0.20);
world.add(tableTop, tableEdge, tablePedestal);

// Table Props (L3 ink-outlined 2D cards sitting on table at y = 0.43, z = 0.24)
function makeBottleTex(bodyCol, labelTxt, capCol) {
  const { ctx, tex } = canvasTex(160, 280);
  ctx.clearRect(0, 0, 160, 280);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  // Nozzle cap
  ctx.fillStyle = capCol;
  ctx.beginPath(); ctx.moveTo(68, 22); ctx.lineTo(92, 22); ctx.lineTo(100, 62); ctx.lineTo(60, 62); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Bottle body
  ctx.fillStyle = bodyCol;
  ctx.beginPath(); ctx.roundRect(38, 62, 84, 198, 22); ctx.fill(); ctx.stroke();
  // Cream label
  ctx.fillStyle = '#EFE9DD';
  ctx.beginPath(); ctx.roundRect(48, 114, 64, 72, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2B2B2B';
  ctx.font = '900 22px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelTxt, 80, 150);
  tex.needsUpdate = true;
  return tex;
}
const ketchupTex = makeBottleTex('#B3262E', 'KETCH', '#C9CFD8');
const mustardTex = makeBottleTex('#E5B31C', 'MUST', '#E5B31C');
const bottleCard = cardMesh(ketchupTex, 0.18, 0.31, { pivotBottom: true, castShadow: true });
bottleCard.position.set(0.0, 0.43, 0.24);
bottleCard.renderOrder = 6;
scene.add(bottleCard);

// Zico's Coffee Mug (left on table) + Napkin Dispenser (subtle static prop)
function makeMugTex(bodyCol) {
  const { ctx, tex } = canvasTex(160, 160);
  ctx.clearRect(0, 0, 160, 160);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  // Handle
  ctx.beginPath(); ctx.arc(114, 92, 22, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  // Mug body
  ctx.fillStyle = bodyCol;
  ctx.beginPath(); ctx.roundRect(34, 48, 76, 86, 12); ctx.fill(); ctx.stroke();
  // Cream rim
  ctx.fillStyle = '#EFE9DD';
  ctx.beginPath(); ctx.roundRect(32, 42, 80, 16, 6); ctx.fill(); ctx.stroke();
  tex.needsUpdate = true;
  return tex;
}
const zicoMugCard = cardMesh(makeMugTex('#EFE9DD'), 0.16, 0.16, { pivotBottom: true, castShadow: true });
zicoMugCard.position.set(-0.34, 0.43, 0.24);
zicoMugCard.renderOrder = 6;
scene.add(zicoMugCard);

// Change C: Leo's Mug (on table until 13.45 s, then held in Leo's hand; Blue -> Pink at 14.90 s)
const blueMugTex = makeMugTex('#3A6EA5');
const pinkMugTex = makeMugTex('#E87EA1');
const leoTableMugCard = cardMesh(blueMugTex, 0.16, 0.16, { pivotBottom: true, castShadow: true });
leoTableMugCard.position.set(0.32, 0.43, 0.24);
leoTableMugCard.renderOrder = 6;
scene.add(leoTableMugCard);

// Rising steam wisps from Zico's mug (live 60 fps element)
const steamC = canvasTex(128, 192);
const steamCard = cardMesh(steamC.tex, 0.16, 0.24, { pivotBottom: true, castShadow: false, depthWrite: false, opacity: 0.72 });
steamCard.position.set(-0.34, 0.57, 0.24);
steamCard.renderOrder = 7;
scene.add(steamCard);

function drawSteam(t) {
  const g = steamC.ctx;
  g.clearRect(0, 0, 128, 192);
  for (let i = 0; i < 3; i++) {
    const phase = ((t * 0.65 + i * 0.33) % 1);
    const sy = 175 - phase * 145;
    const sx = 46 + i * 18 + Math.sin(phase * Math.PI * 3 + i) * 10;
    const alpha = Math.sin(phase * Math.PI) * 0.55;
    g.strokeStyle = `rgba(239, 233, 221, ${alpha.toFixed(3)})`;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(sx, sy);
    g.quadraticCurveTo(sx + 10, sy - 16, sx - 4, sy - 30);
    g.stroke();
  }
  steamC.tex.needsUpdate = true;
}

// Sliding Diner Check Card (0  1  2  3) for Comment Beat (16.0 - 19.0 s)
const checkTex = (() => {
  const { ctx, tex } = canvasTex(360, 190);
  ctx.clearRect(0, 0, 360, 190);
  ctx.fillStyle = '#EFE9DD';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(12, 12, 336, 166, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2F9C95';
  ctx.fillRect(22, 22, 316, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 22px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DINER CHECK — PICK ONE', 180, 47);
  // Boxes 0 1 2 3
  for (let i = 0; i < 4; i++) {
    const bx = 34 + i * 76;
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 5;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(bx, 78, 60, 74, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B2B2B';
    ctx.font = '900 44px "Nunito", sans-serif';
    ctx.fillText(String(i), bx + 30, 130);
  }
  tex.needsUpdate = true;
  return tex;
})();
const checkCard = cardMesh(checkTex, 0.56, 0.30, { castShadow: false, depthWrite: false, opacity: 0.0 });
checkCard.position.set(0.0, 0.62, 0.36);
checkCard.renderOrder = 8;
scene.add(checkCard);

// Split-Screen Reveal Board Card (19.0 - 20.4 s)
const revealC = canvasTex(720, 440);
const revealCard = cardMesh(revealC.tex, 0.88, 0.54, { castShadow: false, depthWrite: false, opacity: 1.0 });
revealCard.position.set(-0.36, 1.28, 0.06);
revealCard.renderOrder = 9;
revealCard.visible = false;
scene.add(revealCard);

function drawRevealSplit(mode, p) {
  const g = revealC.ctx;
  g.clearRect(0, 0, 720, 440);
  // Outer paper frame
  g.fillStyle = '#182030';
  g.strokeStyle = '#EFE9DD';
  g.lineWidth = 8;
  g.beginPath(); g.roundRect(10, 10, 700, 420, 22); g.fill(); g.stroke();

  const drawBottleMini = (cx, cy, col, lbl) => {
    g.strokeStyle = '#2B2B2B'; g.lineWidth = 5;
    g.fillStyle = col;
    g.beginPath(); g.roundRect(cx - 28, cy - 50, 56, 128, 14); g.fill(); g.stroke();
    g.fillStyle = '#EFE9DD';
    g.beginPath(); g.roundRect(cx - 21, cy - 18, 42, 48, 6); g.fill(); g.stroke();
    g.fillStyle = '#2B2B2B'; g.font = '900 16px "Nunito", sans-serif'; g.textAlign = 'center';
    g.fillText(lbl, cx, cy + 12);
  };

  const drawPlantMini = (cx, cy, showPlant) => {
    g.fillStyle = '#263043';
    g.fillRect(cx - 120, cy - 110, 240, 210);
    g.fillStyle = '#BFA98A';
    g.fillRect(cx - 120, cy + 68, 240, 24);
    if (showPlant) {
      g.strokeStyle = '#2B2B2B'; g.lineWidth = 5;
      g.fillStyle = '#7FA38A';
      g.beginPath(); g.ellipse(cx - 26, cy - 22, 16, 34, -0.4, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx + 26, cy - 22, 16, 34, 0.4, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, cy - 34, 16, 38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#C4553A';
      g.beginPath(); g.roundRect(cx - 32, cy + 4, 64, 64, 8); g.fill(); g.stroke();
    }
  };

  // Left = BEFORE, Right = AFTER
  for (let side = 0; side < 2; side++) {
    const sx = side === 0 ? 34 : 380;
    g.fillStyle = '#263043';
    g.strokeStyle = '#66718A';
    g.lineWidth = 4;
    g.beginPath(); g.roundRect(sx, 78, 306, 314, 14); g.fill(); g.stroke();

    g.fillStyle = side === 0 ? '#9AA3B5' : '#FFC400';
    g.font = '900 28px "Nunito", sans-serif';
    g.textAlign = 'center';
    g.fillText(side === 0 ? 'BEFORE' : 'AFTER', sx + 153, 56);

    if (mode === 1) {
      drawBottleMini(sx + 153, 236, side === 0 ? '#B3262E' : '#E5B31C', side === 0 ? 'KETCH' : 'MUST');
    } else {
      drawPlantMini(sx + 153, 250, side === 0);
    }

    // Animated hand-drawn red circle on AFTER panel
    if (side === 1) {
      const ang = clamp(p * 1.4, 0, 1) * Math.PI * 2;
      g.strokeStyle = '#E8343F';
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(sx + 153, 236, 92, -Math.PI * 0.5, -Math.PI * 0.5 + ang);
      g.stroke();
    }
  }
  revealC.tex.needsUpdate = true;
}

// Red Circle overlay for Reveal 3 (Leo's pink mug)
const circleC = canvasTex(256, 256);
const circleCard = cardMesh(circleC.tex, 0.24, 0.24, { castShadow: false, depthWrite: false, opacity: 1.0 });
circleCard.position.set(0.42, 0.72, 0.24);
circleCard.renderOrder = 10;
circleCard.visible = false;
scene.add(circleCard);

function drawRedCircle(p) {
  const g = circleC.ctx;
  g.clearRect(0, 0, 256, 256);
  const ang = clamp(p * 1.5, 0, 1) * Math.PI * 2;
  g.strokeStyle = '#E8343F';
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(128, 128, 96, -Math.PI * 0.5, -Math.PI * 0.5 + ang);
  g.stroke();
  circleC.tex.needsUpdate = true;
}

// L4 (z = +0.70): Dark blurred foreground booth framing edges
const fgCardTex = (() => {
  const { ctx, tex } = canvasTex(128, 512);
  ctx.fillStyle = '#10141C';
  ctx.fillRect(0, 0, 128, 512);
  tex.needsUpdate = true;
  return tex;
})();
const fgL = cardMesh(fgCardTex, 0.32, 3.2, { castShadow: false, depthWrite: false, opacity: 0.55 });
fgL.position.set(-1.38, 1.1, 0.72);
const fgR = cardMesh(fgCardTex, 0.32, 3.2, { castShadow: false, depthWrite: false, opacity: 0.55 });
fgR.position.set(1.38, 1.1, 0.72);
world.add(fgL, fgR);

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
  const rawU = seg(t, k0.t, k1.t);
  const u = sh.move === 'PUSH_SNAP' && k0 === ks[0] ? easeOutExpo(rawU) : smooth(rawU);

  const pos = [0, 1, 2].map((i) => lerp(k0.p[i], k1.p[i], u));
  const tgt = [0, 1, 2].map((i) => lerp(k0.l[i], k1.l[i], u));
  const fov = lerp(k0.f, k1.f, u);
  const roll = lerp(k0.roll || 0, k1.roll || 0, u);
  let focus = Math.hypot(pos[0] - tgt[0], pos[1] - tgt[1], pos[2] - tgt[2]);
  if (sh.id === 'S6_reveal_1' || sh.id === 'S7_reveal_2') focus = Math.max(0.5, pos[2] - 0.25);
  const aper = sh.aper || 52;

  const loopFade = Math.min(smooth(seg(t, 0.0, 0.35)), 1 - smooth(seg(t, DUR - 0.35, DUR)));
  const amp = 0.0032 * focus * loopFade;
  pos[0] += (0.6 * Math.sin(0.9 * t) + 0.25 * Math.sin(2.3 * t + 1.0)) * amp;
  pos[1] += (0.5 * Math.sin(1.1 * t + 2.0) + 0.2 * Math.sin(2.9 * t)) * amp;

  return { sh, shIdx, pos, tgt, fov, roll, focus, aper };
}

// ---------------------------------------------------------------------------
// UI Overlays & Captions
// ---------------------------------------------------------------------------
const hookEl = document.getElementById('hook');
const counterEl = document.getElementById('counter');
const calloutEl = document.getElementById('callout');
const stampEl = document.getElementById('stamp');
const termSubEl = document.getElementById('termSub');
const capsRoot = document.getElementById('caps');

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
  const spanWords = ALL_WORDS.filter((w) => w.t0 >= c.t0 - 0.08 && w.t0 <= c.t1 + 0.05);
  words.forEach((sp, i) => {
    const fallback = c.t0 + i * 0.12;
    sp._tOn = spanWords[i] ? Math.min(spanWords[i].t0, c.t1 - 0.12) : fallback;
  });
  el.style.display = 'none';
  capsRoot.appendChild(el);
  return { ...c, el, words };
});

function updateUI(t) {
  // Hook text: visible at t = 0..3.00 and returns after flicker_4 (23.65..24.00)
  if (t < 3.00) {
    hookEl.style.display = 'block';
    hookEl.style.opacity = (1 - smooth(seg(t, 2.85, 3.00))).toFixed(3);
  } else if (t >= EV.flicker_4 + 0.04) {
    hookEl.style.display = 'block';
    hookEl.style.opacity = smooth(seg(t, EV.flicker_4 + 0.04, DUR - 0.04)).toFixed(3);
  } else {
    hookEl.style.display = 'none';
  }

  // Top-left FOUND 0/3 counter (3.00 - 16.00 s)
  if (t >= 3.00 && t < 16.00) {
    counterEl.style.display = 'block';
    counterEl.style.opacity = Math.min(smooth(seg(t, 3.00, 3.20)), 1 - smooth(seg(t, 15.85, 16.00))).toFixed(3);
  } else {
    counterEl.style.display = 'none';
  }

  // Comment beat & Loop top callouts
  if (t >= 16.00 && t < 17.75) {
    calloutEl.style.display = 'block';
    calloutEl.className = 'callout';
    calloutEl.innerHTML = 'COMMENT YOUR <span class="k">NUMBER.</span>';
    calloutEl.style.transform = `scale(${easeOutBack(seg(t, 16.00, 16.25)).toFixed(3)})`;
    calloutEl.style.opacity = (1 - smooth(seg(t, 17.55, 17.75))).toFixed(3);
  } else if (t >= 17.75 && t < 19.00) {
    calloutEl.style.display = 'block';
    calloutEl.className = 'callout white';
    calloutEl.innerHTML = 'THEN <span class="k">WATCH.</span>';
    calloutEl.style.transform = `scale(${easeOutBack(seg(t, 17.75, 17.98)).toFixed(3)})`;
    calloutEl.style.opacity = (1 - smooth(seg(t, 18.85, 19.00))).toFixed(3);
  } else if (t >= EV.loop_cut && t < EV.flicker_4 + 0.04) {
    calloutEl.style.display = 'block';
    calloutEl.className = 'callout white';
    calloutEl.innerHTML = 'THE ROOM JUST<br><span class="k">CHANGED AGAIN.</span>';
    calloutEl.style.transform = `scale(${easeOutBack(seg(t, EV.loop_cut, EV.loop_cut + 0.22)).toFixed(3)})`;
    calloutEl.style.opacity = (1 - smooth(seg(t, EV.flicker_4 - 0.02, EV.flicker_4 + 0.04))).toFixed(3);
  } else {
    calloutEl.style.display = 'none';
  }

  // Reveal stamps & Change Blindness term
  const capStage = document.getElementById('caps');
  if (capStage) capStage.classList.toggle('low-cap', t >= EV.reveal_1 && t < EV.loop_cut);
  if (t >= EV.reveal_1 && t < EV.reveal_2) {
    stampEl.style.display = 'block';
    stampEl.className = 'stamp';
    stampEl.textContent = '1. KETCHUP → MUSTARD';
  } else if (t >= EV.reveal_2 && t < EV.reveal_3) {
    stampEl.style.display = 'block';
    stampEl.className = 'stamp';
    stampEl.textContent = '2. PLANT GONE';
  } else if (t >= EV.reveal_3 && t < EV.term_stamp) {
    stampEl.style.display = 'block';
    stampEl.className = 'stamp';
    stampEl.textContent = "3. LEO'S OWN MUG";
  } else if (t >= EV.term_stamp && t < EV.loop_cut) {
    stampEl.style.display = 'block';
    stampEl.className = 'stamp gold';
    stampEl.textContent = 'CHANGE BLINDNESS';
  } else {
    stampEl.style.display = 'none';
  }

  termSubEl.style.display = (t >= EV.term_stamp && t < EV.loop_cut) ? 'block' : 'none';

  // Lower-center Captions
  for (const c of capEls) {
    if (t < c.t0 - 0.03 || t > c.t1 + 0.05) {
      c.el.style.display = 'none';
      continue;
    }
    c.el.style.display = 'block';
    const fadeOut = 1 - smooth(seg(t, c.t1 - 0.07, c.t1));
    c.el.style.opacity = fadeOut.toFixed(3);
    c.words.forEach((w) => {
      const wt = t - w._tOn;
      const p = clamp(wt / 0.13, 0, 1);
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
  const frameIdx = clamp(Math.round(t * FPS), 0, TL.rms_zico.length - 1);
  const mouthZico = TL.rms_zico[frameIdx] || 0;
  const mouthLeo = TL.rms_leo[frameIdx] || 0;

  // 1. 1:1 Numeric Camera + Light Presets + Flicker Dips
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
  const blendK = smooth(seg(t, cam.sh.t0, cam.sh.t0 + 0.45));
  const flickerMult = evalFlickerMult(t);
  applyPresetBlend(PRESET[prevLight] || PRESET.MYSTERIOUS, PRESET[cam.sh.light] || PRESET.MYSTERIOUS, blendK, cam.tgt, camera.position, flickerMult);

  // 2. Live Elements (rain streaks, flickering neon OPEN sign, clock hand, mug steam)
  drawRain(t);
  drawOpenSign(t);
  drawClock(t);
  drawSteam(t);

  // 3. Three Graded Changes + Loop Reset
  const changeA = hasChanged(t, EV.flicker_1);
  const changeB = hasChanged(t, EV.flicker_2);
  const changeC = hasChanged(t, EV.flicker_3);

  bottleCard.material.uniforms.map.value = changeA ? mustardTex : ketchupTex;
  plantCard.visible = !changeB;

  const leoHoldingMug = t >= EV.mug_lift && t < EV.comment_start
    ? smooth(seg(t, EV.mug_lift, EV.mug_lift + 0.55))
    : (t >= EV.reveal_3 && t < EV.loop_cut ? 1.0 : 0.0);

  leoTableMugCard.visible = leoHoldingMug < 0.05;
  leoTableMugCard.material.uniforms.map.value = changeC ? pinkMugTex : blueMugTex;

  // 4. Comment Beat Check Slide
  if (t >= EV.comment_start && t < EV.reveal_1) {
    const slide = easeOutCubic(seg(t, EV.comment_start, EV.comment_start + 0.45));
    checkCard.position.set(lerp(0.45, 0.0, slide), 0.62, 0.36);
    checkCard.material.uniforms.opacity.value = Math.min(slide, 1 - smooth(seg(t, EV.reveal_1 - 0.15, EV.reveal_1)));
  } else {
    checkCard.material.uniforms.opacity.value = 0.0;
  }

  // 5. Split-screen Reveals 1 & 2, and Red Circle for Reveal 3
  if (t >= EV.reveal_1 && t < EV.reveal_2) {
    revealCard.visible = true;
    revealCard.position.set(-0.36, 1.24, 0.25);
    drawRevealSplit(1, seg(t, EV.reveal_1, EV.reveal_1 + 0.42));
  } else if (t >= EV.reveal_2 && t < EV.reveal_3) {
    revealCard.visible = true;
    revealCard.position.set(-0.31, 1.24, 0.25);
    drawRevealSplit(2, seg(t, EV.reveal_2, EV.reveal_2 + 0.45));
  } else {
    revealCard.visible = false;
  }

  if (t >= EV.reveal_3 && t < EV.term_stamp) {
    circleCard.visible = true;
    circleCard.position.set(0.37, 0.67, 0.24);
    drawRedCircle(seg(t, EV.reveal_3, EV.reveal_3 + 0.38));
  } else {
    circleCard.visible = false;
  }

  // 6. Zico 12 fps Acting + Lip-Sync
  let zExpr = 'surprised';
  let zPropEyes = 0;
  let zSquint = 0;
  let zSweat = 0;
  let zArmL = { dx: -56, dy: -66 };
  let zArmR = { dx: 56, dy: -66 };
  let zTilt = 0;
  let zBob = Math.sin(ts * 3.4) * 2.5;
  let zLookX = 2, zLookY = 0;
  let zBadge = null;

  if (t < 8.60 || t >= EV.flicker_4 + 0.025) {
    // Propping eyes open with fingers, tears running!
    zExpr = 'surprised';
    zPropEyes = 1;
    zArmL = { dx: -44, dy: -164 };
    zArmR = { dx: 44, dy: -164 };
    zSweat = t >= 6.45 && t < 8.60 ? 1 : 0;
  } else if (t < 11.75) {
    // Blinks hard & flails ("My eyes!!")
    zExpr = 'surprised';
    zSquint = 1;
    const flail = Math.sin(ts * 24) * 18;
    zArmL = { dx: -76 + flail, dy: -138 + Math.abs(flail) * 0.5 };
    zArmR = { dx: 76 - flail, dy: -138 + Math.abs(flail) * 0.5 };
    zTilt = Math.sin(ts * 18) * 0.09;
    zBadge = '!';
  } else if (t < 16.00) {
    // Panicked then suspicious ("I BLINKED!" / "Liar.")
    zExpr = t < 13.5 ? 'surprised' : 'thinking';
    zArmL = { dx: -64, dy: -96 };
    zArmR = { dx: 64, dy: -96 };
    zLookX = 10;
    zBadge = t < 13.4 ? '!' : null;
  } else if (t < 19.00) {
    // Comment beat: Zico Look straight to camera
    zExpr = 'curious';
    zArmL = { dx: -60, dy: -74 };
    zArmR = { dx: 74, dy: -102 };
    zLookX = 0; zLookY = 0;
  } else {
    // Reveals: shocked!
    zExpr = 'surprised';
    zArmL = { dx: -82, dy: -120 };
    zArmR = { dx: 82, dy: -120 };
    zBadge = t < EV.term_stamp ? '!' : null;
  }

  drawZicoDiner({
    expr: zExpr,
    mouthOpen: mouthZico,
    armL: zArmL,
    armR: zArmR,
    bob: zBob,
    headTilt: zTilt,
    lookX: zLookX,
    lookY: zLookY,
    badge: zBadge,
    blink: zPropEyes ? 0 : ((ts % 3.4) > 3.24 ? 1 : 0),
    propEyes: zPropEyes,
    tearPhase: ts,
    squintFlail: zSquint,
    sweat: zSweat,
  });

  // 7. Leo 12 fps Acting + Lip-Sync
  let lExpr = 'smug';
  let lThreeFingers = 0;
  let lHoldMug = leoHoldingMug;
  let lSlideCheck = 0;
  let lTilt = 0;
  let lBrow = 0.3;

  if (t < 3.00 || t >= EV.flicker_4 + 0.025) {
    lExpr = 'smug';
    lThreeFingers = 1;
    lTilt = -3;
  } else if (t >= EV.leo_laugh && t < 12.20) {
    lExpr = 'laughing';
    lTilt = Math.sin(ts * 16) * 6;
  } else if (t >= EV.comment_start && t < EV.reveal_1) {
    lExpr = 'smug';
    lSlideCheck = easeOutCubic(seg(t, EV.comment_start, EV.comment_start + 0.40));
  } else if (t >= EV.reveal_3 && t < EV.loop_cut) {
    lExpr = 'stunned';
    lBrow = 0.9;
    lTilt = 5;
  } else if (t >= EV.loop_cut && t < EV.flicker_4 + 0.025) {
    lExpr = 'deadpan';
    lBrow = 0;
  }

  drawLeoDiner({
    expression: lExpr,
    eyebrowRaise: lBrow,
    headTilt: lTilt,
    mouthOpen: mouthLeo,
    threeFingers: lThreeFingers,
    holdMug: lHoldMug,
    mugColor: changeC ? '#E87EA1' : '#3A6EA5',
    slideCheck: lSlideCheck,
    blink: (lExpr === 'laughing') ? 0 : ((ts % 4.1) > 3.94 ? 1 : 0),
  });

  post.composer.render();
  updateUI(t);
};

window.renderCover = function renderCover(t = 0.05) {
  window.render(t);
};

window.render(0);
window.READY = true;
