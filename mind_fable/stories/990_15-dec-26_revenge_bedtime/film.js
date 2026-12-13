// MindFable — "Why You Stay Up Late When You're Tired" (Revenge Bedtime Procrastination v2 FINAL)
// three.js r170 · 2D Lit Paper Diorama on multiplane camera · 1080x1920 · 60 fps · 24.50 s exact seamless loop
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
scene.background = srgbHex('#0E1626');
scene.fog = new THREE.FogExp2('#0E1626', 0.018);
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
  const r = mulberry32(990);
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
// Lighting Rig & Presets (Jar Gold, Night Room, Dawn Room, Kitchen Grey, Kitchen Dark)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x0e1626, 0.9);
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
const front = new THREE.DirectionalLight(0xffffff, 0.58);
scene.add(front, front.target);

const PRESET = {
  JAR_GOLD: {
    exp: 1.02, hemi: ['#FFF1C9', '#0E1626', 0.85],
    key: ['#FFD982', 1.95, [0.35, 0.85, 0.65]], fill: ['#5B708C', 0.48, [-0.70, 0.35, 0.55]],
    rim: ['#FFE6B8', 1.45, [-0.30, 0.65, -0.75]], front: 0.58,
    fog: ['#0E1626', 0.018], bloom: [0.28, 0.52, 0.95], grade: [0.06, 1.04, 0.06, 0.24],
    card: ['#FFFDF7', 0.95], cardRim: ['#FFE6B8', 0.34],
  },
  NIGHT_ROOM: {
    exp: 0.96, hemi: ['#9BB4CE', '#0E1626', 0.78],
    key: ['#B8D4F4', 1.65, [-0.35, 0.75, 0.68]], fill: ['#6D89AA', 0.52, [0.70, 0.35, 0.60]],
    rim: ['#8ED4EC', 1.25, [-0.20, 0.65, -0.75]], front: 0.56,
    fog: ['#0E1626', 0.022], bloom: [0.22, 0.52, 0.95], grade: [0.07, 1.00, -0.02, 0.28],
    card: ['#F8FBFF', 0.94], cardRim: ['#A4DCE6', 0.30],
  },
  DAWN_ROOM: {
    exp: 0.98, hemi: ['#C2CBD8', '#263043', 0.88],
    key: ['#D4DCE8', 1.75, [-0.50, 0.85, 0.58]], fill: ['#8A98AA', 0.52, [0.70, 0.35, 0.55]],
    rim: ['#C9CFD8', 1.15, [-0.20, 0.65, -0.75]], front: 0.56,
    fog: ['#263043', 0.020], bloom: [0.18, 0.48, 0.98], grade: [0.06, 0.92, -0.03, 0.26],
    card: ['#F6F8FA', 0.94], cardRim: ['#DCE3EC', 0.24],
  },
  KITCHEN_GREY: {
    exp: 1.00, hemi: ['#D0D6DC', '#4F5760', 0.94],
    key: ['#E6EBEF', 1.85, [-0.55, 0.85, 0.58]], fill: ['#A6B0B8', 0.58, [0.70, 0.35, 0.55]],
    rim: ['#DCE2E8', 1.10, [0.25, 0.65, -0.75]], front: 0.58,
    fog: ['#9AA3AD', 0.015], bloom: [0.15, 0.45, 1.00], grade: [0.05, 0.90, -0.03, 0.20],
    card: ['#F8FAFC', 0.95], cardRim: ['#E2E7EC', 0.22],
  },
  KITCHEN_DARK: {
    exp: 0.82, hemi: ['#9AA3AD', '#282E36', 0.72],
    key: ['#C2CBD4', 1.45, [-0.40, 0.85, 0.60]], fill: ['#6D7680', 0.42, [0.70, 0.35, 0.55]],
    rim: ['#F4B400', 1.25, [0.25, 0.65, -0.75]], front: 0.50,
    fog: ['#3A424C', 0.024], bloom: [0.20, 0.50, 0.96], grade: [0.08, 0.94, 0.0, 0.32],
    card: ['#E6ECF2', 0.92], cardRim: ['#FFE6B8', 0.28],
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
}

// ---------------------------------------------------------------------------
// GROUP 1: JAR HOOK & LOOP SET (S1_jar 0.0-2.4s & S10_loop 22.8-24.5s)
// ---------------------------------------------------------------------------
const jarGroup = new THREE.Group();
scene.add(jarGroup);

// Dark navy void + warm golden radial aura behind jar
const jarVoid = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 8),
  new THREE.MeshBasicMaterial({ color: srgbHex('#0E1626') })
);
jarVoid.position.set(0, 0.8, -1.8);
const jarGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(1.8, 1.8),
  new THREE.MeshBasicMaterial({
    map: radialTex('rgba(244, 180, 0, 0.42)', 'rgba(244, 180, 0, 0.0)', 256, [0.08, 1.0]),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  })
);
jarGlow.position.set(0, 0.68, -0.4);
const jarDesk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 1.2), paperMat('#1A2233', 2, 0.92));
jarDesk.position.set(0, 0.24, 0.0);
jarDesk.receiveShadow = true;
jarGroup.add(jarVoid, jarGlow, jarDesk);

// Dynamic 2D canvas jar + 24 coins + 3 stealing hands + Zico protective hand
const jarC = canvasTex(1024, 1024);
const jarCard = cardMesh(jarC.tex, 1.18, 1.18, { pivotBottom: true, castShadow: true });
jarCard.position.set(0, 0.26, 0.02);
jarGroup.add(jarCard);

function drawJarScene(coinCount, hands, zicoSlam, spinAngle) {
  const g = jarC.ctx;
  g.clearRect(0, 0, 1024, 1024);

  const jx = 512, jy = 860, jw = 340, jh = 440;
  // Soft shadow on desk
  g.fillStyle = 'rgba(8, 12, 20, 0.45)';
  g.beginPath(); g.ellipse(jx, jy + 18, 185, 22, 0, 0, Math.PI * 2); g.fill();

  // Jar glass back interior
  g.fillStyle = 'rgba(255, 241, 201, 0.09)';
  g.beginPath(); g.roundRect(jx - jw / 2, jy - jh, jw, jh, 46); g.fill();

  // 24 gold coins stacked inside jar (6 rows x 4 columns)
  for (let i = 0; i < coinCount; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = jx - 102 + col * 68 + ((row % 2) ? 6 : -6);
    const cy = jy - 34 - row * 38;
    const isTopSpin = i === coinCount - 1 && spinAngle !== 0;
    const rx = isTopSpin ? Math.max(8, Math.abs(Math.cos(spinAngle)) * 30) : 30;
    // Coin body
    g.fillStyle = '#F4B400';
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 4.5;
    g.beginPath(); g.ellipse(cx, cy, rx, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // Coin rim & highlight
    g.fillStyle = '#FFE28A';
    g.beginPath(); g.ellipse(cx, cy - 3, rx * 0.62, 6, 0, 0, Math.PI * 2); g.fill();
  }

  // Jar glass front outline & rim highlight
  g.strokeStyle = '#9AA3B5';
  g.lineWidth = 10;
  g.beginPath(); g.roundRect(jx - jw / 2, jy - jh, jw, jh, 46); g.stroke();
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(jx - jw / 2, jy - jh, jw, jh, 46); g.stroke();

  // Jar mouth rim
  g.fillStyle = '#C9CFD8';
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(jx - 134, jy - jh - 32, 268, 38, 12); g.fill(); g.stroke();

  // Paper label "YOUR DAY"
  g.fillStyle = '#EFE9DD';
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(jx - 118, jy - 190, 236, 92, 12); g.fill(); g.stroke();
  g.fillStyle = '#2B2B2B';
  g.font = '900 40px "Nunito", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('YOUR DAY', jx, jy - 144);

  // Three stealing hands entering from edges (work shirt, boss suit, plain hand)
  for (const h of hands) {
    if (h.prog <= 0.01) continue;
    const reach = Math.sin(h.prog * Math.PI);
    const sx = h.side < 0 ? -40 : 1064;
    const tx = jx + h.tx;
    const hx = lerp(sx, tx, reach);
    const hy = lerp(h.sy, jy - jh - 10 + h.ty, reach);
    g.save();
    g.lineCap = 'round';
    // Sleeve
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 62;
    g.beginPath(); g.moveTo(sx, h.sy); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = h.sleeve;
    g.lineWidth = 50;
    g.beginPath(); g.moveTo(sx, h.sy); g.lineTo(hx, hy); g.stroke();
    // Cuff
    if (h.cuff) {
      g.fillStyle = '#FFFFFF';
      g.strokeStyle = '#2B2B2B';
      g.lineWidth = 4;
      g.beginPath(); g.arc(hx, hy, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    // Hand grabbing coins
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(hx, hy, 34, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    if (h.prog > 0.45) {
      g.fillStyle = '#F4B400';
      g.beginPath(); g.arc(hx + (h.side < 0 ? -12 : 12), hy + 8, 14, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }

  // Zico's small yellow-hoodie hand slamming over jar mouth at 2.0s
  if (zicoSlam > 0.01) {
    const sy = lerp(60, jy - jh - 24, easeOutCubic(zicoSlam));
    g.save();
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 56;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(220, -20); g.lineTo(jx - 30, sy); g.stroke();
    g.strokeStyle = '#F4B400';
    g.lineWidth = 44;
    g.beginPath(); g.moveTo(220, -20); g.lineTo(jx - 30, sy); g.stroke();
    // White mitten palm pressed flat over lid
    g.fillStyle = '#FFFFFF';
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 6;
    g.beginPath(); g.roundRect(jx - 132, sy - 22, 264, 44, 22); g.fill(); g.stroke();
    g.restore();
  }
  jarC.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// GROUP 2: BEDROOM NIGHT / DAWN SET (S2_room..S7_alarm 2.4-16.0s)
// ---------------------------------------------------------------------------
const roomGroup = new THREE.Group();
scene.add(roomGroup);

// L2 Bedroom Wall + Window with Venetian Blinds + Closed Door (NO wall clock!)
const roomWallC = canvasTex(1024, 1200);
const roomWallCard = cardMesh(roomWallC.tex, 4.4, 5.2, { castShadow: false, depthWrite: true });
roomWallCard.position.set(0, 1.35, -1.60);
roomGroup.add(roomWallCard);

function drawRoomWall(isDawn) {
  const g = roomWallC.ctx;
  g.fillStyle = isDawn ? '#384354' : '#0E1626';
  g.fillRect(0, 0, 1024, 1200);
  // Baseboard
  g.fillStyle = isDawn ? '#263043' : '#162033';
  g.fillRect(0, 1040, 1024, 160);
  // Closed door left
  g.fillStyle = isDawn ? '#465266' : '#182236';
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 6;
  g.beginPath(); g.roundRect(44, 430, 210, 610, 6); g.fill(); g.stroke();
  g.fillStyle = '#9AA3B5';
  g.beginPath(); g.arc(220, 740, 10, 0, Math.PI * 2); g.fill();
  // Window with blinds center-left
  g.fillStyle = isDawn ? '#C9CFD8' : '#121C2E';
  g.fillRect(310, 320, 360, 320);
  g.strokeStyle = '#2B2B2B';
  g.lineWidth = 8;
  g.strokeRect(310, 320, 360, 320);
  for (let y = 340; y < 630; y += 34) {
    g.fillStyle = isDawn ? '#66718A' : '#1E2A40';
    g.fillRect(316, y, 348, 16);
  }
  roomWallC.tex.needsUpdate = true;
}

// Room Floor
const roomFloor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 6), paperMat('#161F30', 4, 0.94));
roomFloor.position.set(0, -0.07, 0);
roomFloor.receiveShadow = true;
roomGroup.add(roomFloor);

// Zico's Neatly Made Bed (center) + Desk with Closed Laptop (left) + Leo's Bed (right)
const deskTex = (() => {
  const { ctx, tex } = canvasTex(320, 260);
  ctx.clearRect(0, 0, 320, 260);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 6;
  ctx.fillStyle = '#3A2E24';
  ctx.beginPath(); ctx.roundRect(24, 110, 272, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillRect(46, 136, 22, 118); ctx.strokeRect(46, 136, 22, 118);
  ctx.fillRect(252, 136, 22, 118); ctx.strokeRect(252, 136, 22, 118);
  // Closed laptop
  ctx.fillStyle = '#66718A';
  ctx.beginPath(); ctx.roundRect(96, 94, 128, 18, 4); ctx.fill(); ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const deskCard = cardMesh(deskTex, 0.85, 0.68, { pivotBottom: true, castShadow: true });
deskCard.position.set(-1.12, 0.0, -0.82);
roomGroup.add(deskCard);

// Zico's Made Bed (always crisp and untouched)
const madeBedTex = (() => {
  const { ctx, tex } = canvasTex(512, 320);
  ctx.clearRect(0, 0, 512, 320);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  // Headboard
  ctx.fillStyle = '#3A2E24';
  ctx.beginPath(); ctx.roundRect(26, 56, 36, 240, 8); ctx.fill(); ctx.stroke();
  // Mattress + crisp folded blue duvet + fluffy pillow
  ctx.fillStyle = '#EFE9DD';
  ctx.beginPath(); ctx.roundRect(62, 132, 420, 110, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3B4760';
  ctx.beginPath(); ctx.roundRect(148, 126, 338, 118, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(66, 96, 92, 44, 16); ctx.fill(); ctx.stroke();
  // Bed legs
  ctx.fillStyle = '#3A2E24';
  ctx.fillRect(68, 242, 24, 54); ctx.strokeRect(68, 242, 24, 54);
  ctx.fillRect(444, 242, 24, 54); ctx.strokeRect(444, 242, 24, 54);
  tex.needsUpdate = true;
  return tex;
})();
const madeBedCard = cardMesh(madeBedTex, 1.38, 0.86, { pivotBottom: true, castShadow: true });
madeBedCard.position.set(-0.22, 0.0, -0.58);
roomGroup.add(madeBedCard);

// Leo's Bed (right side, used in S2..S6)
const leoBedTex = (() => {
  const { ctx, tex } = canvasTex(440, 320);
  ctx.clearRect(0, 0, 440, 320);
  ctx.strokeStyle = '#2B2B2B';
  ctx.lineWidth = 7;
  ctx.fillStyle = '#3A2E24';
  ctx.beginPath(); ctx.roundRect(368, 56, 36, 240, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#263043';
  ctx.beginPath(); ctx.roundRect(28, 126, 342, 118, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9AA3B5';
  ctx.beginPath(); ctx.roundRect(272, 94, 88, 42, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A2E24';
  ctx.fillRect(42, 242, 24, 54); ctx.strokeRect(42, 242, 24, 54);
  ctx.fillRect(342, 242, 24, 54); ctx.strokeRect(342, 242, 24, 54);
  tex.needsUpdate = true;
  return tex;
})();
const leoBedCard = cardMesh(leoBedTex, 1.18, 0.86, { pivotBottom: true, castShadow: true });
leoBedCard.position.set(0.76, 0.0, -0.22);
roomGroup.add(leoBedCard);

// Zico in Room (floor against made bed / flat on back / sideways on backpack / motionless zombie)
const zicoRoomC = canvasTex(1024, 1024);
const zicoRoomCard = cardMesh(zicoRoomC.tex, 0.96, 0.96, { pivotBottom: true, castShadow: true });
zicoRoomCard.position.set(-0.26, 0.0, 0.14);
zicoRoomCard.renderOrder = 5;
roomGroup.add(zicoRoomCard);

function drawZicoRoom(mode, opts = {}) {
  const g = zicoRoomC.ctx;
  g.clearRect(0, 0, 1024, 1024);
  const { phoneCol = '#9FD8FF', eyeBags = 0, flatHair = 0, mouthOpen = 0, blink = 0, kick = 0, giggle = 0 } = opts;

  if (mode === 'floor_scroll') {
    // Seated on floor against made bed, knees up, lanyard on, phone glowing in hands
    window.MindFableZico.drawZico(g, {
      x: 512, y: 950, scale: 2.85, backpack: false,
      expr: 'happy', mouthOpen, blink, lookX: 4, lookY: 6,
      armL: { dx: 34, dy: -94 }, armR: { dx: 64, dy: -94 },
    });
    // Work lanyard strap over white tee
    g.save();
    g.strokeStyle = '#2B2B2B'; g.lineWidth = 4; g.fillStyle = '#2F9C95';
    g.beginPath(); g.moveTo(476, 595); g.lineTo(512, 680); g.lineTo(548, 595); g.stroke();
    g.fillStyle = '#EFE9DD'; g.fillRect(496, 678, 32, 42); g.strokeRect(496, 678, 32, 42);
    // Glowing phone
    g.fillStyle = '#151820'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(620, 626, 46, 78, 8); g.fill(); g.stroke();
    g.fillStyle = phoneCol; g.fillRect(626, 634, 34, 62);
    g.restore();
  } else if (mode === 'flat_back') {
    // Flat on back on floor, phone held above face, small kicking feet
    g.save();
    g.translate(512, 830);
    g.rotate(-Math.PI * 0.46);
    window.MindFableZico.drawZico(g, {
      x: 0, y: 120, scale: 2.75, backpack: false,
      expr: giggle ? 'excited' : 'happy', mouthOpen: Math.max(mouthOpen, giggle ? 0.4 : 0),
      blink, lookX: 0, lookY: -4,
      armL: { dx: -20, dy: -220 }, armR: { dx: 20, dy: -220 },
      bob: Math.sin(kick * 14) * 4,
    });
    g.restore();
    // Phone glowing above face
    g.save();
    g.fillStyle = '#151820'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(380, 560, 74, 42, 8); g.fill(); g.stroke();
    g.fillStyle = phoneCol; g.fillRect(386, 566, 62, 30);
    g.restore();
  } else if (mode === 'side_pillow') {
    // Lying sideways with head on navy backpack pillow, red eye bags, phone tilted toward camera
    g.save();
    g.fillStyle = '#2A3F6F'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 8;
    g.beginPath(); g.roundRect(220, 780, 170, 110, 26); g.fill(); g.stroke();
    g.translate(480, 810);
    g.rotate(-Math.PI * 0.42);
    window.MindFableZico.drawZico(g, {
      x: 0, y: 110, scale: 2.80, backpack: false,
      expr: 'curious', mouthOpen, blink, lookX: 6, lookY: 0,
      armL: { dx: 56, dy: -110 }, armR: { dx: 70, dy: -110 },
    });
    g.restore();
    if (eyeBags > 0) {
      g.strokeStyle = '#E53935'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.arc(365, 650, 14, 0.2, Math.PI - 0.2); g.stroke();
      g.beginPath(); g.arc(365, 705, 14, 0.2, Math.PI - 0.2); g.stroke();
    }
    // Phone in hand
    g.fillStyle = '#151820'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(620, 720, 54, 88, 10); g.fill(); g.stroke();
    g.fillStyle = phoneCol; g.fillRect(626, 728, 42, 72);
  } else if (mode === 'zombie') {
    // S7 Dawn: sitting upright motionless, zombie stare, hair flattened one side, lanyard still on
    window.MindFableZico.drawZico(g, {
      x: 512, y: 950, scale: 2.85, backpack: false,
      expr: 'surprised', mouthOpen: 0, blink: 0, lookX: 0, lookY: 0,
      armL: { dx: -56, dy: -56 }, armR: { dx: 56, dy: -56 },
    });
    // Flat hair patch + red eye bags + deadpan straight line mouth
    g.save();
    if (flatHair) {
      g.fillStyle = '#38261E'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 5;
      g.beginPath(); g.roundRect(350, 345, 140, 44, 14); g.fill(); g.stroke();
    }
    g.strokeStyle = '#E53935'; g.lineWidth = 5;
    g.beginPath(); g.arc(448, 495, 22, 0.2, Math.PI - 0.2); g.stroke();
    g.beginPath(); g.arc(576, 495, 22, 0.2, Math.PI - 0.2); g.stroke();
    g.restore();
  }
  zicoRoomC.tex.needsUpdate = true;
}

// Leo in Room (bed side stare / propped elbow / blanket hood sitting / CU glowing / floor face-plant)
const leoRoomC = canvasTex(1024, 1024);
const leoRoomCard = cardMesh(leoRoomC.tex, 0.96, 0.96, { pivotBottom: true, castShadow: true });
leoRoomCard.position.set(0.76, 0.18, 0.04);
leoRoomCard.renderOrder = 5;
roomGroup.add(leoRoomCard);

function drawLeoRoom(mode, opts = {}) {
  const g = leoRoomC.ctx;
  g.clearRect(0, 0, 1024, 1024);
  const { mouthOpen = 0, eyebrowRaise = 0, blink = 0, eyeBags = 0, headNod = 0 } = opts;

  if (mode === 'bed_side') {
    window.MindFableLeo.drawLeo(g, {
      x: 512, y: 610, scale: 2.75, facing: -1,
      expression: 'deadpan', eyebrowRaise, mouthOpen, blink, showLegs: false,
    });
  } else if (mode === 'blanket_hood') {
    // Blanket hood over Leo's shoulders + eye bags
    window.MindFableLeo.drawLeo(g, {
      x: 512, y: 610, scale: 2.75, facing: -1,
      expression: headNod > 0.5 ? 'deadpan' : 'smug',
      eyebrowRaise, mouthOpen, blink: headNod > 0.5 ? 1 : blink,
      headTilt: headNod * 18, showLegs: false,
    });
    g.save();
    g.strokeStyle = '#2B2B2B'; g.lineWidth = 6; g.fillStyle = '#3B4760';
    g.beginPath(); g.roundRect(350, 590, 324, 240, 26); g.fill(); g.stroke();
    if (eyeBags) {
      g.strokeStyle = '#E53935'; g.lineWidth = 4.5;
      g.beginPath(); g.arc(452, 512, 18, 0.2, Math.PI - 0.2); g.stroke();
      g.beginPath(); g.arc(572, 512, 18, 0.2, Math.PI - 0.2); g.stroke();
    }
    g.restore();
  } else if (mode === 'floor_groan') {
    // Leo rolled out of bed, face-planted on floor, blanket draped over back
    g.save();
    g.fillStyle = '#3B4760'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 8;
    g.beginPath(); g.roundRect(220, 740, 440, 130, 38); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.ellipse(240, 810, 84, 62, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#2D2420';
    g.beginPath(); g.arc(210, 790, 56, Math.PI * 0.6, Math.PI * 1.9); g.fill(); g.stroke();
    g.restore();
  }
  leoRoomC.tex.needsUpdate = true;
}

// Phone Insert Card (10.60 - 11.20 s): HOW TO SLEEP FAST -> thumb scrolls past to cat video!
const insertC = canvasTex(720, 1120);
const insertCard = cardMesh(insertC.tex, 0.56, 0.87, { castShadow: false, depthWrite: false });
insertCard.position.set(0.0, 0.80, 0.20);
insertCard.renderOrder = 10;
insertCard.visible = false;
roomGroup.add(insertCard);

function drawPhoneInsert(p) {
  const g = insertC.ctx;
  g.clearRect(0, 0, 720, 1120);
  // Phone bezel
  g.fillStyle = '#10141C';
  g.strokeStyle = '#66718A';
  g.lineWidth = 10;
  g.beginPath(); g.roundRect(40, 40, 640, 1040, 48); g.fill(); g.stroke();
  // Inner screen clip
  g.save();
  g.beginPath(); g.roundRect(68, 86, 584, 948, 28); g.clip();
  const scrollY = easeOutCubic(seg(p, 0.35, 0.90)) * -640;

  // Card 1: HOW TO SLEEP FAST
  g.fillStyle = '#182030';
  g.fillRect(68, 86 + scrollY, 584, 560);
  g.fillStyle = '#F4B400';
  g.font = '900 54px "Nunito", sans-serif';
  g.textAlign = 'center';
  g.fillText('HOW TO', 360, 290 + scrollY);
  g.fillStyle = '#FFFFFF';
  g.font = '900 66px "Nunito", sans-serif';
  g.fillText('SLEEP FAST', 360, 370 + scrollY);

  // Card 2: Cat video below
  g.fillStyle = '#2F9C95';
  g.fillRect(68, 670 + scrollY, 584, 720);
  // Cartoon cat face
  g.fillStyle = '#EFE9DD'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 8;
  g.beginPath(); g.arc(360, 1010 + scrollY, 120, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(260, 930 + scrollY); g.lineTo(250, 840 + scrollY); g.lineTo(330, 895 + scrollY); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(460, 930 + scrollY); g.lineTo(470, 840 + scrollY); g.lineTo(390, 895 + scrollY); g.fill(); g.stroke();
  g.fillStyle = '#2B2B2B';
  g.beginPath(); g.arc(315, 995 + scrollY, 14, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(405, 995 + scrollY, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#FFFFFF'; g.font = '900 40px "Nunito", sans-serif';
  g.fillText('FUNNY CATS #47', 360, 1210 + scrollY);
  g.restore();

  // Animated thumb swiping up
  const ty = lerp(840, 480, easeOutCubic(seg(p, 0.25, 0.88)));
  g.fillStyle = '#FFFFFF'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 7;
  g.beginPath(); g.ellipse(540, ty, 44, 62, -0.35, 0, Math.PI * 2); g.fill(); g.stroke();
  insertC.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// GROUP 3: FLAT GREY MORNING KITCHEN (S8_kitchen & S9_stamp 16.0-22.8s)
// ---------------------------------------------------------------------------
const kitchenGroup = new THREE.Group();
scene.add(kitchenGroup);

const kitchenWallTex = (() => {
  const { ctx, tex } = canvasTex(1024, 1200);
  // Flat grey morning #9AA3AD
  ctx.fillStyle = '#9AA3AD';
  ctx.fillRect(0, 0, 1024, 1200);
  // Left window (grey overcast morning)
  ctx.fillStyle = '#DCE2E8';
  ctx.fillRect(40, 280, 260, 360);
  ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 8; ctx.strokeRect(40, 280, 260, 360);
  // Kitchen counter + kettle
  ctx.fillStyle = '#66718A';
  ctx.fillRect(340, 740, 684, 240);
  ctx.strokeRect(340, 740, 684, 240);
  // Kettle
  ctx.fillStyle = '#C9CFD8';
  ctx.beginPath(); ctx.roundRect(780, 640, 110, 100, 16); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(890, 685, 24, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const kitchenWallCard = cardMesh(kitchenWallTex, 4.4, 5.2, { castShadow: false, depthWrite: true });
kitchenWallCard.position.set(0, 1.35, -1.60);
kitchenGroup.add(kitchenWallCard);

const kitchenFloor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 6), paperMat('#66718A', 3, 0.94));
kitchenFloor.position.set(0, -0.07, 0);
kitchenFloor.receiveShadow = true;
kitchenGroup.add(kitchenFloor);

// Zico & Leo in Kitchen
const zicoKitC = canvasTex(1024, 1024);
const zicoKitCard = cardMesh(zicoKitC.tex, 0.96, 0.96, { pivotBottom: true, castShadow: true });
zicoKitCard.position.set(-0.44, 0.12, 0.0);
zicoKitCard.renderOrder = 4;
const leoKitC = canvasTex(1024, 1024);
const leoKitCard = cardMesh(leoKitC.tex, 0.96, 0.96, { pivotBottom: true, castShadow: true });
leoKitCard.position.set(0.44, 0.12, 0.0);
leoKitCard.renderOrder = 4;
kitchenGroup.add(zicoKitCard, leoKitCard);

function drawKitchenChars(t, leoHeadLift, milkDrip, spoonBob, mouthZico, mouthLeo, blinkZico) {
  // Zico: spoon mid-air, slow blink, lanyard still on, proud deadpan at end
  const zg = zicoKitC.ctx;
  zg.clearRect(0, 0, 1024, 1024);
  window.MindFableZico.drawZico(zg, {
    x: 512, y: 940, scale: 2.85, backpack: false,
    expr: 'confident', mouthOpen: mouthZico, blink: blinkZico,
    armL: { dx: -56, dy: -66 }, armR: { dx: 74, dy: -124 + spoonBob },
  });
  // Lanyard + spoon in right hand
  zg.save();
  zg.strokeStyle = '#2B2B2B'; zg.lineWidth = 4; zg.fillStyle = '#2F9C95';
  zg.beginPath(); zg.moveTo(476, 585); zg.lineTo(512, 670); zg.lineTo(548, 585); zg.stroke();
  zg.fillStyle = '#EFE9DD'; zg.fillRect(496, 668, 32, 42); zg.strokeRect(496, 668, 32, 42);
  // Spoon
  zg.strokeStyle = '#2B2B2B'; zg.lineWidth = 6;
  zg.beginPath(); zg.moveTo(724, 595 + spoonBob); zg.lineTo(758, 515 + spoonBob); zg.stroke();
  zg.fillStyle = '#C9CFD8';
  zg.beginPath(); zg.ellipse(762, 505 + spoonBob, 14, 9, -0.5, 0, Math.PI * 2); zg.fill(); zg.stroke();
  zg.restore();
  zicoKitC.tex.needsUpdate = true;

  // Leo: face-down in cereal bowl (16.0-17.2s) then lifts head slow with milk drips + cornflake stuck
  const lg = leoKitC.ctx;
  lg.clearRect(0, 0, 1024, 1024);
  const headYOff = lerp(195, 0, easeOutCubic(leoHeadLift));
  const tilt = lerp(24, 0, easeOutCubic(leoHeadLift));
  window.MindFableLeo.drawLeo(lg, {
    x: 512, y: 590 + headYOff * 0.45, scale: 2.85, facing: 1,
    expression: 'deadpan', mouthOpen: mouthLeo, headTilt: tilt, showLegs: false,
  });
  if (leoHeadLift > 0.25) {
    // Milk drips & cornflake stuck on Leo's forehead!
    lg.save();
    lg.fillStyle = '#F4B400'; lg.strokeStyle = '#2B2B2B'; lg.lineWidth = 4;
    lg.beginPath(); lg.ellipse(475, 420 + headYOff * 0.45, 16, 11, 0.3, 0, Math.PI * 2); lg.fill(); lg.stroke();
    lg.fillStyle = '#FFFFFF';
    lg.beginPath(); lg.ellipse(545, 435 + milkDrip * 36 + headYOff * 0.45, 6, 11, 0, 0, Math.PI * 2); lg.fill(); lg.stroke();
    lg.restore();
  }
  leoKitC.tex.needsUpdate = true;
}

// Kitchen Table + Two Cereal Bowls
const kitTable = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.50), paperMat('#C9CFD8', 2, 0.90));
kitTable.position.set(0, 0.40, 0.20);
const kitEdge = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.035, 0.52), paperMat('#66718A', 2, 0.92));
kitEdge.position.set(0, 0.365, 0.20);
const bowlTex = (() => {
  const { ctx, tex } = canvasTex(180, 120);
  ctx.clearRect(0, 0, 180, 120);
  ctx.fillStyle = '#EFE9DD'; ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(90, 42, 64, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  tex.needsUpdate = true;
  return tex;
})();
const bowlL = cardMesh(bowlTex, 0.24, 0.16, { pivotBottom: true, castShadow: true });
bowlL.position.set(-0.34, 0.43, 0.26); bowlL.renderOrder = 6;
const bowlR = cardMesh(bowlTex, 0.24, 0.16, { pivotBottom: true, castShadow: true });
bowlR.position.set(0.42, 0.43, 0.26); bowlR.renderOrder = 6;
kitchenGroup.add(kitTable, kitEdge, bowlL, bowlR);

// ---------------------------------------------------------------------------
// 1:1 Numeric Camera Sampling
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
  // Hard cuts inside S6_esc2 when delta t is 0.01s
  const u = (k1.t - k0.t) < 0.05 ? 0 : (sh.move === 'PUSH_SNAP' && k0 === ks[0] ? easeOutExpo(rawU) : smooth(rawU));

  const pos = [0, 1, 2].map((i) => lerp(k0.p[i], k1.p[i], u));
  const tgt = [0, 1, 2].map((i) => lerp(k0.l[i], k1.l[i], u));
  const fov = lerp(k0.f, k1.f, u);
  let focus = Math.hypot(pos[0] - tgt[0], pos[1] - tgt[1], pos[2] - tgt[2]);
  if (t >= EV.phone_insert_in && t < EV.phone_insert_out) focus = pos[2] - 0.20;
  const aper = (t >= EV.phone_insert_in && t < EV.phone_insert_out) ? 62 : (sh.aper || 52);

  // Stamp impact 2px shake (21.00 - 21.15 s)
  if (t >= EV.stamp_hit && t < EV.stamp_hit + 0.16) {
    const k = 1 - seg(t, EV.stamp_hit, EV.stamp_hit + 0.16);
    pos[0] += Math.sin(t * 95) * 0.012 * k;
    pos[1] += Math.cos(t * 82) * 0.012 * k;
  }

  return { sh, shIdx, pos, tgt, fov, focus, aper };
}

// ---------------------------------------------------------------------------
// UI Overlays & Captions
// ---------------------------------------------------------------------------
const hookEl = document.getElementById('hook');
const chipEl = document.getElementById('chip');
const chipTimeEl = document.getElementById('chipTime');
const chipSleepEl = document.getElementById('chipSleep');
const chipFillEl = document.getElementById('chipFill');
const stampWrapEl = document.getElementById('stampWrap');
const ctaEl = document.getElementById('ctaBanner');
const smearEl = document.getElementById('smearFx');
const redFlashEl = document.getElementById('redFlash');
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

function fmtClock(minsFromMidnight) {
  // minsFromMidnight can be negative (before midnight: -13 = 11:47 PM)
  const m = ((Math.round(minsFromMidnight) % 1440) + 1440) % 1440;
  const hh24 = Math.floor(m / 60);
  const mm = m % 60;
  const ampm = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return `${hh12}:${String(mm).padStart(2, '0')} ${ampm}`;
}
function fmtRemain(minsLeft) {
  const m = Math.max(0, Math.round(minsLeft));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

function updateUI(t) {
  // Hook text ONLY during Shot 1 (0.00 - 2.40s) — never on Shot 10 loop shot
  if (t < 2.40) {
    hookEl.style.display = 'block';
    hookEl.style.opacity = (1 - smooth(seg(t, 2.25, 2.40))).toFixed(3);
  } else {
    hookEl.style.display = 'none';
  }

  // Top-center Chip (2.40 - 16.00 s)
  if (t >= 2.40 && t < 16.00) {
    chipEl.style.display = 'block';
    let minsFromMid = -13; // 11:47 PM
    if (t >= 5.20 && t < 5.70) {
      minsFromMid = lerp(-13, 31, smooth(seg(t, 5.20, 5.70)));
    } else if (t >= 5.70 && t < 8.50) {
      minsFromMid = 31; // 12:31 AM
    } else if (t >= 8.50 && t < 9.00) {
      minsFromMid = lerp(31, 118, smooth(seg(t, 8.50, 9.00)));
    } else if (t >= 9.00 && t < 14.20) {
      minsFromMid = 118; // 1:58 AM
    } else if (t >= 14.20) {
      minsFromMid = 360; // 6:00 AM
    }
    const minsLeft = Math.max(0, 360 - minsFromMid);
    const frac = clamp(minsLeft / 373, 0, 1);
    const isRed = minsLeft < 270; // snaps red crossing 4:30 (270 mins)
    chipEl.className = isRed ? 'chip red' : 'chip';
    chipTimeEl.textContent = fmtClock(minsFromMid);
    chipSleepEl.textContent = `SLEEP LEFT ${fmtRemain(minsLeft)}`;
    chipFillEl.style.transform = `scaleX(${frac.toFixed(3)})`;
    chipEl.style.opacity = (t >= 10.60 && t < 11.20) ? '0' : '1';
  } else {
    chipEl.style.display = 'none';
  }

  // Smear & 1-frame red alarm flash
  const inSmear = (t >= 5.20 && t < 5.70) || (t >= 8.50 && t < 9.00) || (t >= 22.80 && t < 23.40);
  smearEl.style.display = inSmear ? 'block' : 'none';
  redFlashEl.style.display = (t >= 14.20 && t < 14.24) ? 'block' : 'none';

  // Shot 9 Term Stamp (21.00 - 22.80 s): squash 130% -> 100% over 0.15s
  if (t >= EV.stamp_hit && t < EV.loop_whip) {
    stampWrapEl.style.display = 'block';
    const sp = seg(t, EV.stamp_hit, EV.stamp_hit + 0.15);
    const sc = lerp(1.30, 1.00, easeOutCubic(sp));
    stampWrapEl.style.transform = `scale(${sc.toFixed(3)})`;
    stampWrapEl.style.opacity = (1 - smooth(seg(t, 22.62, 22.80))).toFixed(3);
  } else {
    stampWrapEl.style.display = 'none';
  }

  // CTA Banner (21.90 - 24.40 s)
  if (t >= EV.cta_in && t < 24.40) {
    ctaEl.style.display = 'block';
    const fi = smooth(seg(t, EV.cta_in, EV.cta_in + 0.25));
    const fo = 1 - smooth(seg(t, 24.15, 24.38));
    ctaEl.style.opacity = Math.min(fi, fo).toFixed(3);
  } else {
    ctaEl.style.display = 'none';
  }

  // Dialogue Captions
  for (const c of capEls) {
    if (t < c.t0 - 0.03 || t > c.t1 + 0.05 || (t >= EV.phone_insert_in && t < EV.phone_insert_out)) {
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

  // 1. Toggle active set cleanly
  const isJar = t < 2.40 || t >= 22.80;
  const isRoom = t >= 2.40 && t < 16.00;
  const isKitchen = t >= 16.00 && t < 22.80;
  jarGroup.visible = isJar;
  roomGroup.visible = isRoom;
  kitchenGroup.visible = isKitchen;

  // 2. Camera & Light
  const cam = evalShotCamera(t);
  camera.position.set(...cam.pos);
  camera.lookAt(...cam.tgt);
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  post.dof.focus = cam.focus;
  post.dof.aper = cam.aper;
  post.dof.maxCoc = 14;

  const prevLight = cam.shIdx > 0 ? SC.shots[cam.shIdx - 1].light : cam.sh.light;
  const blendK = (cam.sh.id === 'S7_alarm' || cam.sh.id === 'S8_kitchen' || cam.sh.id === 'S9_stamp' || cam.sh.id === 'S10_loop' || cam.sh.id === 'S2_room')
    ? 1.0
    : smooth(seg(t, cam.sh.t0, cam.sh.t0 + 0.35));
  applyPresetBlend(PRESET[prevLight] || PRESET.JAR_GOLD, PRESET[cam.sh.light] || PRESET.JAR_GOLD, blendK, cam.tgt, camera.position);

  // 3. Animate active set
  if (isJar) {
    if (t < 2.40) {
      let coins = 24;
      if (t >= 0.70) coins = 18;
      if (t >= 1.20) coins = 12;
      if (t >= 1.70) coins = 6;
      const hands = [
        { side: -1, sy: 440, tx: -50, ty: 10, sleeve: '#5B708C', cuff: true, prog: seg(ts, 0.35, 0.85) }, // work shirt
        { side:  1, sy: 340, tx:  45, ty:  0, sleeve: '#1E2533', cuff: true, prog: seg(ts, 0.85, 1.35) }, // boss suit
        { side: -1, sy: 560, tx: -10, ty: 20, sleeve: '#6E5846', cuff: false, prog: seg(ts, 1.35, 1.85) }, // plain hand
      ];
      const zicoSlam = seg(ts, 1.92, 2.10);
      const spin = t >= 1.95 ? ts * 18 : 0;
      drawJarScene(coins, hands, zicoSlam, spin);
    } else {
      // Loop shot (22.80 - 24.50): 24 coins restored, hands gone, seam match at 24.50 == 0.00!
      drawJarScene(24, [], 0, 0);
    }
  } else if (isRoom) {
    const isDawn = t >= 14.20;
    drawRoomWall(isDawn);
    insertCard.visible = t >= EV.phone_insert_in && t < EV.phone_insert_out;
    if (insertCard.visible) {
      drawPhoneInsert(seg(t, EV.phone_insert_in, EV.phone_insert_out));
    }

    const catCols = ['#8AD8FF', '#FFE28A', '#A8DCCF', '#FF99B4'];
    const pCol = t >= 5.70 && t < 10.60 ? catCols[Math.floor(ts * 6) % catCols.length] : '#9FD8FF';
    const blinkZ = (ts % 3.5) > 3.35 ? 1 : 0;

    if (t < 5.45) {
      drawZicoRoom('floor_scroll', { phoneCol: pCol, mouthOpen: mouthZico, blink: blinkZ });
      const eb = t >= 4.20 ? smooth(seg(ts, 4.20, 4.45)) : 0;
      drawLeoRoom('bed_side', { mouthOpen: mouthLeo, eyebrowRaise: eb, blink: (ts % 4.0) > 3.85 ? 1 : 0 });
      leoRoomCard.position.set(0.76, 0.18, 0.04);
    } else if (t < 8.75) {
      drawZicoRoom('flat_back', { phoneCol: pCol, mouthOpen: mouthZico, blink: blinkZ, kick: ts, giggle: t >= 5.8 && t < 7.0 });
      drawLeoRoom('bed_side', { mouthOpen: mouthLeo, eyebrowRaise: 0.4, blink: (ts % 4.0) > 3.85 ? 1 : 0 });
      leoRoomCard.position.set(0.76, 0.18, 0.04);
    } else if (t < 14.20) {
      drawZicoRoom('side_pillow', { phoneCol: pCol, eyeBags: 1, mouthOpen: mouthZico, blink: blinkZ });
      const headNod = t >= 13.75 ? smooth(seg(ts, 13.75, 14.10)) : 0;
      drawLeoRoom('blanket_hood', { mouthOpen: mouthLeo, eyeBags: 1, headNod, eyebrowRaise: t >= 12.60 && t < 13.60 ? 0.5 : 0 });
      leoRoomCard.position.set(0.70, 0.24, 0.04);
    } else {
      // S7_alarm (14.20 - 16.00): Zico motionless zombie stare, Leo jolts & face-plants floor
      drawZicoRoom('zombie', { flatHair: 1, eyeBags: 1 });
      if (t < 14.65) {
        drawLeoRoom('blanket_hood', { eyebrowRaise: 1.0 });
        leoRoomCard.position.set(0.70, 0.24 + Math.sin(seg(ts, 14.20, 14.65) * Math.PI) * 0.16, 0.04);
      } else {
        drawLeoRoom('floor_groan', {});
        leoRoomCard.position.set(0.46, -0.02, 0.16);
      }
    }
  } else if (isKitchen) {
    // Freeze Zico kitchen frame at 21.00s for Stamp
    const kt = t >= EV.stamp_hit ? EV.stamp_hit - 0.02 : t;
    const kts = step12(kt);
    const lift = seg(kts, 16.20, 17.30);
    const drip = (kts % 1.2) / 1.2;
    const sb = Math.sin(kts * 2.2) * 5;
    const blinkK = (kts >= 18.0 && kts < 18.22) ? 1 : 0;
    drawKitchenChars(kts, lift, drip, sb, mouthZico, mouthLeo, blinkK);
  }

  post.composer.render();
  updateUI(t);
};

window.renderCover = function renderCover(t = 0.0) {
  window.render(t);
};

window.render(0);
window.READY = true;
