// MindFable — "Which Pizza Looks Bigger?" (Ebbinghaus Illusion) · 995_09-dec-26_ebbinghaus
// three.js r170 · Lit Paper Diorama · 1080x1920 · 60 fps · 18.0 s seamless loop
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
// Renderer & Post-Processing (Strict 1:1 Native 1080x1920)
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
scene.fog = new THREE.FogExp2('#182030', 0.032);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Procedural Matte Paper Textures & Lit-Card Material (§4.3, §6.6)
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
  const r = mulberry32(99);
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
      gain: { value: 0.92 },
      rimCol: { value: new THREE.Color('#FFE6B8') },
      rimAmt: { value: 0.22 },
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

function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, cut = 0.2, depthWrite = true } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(g, cardMaterial(tex, { cut, depthWrite }));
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
// Lighting Rig & MindFable Presets (§6.2, §6.3)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 20 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xffffff, 0.5);
scene.add(fill, fill.target);
const rim = new THREE.DirectionalLight(0xffffff, 0.8);
scene.add(rim, rim.target);
const front = new THREE.DirectionalLight(0xffffff, 0.4);
scene.add(front, front.target);

const pendantLight = new THREE.PointLight('#FFD79A', 5.0, 0, 2);
pendantLight.position.set(0, 1.85, 0.05);
scene.add(pendantLight);

const ideaLight = new THREE.PointLight('#FFC94D', 0.0, 0, 2);
ideaLight.position.set(0, 0.85, 0.25);
scene.add(ideaLight);

const PRESET = {
  NORMAL: {
    exp: 1.0, hemi: ['#FFF1D6', '#3A2E24', 0.95],
    key: ['#FFE7BA', 1.85, [0.45, 0.90, 0.65]], fill: ['#FFEAD0', 0.58, [-0.7, 0.35, 0.6]],
    rim: ['#FFD48A', 1.15, [-0.4, 0.65, -0.75]], front: 0.50,
    fog: ['#232834', 0.026], bloom: [0.22, 0.52, 1.0], grade: [0.05, 1.03, 0.06, 0.22],
    card: ['#FFFDF9', 0.94], cardRim: ['#FFE6B8', 0.26], pendant: 5.2, idea: 0.0,
  },
  MYSTERIOUS: {
    exp: 0.92, hemi: ['#9BB8D8', '#141B26', 0.72],
    key: ['#BFD8F2', 1.55, [0.5, 0.8, 0.5]], fill: ['#485C7A', 0.40, [-0.8, 0.3, 0.6]],
    rim: ['#8FD0CC', 1.55, [-0.4, 0.6, -0.75]], front: 0.44,
    fog: ['#182230', 0.036], bloom: [0.28, 0.55, 1.0], grade: [0.08, 0.94, -0.04, 0.28],
    card: ['#EDF4FC', 0.90], cardRim: ['#9FD8E8', 0.38], pendant: 3.4, idea: 0.0,
  },
  ANXIOUS: {
    exp: 0.90, hemi: ['#8FB0D6', '#161C28', 0.68],
    key: ['#BDD6F0', 1.45, [0.4, 0.85, 0.55]], fill: ['#3B4C66', 0.36, [-0.7, 0.25, 0.6]],
    rim: ['#8ED1CB', 1.65, [-0.45, 0.55, -0.8]], front: 0.42,
    fog: ['#17202D', 0.040], bloom: [0.30, 0.58, 1.0], grade: [0.10, 0.92, -0.05, 0.32],
    card: ['#EBF2FA', 0.90], cardRim: ['#A4E0EA', 0.42], pendant: 3.0, idea: 0.0,
  },
  REVELATION: {
    exp: 1.04, hemi: ['#FFF5DB', '#3D301E', 1.02],
    key: ['#FFD882', 2.20, [-0.2, 0.95, 0.65]], fill: ['#FFE9C8', 0.62, [0.7, 0.35, 0.6]],
    rim: ['#FFE8AA', 1.65, [0.3, 0.6, -0.75]], front: 0.56,
    fog: ['#292218', 0.024], bloom: [0.32, 0.62, 1.0], grade: [0.07, 1.06, 0.10, 0.18],
    card: ['#FFFDF7', 0.96], cardRim: ['#FFE7A8', 0.38], pendant: 6.8, idea: 4.5,
  },
  HAPPY: {
    exp: 1.02, hemi: ['#FFF3DC', '#4A3A28', 0.98],
    key: ['#FFE8BE', 2.00, [0.4, 0.90, 0.65]], fill: ['#FFEBD2', 0.62, [-0.7, 0.35, 0.6]],
    rim: ['#FFD990', 1.30, [-0.35, 0.65, -0.7]], front: 0.54,
    fog: ['#26231F', 0.025], bloom: [0.24, 0.54, 1.0], grade: [0.06, 1.05, 0.08, 0.20],
    card: ['#FFFDF9', 0.95], cardRim: ['#FFD990', 0.28], pendant: 6.0, idea: 1.2,
  },
};

function applyPreset(p, anchor, camPos) {
  renderer.toneMappingExposure = p.exp;
  hemi.color.set(p.hemi[0]);
  hemi.groundColor.set(p.hemi[1]);
  hemi.intensity = p.hemi[2];
  for (const [L, spec] of [[key, p.key], [fill, p.fill], [rim, p.rim]]) {
    L.color.set(spec[0]);
    L.intensity = spec[1];
    const d = new THREE.Vector3(...spec[2]).normalize();
    L.target.position.set(...anchor);
    L.position.set(anchor[0] + d.x * 10, anchor[1] + d.y * 10, anchor[2] + d.z * 10);
  }
  front.intensity = p.front;
  front.target.position.set(...anchor);
  front.position.copy(camPos).sub(new THREE.Vector3(...anchor)).normalize().multiplyScalar(10).add(new THREE.Vector3(...anchor));
  scene.fog.color.set(p.fog[0]);
  scene.fog.density = p.fog[1];
  post.bloom.strength = p.bloom[0];
  post.bloom.radius = p.bloom[1];
  post.bloom.threshold = p.bloom[2];
  const u = post.vig.uniforms;
  u.contrast.value = p.grade[0];
  u.sat.value = p.grade[1];
  u.warm.value = p.grade[2];
  u.amt.value = p.grade[3];
  for (const m of cardMats) {
    m.uniforms.tint.value.set(p.card[0]);
    m.uniforms.gain.value = p.card[1];
    m.uniforms.rimCol.value.set(p.cardRim[0]);
    m.uniforms.rimAmt.value = p.cardRim[1];
  }
  pendantLight.intensity = p.pendant;
  ideaLight.intensity = p.idea;
}

// ---------------------------------------------------------------------------
// Set: Cozy Café Tabletop Paper Diorama
// ---------------------------------------------------------------------------
const room = new THREE.Group();
scene.add(room);

// Slate café back wall + warm paper wainscoting + shelf
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), paperMat('#263043', 5));
backWall.position.set(0, 2.2, -1.65);
backWall.receiveShadow = true;
room.add(backWall);

const wainscot = new THREE.Mesh(new THREE.BoxGeometry(12, 0.85, 0.04), paperMat('#3A2E24', 3));
wainscot.position.set(0, 0.25, -1.62);
wainscot.receiveShadow = true;
room.add(wainscot);

const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.22), paperMat('#6E5846', 2));
shelf.position.set(-0.78, 1.38, -1.52);
shelf.castShadow = true;
room.add(shelf);
for (const [bx, bw, bh, col] of [[-0.96, 0.09, 0.20, '#C4553A'], [-0.84, 0.08, 0.24, '#2F9C95'], [-0.72, 0.10, 0.17, '#BFA98A']]) {
  const prop = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.10), paperMat(col));
  prop.position.set(bx, 1.40 + bh / 2, -1.52);
  prop.castShadow = true;
  room.add(prop);
}

// Oak Café Tabletop (wide planks with dark seams)
const tableTopMat = (() => {
  const { ctx, tex } = canvasTex(1024, 1024);
  ctx.fillStyle = '#5D4432';
  ctx.fillRect(0, 0, 1024, 1024);
  const r = mulberry32(42);
  for (let y = 0; y < 1024; y += 128) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '36,24,16' : '116,88,64'},${0.10 + r() * 0.10})`;
    ctx.fillRect(0, y, 1024, 128);
    ctx.fillStyle = 'rgba(24, 16, 12, 0.55)';
    ctx.fillRect(0, y, 1024, 5);
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 });
})();
const tabletop = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.16, 4.8), tableTopMat);
tabletop.position.set(0, -0.08, 0.6);
tabletop.receiveShadow = true;
room.add(tabletop);

// Hanging Café Pendant Lamp (visible silhouette at top or motivating warm light)
const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 8), paperMat('#2B2B2B'));
lampCord.position.set(0, 2.35, 0.05);
room.add(lampCord);
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 24, 1, true), paperMat('#3B4760'));
lampShade.position.set(0, 1.82, 0.05);
room.add(lampShade);

// ---------------------------------------------------------------------------
// Zico Canonical 2D Lit-Card (characters/zico_rig.js)
// ---------------------------------------------------------------------------
const zicoC = canvasTex(1024, 1024);
const zicoCard = cardMesh(zicoC.tex, 1.0, 1.0, { pivotBottom: true, castShadow: true });
zicoCard.position.set(0.0, 0.18, -0.34);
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
// Ebbinghaus Optical Proof Board (Tilted gently at -0.62 rad so circular plates
// and identical pizza slices read clearly in MS, CU, and TOP_DIAGRAM!)
// ---------------------------------------------------------------------------
const boardGroup = new THREE.Group();
boardGroup.position.set(0.0, 0.11, 0.42);
boardGroup.rotation.x = -0.68;
scene.add(boardGroup);

// Shared Paper Plate Texture Generator (matte #EFE9DD porcelain + #2B2B2B ink rim)
function makePlateTex(outerRadiusPx, innerRimFrac) {
  const { ctx, tex } = canvasTex(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  const cx = 256, cy = 256, r = outerRadiusPx;

  // Soft contact shadow underneath plate
  ctx.fillStyle = 'rgba(16, 20, 28, 0.22)';
  ctx.beginPath();
  ctx.arc(cx + 6, cy + 12, r + 4, 0, Math.PI * 2);
  ctx.fill();

  // Matte warm-cream ceramic plate
  ctx.fillStyle = '#EFE9DD';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner recessed well line
  ctx.strokeStyle = '#C9BFA9';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r * innerRimFrac, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle rim highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, Math.PI * 1.1, Math.PI * 1.75);
  ctx.stroke();

  tex.needsUpdate = true;
  return tex;
}

// Left Tiny Plate & Right Huge Plate (strictly different surroundings)
const tinyPlate = cardMesh(makePlateTex(218, 0.68), 0.27, 0.27, { castShadow: false, depthWrite: false });
tinyPlate.renderOrder = 1;
tinyPlate.position.set(-0.38, 0.18, 0.004);
boardGroup.add(tinyPlate);

const hugePlate = cardMesh(makePlateTex(228, 0.72), 0.56, 0.56, { castShadow: false, depthWrite: false });
hugePlate.renderOrder = 1;
hugePlate.position.set(0.35, 0.18, 0.006);
boardGroup.add(hugePlate);

// Subtle Golden Choice Pulse Rings (Shot 2 left/right commit)
const pulseRingTex = radialTex('rgba(255, 196, 0, 0.85)', 'rgba(255, 196, 0, 0)', 256, [0.3, 1.0]);
const pulseRingMatL = new THREE.MeshBasicMaterial({ map: pulseRingTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const pulseRingL = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.40), pulseRingMatL);
pulseRingL.renderOrder = 2;
pulseRingL.position.set(-0.38, 0.18, 0.008);
boardGroup.add(pulseRingL);

const pulseRingMatR = new THREE.MeshBasicMaterial({ map: pulseRingTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const pulseRingR = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.40), pulseRingMatR);
pulseRingR.renderOrder = 2;
pulseRingR.position.set(0.35, 0.18, 0.008);
boardGroup.add(pulseRingR);

// Measuring Guideline (Shot 4 side-by-side proof)
const guideTex = (() => {
  const { ctx, tex } = canvasTex(512, 128);
  ctx.clearRect(0, 0, 512, 128);
  ctx.strokeStyle = '#FFC400';
  ctx.lineWidth = 6;
  ctx.setLineDash([16, 12]);
  ctx.beginPath(); ctx.moveTo(28, 22); ctx.lineTo(484, 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, 106); ctx.lineTo(484, 106); ctx.stroke();
  ctx.setLineDash([]);
  // Vertical end ticks
  ctx.strokeStyle = '#EFE9DD';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(28, 10); ctx.lineTo(28, 118);
  ctx.moveTo(484, 10); ctx.lineTo(484, 118);
  ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const guideCard = cardMesh(guideTex, 0.70, 0.32, { castShadow: false, depthWrite: false });
guideCard.renderOrder = 3;
guideCard.position.set(0.0, 0.18, 0.009);
guideCard.visible = false;
boardGroup.add(guideCard);

// SINGLE CANONICAL PIZZA ASSET — duplicated identically onto pizzaL and pizzaR!
const pizzaTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Soft drop shadow
  ctx.fillStyle = 'rgba(20, 16, 12, 0.20)';
  ctx.beginPath();
  ctx.moveTo(260, 444);
  ctx.lineTo(106, 126);
  ctx.quadraticCurveTo(260, 74, 414, 126);
  ctx.closePath();
  ctx.fill();

  // Golden melted cheese triangle
  ctx.fillStyle = '#FFC642';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 12;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 434);
  ctx.lineTo(102, 122);
  ctx.quadraticCurveTo(256, 72, 410, 122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crispy baked golden-brown crust arc across the top
  ctx.fillStyle = '#D9853B';
  ctx.beginPath();
  ctx.moveTo(96, 124);
  ctx.quadraticCurveTo(256, 62, 416, 124);
  ctx.lineTo(394, 164);
  ctx.quadraticCurveTo(256, 116, 118, 164);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Three crisp pepperoni slices + basil leaves
  for (const [px, py, pr] of [[215, 214, 34], [306, 206, 30], [254, 304, 32]]) {
    ctx.fillStyle = '#C44234';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E06052';
    ctx.beginPath();
    ctx.arc(px - 6, py - 6, pr * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4B8B4E';
  ctx.lineWidth = 4;
  for (const [bx, by, rot] of [[256, 232, 0.4], [198, 282, -0.5]]) {
    ctx.beginPath();
    ctx.ellipse(bx, by, 14, 7, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  tex.needsUpdate = true;
  return tex;
})();

const PIZZA_W = 0.24;
const PIZZA_H = 0.24;
const pizzaL = cardMesh(pizzaTex, PIZZA_W, PIZZA_H, { castShadow: false, depthWrite: false });
const pizzaR = cardMesh(pizzaTex, PIZZA_W, PIZZA_H, { castShadow: false, depthWrite: false });
pizzaL.renderOrder = 4;
pizzaR.renderOrder = 5;
boardGroup.add(pizzaL, pizzaR);

// Bright Overlap Trace Outline (proves 100% identical fit during Shot 4 freeze!)
const traceTex = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = '#FFF49C';
  ctx.shadowColor = '#FFC400';
  ctx.shadowBlur = 18;
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 434);
  ctx.lineTo(102, 122);
  ctx.quadraticCurveTo(256, 72, 410, 122);
  ctx.closePath();
  ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const traceCard = cardMesh(traceTex, PIZZA_W, PIZZA_H, { castShadow: false, depthWrite: false });
traceCard.renderOrder = 6;
traceCard.material.uniforms.emissive.value = 0.35;
traceCard.position.set(0, 0.18, 0.022);
traceCard.visible = false;
boardGroup.add(traceCard);

// Tiny Wooden Ruler (Shot 3 measurement tension)
const rulerTex = (() => {
  const { ctx, tex } = canvasTex(512, 160);
  ctx.clearRect(0, 0, 512, 160);
  ctx.fillStyle = '#E5BC74';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(16, 28, 480, 104, 12);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 16; i++) {
    const x = 40 + i * 27;
    const h = i % 4 === 0 ? 38 : i % 2 === 0 ? 26 : 16;
    ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, 28 + h); ctx.stroke();
  }
  ctx.fillStyle = '#2B2B2B';
  ctx.font = '900 28px "Nunito", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('12 CM', 256, 108);
  tex.needsUpdate = true;
  return tex;
})();
const rulerCard = cardMesh(rulerTex, 0.34, 0.11, { castShadow: false, depthWrite: false });
rulerCard.renderOrder = 7;
rulerCard.visible = false;
boardGroup.add(rulerCard);

// ---------------------------------------------------------------------------
// 1:1 Numeric Camera Sampling (scene.json)
// ---------------------------------------------------------------------------
function evalShotCamera(t) {
  const shots = SC.shots;
  let sh = shots[shots.length - 1];
  for (const s of shots) {
    if (t >= s.t0 && t < s.t1) { sh = s; break; }
  }
  const k0 = sh.keys[0];
  const k1 = sh.keys[sh.keys.length - 1];
  const u = smooth(seg(t, k0.t, k1.t));
  const pos = [0, 1, 2].map((i) => lerp(k0.pos[i], k1.pos[i], u));
  const tgt = [0, 1, 2].map((i) => lerp(k0.target[i], k1.target[i], u));
  const fov = lerp(k0.fov, k1.fov, u);
  const focus = lerp(k0.focus, k1.focus, u);
  const aper = lerp(k0.aper, k1.aper, u);

  // Subtle organic breathing motion (disabled during 1.5s frozen overlap proof!)
  const inFreeze = t >= EV.overlap_click && t <= EV.overlap_end;
  const breath = inFreeze ? 0.0 : 1.0;
  pos[0] += Math.sin(t * 1.4) * 0.004 * breath;
  pos[1] += Math.cos(t * 1.1) * 0.003 * breath;

  return { sh, pos, tgt, fov, focus, aper };
}

// ---------------------------------------------------------------------------
// UI Overlays: Frame-0 Hook, 3..2..1 Countdown Bar, Citation Card, Captions
// ---------------------------------------------------------------------------
const capsRoot = document.getElementById('caps');

const hookEl = document.createElement('div');
hookEl.className = 'hook';
hookEl.innerHTML = `<span class="l">WHICH <span class="k">PIZZA</span></span><span class="l">IS BIGGER?</span>`;
capsRoot.appendChild(hookEl);

const cbarEl = document.createElement('div');
cbarEl.className = 'cbar';
cbarEl.innerHTML = `<div class="cbar-fill"></div>`;
capsRoot.appendChild(cbarEl);
const cbarFill = cbarEl.querySelector('.cbar-fill');

const cbarNum = document.createElement('div');
cbarNum.className = 'cbar-num';
capsRoot.appendChild(cbarNum);

const rcardEl = document.createElement('div');
rcardEl.className = 'rcard';
rcardEl.innerHTML = `<span class="tag">OPTICAL ILLUSION</span>Ebbinghaus <span class="sub">· 1890s</span>`;
capsRoot.appendChild(rcardEl);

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

// Map spoken words from Whisper timestamps into caption word onsets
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
    const fallback = c.t0 + i * 0.12;
    sp._tOn = spanWords[i] ? Math.min(spanWords[i].t0, c.t1 - 0.15) : fallback;
  });
  el.style.display = 'none';
  capsRoot.appendChild(el);
  return { ...c, el, words };
});

function updateUI(t) {
  // Shot 1 Hook + Countdown Bar (fully visible at t = 0.00 and returns cleanly at t = 16.2..18.0 for loop!)
  const inHook = t < 2.20;
  const inEndLoop = t >= 16.20;
  if (inHook || inEndLoop) {
    hookEl.style.display = 'block';
    const op = inHook ? 1.0 : smooth(seg(t, 16.20, 16.55));
    hookEl.style.opacity = op.toFixed(3);
  } else {
    hookEl.style.display = 'none';
  }

  if (t < 2.20) {
    cbarEl.style.display = 'block';
    cbarNum.style.display = 'block';
    const rem = clamp(1 - t / 2.20, 0, 1);
    cbarFill.style.transform = `scaleX(${rem.toFixed(4)})`;
    const n = t < 0.73 ? 3 : t < 1.46 ? 2 : 1;
    cbarNum.textContent = `${n}...`;
  } else {
    cbarEl.style.display = 'none';
    cbarNum.style.display = 'none';
  }

  // Ebbinghaus 1890s Study Card (<= 2.0s during Shot 5 explanation)
  if (t >= 9.20 && t <= 11.15) {
    rcardEl.style.display = 'block';
    const fadeIn = smooth(seg(t, 9.20, 9.45));
    const fadeOut = 1 - smooth(seg(t, 10.90, 11.15));
    rcardEl.style.opacity = Math.min(fadeIn, fadeOut).toFixed(3);
  } else {
    rcardEl.style.display = 'none';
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

  // 1. 1:1 Numeric Camera + Lighting Preset
  const cam = evalShotCamera(t);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.tgt);
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  post.dof.focus = cam.focus;
  post.dof.aper = cam.aper;
  post.dof.maxCoc = 14;
  applyPreset(PRESET[cam.sh.light] || PRESET.NORMAL, cam.tgt, camera.position);

  // 2. Zico Stepped 12 fps Acting + Lip-Sync
  let zExpr = 'confident';
  let zBadge = '';
  let zTilt = 0;
  let zBob = Math.sin(ts * 3.5) * 3;
  let armL = { dx: -70, dy: -88 };
  let armR = { dx: 70, dy: -88 };
  let lookX = 0, lookY = 0;

  if (t < 2.20) {
    // Shot 1: Zico smiles & points left then right challenging viewer
    zExpr = 'confident';
    const ptRight = smooth(seg(ts, 1.0, 1.3));
    armL = { dx: lerp(-102, -62, ptRight), dy: lerp(-106, -68, ptRight) };
    armR = { dx: lerp(62, 102, ptRight), dy: lerp(-68, -106, ptRight) };
    lookX = lerp(-3, 3, ptRight);
    lookY = 3;
  } else if (t < 4.00) {
    // Shot 2: Zico holds up fingers ("Left... or right?")
    zExpr = 'confident';
    armL = { dx: -82, dy: -124 };
    armR = { dx: 82, dy: -124 };
    lookX = t < 2.85 ? -3 : t < 3.45 ? 3 : 0;
  } else if (t < 6.50) {
    // Shot 3: Zico squints, measures both, shocked!
    if (t < 5.35) {
      zExpr = 'thinking';
      zBadge = '?';
      lookX = t < 4.85 ? -4 : 4;
      lookY = 4;
      armL = { dx: -44, dy: -116 };
      armR = { dx: 72, dy: -88 };
    } else {
      zExpr = 'surprised';
      zBadge = '!';
      zTilt = Math.sin(ts * 22) * 0.04;
      armL = { dx: -86, dy: -138 };
      armR = { dx: 86, dy: -138 };
    }
  } else if (t < 9.00) {
    // Shot 4: Surprised/Excited at exact overlap reveal!
    zExpr = t < 7.35 ? 'surprised' : 'excited';
    zBadge = t >= 7.35 && t < 8.4 ? '!' : '';
    armL = { dx: -90, dy: -134 };
    armR = { dx: 90, dy: -134 };
    lookY = 4;
  } else if (t < 13.50) {
    // Shot 5: Explaining the surrounding comparison ("Your brain doesn't measure size...")
    zExpr = 'confident';
    const sway = Math.sin(ts * 4.2);
    armL = { dx: -92, dy: -98 + sway * 10 };
    armR = { dx: 92, dy: -98 - sway * 10 };
    lookX = sway * 2.5;
  } else if (t < 16.20) {
    // Shot 6: Teasing Zico Look direct to camera
    zExpr = 'curious';
    zBadge = '?';
    armL = { dx: -88, dy: -92 };
    armR = { dx: 88, dy: -92 };
  } else {
    // Shot 7: Raises hand pointing left → matches t = 0.00!
    zExpr = 'confident';
    const p = smooth(seg(ts, 16.20, 17.80));
    armL = { dx: lerp(-88, -102, p), dy: lerp(-92, -106, p) };
    armR = { dx: lerp(88, 62, p), dy: lerp(-92, -68, p) };
    lookX = lerp(0, -3, p);
    lookY = lerp(0, 3, p);
  }

  const blink = (ts % 3.4) > 3.24 ? 1 : 0;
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

  // 3. Plates, Identical Pizza Slices, Ruler & Overlap Reveal Choreography
  const platesOut = smooth(seg(t, 6.50, 6.90));
  const platesBack = smooth(seg(t, 9.10, 9.65));
  const plateSlide = platesOut * (1 - platesBack); // 0 = on table, 1 = slid off

  tinyPlate.position.set(-0.38 - plateSlide * 1.15, 0.18, 0.004);
  hugePlate.position.set(0.35 + plateSlide * 1.25, 0.18, 0.006);

  // Pizza positions:
  // 0.00..6.50: centered on their respective plates (-0.38, +0.35)
  // 6.50..7.35: slide side-by-side (-0.17, +0.17) above measuring guideline
  // 7.35..8.85: FROZEN 1.50s OVERLAPPED AT (0.0, 0.18) — zero scaling!
  // 8.85..9.50: return smoothly to (-0.38, +0.35) as plates return!
  let lx = -0.38, rx = 0.35;
  let ly = 0.18, ry = 0.18;
  if (t < 2.20) {
    // Opening bounce once
    const b = Math.sin(seg(t, 0.15, 0.65) * Math.PI) * 0.025;
    ly += b;
    ry += b;
  } else if (t >= 6.50 && t < 7.05) {
    const u = easeOutCubic(seg(t, 6.50, 7.00));
    lx = lerp(-0.38, -0.17, u);
    rx = lerp(0.35, 0.17, u);
  } else if (t >= 7.05 && t < 7.35) {
    const u = easeOutCubic(seg(t, 7.05, 7.35));
    lx = lerp(-0.17, 0.0, u);
    rx = lerp(0.17, 0.0, u);
  } else if (t >= 7.35 && t <= 8.85) {
    lx = 0.0;
    rx = 0.0;
  } else if (t > 8.85 && t < 9.50) {
    const u = easeOutCubic(seg(t, 8.85, 9.45));
    lx = lerp(0.0, -0.38, u);
    rx = lerp(0.0, 0.35, u);
  } else if (t >= 13.80 && t <= 14.35) {
    // Tiny bounce in Shot 6
    const b = Math.sin(seg(t, 13.80, 14.30) * Math.PI) * 0.022;
    ly += b;
    ry += b;
  }

  pizzaL.position.set(lx, ly, 0.012);
  pizzaR.position.set(rx, ry, 0.016);
  pizzaL.scale.set(1, 1, 1);
  pizzaR.scale.set(1, 1, 1);

  // Shot 2 Choice Pulse Rings
  pulseRingMatL.opacity = t >= 2.20 && t <= 2.85 ? 0.55 + 0.4 * Math.sin((t - 2.20) * 14) : 0;
  pulseRingMatR.opacity = t >= 2.85 && t <= 3.45 ? 0.55 + 0.4 * Math.sin((t - 2.85) * 14) : 0;

  // Shot 3 Ruler Animation
  if (t >= 4.00 && t < 6.50) {
    rulerCard.visible = true;
    const onRight = t >= 5.15;
    const rxPos = onRight ? 0.35 : -0.38;
    const snapIn = easeOutBack(seg(t, onRight ? 5.15 : 4.00, (onRight ? 5.15 : 4.00) + 0.22));
    rulerCard.position.set(rxPos, lerp(0.44, 0.05, snapIn), 0.026);
  } else {
    rulerCard.visible = false;
  }

  // Shot 4 Measuring Guideline & Bright Overlap Trace Ring
  guideCard.visible = t >= 6.75 && t <= 9.05;
  if (t >= 7.35 && t <= 8.85) {
    traceCard.visible = true;
    traceCard.material.uniforms.opacity.value = 0.72 + 0.28 * Math.sin((t - 7.35) * 10);
  } else {
    traceCard.visible = false;
  }

  // Render via lemo_post
  post.composer.render();
  updateUI(t);
};

window.render(0);
window.READY = true;
