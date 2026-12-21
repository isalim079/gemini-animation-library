// MindFable — "Count the F's in 5 Seconds (Brain Test)" · 985_22-dec-26_count_the_fs
// three.js r170 · 2D Lit Paper Diorama · 1080x1920 · 60 fps · 17.0 s seamless loop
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
await document.fonts.load('800 42px Nunito');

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
// Renderer & Post-Processing (NeutralToneMapping, 1080x1920, pixelRatio 1)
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
scene.fog = new THREE.FogExp2('#182030', 0.028);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Matte Paper Textures & Lit-Card Shader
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
  const r = mulberry32(985);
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
      gain: { value: 0.94 },
      rimCol: { value: new THREE.Color('#FFE6B8') },
      rimAmt: { value: 0.28 },
      rimDir: { value: new THREE.Vector2(-1, 0.35) }, // Warm key from left -> rim on left/top-left hair & hoodie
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
// Lighting Rig — Warm Key LEFT, Cool Fill RIGHT, Shadows RIGHT-DOWN, Rim on Hair/Hoodie
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xffffff, 1);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.0, near: 0.5, far: 20 });
scene.add(key, key.target);

const fill = new THREE.DirectionalLight(0xffffff, 0.5);
scene.add(fill, fill.target);

const rim = new THREE.DirectionalLight(0xffffff, 0.8);
scene.add(rim, rim.target);

const front = new THREE.DirectionalLight(0xffffff, 0.45);
scene.add(front, front.target);

// Warm practical desk lamp on screen-left (motivates warm key left + shadow right-down)
const lampLight = new THREE.PointLight('#FFD49A', 4.8, 0, 2);
lampLight.position.set(-1.15, 1.45, 0.25);
scene.add(lampLight);

// Idea / revelation light behind sentence card
const ideaLight = new THREE.PointLight('#FFC94D', 0.0, 0, 2);
ideaLight.position.set(0.0, 1.05, 0.35);
scene.add(ideaLight);

const PRESET = {
  NORMAL: {
    exp: 1.00, hemi: ['#FFF0D4', '#302A26', 0.92],
    key: ['#FFE2AE', 1.95, [-0.55, 0.85, 0.62]],   // Warm key LEFT -> shadows RIGHT-DOWN
    fill: ['#9EC2E8', 0.62, [0.78, 0.32, 0.55]],   // Cool fill RIGHT
    rim: ['#FFE0A3', 1.25, [-0.35, 0.70, -0.72]],  // Rim on hair/hoodie
    front: 0.50,
    fog: ['#202634', 0.025], bloom: [0.22, 0.50, 1.0], grade: [0.05, 1.03, 0.05, 0.22],
    card: ['#FFFDF8', 0.94], cardRim: ['#FFE2A8', 0.30], lamp: 5.0, idea: 0.0,
  },
  ANXIOUS: {
    exp: 0.93, hemi: ['#B6CBE0', '#1A202C', 0.78],
    key: ['#FFDCA4', 1.72, [-0.55, 0.85, 0.60]],
    fill: ['#88B4E6', 0.58, [0.80, 0.30, 0.55]],
    rim: ['#A8DCE0', 1.45, [-0.35, 0.65, -0.75]],
    front: 0.46,
    fog: ['#182130', 0.032], bloom: [0.26, 0.54, 1.0], grade: [0.08, 0.96, -0.02, 0.27],
    card: ['#F6F8FC', 0.92], cardRim: ['#A8DCE8', 0.36], lamp: 3.8, idea: 0.0,
  },
  HUSH: {
    exp: 0.82, hemi: ['#9BB4D0', '#141922', 0.62],
    key: ['#FFD8A0', 1.40, [-0.55, 0.85, 0.58]],
    fill: ['#76A2D4', 0.46, [0.80, 0.28, 0.55]],
    rim: ['#9BD2DE', 1.55, [-0.35, 0.65, -0.75]],
    front: 0.42,
    fog: ['#141B26', 0.036], bloom: [0.28, 0.56, 1.0], grade: [0.10, 0.92, -0.04, 0.32],
    card: ['#EDF2FA', 0.89], cardRim: ['#9ED8E8', 0.40], lamp: 2.6, idea: 0.0,
  },
  SHOCK: {
    exp: 1.06, hemi: ['#FFF4DC', '#2B221C', 0.96],
    key: ['#FFE4B0', 2.05, [-0.55, 0.85, 0.65]],
    fill: ['#9EC6EE', 0.64, [0.75, 0.35, 0.55]],
    rim: ['#FFE8AA', 1.35, [-0.30, 0.70, -0.75]],
    front: 0.52,
    fog: ['#24232A', 0.024], bloom: [0.14, 0.35, 1.15], grade: [0.06, 1.05, 0.06, 0.21],
    card: ['#FFFDF8', 0.94], cardRim: ['#FFE6A8', 0.24], lamp: 5.4, idea: 2.0,
  },
  REVELATION: {
    exp: 1.05, hemi: ['#FFF4DA', '#3C3022', 1.00],
    key: ['#FFDF9E', 2.15, [-0.50, 0.88, 0.65]],
    fill: ['#A8C8EC', 0.60, [0.76, 0.34, 0.55]],
    rim: ['#FFE8AA', 1.55, [-0.32, 0.68, -0.75]],
    front: 0.55,
    fog: ['#242220', 0.024], bloom: [0.30, 0.58, 1.0], grade: [0.06, 1.06, 0.09, 0.18],
    card: ['#FFFDF7', 0.96], cardRim: ['#FFE7A8', 0.36], lamp: 6.2, idea: 4.5,
  },
};

function lerpColorHex(cA, cB, k) {
  return new THREE.Color(cA).lerp(new THREE.Color(cB), k);
}

function blendPreset(a, b, k) {
  const mixVec = (u, v) => [lerp(u[0], v[0], k), lerp(u[1], v[1], k), lerp(u[2], v[2], k)];
  return {
    exp: lerp(a.exp, b.exp, k),
    hemi: [lerpColorHex(a.hemi[0], b.hemi[0], k), lerpColorHex(a.hemi[1], b.hemi[1], k), lerp(a.hemi[2], b.hemi[2], k)],
    key: [lerpColorHex(a.key[0], b.key[0], k), lerp(a.key[1], b.key[1], k), mixVec(a.key[2], b.key[2])],
    fill: [lerpColorHex(a.fill[0], b.fill[0], k), lerp(a.fill[1], b.fill[1], k), mixVec(a.fill[2], b.fill[2])],
    rim: [lerpColorHex(a.rim[0], b.rim[0], k), lerp(a.rim[1], b.rim[1], k), mixVec(a.rim[2], b.rim[2])],
    front: lerp(a.front, b.front, k),
    fog: [lerpColorHex(a.fog[0], b.fog[0], k), lerp(a.fog[1], b.fog[1], k)],
    bloom: [lerp(a.bloom[0], b.bloom[0], k), lerp(a.bloom[1], b.bloom[1], k), lerp(a.bloom[2], b.bloom[2], k)],
    grade: [0, 1, 2, 3].map((i) => lerp(a.grade[i], b.grade[i], k)),
    card: [lerpColorHex(a.card[0], b.card[0], k), lerp(a.card[1], b.card[1], k)],
    cardRim: [lerpColorHex(a.cardRim[0], b.cardRim[0], k), lerp(a.cardRim[1], b.cardRim[1], k)],
    lamp: lerp(a.lamp, b.lamp, k),
    idea: lerp(a.idea, b.idea, k),
  };
}

function applyPreset(p, anchor, camPos, flashAmt = 0) {
  renderer.toneMappingExposure = p.exp + flashAmt * 0.12;
  hemi.color.copy(p.hemi[0] instanceof THREE.Color ? p.hemi[0] : srgbHex(p.hemi[0]));
  hemi.groundColor.copy(p.hemi[1] instanceof THREE.Color ? p.hemi[1] : srgbHex(p.hemi[1]));
  hemi.intensity = p.hemi[2];
  for (const [L, spec] of [[key, p.key], [fill, p.fill], [rim, p.rim]]) {
    L.color.copy(spec[0] instanceof THREE.Color ? spec[0] : srgbHex(spec[0]));
    L.intensity = spec[1];
    const d = new THREE.Vector3(...spec[2]).normalize();
    L.target.position.set(...anchor);
    L.position.set(anchor[0] + d.x * 10, anchor[1] + d.y * 10, anchor[2] + d.z * 10);
  }
  front.intensity = p.front;
  front.target.position.set(...anchor);
  front.position.copy(camPos).sub(new THREE.Vector3(...anchor)).normalize().multiplyScalar(10).add(new THREE.Vector3(...anchor));
  scene.fog.color.copy(p.fog[0] instanceof THREE.Color ? p.fog[0] : srgbHex(p.fog[0]));
  scene.fog.density = p.fog[1];
  post.bloom.strength = p.bloom[0] + flashAmt * 0.07;
  post.bloom.radius = p.bloom[1];
  post.bloom.threshold = p.bloom[2];
  const u = post.vig.uniforms;
  u.contrast.value = p.grade[0];
  u.sat.value = p.grade[1];
  u.warm.value = p.grade[2];
  u.amt.value = p.grade[3];
  for (const m of cardMats) {
    m.uniforms.tint.value.copy(p.card[0] instanceof THREE.Color ? p.card[0] : srgbHex(p.card[0]));
    m.uniforms.gain.value = p.card[1];
    m.uniforms.rimCol.value.copy(p.cardRim[0] instanceof THREE.Color ? p.cardRim[0] : srgbHex(p.cardRim[0]));
    m.uniforms.rimAmt.value = p.cardRim[1];
  }
  lampLight.intensity = p.lamp;
  ideaLight.intensity = p.idea;
}

// ---------------------------------------------------------------------------
// Set: Cozy Study Desk Lit Paper Diorama (L2 wall/shelf + L3 desk/easel/characters)
// ---------------------------------------------------------------------------
const room = new THREE.Group();
scene.add(room);

// L2 Back Wall (matte slate #263043) + warm umber wainscoting (#3A2E24)
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.5), paperMat('#263043', 5));
backWall.position.set(0, 2.3, -1.45);
backWall.receiveShadow = true;
room.add(backWall);

const wainscot = new THREE.Mesh(new THREE.BoxGeometry(12, 0.82, 0.04), paperMat('#3A2E24', 3));
wainscot.position.set(0, 0.25, -1.42);
wainscot.receiveShadow = true;
room.add(wainscot);

// Cool window glow strip on far right wall (motivates cool fill right!)
const winFrame = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.55), paperMat('#182030', 1));
winFrame.position.set(1.22, 1.48, -1.42);
room.add(winFrame);
const winPane = new THREE.Mesh(
  new THREE.PlaneGeometry(0.82, 1.42),
  new THREE.MeshBasicMaterial({ color: '#4E6E9E' }),
);
winPane.position.set(1.22, 1.48, -1.41);
room.add(winPane);

// Paper Shelf on upper-left wall with matte paper books
const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.20), paperMat('#6E5846', 2));
shelf.position.set(-0.92, 1.56, -1.32);
shelf.castShadow = true;
room.add(shelf);
for (const [bx, bw, bh, col] of [
  [-1.12, 0.09, 0.22, '#C4553A'],
  [-1.00, 0.08, 0.26, '#2F9C95'],
  [-0.88, 0.10, 0.19, '#BFA98A'],
  [-0.74, 0.08, 0.23, '#4E6E9E'],
]) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.10), paperMat(col));
  b.position.set(bx, 1.58 + bh / 2, -1.32);
  b.castShadow = true;
  room.add(b);
}

// Warm Desk Lamp Silhouette on Screen-Left (motivates warm key from left!)
const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1.15, 8), paperMat('#3A2E24'));
lampStem.position.set(-1.12, 0.58, -0.30);
room.add(lampStem);
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.20, 20, 1, true), paperMat('#6E5846'));
lampShade.position.set(-1.02, 1.28, -0.20);
lampShade.rotation.z = -0.35;
room.add(lampShade);

// Oak Paper Desk Tabletop (receives cast shadows right-down + character contact shadows)
const tableTopMat = (() => {
  const { ctx, tex } = canvasTex(1024, 1024);
  ctx.fillStyle = '#5B4534';
  ctx.fillRect(0, 0, 1024, 1024);
  const r = mulberry32(42);
  for (let y = 0; y < 1024; y += 128) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '36,24,16' : '116,88,64'},${0.10 + r() * 0.10})`;
    ctx.fillRect(0, y, 1024, 128);
    ctx.fillStyle = 'rgba(22, 16, 12, 0.50)';
    ctx.fillRect(0, y, 1024, 4);
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0 });
})();
const tabletop = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.16, 4.4), tableTopMat);
tabletop.position.set(0, -0.08, 0.55);
tabletop.receiveShadow = true;
room.add(tabletop);

// Subtle drifting dust motes in the warm left key beam (deterministic)
const dustGroup = new THREE.Group();
scene.add(dustGroup);
const dustTex = radialTex('rgba(255, 238, 196, 0.85)', 'rgba(255, 238, 196, 0)', 64);
const dustMotes = [];
const rngDust = mulberry32(777);
for (let i = 0; i < 18; i++) {
  const mat = new THREE.MeshBasicMaterial({
    map: dustTex, transparent: true, opacity: 0.28 + rngDust() * 0.28,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const s = 0.014 + rngDust() * 0.016;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), mat);
  const base = {
    x: -0.95 + rngDust() * 1.9,
    y: 0.25 + rngDust() * 1.35,
    z: -0.5 + rngDust() * 0.9,
    ph: rngDust() * Math.PI * 2,
    sp: 0.35 + rngDust() * 0.45,
  };
  dustGroup.add(m);
  dustMotes.push({ m, base });
}

// ---------------------------------------------------------------------------
// Character Contact Shadows (under Zico & Leo on the tabletop)
// ---------------------------------------------------------------------------
const contactTex = radialTex('rgba(16, 18, 26, 0.58)', 'rgba(16, 18, 26, 0)', 128, [0.15, 1.0]);
function makeContactShadow(x, z, rx = 0.34, rz = 0.14) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(rx, rz),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.78, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x + 0.04, 0.003, z + 0.02); // Slightly shifted right-down from left key!
  room.add(m);
  return m;
}
const zicoShadow = makeContactShadow(-0.30, 0.08, 0.36, 0.14);
const leoShadow = makeContactShadow(0.30, 0.08, 0.36, 0.14);

// ---------------------------------------------------------------------------
// 2D Character Cards: Zico (chibi yellow hoodie, left) & Leo (red bomber, right)
// ---------------------------------------------------------------------------
const zicoC = canvasTex(1024, 1024);
const zicoCard = cardMesh(zicoC.tex, 0.76, 0.76, { pivotBottom: true, castShadow: true });
zicoCard.position.set(-0.30, 0.0, 0.08);
zicoCard.renderOrder = 4;
scene.add(zicoCard);

const leoC = canvasTex(1024, 1024);
const leoCard = cardMesh(leoC.tex, 0.76, 0.76, { pivotBottom: true, castShadow: true });
leoCard.position.set(0.30, 0.0, 0.08);
leoCard.renderOrder = 4;
scene.add(leoCard);

function drawZicoPose(state) {
  const g = zicoC.ctx;
  const zx = 512;
  const zy = 956;
  const zsc = 2.65;
  const bob = state.bob || 0;
  const tilt = state.headTilt || 0;
  g.clearRect(0, 0, 1024, 1024);
  window.MindFableZico.drawZico(g, {
    x: zx,
    y: zy,
    scale: zsc,
    backpack: true,
    ...state,
  });

  // Left-lit / right-shaded face crescent (matches warm key from screen-left)
  // Applied with multiply inside the head oval so #2B2B2B ink eyes/mouth stay crisp.
  g.save();
  g.translate(zx, zy + bob * zsc - 172 * zsc);
  g.rotate(tilt);
  g.scale(zsc, zsc);
  g.globalCompositeOperation = 'multiply';
  g.beginPath();
  g.ellipse(0, 0, 58.5, 46.5, 0, 0, Math.PI * 2);
  g.ellipse(-14, -4, 55.5, 45.5, 0, 0, Math.PI * 2);
  g.fillStyle = '#D8E0EE';
  g.fill('evenodd');
  g.restore();

  // Optional 1..4 counting fingers drawn over Zico's raised right hand during countdown
  if (state.countFingers > 0 && state.armR) {
    const nF = state.countFingers;
    g.save();
    g.translate(zx + state.armR.dx * zsc, zy + (bob + state.armR.dy) * zsc);
    g.scale(zsc, zsc);
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 4.0;
    g.lineJoin = 'round';
    g.beginPath();
    g.ellipse(0, 2, 13.5, 11.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    const spacing = nF >= 4 ? 6.6 : 7.8;
    const startX = nF === 1 ? -4.5 : -((nF - 1) * spacing) / 2;
    for (let fi = 0; fi < nF; fi++) {
      const fx = startX + fi * spacing;
      const fh = 19 + (fi === 1 || fi === 2 ? 2.5 : 0);
      g.beginPath();
      g.roundRect(fx - 3.1, -fh - 2, 6.2, fh, 3.1);
      g.fill();
      g.stroke();
    }
    if (nF === 1) {
      g.beginPath();
      g.ellipse(9, 0, 5.5, 4.2, -0.35, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  zicoC.tex.needsUpdate = true;
}

function drawLeoPose(state) {
  const g = leoC.ctx;
  g.clearRect(0, 0, 1024, 1024);
  window.MindFableLeo.drawLeo(g, {
    x: 512,
    y: 590, // Leo's feet extend to y + 130*scale -> 590 + 130*2.65 = 934.5 (aligned with Zico!)
    scale: 2.65,
    facing: -1, // Looking slightly left toward Zico / center
    showLegs: true,
    ...state,
  });
  leoC.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Sentence Card + Timer + Scoreboard (2D Lit Paper Card hung cleanly behind characters)
// "THE FILES OF A FARM" / "ARE FULL OF OLD FOOD."
// ---------------------------------------------------------------------------
const cardC = canvasTex(1400, 820);
const sentenceCard = cardMesh(cardC.tex, 0.88, 0.515, { pivotBottom: false, castShadow: true });
sentenceCard.position.set(0.0, 1.18, -0.16);
sentenceCard.renderOrder = 3;
scene.add(sentenceCard);

// Subtle hanging cords above the card (never blocking Zico or Leo!)
const cordMat = paperMat('#2B2B2B', 1);
for (const lx of [-0.32, 0.32]) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), cordMat);
  cord.position.set(lx, 2.02, -0.17);
  room.add(cord);
}

// Exact lines and character indices for the 6 F's:
// Line 0: "THE FILES OF A FARM"
//   index 4  = 'F' (FILES -> plain #1)
//   index 10..11 = 'OF' (1st OF -> hidden #5, 'F' at index 11)
//   index 15 = 'F' (FARM -> plain #2)
// Line 1: "ARE FULL OF OLD FOOD."
//   index 4  = 'F' (FULL -> plain #3)
//   index 9..10 = 'OF' (2nd OF -> hidden #6, 'F' at index 10)
//   index 16 = 'F' (FOOD -> plain #4)
const SENT_LINES = [
  'THE FILES OF A FARM',
  'ARE FULL OF OLD FOOD.',
];

function drawSentenceCard(opts) {
  const {
    timerText = '--',
    timerDim = true,
    timerUrgent = false,
    scoreText = '0',
    scoreColor = '#FFC400',
    scoreScale = 1.0,
    plainRevealed = 0,  // 0..4
    plainPop = [0, 0, 0, 0],
    of1Reveal = 0,      // 0..1
    of2Reveal = 0,      // 0..1
  } = opts;

  const ctx = cardC.ctx;
  const CW = 1400, CH = 820;
  ctx.clearRect(0, 0, CW, CH);

  // Drop shadow right-down (matches warm key from screen-left!)
  ctx.save();
  ctx.fillStyle = 'rgba(14, 18, 26, 0.36)';
  ctx.beginPath();
  ctx.roundRect(42, 40, CW - 66, CH - 64, 42);
  ctx.fill();
  ctx.restore();

  // Matte cream paper card with directional gradient shade (warm upper-left -> cooler lower-right)
  const bg = ctx.createLinearGradient(24, 20, CW - 30, CH - 24);
  bg.addColorStop(0.0, '#FFFBF0');
  bg.addColorStop(0.55, '#F2EBDC');
  bg.addColorStop(1.0, '#DFD5C0');

  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(24, 20, CW - 66, CH - 64, 42);
  ctx.fill();
  ctx.stroke();

  // Inner subtle paper margin rule
  ctx.strokeStyle = 'rgba(110, 88, 70, 0.24)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(48, 44, CW - 114, CH - 112, 28);
  ctx.stroke();

  // Subtle top header bar inside card: TIMER (left) + F-COUNT SCOREBOARD (right)
  // Timer pill (left)
  ctx.fillStyle = timerUrgent ? '#C4553A' : '#182030';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(84, 72, 310, 108, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C9CFD8';
  ctx.font = '900 28px Nunito, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TIMER', 114, 126);

  ctx.fillStyle = timerUrgent ? '#FFF1C9' : timerDim ? '#66718A' : '#FFC400';
  ctx.font = '900 62px Nunito, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(timerText, 366, 128);

  // Scoreboard pill (right)
  ctx.save();
  ctx.translate(1134, 126);
  ctx.scale(scoreScale, scoreScale);
  ctx.fillStyle = '#182030';
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-182, -54, 364, 108, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C9CFD8';
  ctx.font = '900 28px Nunito, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("F's FOUND", -152, 0);

  ctx.fillStyle = scoreColor;
  ctx.font = '900 66px Nunito, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(scoreText, 154, 2);
  ctx.restore();

  // Horizontal divider under header strip
  ctx.strokeStyle = 'rgba(43, 43, 43, 0.18)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(84, 212);
  ctx.lineTo(1316, 212);
  ctx.stroke();

  // Measure and draw the 2 sentence lines character-by-character so highlights lock onto exact letters!
  ctx.font = '900 94px Nunito, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const lineYs = [386, 566];
  const letterBoxes = []; // { lineIdx, charIdx, ch, x, y, w }

  for (let li = 0; li < SENT_LINES.length; li++) {
    const str = SENT_LINES[li];
    const totalW = ctx.measureText(str).width;
    let cx = (CW - 18) / 2 - totalW / 2;
    const cy = lineYs[li];
    for (let ci = 0; ci < str.length; ci++) {
      const ch = str[ci];
      const cw = ctx.measureText(ch).width;
      letterBoxes.push({ li, ci, ch, x: cx, y: cy, w: cw });
      cx += cw;
    }
  }

  const findBox = (li, ci) => letterBoxes.find((b) => b.li === li && b.ci === ci);

  // Timed Reveal Highlights (drawn behind letters)
  const plainTargets = [
    { li: 0, ci: 4, num: 1 },  // FILES
    { li: 0, ci: 15, num: 2 }, // FARM
    { li: 1, ci: 4, num: 3 },  // FULL
    { li: 1, ci: 16, num: 4 }, // FOOD
  ];

  for (let i = 0; i < plainTargets.length; i++) {
    if (i >= plainRevealed) continue;
    const b = findBox(plainTargets[i].li, plainTargets[i].ci);
    if (!b) continue;
    const pop = plainPop[i];
    const sc = lerp(0.5, 1.0, easeOutBack(pop));
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y);
    ctx.scale(sc, sc);
    // Warm gold highlight badge
    ctx.fillStyle = '#FFC400';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-b.w * 0.68, -62, b.w * 1.36, 120, 22);
    ctx.fill();
    ctx.stroke();
    // Small counter tag above letter
    ctx.fillStyle = '#182030';
    ctx.beginPath();
    ctx.arc(b.w * 0.56, -58, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFC400';
    ctx.font = '900 30px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(plainTargets[i].num), b.w * 0.56, -56);
    ctx.restore();
  }

  // Hidden OF #1 (5) and OF #2 (6) highlights — coral-red + gold burst!
  const ofTargets = [
    { li: 0, ciO: 10, ciF: 11, num: 5, rev: of1Reveal },
    { li: 1, ciO: 9, ciF: 10, num: 6, rev: of2Reveal },
  ];
  for (const ot of ofTargets) {
    if (ot.rev <= 0.01) continue;
    const bO = findBox(ot.li, ot.ciO);
    const bF = findBox(ot.li, ot.ciF);
    if (!bO || !bF) continue;
    const cx = (bO.x + bF.x + bF.w) / 2;
    const cy = bO.y;
    const ww = (bF.x + bF.w - bO.x) + 32;
    const sc = lerp(0.4, 1.0, easeOutBack(ot.rev));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    // Outer burst glow
    ctx.fillStyle = 'rgba(255, 196, 0, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-ww / 2 - 14, -76, ww + 28, 148, 32);
    ctx.fill();
    // Vibrant coral-red highlight box
    ctx.fillStyle = '#D93B3B';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(-ww / 2, -62, ww, 122, 24);
    ctx.fill();
    ctx.stroke();
    // Bold counter tag (#5 / #6)
    ctx.fillStyle = '#FFC400';
    ctx.strokeStyle = '#2B2B2B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(ww / 2 - 4, -60, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#182030';
    ctx.font = '900 34px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(ot.num), ww / 2 - 4, -58);
    ctx.restore();
  }

  // Draw crisp sentence letters on top of highlights
  ctx.font = '900 94px Nunito, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  for (const b of letterBoxes) {
    const isOf1 = of1Reveal > 0.1 && b.li === 0 && (b.ci === 10 || b.ci === 11);
    const isOf2 = of2Reveal > 0.1 && b.li === 1 && (b.ci === 9 || b.ci === 10);
    ctx.fillStyle = (isOf1 || isOf2) ? '#FFFFFF' : '#182030';
    ctx.fillText(b.ch, b.x, b.y);
  }

  ctx.restore();
  cardC.tex.needsUpdate = true;
}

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
  const rawU = seg(t, k0.t, k1.t);
  const u = sh.move === 'PUSH_SNAP' ? easeOutExpo(rawU) : smooth(rawU);
  const pos = [0, 1, 2].map((i) => lerp(k0.pos[i], k1.pos[i], u));
  const tgt = [0, 1, 2].map((i) => lerp(k0.target[i], k1.target[i], u));
  const fov = lerp(k0.fov, k1.fov, u);
  const focus = lerp(k0.focus, k1.focus, u);
  const aper = lerp(k0.aper, k1.aper, u);

  // Organic breath (attenuated cleanly at loop endpoints 0 and DUR)
  const loopFade = Math.min(seg(t, 0, 0.25), 1 - seg(t, DUR - 0.25, DUR));
  pos[0] += Math.sin(t * 1.35) * 0.004 * loopFade;
  pos[1] += Math.cos(t * 1.05) * 0.003 * loopFade;

  // Impact micro-shake on OF #1 thunk and OF #2 pop
  for (const imp of [EV.of1_thunk, EV.of2_pop]) {
    if (t >= imp && t < imp + 0.22) {
      const k = 1 - (t - imp) / 0.22;
      pos[0] += Math.sin((t - imp) * 90) * 0.012 * k * k;
      pos[1] += Math.cos((t - imp) * 77) * 0.010 * k * k;
    }
  }

  return { sh, pos, tgt, fov, focus, aper };
}

// ---------------------------------------------------------------------------
// Deterministic DOM Overlays (Hook, Countdown Bar, LOCKED?, Explain, Captions)
// ---------------------------------------------------------------------------
const capsRoot = document.getElementById('caps');

const hookEl = document.createElement('div');
hookEl.className = 'hook';
hookEl.innerHTML = `<span class="l">COUNT THE <span class="k">F's</span></span><span class="sub-pill">5-SECOND BRAIN TEST</span>`;
capsRoot.appendChild(hookEl);

const cbarEl = document.createElement('div');
cbarEl.className = 'cbar';
cbarEl.innerHTML = `<div class="cbar-fill"></div>`;
capsRoot.appendChild(cbarEl);
const cbarFill = cbarEl.querySelector('.cbar-fill');

const lockedEl = document.createElement('div');
lockedEl.className = 'locked-badge';
lockedEl.textContent = 'LOCKED?';
capsRoot.appendChild(lockedEl);

const explainEl = document.createElement('div');
explainEl.className = 'explain-card';
explainEl.innerHTML =
  `<span class="tag">WHY YOU MISSED THEM</span>` +
  `<span class="body">Your brain skips tiny words like <span class="hi">OF</span> — it reads meaning, not letters.</span>`;
capsRoot.appendChild(explainEl);

const askEl = document.createElement('div');
askEl.className = 'ask-banner';
askEl.innerHTML = `<span class="l">HOW MANY DID <span class="k">YOU</span> COUNT?</span>`;
capsRoot.appendChild(askEl);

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

const CAP_POS = {
  L01: 'cap-right',  // Leo on right: "Bet you miss one."
  L02: 'cap-left',   // Zico on left: "I never miss."
  L03: 'cap-left',   // Zico on left: "Four!"
  L04: 'cap-right',  // Leo on right: "Four. Easy."
  L05: 'cap-left',   // Zico on left: "See? Four."
  L06: 'cap-cu',     // Zico CU: "SIX?!" (above head)
  L07: 'cap-cu',     // Leo CU: "Those don't count." (above head)
  L08: 'cap-center', // Ending CTA: centered above both characters
};

const capEls = TL.captions.map((c) => {
  const el = document.createElement('div');
  const posCls = CAP_POS[c.id] || 'cap-center';
  el.className = `cap ${posCls}`;
  el.style.display = 'none';
  const tokens = parseTokens(c.text);
  const lineWords = TL.words[c.id] || [];
  // Wrap cleanly: side captions wrap at >2 words, center/CU wrap at >4 words
  const maxPerLine = (posCls === 'cap-left' || posCls === 'cap-right') ? 2 : 4;
  const mid = tokens.length > maxPerLine ? Math.ceil(tokens.length / 2) : tokens.length;
  const rows = tokens.length > maxPerLine ? [tokens.slice(0, mid), tokens.slice(mid)] : [tokens];
  const spans = [];
  let wi = 0;
  for (const row of rows) {
    const lineDiv = document.createElement('span');
    lineDiv.className = 'line';
    for (const tok of row) {
      const sp = document.createElement('span');
      sp.className = tok.isKey ? 'w k' : 'w';
      sp.textContent = tok.text;
      const wOnset = lineWords[wi]?.t0 ?? lerp(c.t0, c.t1 - 0.15, wi / Math.max(1, tokens.length));
      spans.push({ sp, onset: wOnset });
      lineDiv.appendChild(sp);
      lineDiv.appendChild(document.createTextNode(' '));
      wi++;
    }
    el.appendChild(lineDiv);
  }
  capsRoot.appendChild(el);
  return { c, el, spans };
});

// ---------------------------------------------------------------------------
// Main Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
let lastCardKey = '';
let lastZicoKey = '';
let lastLeoKey = '';

function rmsAt(arr, t) {
  const f = clamp(Math.floor(t * FPS), 0, arr.length - 1);
  return arr[f] || 0;
}

window.render = function render(tRaw) {
  const t = clamp(tRaw, 0, DUR);
  const t12 = step12(t);
  const loopBack = smooth(seg(t, EV.loop_ease, DUR));

  // 1. Camera
  const cam = evalShotCamera(t);
  camera.fov = cam.fov;
  camera.near = clamp(0.04 * cam.focus, 0.05, 0.5);
  camera.far = 60;
  camera.updateProjectionMatrix();
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.tgt);
  post.dof.focus = cam.focus;
  post.dof.aper = cam.aper;
  post.dof.maxCoc = 12;

  // 2. Lighting Presets (motivated emotional shifts)
  let preset = PRESET.NORMAL;
  if (t >= EV.countdown_start && t < EV.buzzer) {
    const k = smooth(seg(t, EV.countdown_start, EV.countdown_start + 0.8));
    preset = blendPreset(PRESET.NORMAL, PRESET.ANXIOUS, k);
  } else if (t >= EV.buzzer && t < EV.silence_start) {
    const k = smooth(seg(t, EV.buzzer, EV.buzzer + 0.5));
    preset = blendPreset(PRESET.ANXIOUS, PRESET.NORMAL, k);
  } else if (t >= EV.silence_start && t < EV.of1_thunk) {
    const k = smooth(seg(t, EV.silence_start, EV.silence_start + 0.35));
    preset = blendPreset(PRESET.NORMAL, PRESET.HUSH, k);
  } else if (t >= EV.of1_thunk && t < EV.leo_dry_cut) {
    const k = smooth(seg(t, EV.of1_thunk, EV.of1_thunk + 0.18));
    preset = blendPreset(PRESET.HUSH, PRESET.SHOCK, k);
  } else if (t >= EV.leo_dry_cut && t < EV.explain_start) {
    const k = smooth(seg(t, EV.leo_dry_cut, EV.leo_dry_cut + 0.45));
    preset = blendPreset(PRESET.SHOCK, PRESET.NORMAL, k);
  } else if (t >= EV.explain_start && t < EV.loop_ease) {
    const k = smooth(seg(t, EV.explain_start, EV.explain_start + 0.55));
    preset = blendPreset(PRESET.NORMAL, PRESET.REVELATION, k);
  } else if (t >= EV.loop_ease) {
    preset = blendPreset(PRESET.REVELATION, PRESET.NORMAL, loopBack);
  }

  // 2-frame SHOCK flash on OF #1 and OF #2
  const flash1 = Math.max(0, 1 - Math.abs(t - (EV.of1_thunk + 0.03)) / 0.08);
  const flash2 = Math.max(0, 1 - Math.abs(t - (EV.of2_pop + 0.03)) / 0.09);
  applyPreset(preset, [0, 0.85, 0], camera.position, Math.max(flash1, flash2));

  // 3. Dust motes
  for (const d of dustMotes) {
    d.m.position.set(
      d.base.x + Math.sin(t * d.base.sp + d.base.ph) * 0.06,
      d.base.y + Math.cos(t * d.base.sp * 0.7 + d.base.ph) * 0.05,
      d.base.z,
    );
  }

  // 4. Sentence Card state (Timer starts ONLY when counting starts; card zooms without cropping bodies!)
  let timerText = '--';
  let timerDim = true;
  let timerUrgent = false;
  if (t >= EV.countdown_start && t < EV.buzzer) {
    const rem = Math.ceil(Math.max(0.01, EV.buzzer - t));
    timerText = String(clamp(rem, 1, 5));
    timerDim = false;
    timerUrgent = rem <= 2;
  } else if (t >= EV.buzzer && t < EV.loop_ease) {
    timerText = '0';
    timerDim = false;
    timerUrgent = t < EV.commit_start + 0.5;
  } else {
    timerText = '--';
    timerDim = true;
  }

  // Zoom sentence card ONLY during counting & reveal (keeps Zico & Leo full body in frame!)
  let cardScale = 1.00;
  let cardY = 1.15;
  if (t >= EV.countdown_start && t < EV.buzzer) {
    const kIn = smooth(seg(t, EV.countdown_start, EV.countdown_start + 0.45));
    const kDrift = smooth(seg(t, EV.countdown_start + 0.45, EV.buzzer));
    cardScale = lerp(1.00, 1.10, kIn) + lerp(0.0, 0.05, kDrift);
    cardY = lerp(1.15, 1.16, kIn);
  } else if (t >= EV.buzzer && t < EV.reveal_start) {
    const kOut = smooth(seg(t, EV.buzzer, EV.buzzer + 0.35));
    cardScale = lerp(1.15, 1.00, kOut);
    cardY = lerp(1.16, 1.15, kOut);
  } else if (t >= EV.reveal_start && t < EV.shock_cut) {
    const kIn = smooth(seg(t, EV.reveal_start, EV.reveal_start + 0.30));
    const kTwist = smooth(seg(t, EV.of1_thunk, EV.of2_pop + 0.15));
    cardScale = lerp(1.00, 1.11, kIn) + lerp(0.0, 0.04, kTwist);
    cardY = lerp(1.15, 1.17, kIn);
  } else {
    cardScale = 1.00;
    cardY = 1.15;
  }
  sentenceCard.scale.set(cardScale, cardScale, 1);
  sentenceCard.position.set(0.0, cardY, -0.16);

  // Hide sentence card cleanly during CU shots (shock_cut .. explain_start) and centered WHY card (explain_start .. ask_start)
  const askStart = EV.ask_start ?? 18.302;
  let cardOp = 1.0;
  if (t >= EV.shock_cut && t < askStart + 0.18) {
    cardOp = smooth(seg(t, askStart - 0.08, askStart + 0.18));
  }
  sentenceCard.material.uniforms.opacity.value = cardOp;
  sentenceCard.visible = cardOp > 0.02;

  let plainRevealed = 0;
  const plainTimes = [EV.f1, EV.f2, EV.f3, EV.f4];
  const plainPop = plainTimes.map((ft) => (t >= ft && t < EV.loop_ease ? clamp((t - ft) / 0.22) : 0));
  if (t < EV.loop_ease) {
    for (const ft of plainTimes) if (t >= ft) plainRevealed++;
  }

  const of1Reveal = t >= EV.of1_thunk && t < EV.loop_ease ? clamp((t - EV.of1_thunk) / 0.24) : 0;
  const of2Reveal = t >= EV.of2_pop && t < EV.loop_ease ? clamp((t - EV.of2_pop) / 0.24) : 0;

  let scoreText = '0';
  let scoreColor = '#FFC400';
  let scoreScale = 1.0;
  if (t >= EV.of2_pop && t < EV.loop_ease) {
    scoreText = '6!';
    scoreColor = '#FF5A4E';
    scoreScale = lerp(1.26, 1.0, smooth(seg(t, EV.of2_pop, EV.of2_pop + 0.28)));
  } else if (t >= EV.of1_thunk && t < EV.of2_pop) {
    scoreText = '5';
    scoreColor = '#FF7A4E';
    scoreScale = lerp(1.22, 1.0, smooth(seg(t, EV.of1_thunk, EV.of1_thunk + 0.24)));
  } else if (plainRevealed > 0) {
    scoreText = String(plainRevealed);
    const lastPt = plainTimes[plainRevealed - 1];
    scoreScale = lerp(1.16, 1.0, smooth(seg(t, lastPt, lastPt + 0.18)));
  } else if (t >= EV.commit_start && t < EV.f1) {
    scoreText = '4?';
  } else if (t >= EV.buzzer && t < EV.commit_start) {
    scoreText = '?';
  }

  const cardKey = `${timerText}|${timerDim}|${timerUrgent}|${scoreText}|${scoreScale.toFixed(2)}|${plainRevealed}|${plainPop.map((v) => v.toFixed(2)).join(',')}|${of1Reveal.toFixed(2)}|${of2Reveal.toFixed(2)}`;
  if (cardKey !== lastCardKey) {
    drawSentenceCard({ timerText, timerDim, timerUrgent, scoreText, scoreColor, scoreScale, plainRevealed, plainPop, of1Reveal, of2Reveal });
    lastCardKey = cardKey;
  }

  // 5. Zico & Leo 12fps Pose-to-Pose Animation + Lip-Sync
  const zRms = rmsAt(TL.rms_zico, t12);
  const lRms = rmsAt(TL.rms_leo, t12);
  const zBlink = (Math.abs((t12 % 3.6) - 2.8) < 0.08) ? 1 : 0;
  const lBlink = (Math.abs(((t12 + 1.4) % 4.1) - 3.2) < 0.08) ? 1 : 0;
  const breathY = Math.sin(t * 2.1) * 0.008;

  // Zico state (reacts to Leo's "Bet you miss one." within 0.25s; eye sweep + finger counting during 5s!)
  let zExpr = 'confident';
  let zBadge = null;
  let zLookX = 2;
  let zLookY = -1;
  let zTilt = Math.sin(t12 * 1.5) * 0.03;
  let zArmL = { dx: -56, dy: -66 };
  let zArmR = { dx: 64, dy: -88 };
  let zCountFingers = 0;

  if (t >= 0.35 && t < 1.24) {
    // Zico reacts to Leo's taunt ("Bet you miss one."): glances right at Leo with amused challenge
    zExpr = 'curious';
    zLookX = 6;
    zLookY = 0;
    zTilt = 0.08;
    zArmL = { dx: -52, dy: -74 };
    zArmR = { dx: 66, dy: -102 };
  } else if (t >= 1.24 && t < EV.countdown_start) {
    // Zico fires back: "I never miss."
    zExpr = 'confident';
    zLookX = 4;
    zLookY = -1;
    zTilt = -0.04;
    zArmR = { dx: 70, dy: -116 };
  } else if (t >= EV.countdown_start && t < EV.buzzer) {
    // Active eye sweep across Line 1 then Line 2 + 1-2-3-4 finger counting!
    zExpr = 'thinking';
    const dt = t12 - EV.countdown_start;
    if (dt < 2.45) {
      zLookX = lerp(-5.0, 5.0, smooth(dt / 2.45));
      zLookY = -4.2;
    } else {
      zLookX = lerp(-5.0, 5.0, smooth(clamp((dt - 2.55) / 2.40)));
      zLookY = -2.2;
    }
    zCountFingers = dt < 0.65 ? 0 : dt < 1.85 ? 1 : dt < 3.05 ? 2 : dt < 4.15 ? 3 : 4;
    const tap = (zCountFingers > 0) ? Math.sin(dt * 12) * 3 : 0;
    zArmL = { dx: -48, dy: -74 };
    zArmR = { dx: 58, dy: -114 + tap };
  } else if (t >= EV.buzzer && t < EV.silence_start) {
    zExpr = 'happy';
    zLookX = 3;
    zArmR = { dx: 68, dy: -112 };
  } else if (t >= EV.silence_start && t < EV.of1_thunk) {
    zExpr = 'curious';
    zLookX = 1;
    zLookY = -3;
    zArmR = { dx: 56, dy: -82 };
  } else if (t >= EV.of1_thunk && t < EV.of2_pop) {
    // Separate OF #1 (5) reaction beat: Zico startled looking up at OF #1!
    zExpr = 'surprised';
    zBadge = null;
    zLookX = 2;
    zLookY = -4;
    zTilt = -0.05;
    zArmL = { dx: -62, dy: -102 };
    zArmR = { dx: 62, dy: -102 };
  } else if (t >= EV.of2_pop && t < EV.explain_start) {
    // Separate OF #2 (6!) shock beat: full arms up + '!' badge!
    zExpr = 'surprised';
    zBadge = '!';
    zTilt = -0.09;
    zArmL = { dx: -68, dy: -118 };
    zArmR = { dx: 68, dy: -118 };
  } else if (t >= EV.explain_start) {
    zExpr = 'happy';
    zLookX = 1;
    zArmR = { dx: 66, dy: -102 };
  }

  const zKey = `${zExpr}|${zBadge}|${zRms.toFixed(2)}|${zBlink}|${zLookX.toFixed(1)}|${zLookY.toFixed(1)}|${zTilt.toFixed(2)}|${zArmR.dy.toFixed(1)}|${zCountFingers}`;
  if (zKey !== lastZicoKey) {
    drawZicoPose({
      expr: zExpr,
      mouthOpen: zRms,
      blink: zBlink,
      badge: zBadge,
      lookX: zLookX,
      lookY: zLookY,
      headTilt: zTilt,
      armL: zArmL,
      armR: zArmR,
      countFingers: zCountFingers,
      bob: Math.sin(t12 * 3.0) * 3,
    });
    lastZicoKey = zKey;
  }
  const zReactHop = (t >= 0.36 && t < 0.66) ? Math.sin(seg(t, 0.36, 0.66) * Math.PI) * 0.024 : 0;
  const zOf1Hop = (t >= EV.of1_thunk && t < EV.of1_thunk + 0.24) ? Math.sin(seg(t, EV.of1_thunk, EV.of1_thunk + 0.24) * Math.PI) * 0.026 : 0;
  const zJump = (t >= EV.of2_pop && t < EV.of2_pop + 0.35) ? Math.sin(seg(t, EV.of2_pop, EV.of2_pop + 0.35) * Math.PI) * 0.055 : 0;
  zicoCard.position.set(-0.30, zJump + zOf1Hop + zReactHop + breathY, 0.08);
  zicoShadow.scale.set(1 - (zJump + zOf1Hop + zReactHop) * 2.2, 1 - (zJump + zOf1Hop + zReactHop) * 2.2, 1);

  // Leo state (eye sweep + finger counting during 5s; distinct OF 5 then OF 6 reaction!)
  let lExpr = 'smug';
  let lBrow = 0.75;
  let lArmsFolded = 0;
  let lLookX = -3;
  let lTilt = -4;
  let lSweat = 0;
  let lArmR = null;

  if (t >= 0.08 && t < 1.05) {
    // Leo taunting Zico: "Bet you miss one." with smug smirk & pointing hand toward Zico/card
    lExpr = 'smug';
    lBrow = 0.85;
    lLookX = -4;
    lTilt = -5;
    lArmR = { dx: 64, dy: 24 }; // screen-left hand gesturing toward Zico/card (flipped by facing=-1)
  } else if (t >= EV.countdown_start && t < EV.buzzer) {
    // Active eye sweep across Line 1 then Line 2 + 1-2-3-4 finger counting!
    lExpr = 'doubt';
    lBrow = 0.25;
    const dt = t12 - EV.countdown_start;
    // Note: Leo has facing=-1, so local +eyeLookX shifts eyes screen-LEFT and -eyeLookX shifts screen-RIGHT!
    if (dt < 2.45) {
      lLookX = lerp(4.5, -4.5, smooth(dt / 2.45));
    } else {
      lLookX = lerp(4.5, -4.5, smooth(clamp((dt - 2.55) / 2.40)));
    }
    const lCountFingers = dt < 0.85 ? 0 : dt < 2.05 ? 1 : dt < 3.25 ? 2 : dt < 4.30 ? 3 : 4;
    lArmR = lCountFingers > 0 ? { dx: 56, dy: 12, countFingers: lCountFingers } : null;
    lTilt = 0;
  } else if (t >= EV.buzzer && t < EV.silence_start) {
    lExpr = 'smug';
    lBrow = 0.8;
    lArmsFolded = 1;
    lTilt = -3;
  } else if (t >= EV.silence_start && t < EV.of1_thunk) {
    lExpr = 'doubt';
    lBrow = 0.4;
    lArmsFolded = 1;
    lTilt = 0;
  } else if (t >= EV.of1_thunk && t < EV.of2_pop) {
    // Separate OF #1 (5) reaction beat: Leo startled brow + mild sweat
    lExpr = 'doubt';
    lBrow = 0.9;
    lSweat = 0.35;
    lArmsFolded = 1;
    lTilt = 2;
  } else if (t >= EV.of2_pop && t < EV.leo_dry_cut) {
    // Separate OF #2 (6!) beat: stunned + full sweat
    lExpr = 'stunned';
    lSweat = 0.75;
    lTilt = 4;
  } else if (t >= EV.leo_dry_cut && t < EV.explain_start) {
    lExpr = 'deadpan';
    lArmsFolded = 1;
    lTilt = 3;
    lLookX = -1;
  } else if (t >= EV.explain_start) {
    lExpr = 'deadpan';
    lArmsFolded = 1;
    lTilt = 0;
  }

  const lKey = `${lExpr}|${lBrow}|${lArmsFolded}|${lRms.toFixed(2)}|${lBlink}|${lLookX.toFixed(1)}|${lSweat}|${lTilt}|${lArmR ? `${lArmR.dy}_${lArmR.countFingers || 0}` : 0}`;
  if (lKey !== lastLeoKey) {
    drawLeoPose({
      expression: lExpr,
      eyebrowRaise: lBrow,
      armsFolded: lArmsFolded,
      mouthOpen: lRms,
      blink: lBlink,
      eyeLookX: lLookX,
      headTilt: lTilt,
      sweat: lSweat,
      armR: lArmR,
    });
    lastLeoKey = lKey;
  }
  leoCard.position.set(0.30, -breathY * 0.8, 0.08);

  // 6. DOM Overlays (Deterministic)
  // Hook header: visible at t=0 through countdown & reveal, hides during explanation/ask, returns for loop
  let hookOp = 1.0;
  if (t >= EV.explain_start - 0.15 && t < EV.loop_ease) {
    hookOp = 1 - smooth(seg(t, EV.explain_start - 0.15, EV.explain_start + 0.10));
  } else if (t >= EV.loop_ease) {
    hookOp = loopBack;
  }
  hookEl.style.opacity = hookOp.toFixed(3);

  // Countdown bar: hidden during dialogue! Appears cleanly at countdown_start and hides cleanly at buzzer
  let cbarOp = 0;
  if (t >= EV.countdown_start && t < EV.buzzer) {
    const fin = smooth(seg(t, EV.countdown_start, EV.countdown_start + 0.14));
    cbarOp = fin;
    const fillFrac = 1.0 - seg(t, EV.countdown_start, EV.buzzer);
    cbarFill.style.transform = `scaleX(${clamp(fillFrac).toFixed(4)})`;
  }
  cbarEl.style.opacity = cbarOp.toFixed(3);

  // LOCKED? buzzer badge: clean open band below card, fades completely before "Four!" starts
  if (t >= EV.buzzer && t < EV.commit_start - 0.02) {
    const popIn = easeOutBack(seg(t, EV.buzzer, EV.buzzer + 0.14));
    const fadeOut = 1 - smooth(seg(t, EV.commit_start - 0.14, EV.commit_start - 0.02));
    lockedEl.style.opacity = fadeOut.toFixed(3);
    lockedEl.style.transform = `translateX(-50%) scale(${lerp(0.6, 1.0, popIn).toFixed(3)})`;
  } else {
    lockedEl.style.opacity = '0';
  }

  // Cognitive explanation card (explain_start .. askStart) — big & centered in safe area
  if (t >= EV.explain_start && t < askStart + 0.12) {
    const fin = smooth(seg(t, EV.explain_start, EV.explain_start + 0.16));
    const fout = 1 - smooth(seg(t, askStart - 0.12, askStart + 0.10));
    explainEl.style.opacity = (fin * fout).toFixed(3);
  } else {
    explainEl.style.opacity = '0';
  }

  // HOW MANY DID YOU COUNT? banner (askStart .. loop_ease)
  if (t >= askStart && t < EV.loop_ease + 0.14) {
    const fin = smooth(seg(t, askStart, askStart + 0.16));
    const fout = 1 - smooth(seg(t, EV.loop_ease - 0.04, EV.loop_ease + 0.12));
    askEl.style.opacity = (fin * fout).toFixed(3);
  } else {
    askEl.style.opacity = '0';
  }

  // Spoken Captions (word pop on spoken onset, zero tags!)
  for (const item of capEls) {
    const active = t >= item.c.t0 && t <= item.c.t1;
    item.el.style.display = active ? 'block' : 'none';
    if (!active) continue;
    for (const { sp, onset } of item.spans) {
      const dt = t - onset;
      if (dt < 0) {
        sp.style.opacity = '0.28';
        sp.style.transform = 'scale(0.88)';
      } else {
        const k = clamp(dt / 0.14);
        const sc = k < 0.6 ? lerp(0.86, 1.06, k / 0.6) : lerp(1.06, 1.0, (k - 0.6) / 0.4);
        sp.style.opacity = '1';
        sp.style.transform = `scale(${sc.toFixed(3)})`;
      }
    }
  }

  post.composer.render();
};

// ---------------------------------------------------------------------------
// Cover Renderer: window.renderCover(t) — Bold "I COUNTED 4." Thumbnail
// ---------------------------------------------------------------------------
window.renderCover = function renderCover() {
  // Render crisp Frame-0 composition with clean 4-count intrigue
  window.render(0.0);
  hookEl.style.opacity = '1';
  cbarEl.style.opacity = '0';
  lockedEl.style.opacity = '0';
  explainEl.style.opacity = '0';
  askEl.style.opacity = '0';
  for (const item of capEls) item.el.style.display = 'none';

  // Draw Zico smiling confidently & pointing up at the card, Leo smirking
  drawZicoPose({ expr: 'confident', mouthOpen: 0.2, armL: { dx: -56, dy: -66 }, armR: { dx: 64, dy: -116 }, lookX: 2 });
  drawLeoPose({ expression: 'smug', eyebrowRaise: 0.85, armsFolded: 1, eyeLookX: -2 });
  drawSentenceCard({ timerText: '5', timerDim: false, scoreText: '4?', scoreColor: '#FFC400', plainRevealed: 0, plainPop: [0, 0, 0, 0] });
  post.composer.render();

  const coverBanner = document.createElement('div');
  coverBanner.style.cssText =
    'position:absolute;left:40px;width:1000px;top:880px;text-align:center;' +
    'font-family:Nunito,sans-serif;font-weight:900;font-size:104px;line-height:110px;' +
    'color:#FFFFFF;-webkit-text-stroke:16px #151820;paint-order:stroke fill;' +
    'text-shadow:0 12px 32px rgba(10,12,18,0.68);letter-spacing:-1px;';
  coverBanner.innerHTML = 'I COUNTED <span style="color:#FFC400">4.</span>';
  capsRoot.appendChild(coverBanner);
};

window.READY = true;
