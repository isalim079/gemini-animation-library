// Big Brother (@bigBrother079) — "Father's Shoes" (990_19-dec-26_fathers_shoes)
// three.js r170 · 2D Drawn Characters in Layered 3D Directional-Lit Rooms · 1080x1920 · 60 fps (12 fps drawings)
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const EV = TL.events;
const DUR = TL.duration;
const FPS = TL.fps || 60;
const W = 1080;
const H = 1920;

window.DUR = DUR;
window.FPS = FPS;
window.SHOTS = SC.shots;
await document.fonts.load('800 64px Nunito');

// ---------------------------------------------------------------------------
// Deterministic Math & Easing
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (k) => { const x = clamp(k); return x * x * (3 - 2 * x); };
const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
const step12 = (T) => Math.floor(T * 12 + 1e-6) / 12;

function getRms(arr, T) {
  if (!arr || !arr.length) return 0;
  return arr[clamp(Math.floor(T * FPS), 0, arr.length - 1)] || 0;
}
function isBlinking(T, period = 4.1, offset = 1.1) {
  return ((T + offset) % period) < 0.14;
}

// ---------------------------------------------------------------------------
// Renderer & Post-Processing (NeutralToneMapping, 1:1 Native, Soft Shadows)
// ---------------------------------------------------------------------------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#181614');
scene.fog = new THREE.FogExp2('#1A1816', 0.015);
const camera = new THREE.PerspectiveCamera(32, W / H, 0.08, 60);
let post = makePost(renderer, scene, camera, W, H);

// ---------------------------------------------------------------------------
// Canvas & Lit-Card Helpers (with directional tint + rim + silhouette shadow)
// ---------------------------------------------------------------------------
function canvasTex(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, ctx, tex };
}

function paperMat(hex, rough = 0.90) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: rough, metalness: 0 });
}

const cardMats = [];
function cardMesh(tex, w, h, { pivotBottom = false, castShadow = true, flat = false } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) g.translate(0, h / 2, 0);
  const m = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex },
      tint: { value: new THREE.Color('#FFFFFF') },
      gain: { value: 0.94 },
      rimCol: { value: new THREE.Color('#FFD996') },
      rimAmt: { value: 0.25 },
      rimDir: { value: new THREE.Vector2(1, 0) },
      texel: { value: 1 / 1024 },
      opacity: { value: 1.0 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D map;
      uniform vec3 tint, rimCol;
      uniform float gain, rimAmt, texel, opacity;
      uniform vec2 rimDir;
      void main() {
        vec4 a = texture2D(map, vUv);
        if (a.a < 0.2) discard;
        vec3 col = a.rgb * tint * gain;
        float edge = a.a * (1.0 - texture2D(map, vUv + rimDir * texel * 6.0).a);
        col += rimCol * rimAmt * edge;
        gl_FragColor = vec4(col, a.a * opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true,
    side: THREE.DoubleSide,
  });
  m.userData.flat = flat;
  cardMats.push(m);
  const mesh = new THREE.Mesh(g, m);
  if (castShadow && !flat) {
    mesh.castShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45,
    });
  }
  return mesh;
}

// ---------------------------------------------------------------------------
// 3D Motivated Lighting Rig (§6: DirectionalLight sun/moon + PointLight practicals + low Hemi 0.25)
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight('#FFF0D8', '#222024', 0.25); // Low fill ONLY, never flat ambient wash
scene.add(hemi);

const dirLight = new THREE.DirectionalLight('#FFE4B0', 2.2);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.bias = -0.0005;
Object.assign(dirLight.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 0.5, far: 25 });
scene.add(dirLight, dirLight.target);

const pracLight = new THREE.PointLight('#FFC980', 0.0, 12, 1.8); // Bulb / tube light / night dot
scene.add(pracLight);

const fillBounce = new THREE.DirectionalLight('#9BB2CC', 0.30);
scene.add(fillBounce, fillBounce.target);

// ---------------------------------------------------------------------------
// 3D Layered Sets: Home Room, Street/School Gate, Shoe Shop
// ---------------------------------------------------------------------------
// 1. HOME ROOM (cream back wall, left window + translucent curtain, right wooden door, cement floor, woven mat, low table, wall clock 6:10)
const homeSet = new THREE.Group();
const homeFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), paperMat('#7B7D80', 0.95));
homeFloor.rotation.x = -Math.PI / 2; homeFloor.receiveShadow = true;
homeSet.add(homeFloor);

const homeWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), paperMat('#E8DEC8', 0.92));
homeWall.position.set(0, 3.2, -2.4); homeWall.receiveShadow = true;
homeSet.add(homeWall);

// Woven floor mat
const matMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 1.3), paperMat('#A47B56', 0.94));
matMesh.position.set(-0.2, 0.01, -0.35); matMesh.receiveShadow = true;
homeSet.add(matMesh);

// Wooden door on right side
const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.14), paperMat('#4C3424', 0.88));
doorFrame.position.set(1.55, 1.18, -2.32);
const doorOpenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 2.2), new THREE.MeshBasicMaterial({ color: '#FFF0C8' }));
doorOpenGlow.position.set(1.55, 1.16, -2.23);
homeSet.add(doorFrame, doorOpenGlow);

// Left window + translucent curtain
const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.35), new THREE.MeshBasicMaterial({ color: '#DCE8F5' }));
winGlow.position.set(-1.55, 1.48, -2.34);
const curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.55), new THREE.MeshStandardMaterial({ color: '#EDE7DB', transparent: true, opacity: 0.72, roughness: 0.95 }));
curtainMesh.position.set(-1.52, 1.44, -2.25);
homeSet.add(winGlow, curtainMesh);

// Wall clock stopped at 6:10 (motif)
const clockCv = canvasTex(256, 256);
window.BBProps.drawWallClock(clockCv.ctx, 256, 256);
clockCv.tex.needsUpdate = true;
const clockMesh = cardMesh(clockCv.tex, 0.44, 0.44, { castShadow: false });
clockMesh.position.set(0.0, 1.95, -2.28);
homeSet.add(clockMesh);

// Low wooden breakfast table (Shots 2 & 11)
const tableGroup = new THREE.Group();
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.08, 0.95), paperMat('#7C5236', 0.85));
tableTop.position.set(0, 0.68, 0.10); tableTop.castShadow = true; tableTop.receiveShadow = true;
tableGroup.add(tableTop);
for (const [lx, lz] of [[-0.86, 0.48], [0.86, 0.48], [-0.86, -0.28], [0.86, -0.28]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.08), paperMat('#5A3A24', 0.9));
  leg.position.set(lx, 0.34, lz); leg.castShadow = true;
  tableGroup.add(leg);
}
const tablePropsCv = canvasTex(700, 260);
const tablePropsMesh = cardMesh(tablePropsCv.tex, 1.45, 0.54, { castShadow: false });
tablePropsMesh.position.set(0.0, 0.90, 0.25);
tableGroup.add(tablePropsMesh);
homeSet.add(tableGroup);

// Night small warm bulb dot (Shot 9 practical)
const nightBulbDot = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), new THREE.MeshBasicMaterial({ color: '#FFC980' }));
nightBulbDot.position.set(1.1, 1.85, -2.20);
homeSet.add(nightBulbDot);
scene.add(homeSet);

// 2. STREET / SCHOOL GATE SET (Shots 3, 4, 12)
const streetSet = new THREE.Group();
const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), paperMat('#989288', 0.95));
roadMesh.rotation.x = -Math.PI / 2; roadMesh.receiveShadow = true;
streetSet.add(roadMesh);

const skyGrad = (() => {
  const { ctx, tex } = canvasTex(512, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#9EC0DF'); g.addColorStop(0.65, '#F5DFBA'); g.addColorStop(1, '#E8C698');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
  tex.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }));
  m.position.set(0, 5.5, -8.5);
  return m;
})();
streetSet.add(skyGrad);

// Tea stall silhouette in left background (shaded)
const teaStall = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.9, 0.4), paperMat('#4C423B', 0.92));
teaStall.position.set(-2.0, 0.95, -3.8);
const teaRoof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.7), paperMat('#362E28', 0.92));
teaRoof.position.set(-2.0, 1.95, -3.7);
streetSet.add(teaStall, teaRoof);

// School gate iron bars (throw repeated thin shadows)
const gateGroup = new THREE.Group();
for (let i = -5; i <= 5; i++) {
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.3, 0.05), paperMat('#2B3038', 0.8));
  bar.position.set(0.6 + i * 0.24, 1.15, -2.1); bar.castShadow = true;
  gateGroup.add(bar);
}
const gateTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.07), paperMat('#2B3038', 0.8));
gateTop.position.set(0.6, 2.25, -2.1);
gateGroup.add(gateTop);
streetSet.add(gateGroup);

// Ground cast shadow planes (explicit shadow storytelling: Shot 3 separate -> Shot 12 MERGED INTO ONE!)
const shadowMat = new THREE.MeshBasicMaterial({ color: '#1A181C', transparent: true, opacity: 0.42, depthWrite: false });
const fatherRoadShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.8), shadowMat);
fatherRoadShadow.rotation.x = -Math.PI / 2; fatherRoadShadow.position.y = 0.015;
const samRoadShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.1), shadowMat);
samRoadShadow.rotation.x = -Math.PI / 2; samRoadShadow.position.y = 0.015;
streetSet.add(fatherRoadShadow, samRoadShadow);
scene.add(streetSet);

// 3. SHOE SHOP SET (Shots 5, 6, 7)
const shopSet = new THREE.Group();
const shopWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), paperMat('#4C4B4E', 0.92));
shopWall.position.set(0, 3.0, -2.5); shopWall.receiveShadow = true;
shopSet.add(shopWall);
// Dim back shelves with shoe boxes
for (const sy of [0.85, 1.45, 2.05]) {
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 0.35), paperMat('#362C25', 0.9));
  shelf.position.set(0, sy, -2.2);
  shopSet.add(shelf);
  for (let bx = -1.6; bx <= 1.6; bx += 0.55) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.26), paperMat(bx % 2 === 0 ? '#786B5E' : '#5E5955', 0.9));
    box.position.set(bx, sy + 0.16, -2.2);
    shopSet.add(box);
  }
}
// Glass counter with cool tube-light reflection line
const counterBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 0.8), paperMat('#5A6068', 0.85));
counterBase.position.set(0, 0.42, 0.0); counterBase.receiveShadow = true;
const counterGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 0.78), new THREE.MeshStandardMaterial({ color: '#C8DCE8', transparent: true, opacity: 0.45, roughness: 0.2 }));
counterGlass.rotation.x = -Math.PI / 2; counterGlass.position.set(0, 0.86, 0.0);
const tubeReflect = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.06), new THREE.MeshBasicMaterial({ color: '#F0F8FF', transparent: true, opacity: 0.75 }));
tubeReflect.rotation.x = -Math.PI / 2; tubeReflect.position.set(0, 0.87, 0.12);
// Ceiling tube light practical
const tubeLamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: '#F4FAFF' }));
tubeLamp.position.set(0, 2.55, -0.3);
// Shop glass pane for Shot 7 OTS reflection
const shopGlassPane = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.5), new THREE.MeshBasicMaterial({ color: '#B5CBE0', transparent: true, opacity: 0.22, depthWrite: false }));
shopGlassPane.position.set(0, 1.3, 0.85);
shopSet.add(counterBase, counterGlass, tubeReflect, tubeLamp, shopGlassPane);
scene.add(shopSet);

// 4. GOBO LIGHT SHAFTS (Doorway morning sun Shots 1 & 10; Window daylight Shots 2 & 11; Silver moonlight band Shot 9)
function makeShaft(colorHex, opacity) {
  const { ctx, tex } = canvasTex(256, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, colorHex); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(200, 0); ctx.lineTo(256, 512); ctx.lineTo(0, 512); ctx.closePath();
  ctx.fill();
  tex.needsUpdate = true;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 4.6),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
}
const sunDoorShaft = makeShaft('rgba(255, 224, 150, 0.42)', 0.85);
sunDoorShaft.position.set(0.65, 1.45, -0.6); sunDoorShaft.rotation.z = 0.36;
const winDayShaft = makeShaft('rgba(245, 240, 224, 0.32)', 0.72);
winDayShaft.position.set(-0.75, 1.50, -0.6); winDayShaft.rotation.z = -0.34;
const moonBandShaft = makeShaft('rgba(165, 200, 248, 0.36)', 0.88);
moonBandShaft.position.set(-0.35, 1.15, -0.2); moonBandShaft.rotation.z = -0.40;
scene.add(sunDoorShaft, winDayShaft, moonBandShaft);

// ---------------------------------------------------------------------------
// Character & Hero Prop Cards (L3)
// ---------------------------------------------------------------------------
const bbCv = canvasTex(768, 1024);
const bbMesh = cardMesh(bbCv.tex, 1.18, 1.58, { pivotBottom: true });
const samCv = canvasTex(640, 896);
const samMesh = cardMesh(samCv.tex, 0.88, 1.24, { pivotBottom: true });

const heroShoesCv = canvasTex(768, 448);
const heroShoesMesh = cardMesh(heroShoesCv.tex, 1.25, 0.73, { castShadow: true });
const shopShoesCv = canvasTex(768, 448);
window.BBProps.drawShopShoesCU(shopShoesCv.ctx, 768, 448);
shopShoesCv.tex.needsUpdate = true;
const shopShoesMesh = cardMesh(shopShoesCv.tex, 0.88, 0.52, { castShadow: true });

const newBagCv = canvasTex(512, 512);
const newBagMesh = cardMesh(newBagCv.tex, 0.65, 0.65, { castShadow: true });

const handsMoneyCv = canvasTex(768, 512);
const handsMoneyMesh = cardMesh(handsMoneyCv.tex, 1.18, 0.78, { castShadow: true });

scene.add(bbMesh, samMesh, heroShoesMesh, shopShoesMesh, newBagMesh, handsMoneyMesh);

// Redraw caches (12 fps cadence)
let lastBB = '', lastSam = '', lastShoes = '', lastBag = '';
function drawBB(opts) {
  const k = JSON.stringify(opts);
  if (k === lastBB) return;
  lastBB = k;
  bbCv.ctx.clearRect(0, 0, bbCv.cv.width, bbCv.cv.height);
  window.BigBrotherRig.drawBigBrother(bbCv.ctx, { x: 384, y: 970, scale: 2.65, ...opts });
  bbCv.tex.needsUpdate = true;
}
function drawSamCard(opts) {
  const k = JSON.stringify(opts);
  if (k === lastSam) return;
  lastSam = k;
  samCv.ctx.clearRect(0, 0, samCv.cv.width, samCv.cv.height);
  window.SamRig.drawSam(samCv.ctx, { x: 320, y: 855, scale: 2.85, ...opts });
  samCv.tex.needsUpdate = true;
}
function drawHeroShoes(opts) {
  const k = JSON.stringify(opts);
  if (k === lastShoes) return;
  lastShoes = k;
  window.BBProps.drawHeroShoesCU(heroShoesCv.ctx, 768, 448, opts);
  heroShoesCv.tex.needsUpdate = true;
}
function drawBagCard(withTag) {
  const k = String(withTag);
  if (k === lastBag) return;
  lastBag = k;
  window.BBProps.drawNewBag(newBagCv.ctx, 512, 512, withTag);
  newBagCv.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Reference-Matched Kinetic Typography Captions (4vLwhXY0ZRw: Ramp-Up Y + Opacity + Motion Blur + Hero Word Rhythm)
// ---------------------------------------------------------------------------
const capEl = document.getElementById('captions');
const endEl = document.getElementById('endText');
const coverEl = document.getElementById('coverTitle');
const veilEl = document.getElementById('blackVeil');
const easeOutQuart = (k) => 1 - Math.pow(1 - clamp(k), 4);

function renderCaptions(T, showCaps) {
  if (!showCaps) { capEl.style.opacity = '0'; return; }
  const cue = TL.captions.find((c) => T >= c.start - 0.04 && T <= c.end + 0.34);
  if (!cue) { capEl.style.opacity = '0'; return; }
  capEl.className = cue.who === 'narrator' ? 'narr' : '';

  // Smooth rhythmic exit glide upward when line completes
  let blockOp = 1.0;
  let blockY = 0.0;
  let blockBlur = 0.0;
  if (T > cue.end + 0.12) {
    const ex = smooth(seg(T, cue.end + 0.12, cue.end + 0.34));
    blockOp = 1.0 - ex;
    blockY = -18.0 * ex;
    blockBlur = 3.5 * ex;
  }
  capEl.style.opacity = blockOp.toFixed(3);
  capEl.style.transform = `translateY(${blockY.toFixed(1)}px)`;
  capEl.style.filter = blockBlur > 0.1 ? `blur(${blockBlur.toFixed(1)}px)` : 'none';

  // Word-by-word AE Ramp-Up (Y: +44px -> 0, opacity: 0 -> 1, motion blur: 6px -> 0, easeOutQuart over 0.24s)
  let html = '';
  for (const wd of (cue.words || [])) {
    const dt = T - wd.t0;
    if (dt < -0.02) {
      html += `<span class="word${wd.emp ? ' emp' : ''}" style="opacity:0;transform:translateY(44px) scale(0.92)">${wd.w}</span>`;
      continue;
    }
    const u = easeOutQuart(clamp((dt + 0.02) / 0.24));
    const wy = lerp(44, 0, u);
    const wblur = lerp(6.0, 0.0, u);
    const targetScale = wd.emp ? 1.18 : 1.0;
    // Slight rhythmic overshoot punch on hero keyword
    const punch = wd.emp && dt >= 0 && dt < 0.22 ? 0.07 * Math.sin((dt / 0.22) * Math.PI) : 0.0;
    const wsc = lerp(0.88, targetScale, u) + punch;
    html += `<span class="word${wd.emp ? ' emp' : ''}" style="opacity:${u.toFixed(3)};transform:translateY(${wy.toFixed(1)}px) scale(${wsc.toFixed(3)});filter:blur(${wblur.toFixed(1)}px)">${wd.w}</span>`;
  }
  capEl.innerHTML = html;
}

// Floating golden dust motes in sunbeams (alive atmospheric life in S01, S02, S10, S11, S12)
const dustGeo = new THREE.BufferGeometry();
const dustCount = 48;
const dustBase = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  const s = (i * 9301 + 49297) % 233280 / 233280;
  const s2 = ((i + 17) * 9301 + 49297) % 233280 / 233280;
  dustBase[i * 3] = (s - 0.5) * 3.2;
  dustBase[i * 3 + 1] = 0.25 + s2 * 2.2;
  dustBase[i * 3 + 2] = ((i % 7) - 3) * 0.25;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dustBase), 3));
const dustPoints = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({ color: '#FFE6A8', size: 0.028, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
);
scene.add(dustPoints);

function setCardLighting(tintHex, gain, rimHex, rimAmt, rimDx = 1) {
  for (const m of cardMats) {
    m.uniforms.tint.value.set(tintHex);
    m.uniforms.gain.value = gain;
    m.uniforms.rimCol.value.set(rimHex);
    m.uniforms.rimAmt.value = rimAmt;
    m.uniforms.rimDir.value.set(rimDx, 0);
  }
}

function hideAll() {
  for (const g of [homeSet, streetSet, shopSet, sunDoorShaft, winDayShaft, moonBandShaft,
    bbMesh, samMesh, heroShoesMesh, shopShoesMesh, newBagMesh, handsMoneyMesh]) {
    g.visible = false;
  }
  tableGroup.visible = false;
  nightBulbDot.visible = false;
  shopGlassPane.visible = false;
}

function evalCam(shot, T) {
  const keys = shot.keys;
  let k0 = keys[0], k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (T >= keys[i].t && T <= keys[i + 1].t) { k0 = keys[i]; k1 = keys[i + 1]; break; }
  }
  const u = smooth(seg(T, k0.t, k1.t));
  const p = [lerp(k0.p[0], k1.p[0], u), lerp(k0.p[1], k1.p[1], u), lerp(k0.p[2], k1.p[2], u)];
  const l = [lerp(k0.l[0], k1.l[0], u), lerp(k0.l[1], k1.l[1], u), lerp(k0.l[2], k1.l[2], u)];
  camera.fov = lerp(k0.f, k1.f, u);
  camera.aspect = W / H;
  camera.position.set(...p);
  camera.lookAt(...l);
  camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------------------
// Main Deterministic Renderer: window.render(t, showCaps)
// ---------------------------------------------------------------------------
function renderFrame(T, showCaps = true) {
  T = clamp(T, 0, DUR);
  const Td = step12(T);
  hideAll();
  coverEl.style.opacity = '0';
  endEl.style.opacity = '0';
  veilEl.style.opacity = '0';

  let shot = SC.shots[0];
  for (const s of SC.shots) {
    if (T >= s.t0 && T <= s.t1) { shot = s; break; }
  }
  const sid = shot.id;
  const st = T - shot.t0;
  const su = clamp(st / Math.max(0.01, shot.t1 - shot.t0));

  const fRms = getRms(TL.rms_father, T);
  const sRms = getRms(TL.rms_sam, T);
  const fBlink = isBlinking(Td, 4.1, 0.8) ? 1 : 0;
  const sBlink = isBlinking(Td, 3.6, 1.9) ? 1 : 0;

  evalCam(shot, T);
  pracLight.intensity = 0;
  renderer.toneMappingExposure = 1.02;

  if (sid === 'S01' || sid === 'S10') {
    // Shot 1 (morning door, torn shoes) & Shot 10 (EXACT same-angle callback, polished shoes!)
    const isS10 = sid === 'S10';
    homeSet.visible = true;
    sunDoorShaft.visible = true;
    doorOpenGlow.material.color.set('#FFE9B0');
    scene.background.set('#181412');

    // Warm gold sunlight from right doorway; left room in deep shadow
    dirLight.color.set('#FFD88A'); dirLight.intensity = 2.5;
    dirLight.position.set(4.5, 2.8, 1.2); dirLight.target.position.set(-0.4, 0.3, 0);
    hemi.color.set('#5C4D40'); hemi.groundColor.set('#141214'); hemi.intensity = 0.24;

    // Hero shoes at center-right catching gold morning key
    heroShoesMesh.visible = true;
    heroShoesMesh.position.set(0.06, 0.20, 0.38);
    heroShoesMesh.scale.set(0.56, 0.56, 1);
    drawHeroShoes({ polished: isS10, dirty: false, fatherTouch: isS10 && su > 0.35 && su < 0.72 });

    // Father kneeling on right side tying/touching shoes
    bbMesh.visible = true;
    bbMesh.position.set(0.28, 0.0, 0.12);
    bbMesh.scale.set(0.80, 0.80, 1);
    drawBB({
      pose: 'kneel', expr: isS10 && su > 0.55 ? 'warm_eyes' : 'calm',
      lightSide: 'right', polishedShoes: isS10, blink: fBlink,
    });

    // Sam standing in left-side room shadow watching
    samMesh.visible = true;
    samMesh.position.set(-0.34, 0.0, -0.35);
    samMesh.scale.set(0.74, 0.74, 1);
    drawSamCard({
      expr: isS10 ? 'guilt' : 'shame', lightSide: 'shadow', bagType: 'old', blink: sBlink,
    });
    setCardLighting('#FFF2DC', 0.94, '#FFD98E', 0.38, 1);
  } else if (sid === 'S02' || sid === 'S11') {
    // Shot 2 (breakfast, Sam in half-shadow) & Shot 11 (EXACT same framing callback, BOTH in soft light + new navy bag!)
    const isS11 = sid === 'S11';
    homeSet.visible = true;
    tableGroup.visible = true;
    winDayShaft.visible = true;
    scene.background.set('#221E1A');

    // Left window soft daylight
    dirLight.color.set('#FFF4E0'); dirLight.intensity = isS11 ? 2.15 : 1.75;
    dirLight.position.set(-4.2, 2.6, 1.4); dirLight.target.position.set(isS11 ? 0.2 : -0.3, 0.7, 0);
    hemi.color.set('#D8CFC2'); hemi.groundColor.set('#2A2420'); hemi.intensity = isS11 ? 0.42 : 0.24;

    window.BBProps.drawTableProps(tablePropsCv.ctx, 700, 260, isS11 || T >= (EV.s02_egg || 999));
    tablePropsCv.tex.needsUpdate = true;
    tablePropsMesh.position.set(0.0, 0.78, 0.28);
    tablePropsMesh.scale.set(0.72, 0.72, 1);

    bbMesh.visible = true;
    bbMesh.position.set(-0.28, 0.22, -0.20);
    bbMesh.scale.set(0.82, 0.82, 1);
    drawBB({
      pose: 'sit', expr: isS11 ? 'smile_tired' : (fRms > 0.08 ? 'smile_tired' : 'calm'),
      mouthOpen: fRms, lightSide: 'left', blink: fBlink, armReach: !isS11 && T >= (EV.s02_egg || 999) ? 0.65 : 0,
    });

    samMesh.visible = true;
    samMesh.position.set(0.30, 0.28, -0.18);
    samMesh.scale.set(0.78, 0.78, 1);
    drawSamCard({
      pose: 'sit', expr: isS11 ? 'guilt' : 'shame', mouthOpen: sRms,
      lightSide: isS11 ? 'left' : 'shadow', bagType: 'none', blink: sBlink,
    });

    if (isS11) {
      newBagMesh.visible = true;
      newBagMesh.position.set(0.04, 0.94, 0.36);
      newBagMesh.scale.set(0.62, 0.62, 1);
      drawBagCard(true);
    }
    setCardLighting(isS11 ? '#FFFBF4' : '#EDE4D8', isS11 ? 0.96 : 0.88, '#FFF0D0', 0.25, -1);
  } else if (sid === 'S03') {
    // Shot 3 — Road & school gate: Sam steps one pace away, shadows SEPARATE
    streetSet.visible = true;
    dirLight.color.set('#FFF0CE'); dirLight.intensity = 2.4;
    dirLight.position.set(-4.0, 5.2, 1.5); dirLight.target.position.set(0, 0.5, 0);
    hemi.color.set('#AFC7E0'); hemi.groundColor.set('#4A443C'); hemi.intensity = 0.26;

    const stepAway = smooth(seg(T, (EV.s03_laugh || shot.t0 + 1.2) + 0.3, shot.t1 - 0.3));
    const walkX = lerp(-0.35, 0.35, su);
    bbMesh.visible = true;
    bbMesh.position.set(walkX - 0.32, 0, 0);
    bbMesh.scale.set(0.95, 0.95, 1);
    drawBB({ pose: 'walk', walkPhase: Td * 5.2, expr: 'calm', handInPocket: stepAway > 0.3, lightSide: 'left', blink: fBlink });

    samMesh.visible = true;
    samMesh.position.set(walkX + 0.22 + stepAway * 0.45, 0, 0.05);
    samMesh.scale.set(0.86, 0.86, 1);
    drawSamCard({ pose: 'walk', walkPhase: Td * 5.2 + 0.4, expr: 'shame', lightSide: 'left', bagType: 'old', blink: sBlink });

    // Separate shadows stretching right (visually widening gap!)
    fatherRoadShadow.position.set(bbMesh.position.x + 0.45, 0.015, -0.35);
    fatherRoadShadow.rotation.z = -0.35;
    samRoadShadow.position.set(samMesh.position.x + 0.45 + stepAway * 0.25, 0.015, -0.25);
    samRoadShadow.rotation.z = -0.35;
    setCardLighting('#FFF8EA', 0.95, '#FFE8B4', 0.30, -1);
  } else if (sid === 'S04') {
    // Shot 4 — Father at work: hard midday overhead sun, ECU dirty shoes -> tilt up to sweat-lit face
    streetSet.visible = true;
    dirLight.color.set('#FFFFFF'); dirLight.intensity = 2.7;
    dirLight.position.set(0.2, 8.0, 0.4); dirLight.target.position.set(0, 0, 0);
    hemi.color.set('#D8E0E8'); hemi.groundColor.set('#3A342C'); hemi.intensity = 0.22;

    heroShoesMesh.visible = true;
    heroShoesMesh.position.set(0, 0.26, 0.28);
    heroShoesMesh.scale.set(0.82, 0.82, 1);
    drawHeroShoes({ dirty: true, polished: false });

    bbMesh.visible = true;
    bbMesh.position.set(0, 0.15, -0.15);
    bbMesh.scale.set(1.05, 1.05, 1);
    drawBB({ expr: 'serious', lightSide: 'top', sweat: true, dirtyShoes: true, blink: fBlink });

    // Short dense midday shadow close to feet
    fatherRoadShadow.scale.set(0.75, 0.28, 1);
    fatherRoadShadow.position.set(0, 0.015, -0.1);
    samRoadShadow.visible = false;
    setCardLighting('#F8FAFC', 0.94, '#FFFFFF', 0.22, 0);
  } else if (sid === 'S05') {
    // Shot 5 — Shoe shop, new shoes: cool white tube light above; N3 black trans at start
    if (st < 0.35) veilEl.style.opacity = String(1 - st / 0.35);
    shopSet.visible = true;
    scene.background.set('#1E2228');
    dirLight.color.set('#DCEEFF'); dirLight.intensity = 2.0;
    dirLight.position.set(0.0, 5.5, 0.6); dirLight.target.position.set(0, 0.8, 0);
    pracLight.color.set('#E6F4FF'); pracLight.intensity = 4.0; pracLight.position.set(0, 2.4, 0.1);
    hemi.color.set('#8DA0B8'); hemi.groundColor.set('#1A1D22'); hemi.intensity = 0.24;

    const sawTag = su > 0.62;
    bbMesh.visible = true;
    bbMesh.position.set(-0.36, 0.08, -0.35);
    bbMesh.scale.set(0.95, 0.95, 1);
    drawBB({ expr: sawTag ? 'sad' : 'smile_tired', lightSide: 'top', armReach: sawTag ? 0.2 : 0.75, blink: fBlink });

    shopShoesMesh.visible = true;
    shopShoesMesh.position.set(0.28, 1.02, 0.25);
    shopShoesMesh.scale.set(0.86, 0.86, 1);
    setCardLighting('#E8F2FC', 0.92, '#D0EAFF', 0.32, 0);
  } else if (sid === 'S06') {
    // Shot 6 — Peak decision: warm doorway sun on hands/money + navy bag, cool tube behind
    shopSet.visible = true;
    scene.background.set('#222022');
    dirLight.color.set('#FFD48E'); dirLight.intensity = 2.3;
    dirLight.position.set(3.5, 2.2, 2.0); dirLight.target.position.set(0, 0.8, 0);
    pracLight.color.set('#C8E4FF'); pracLight.intensity = 2.4; pracLight.position.set(0, 2.5, -1.2);

    handsMoneyMesh.visible = true;
    handsMoneyMesh.position.set(-0.08, 1.06, 0.48);
    handsMoneyMesh.scale.set(0.68, 0.68, 1);
    window.BBProps.drawHandsMoneyCU(handsMoneyCv.ctx, 768, 512, Td);
    handsMoneyCv.tex.needsUpdate = true;

    newBagMesh.visible = true;
    newBagMesh.position.set(0.24, 1.18, 0.32);
    newBagMesh.scale.set(0.62, 0.62, 1);
    drawBagCard(true);

    // New shoes returned to back shelf
    shopShoesMesh.visible = true;
    shopShoesMesh.position.set(-0.32, 1.56, -1.75);
    shopShoesMesh.scale.set(0.46, 0.46, 1);
    setCardLighting('#FFF3E0', 0.95, '#FFD288', 0.36, 1);
  } else if (sid === 'S07') {
    // Shot 7 — Sam sees it through shop glass, afternoon gold backlight, grips white strap string
    shopSet.visible = true;
    shopGlassPane.visible = true;
    scene.background.set('#241F1B');
    dirLight.color.set('#FFCA78'); dirLight.intensity = 2.4;
    dirLight.position.set(-0.4, 2.4, 4.5); dirLight.target.position.set(0, 0.9, 0);

    // Father inside shop holding the navy bag
    bbMesh.visible = true;
    bbMesh.position.set(0.28, 0.10, -0.85);
    bbMesh.scale.set(0.86, 0.86, 1);
    drawBB({ expr: 'calm', lightSide: 'right', blink: fBlink });
    newBagMesh.visible = true;
    newBagMesh.position.set(0.05, 0.88, -0.55);
    newBagMesh.scale.set(0.62, 0.62, 1);
    drawBagCard(true);

    // Sam in foreground outside glass — gold backlight rim, face in shadow, gripping white strap string
    samMesh.visible = true;
    samMesh.position.set(-0.18, 0.08, 0.88);
    samMesh.scale.set(0.80, 0.80, 1);
    drawSamCard({ expr: 'guilt', lightSide: 'back', bagType: 'old', gripStrap: true, blink: sBlink });
    setCardLighting('#DFD6CE', 0.88, '#FFCC72', 0.45, -1);
  } else if (sid === 'S08') {
    // Shot 8 — Two color temperatures = two secrets: cool blue window left + warm bulb right
    homeSet.visible = true;
    winGlow.material.color.set('#3A5A86');
    doorOpenGlow.material.color.set('#3C2B1E');
    scene.background.set('#141822');

    dirLight.color.set('#688EC2'); dirLight.intensity = 1.1; // Cool evening blue from left window
    dirLight.position.set(-4.0, 2.5, 1.0); dirLight.target.position.set(0, 0.8, 0);
    pracLight.color.set('#FFC070'); pracLight.intensity = 6.5; pracLight.position.set(1.2, 2.2, 0.6); // Warm bulb right

    // Father hiding new navy bag near curtain/bed, old shoes neatly by right door
    bbMesh.visible = true;
    bbMesh.position.set(0.45, 0, 0.05);
    bbMesh.scale.set(0.95, 0.95, 1);
    drawBB({ expr: 'calm', lightSide: 'right', blink: fBlink });

    newBagMesh.visible = true;
    newBagMesh.position.set(-0.48, 0.34, -0.65);
    newBagMesh.scale.set(0.60, 0.60, 1);
    drawBagCard(true);

    heroShoesMesh.visible = true;
    heroShoesMesh.position.set(1.05, 0.18, 0.15);
    heroShoesMesh.scale.set(0.42, 0.42, 1);
    drawHeroShoes({ dirty: false, polished: false });

    // Sam watching from cool blue shadow on left
    samMesh.visible = true;
    samMesh.position.set(-1.05, 0, -0.30);
    samMesh.scale.set(0.84, 0.84, 1);
    drawSamCard({ expr: 'guilt', lightSide: 'shadow', bagType: 'none', blink: sBlink });
    setCardLighting('#E2D8CE', 0.88, '#FFC478', 0.32, 1);
  } else if (sid === 'S09') {
    // Shot 9 — Night, Sam polishes the shoes: silver moonlight band from left, distant warm night bulb dot, COMPLETE SILENCE
    if (st < 0.35) veilEl.style.opacity = String(1 - st / 0.35);
    homeSet.visible = true;
    moonBandShaft.visible = true;
    nightBulbDot.visible = true;
    winGlow.material.color.set('#284672');
    doorOpenGlow.material.color.set('#121010');
    scene.background.set('#0B0E16');
    renderer.toneMappingExposure = 0.88;

    dirLight.color.set('#A8C8F8'); dirLight.intensity = 1.6;
    dirLight.position.set(-3.8, 2.4, 1.4); dirLight.target.position.set(0, 0.25, 0);
    pracLight.color.set('#FFBA66'); pracLight.intensity = 0.9; pracLight.position.set(1.1, 1.85, -2.0);
    hemi.color.set('#22324A'); hemi.groundColor.set('#080A0F'); hemi.intensity = 0.16;

    const isPolishing = T >= (EV.s09_polish_start || shot.t0 + 2.0);
    heroShoesMesh.visible = true;
    heroShoesMesh.position.set(0.0, 0.26, 0.36);
    heroShoesMesh.scale.set(0.84, 0.84, 1);
    drawHeroShoes({ moonlight: true, polished: su > 0.72, polishingPhase: isPolishing ? Td : 0 });

    samMesh.visible = true;
    samMesh.position.set(-0.28, -0.04, -0.18);
    samMesh.scale.set(0.86, 0.86, 1);
    drawSamCard({ pose: 'crouch', expr: 'guilt', lightSide: 'left', bagType: 'none', blink: sBlink });
    setCardLighting('#B8D0EC', 0.84, '#CFE4FF', 0.42, -1);
  } else if (sid === 'S12') {
    // Shot 12 — The gate again: shoe-level track -> Sam kneels & ties father's lace -> "They still walk, Dad." -> hand on head -> merged shadow crosses gate; NO end text!
    streetSet.visible = true;
    dirLight.color.set('#FFD88E'); dirLight.intensity = 2.65;
    dirLight.position.set(-2.4, 3.4, -4.8); dirLight.target.position.set(0, 0.7, 0);
    hemi.color.set('#E8C698'); hemi.groundColor.set('#3A2E24'); hemi.intensity = 0.32;

    const kneelT0 = EV.s12_kneel_start || (shot.t0 + 1.3);
    const standT = EV.s12_stand_up || (shot.t0 + 3.4);
    const lineT = EV.s12_final_line || (shot.t0 + 4.0);
    const handT = EV.s12_hand_head || (lineT + 2.0);
    const isKneeling = T >= kneelT0 && T < standT;
    const isWalkingOut = T >= handT + 0.8;

    const zWalk = isWalkingOut ? lerp(0.15, -1.65, smooth(seg(T, handT + 0.8, shot.t1))) : lerp(0.55, 0.15, smooth(seg(T, shot.t0, kneelT0)));

    bbMesh.visible = true;
    bbMesh.position.set(-0.24, 0, zWalk);
    bbMesh.scale.set(0.96, 0.96, 1);
    drawBB({
      view: isWalkingOut ? 'back' : 'front',
      pose: isWalkingOut ? 'walk' : 'stand',
      walkPhase: isWalkingOut || T < kneelT0 ? Td * 4.5 : 0,
      expr: T >= lineT ? 'warm_eyes' : 'calm',
      lightSide: isWalkingOut ? 'back' : 'left',
      polishedShoes: true,
      armReach: T >= handT && !isWalkingOut ? 0.85 : 0, // Hand resting gently on Sam's head!
      blink: fBlink,
    });

    samMesh.visible = true;
    samMesh.position.set(isKneeling ? 0.06 : 0.24, 0, zWalk + 0.08);
    samMesh.scale.set(0.86, 0.86, 1);
    drawSamCard({
      view: isWalkingOut ? 'back' : 'front',
      pose: isKneeling ? 'crouch' : (isWalkingOut || T < kneelT0 ? 'walk' : 'stand'),
      walkPhase: isWalkingOut || T < kneelT0 ? Td * 4.5 + 0.2 : 0,
      expr: 'quiet_proud',
      mouthOpen: sRms,
      lightSide: isWalkingOut ? 'back' : 'left',
      bagType: 'new',
      blink: sBlink,
    });

    // Keep Father's own polished shoes clean (no duplicate heroShoesMesh overlay)
    heroShoesMesh.visible = false;

    // MERGED SINGLE SHADOW crossing the gate together (unbroken callback to Shot 3!)
    fatherRoadShadow.visible = true;
    fatherRoadShadow.scale.set(1.62, 1.40, 1);
    fatherRoadShadow.position.set(0.28, 0.015, zWalk + 1.15);
    fatherRoadShadow.rotation.z = -0.22;
    samRoadShadow.visible = false;

    setCardLighting(isWalkingOut ? '#C8B4A0' : '#FFF4E2', isWalkingOut ? 0.86 : 0.94, '#FFE09E', 0.52, -1);

    // NO end text card per revised §5 & §12 — fade smoothly to black on footsteps
    endEl.style.opacity = '0';
    if (T >= (EV.s12_fade || shot.t1 - 1.0)) {
      veilEl.style.opacity = String(smooth(seg(T, EV.s12_fade, shot.t1)));
    }
  }

  // Animate floating dust motes & subtle alive breathing on characters
  const posAttr = dustGeo.attributes.position;
  for (let i = 0; i < dustCount; i++) {
    posAttr.array[i * 3] = dustBase[i * 3] + Math.sin(T * 0.45 + i) * 0.14;
    posAttr.array[i * 3 + 1] = dustBase[i * 3 + 1] + Math.cos(T * 0.35 + i * 1.3) * 0.10;
  }
  posAttr.needsUpdate = true;
  dustPoints.visible = (sid === 'S01' || sid === 'S02' || sid === 'S10' || sid === 'S11' || sid === 'S12');
  const breathY = 1.0 + Math.sin(T * 2.1) * 0.012;
  const breathS = 1.0 + Math.sin(T * 2.5 + 1.2) * 0.014;
  bbMesh.scale.y *= breathY;
  samMesh.scale.y *= breathS;

  renderCaptions(T, showCaps);
  post.composer.render();
}

// ---------------------------------------------------------------------------
// Dedicated Cover Renderer (§10: Vertical 1080x1920 + Horizontal 1280x720)
// ---------------------------------------------------------------------------
function renderCover(mode = 'vertical') {
  const cw = mode === 'horizontal' ? 1280 : 1080;
  const ch = mode === 'horizontal' ? 720 : 1920;
  const stage = document.getElementById('stage');
  stage.style.width = cw + 'px'; stage.style.height = ch + 'px';
  canvas.width = cw; canvas.height = ch;
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  renderer.setSize(cw, ch, false);
  post = makePost(renderer, scene, camera, cw, ch);

  hideAll();
  capEl.style.opacity = '0';
  endEl.style.opacity = '0';
  veilEl.style.opacity = '0';
  coverEl.style.opacity = mode === 'vertical' ? '1' : '0'; // Horizontal has no text per §10 prompt

  homeSet.visible = true;
  sunDoorShaft.visible = true;
  scene.background.set('#181412');
  dirLight.color.set('#FFD88A'); dirLight.intensity = 2.6;
  dirLight.position.set(4.5, 2.8, 1.2); dirLight.target.position.set(-0.3, 0.35, 0);
  hemi.color.set('#5C4D40'); hemi.groundColor.set('#141214'); hemi.intensity = 0.25;

  camera.fov = mode === 'horizontal' ? 28 : 32;
  camera.aspect = cw / ch;
  camera.position.set(0, 0.56, mode === 'horizontal' ? 3.1 : 3.95);
  camera.lookAt(0, 0.48, 0);
  camera.updateProjectionMatrix();

  heroShoesMesh.visible = true;
  heroShoesMesh.position.set(mode === 'horizontal' ? 0.24 : 0.05, 0.22, 0.42);
  heroShoesMesh.scale.set(mode === 'horizontal' ? 0.72 : 0.58, mode === 'horizontal' ? 0.72 : 0.58, 1);
  drawHeroShoes({ polished: false, dirty: false });

  bbMesh.visible = true;
  bbMesh.position.set(mode === 'horizontal' ? 0.46 : 0.28, 0.0, 0.14);
  bbMesh.scale.set(mode === 'horizontal' ? 0.98 : 0.82, mode === 'horizontal' ? 0.98 : 0.82, 1);
  drawBB({ pose: 'kneel', expr: 'calm', lightSide: 'right', blink: 0 });

  samMesh.visible = true;
  samMesh.position.set(mode === 'horizontal' ? -0.56 : -0.34, 0.0, -0.30);
  samMesh.scale.set(mode === 'horizontal' ? 0.88 : 0.74, mode === 'horizontal' ? 0.88 : 0.74, 1);
  drawSamCard({ expr: 'shame', lightSide: 'shadow', bagType: 'old', blink: 0 });

  setCardLighting('#FFF2DC', 0.94, '#FFD98E', 0.42, 1);
  post.composer.render();
}

window.render = renderFrame;
window.renderCover = renderCover;
window.READY = true;
renderFrame(0, true);
