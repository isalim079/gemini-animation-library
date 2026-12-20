// Big Brother — The Empty Chair (989_20-dec-26_the_empty_chair)
// 1080x1920, 60 fps native, deterministic window.render(t)
// 2D drawn characters & hero props in dimensional 3D rooms with motivated tungsten/rain/porch lighting.
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const [TL, SC] = await Promise.all([
  fetch('./timeline.json').then((r) => r.json()),
  fetch('./scene.json').then((r) => r.json()),
]);

const FPS = TL.fps || 60;
const DUR = TL.dur;
const SHOTS = TL.shots;
const EV = TL.events;
const CAPS = TL.captions;
const SC_MAP = Object.fromEntries(SC.shots.map((s) => [s.id, s]));
window.DUR = DUR;
window.FPS = FPS;
window.SHOTS = SHOTS;

const canvas = document.getElementById('gl');
const titleCanvas = document.getElementById('titleCanvas');
const titleCtx = titleCanvas ? titleCanvas.getContext('2d') : null;
const capEl = document.getElementById('captions');
const coverEl = document.getElementById('coverTitle');
const veilEl = document.getElementById('blackVeil');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(1080, 1920, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#10131A');

const camera = new THREE.PerspectiveCamera(32, 1080 / 1920, 0.05, 60);
let post = makePost(renderer, scene, camera, 1080, 1920);

// Motivated lighting rig (§5 Global light design)
const hemi = new THREE.HemisphereLight('#5C7394', '#161210', 0.30);
scene.add(hemi);

const keySpot = new THREE.SpotLight('#FFB36B', 3.4, 18, Math.PI * 0.34, 0.55, 1.0);
keySpot.position.set(-1.6, 3.1, 1.8);
keySpot.castShadow = true;
keySpot.shadow.mapSize.set(1024, 1024);
keySpot.shadow.bias = -0.0005;
scene.add(keySpot);
scene.add(keySpot.target);

const porchLight = new THREE.PointLight('#FFBE72', 1.8, 10, 1.4);
porchLight.position.set(1.9, 1.8, -0.5);
scene.add(porchLight);

const phoneLight = new THREE.PointLight('#8BC8FF', 0.0, 4, 1.8);
phoneLight.position.set(0.15, 0.92, 0.45);
scene.add(phoneLight);

const frontFill = new THREE.DirectionalLight('#FFEAD2', 0.45);
frontFill.position.set(0, 1.2, 4.5);
scene.add(frontFill);

// Helpers
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a), 0, 1);
const smooth = (u) => u * u * (3 - 2 * u);
const easeOutQuart = (u) => 1 - Math.pow(1 - u, 4);

function makeCard(w, h, cw, ch, pivotBottom = true) {
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(w, h);
  if (pivotBottom) geo.translate(0, h * 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return { c, ctx, tex, mat, mesh };
}

function makeMat(hex, rough = 0.9) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0.02 });
}

// =========================================================================
// SET 1: MOTHER'S DINING CORNER (Hero Room)
// =========================================================================
const diningSet = new THREE.Group();
scene.add(diningSet);

// Floorboards
const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeMat('#3B2A1E', 0.88));
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.receiveShadow = true;
diningSet.add(floorMesh);

// Back wall (warm muted plaster)
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), makeMat('#54453B', 0.94));
backWall.position.set(0, 2.4, -2.0);
backWall.receiveShadow = true;
diningSet.add(backWall);

// Window left with cool evening/rain blue glow & thin curtain
const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.75, 0.08), makeMat('#2B201A'));
winFrame.position.set(-1.55, 1.72, -1.94);
diningSet.add(winFrame);
const winPaneMat = new THREE.MeshBasicMaterial({ color: '#39557A' });
const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.58), winPaneMat);
winPane.position.set(-1.55, 1.72, -1.89);
diningSet.add(winPane);
const curtainL = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 1.72), makeMat('#97A5B5', 0.95));
curtainL.position.set(-2.02, 1.72, -1.84);
diningSet.add(curtainL);

// Door right with glass pane & warm porch light glow
const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.38, 0.10), makeMat('#2E1F16'));
doorFrame.position.set(1.52, 1.19, -1.92);
diningSet.add(doorFrame);
const doorGlassMat = new THREE.MeshBasicMaterial({ color: '#A87948' });
const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.10), doorGlassMat);
doorGlass.position.set(1.52, 1.62, -1.85);
diningSet.add(doorGlass);

// Silhouette shadow on door glass (Mrs. Rahman outside in Shot 5)
const doorSilMat = new THREE.MeshBasicMaterial({ color: '#141216', transparent: true, opacity: 0.0 });
const doorSil = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.95), doorSilMat);
doorSil.position.set(1.52, 1.48, -1.82);
diningSet.add(doorSil);

// Wall clock (motif)
const clockCanvas = document.createElement('canvas');
clockCanvas.width = 256; clockCanvas.height = 256;
const clockCtx = clockCanvas.getContext('2d');
const clockTex = new THREE.CanvasTexture(clockCanvas);
clockTex.colorSpace = THREE.SRGBColorSpace;
const clockMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
clockMesh.position.set(-0.15, 2.08, -1.92);
diningSet.add(clockMesh);

function drawClock(sec) {
  clockCtx.clearRect(0, 0, 256, 256);
  clockCtx.fillStyle = '#E8DFCF';
  clockCtx.strokeStyle = '#1C120F';
  clockCtx.lineWidth = 12;
  clockCtx.beginPath(); clockCtx.arc(128, 128, 108, 0, Math.PI * 2); clockCtx.fill(); clockCtx.stroke();
  // Ticks
  clockCtx.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    clockCtx.beginPath();
    clockCtx.moveTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82);
    clockCtx.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96);
    clockCtx.stroke();
  }
  // Hour hand (~8:40 PM), minute hand, ticking second hand
  clockCtx.strokeStyle = '#1C120F'; clockCtx.lineWidth = 10;
  clockCtx.beginPath(); clockCtx.moveTo(128, 128); clockCtx.lineTo(74, 154); clockCtx.stroke();
  clockCtx.lineWidth = 7;
  clockCtx.beginPath(); clockCtx.moveTo(128, 128); clockCtx.lineTo(106, 62); clockCtx.stroke();
  const sa = (Math.floor(sec) / 60) * Math.PI * 2 - Math.PI / 2;
  clockCtx.strokeStyle = '#9E3328'; clockCtx.lineWidth = 4;
  clockCtx.beginPath(); clockCtx.moveTo(128, 128); clockCtx.lineTo(128 + Math.cos(sa) * 78, 128 + Math.sin(sa) * 78); clockCtx.stroke();
  clockTex.needsUpdate = true;
}

// Overhead tungsten bulb pendant (motivated practical)
const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.1, 8), makeMat('#181412'));
lampCord.position.set(-0.35, 2.75, 0.0);
diningSet.add(lampCord);
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 18, 1, true), makeMat('#3B2A22'));
lampShade.position.set(-0.35, 2.22, 0.0);
diningSet.add(lampShade);
const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: '#FFE4A8' }));
lampBulb.position.set(-0.35, 2.13, 0.0);
diningSet.add(lampBulb);

// Wooden dining table (center, proportioned for 9:16 vertical framing)
const tableGroup = new THREE.Group();
diningSet.add(tableGroup);
const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.07, 0.72), makeMat('#6A4226', 0.78));
tableTop.position.set(0.0, 0.74, 0.0);
tableTop.castShadow = true;
tableTop.receiveShadow = true;
tableGroup.add(tableTop);
for (const [lx, lz] of [[-0.44, -0.28], [0.44, -0.28], [-0.44, 0.28], [0.44, 0.28]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), makeMat('#472A16'));
  leg.position.set(lx, 0.36, lz);
  leg.castShadow = true;
  tableGroup.add(leg);
}

// Chair cast shadow disc on floor
const chairShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.44, 24),
  new THREE.MeshBasicMaterial({ color: '#0A0706', transparent: true, opacity: 0.48 }),
);
chairShadow.rotation.x = -Math.PI / 2;
chairShadow.position.set(0.86, 0.005, 0.04);
diningSet.add(chairShadow);

// Diagonal volumetric-style 2D golden afternoon/hearth window shaft (soft feathered gradient, Let's Eat signature!)
const shaftC = document.createElement('canvas');
shaftC.width = 256; shaftC.height = 256;
const shaftCtx = shaftC.getContext('2d');
const sg = shaftCtx.createLinearGradient(0, 0, 256, 0);
sg.addColorStop(0.0, 'rgba(222, 204, 179, 0.0)');
sg.addColorStop(0.28, 'rgba(222, 204, 179, 0.72)');
sg.addColorStop(0.55, 'rgba(255, 224, 174, 0.95)');
sg.addColorStop(0.82, 'rgba(222, 204, 179, 0.45)');
sg.addColorStop(1.0, 'rgba(222, 204, 179, 0.0)');
shaftCtx.fillStyle = sg;
shaftCtx.fillRect(0, 0, 256, 256);
const shaftTex = new THREE.CanvasTexture(shaftC);
shaftTex.colorSpace = THREE.SRGBColorSpace;
const sunShaftMat = new THREE.MeshBasicMaterial({
  map: shaftTex,
  transparent: true,
  opacity: 0.22,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const sunShaft = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.8), sunShaftMat);
sunShaft.position.set(-0.42, 1.48, -0.82);
sunShaft.rotation.z = -0.40;
diningSet.add(sunShaft);

// Warm key-beam dust motes
const dustCount = 40;
const dustBase = new Float32Array(dustCount * 3);
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  const rx = Math.sin(i * 19.3) * 1.1 - 0.1;
  const ry = 0.55 + ((i * 0.37) % 1.55);
  const rz = Math.cos(i * 11.7) * 0.8;
  dustBase[i * 3] = rx; dustBase[i * 3 + 1] = ry; dustBase[i * 3 + 2] = rz;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#FFE4A8', size: 0.022, transparent: true, opacity: 0.50 }));
diningSet.add(dustPoints);

// =========================================================================
// SET 2: RAINY NIGHT LANE (Shots 4 & 9 — Two Windows + Porch Light + Wet Reflections)
// =========================================================================
const laneSet = new THREE.Group();
laneSet.visible = false;
scene.add(laneSet);

const wetLane = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), makeMat('#121824', 0.25));
wetLane.rotation.x = -Math.PI / 2;
laneSet.add(wetLane);

// Left house: Mrs. Rahman's house & lit window (proportioned for 9:16 narrow lane!)
const leftHouse = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.6, 1.0), makeMat('#1D2432', 0.92));
leftHouse.position.set(-0.92, 1.8, -2.3);
laneSet.add(leftHouse);
const rahmanWinMat = new THREE.MeshBasicMaterial({ color: '#FFCB7D' });
const rahmanWin = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.96), rahmanWinMat);
rahmanWin.position.set(-0.76, 1.62, -1.78);
laneSet.add(rahmanWin);

// Right house: Mother's house, doorway, lit dining window & soft radial porch glow
const rightHouse = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.6, 1.0), makeMat('#242733', 0.92));
rightHouse.position.set(0.95, 1.8, -2.3);
laneSet.add(rightHouse);
const motherWin = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.82), new THREE.MeshBasicMaterial({ color: '#FFCA7A' }));
motherWin.position.set(1.06, 1.62, -1.78);
laneSet.add(motherWin);
const porchDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.68), new THREE.MeshBasicMaterial({ color: '#3A2618' }));
porchDoor.position.set(0.38, 0.86, -1.78);
laneSet.add(porchDoor);
const porchBulbGlow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), new THREE.MeshBasicMaterial({ color: '#FFF0C4' }));
porchBulbGlow.position.set(0.38, 1.90, -1.68);
laneSet.add(porchBulbGlow);

// Soft radial-gradient glow halo (replaces hard flat circle!)
const haloC = document.createElement('canvas');
haloC.width = 256; haloC.height = 256;
const haloCtx = haloC.getContext('2d');
const hg = haloCtx.createRadialGradient(128, 128, 6, 128, 128, 124);
hg.addColorStop(0.0, 'rgba(255, 232, 174, 0.95)');
hg.addColorStop(0.32, 'rgba(255, 196, 112, 0.42)');
hg.addColorStop(0.68, 'rgba(255, 175, 88, 0.12)');
hg.addColorStop(1.0, 'rgba(255, 175, 88, 0.0)');
haloCtx.fillStyle = hg;
haloCtx.fillRect(0, 0, 256, 256);
const haloTex = new THREE.CanvasTexture(haloC);
haloTex.colorSpace = THREE.SRGBColorSpace;
const porchHalo = new THREE.Mesh(
  new THREE.PlaneGeometry(1.55, 1.55),
  new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
);
porchHalo.position.set(0.38, 1.88, -1.65);
laneSet.add(porchHalo);

// Three soft gold reflection ribbons on wet lane stone (all 3 visible inside 9:16!)
const reflRibbons = [];
for (const rx of [-0.76, 0.38, 1.06]) {
  const r = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 2.8),
    new THREE.MeshBasicMaterial({ color: '#FFC978', transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  r.rotation.x = -Math.PI / 2;
  r.position.set(rx, 0.01, -0.2);
  laneSet.add(r);
  reflRibbons.push(r);
}

// Rain streaks (Shots 4, 5, 6)
const rainGroup = new THREE.Group();
scene.add(rainGroup);
const rainDrops = [];
const rainMat = new THREE.MeshBasicMaterial({ color: '#BFD8F2', transparent: true, opacity: 0.36 });
for (let i = 0; i < 65; i++) {
  const drop = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.28), rainMat);
  drop.rotation.z = -0.14;
  drop.userData = { x: ((i * 0.73) % 4.8) - 2.4, y: (i * 0.41) % 3.6, z: ((i * 0.29) % 2.4) - 1.2, sp: 3.8 + (i % 4) * 0.6 };
  rainGroup.add(drop);
  rainDrops.push(drop);
}

// =========================================================================
// 2D DRAWN CHARACTER & HERO PROP CARDS
// =========================================================================
const motherCard = makeCard(1.06, 1.44, 680, 960, true);
const rahmanCard = makeCard(1.12, 1.54, 680, 960, true);
const chairCard = makeCard(0.76, 1.02, 520, 640, true);
const tablePropsCard = makeCard(1.04, 0.44, 720, 270, false);
const phoneCard = makeCard(0.42, 0.50, 420, 480, false);

scene.add(motherCard.mesh, rahmanCard.mesh, chairCard.mesh, tablePropsCard.mesh, phoneCard.mesh);

function hideAll() {
  diningSet.visible = false;
  tableGroup.visible = true;
  laneSet.visible = false;
  rainGroup.visible = false;
  motherCard.mesh.visible = false;
  rahmanCard.mesh.visible = false;
  chairCard.mesh.visible = false;
  tablePropsCard.mesh.visible = false;
  phoneCard.mesh.visible = false;
  doorSilMat.opacity = 0.0;
  phoneLight.intensity = 0.0;
  coverEl.style.opacity = '0';
  veilEl.style.opacity = '0';
}

// Kinetic Word-by-Word Ramp-Up Captions (never shows bracket tags!)
let lastCapId = null;
function renderCaptions(T, showCaps) {
  if (!showCaps) {
    capEl.style.opacity = '0';
    return;
  }
  const active = CAPS.find((c) => T >= c.t0 - 0.04 && T <= c.t1);
  if (!active) {
    capEl.style.opacity = '0';
    lastCapId = null;
    return;
  }
  if (lastCapId !== active.id) {
    capEl.className = active.who === 'narrator' ? 'narr' : '';
    capEl.innerHTML = active.words
      .map((w, i) => `<span class="word${w.emp ? ' emp' : ''}" data-i="${i}">${w.w}</span>`)
      .join(' ');
    lastCapId = active.id;
  }
  const exitU = seg(T, active.t1 - 0.16, active.t1);
  capEl.style.opacity = String(1 - exitU);
  capEl.style.transform = `translateY(${(-exitU * 18).toFixed(1)}px)`;
  const spans = capEl.querySelectorAll('.word');
  active.words.forEach((w, i) => {
    const el = spans[i];
    if (!el) return;
    const u = seg(T, w.t0 - 0.02, w.t0 + 0.22);
    const e = easeOutQuart(u);
    const ty = lerp(38, 0, e);
    const blur = lerp(5.5, 0, e);
    const sc = w.emp ? lerp(0.95, 1.16, e) : lerp(0.92, 1.0, e);
    el.style.opacity = String(e.toFixed(3));
    el.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
  });
}

// =========================================================================
// DETERMINISTIC FRAME RENDERER: window.render(t, showCaps)
// =========================================================================
function renderFrame(t, showCaps = true) {
  const T = clamp(t, 0, DUR);
  const fIdx = Math.min(TL.frames - 1, Math.max(0, Math.floor(T * FPS)));
  const Td = Math.floor(T * 15) / 15; // 15 fps stepped 2D drawing cadence on twos @ 30 fps
  const mRms = TL.rms_mother[fIdx] || 0;
  const rRms = TL.rms_rahman[fIdx] || 0;
  const mBlink = Math.sin(T * 1.45) > 0.985 ? 1 : 0;
  const rBlink = Math.sin(T * 1.2 + 2.1) > 0.985 ? 1 : 0;

  let shot = SHOTS[SHOTS.length - 1];
  for (const s of SHOTS) {
    if (T >= s.t0 && T < s.t1) {
      shot = s;
      break;
    }
  }
  const sid = shot.id;
  const su = seg(T, shot.t0, shot.t1);
  const sc = SC_MAP[sid];

  // Camera interpolation (numeric 1:1 keys + subtle breath drift; S01 splits into 3-shot Let's Eat visual hook montage!)
  camera.aspect = 1080 / 1920;
  const breathX = Math.sin(T * 0.7) * 0.007;
  const breathY = Math.cos(T * 0.55) * 0.005;
  if (sid === 'S01' && T < 3.2) {
    // S01A: ECU centered on steaming hero dinner plate + aligned spoon (Let's Eat Act 1 Hook!)
    const uA = smooth(seg(T, 0.0, 3.2));
    camera.fov = 23;
    camera.position.set(lerp(0.22, 0.28, uA) + breathX, lerp(1.05, 1.01, uA) + breathY, lerp(1.92, 1.72, uA));
    camera.lookAt(0.26, 0.88, 0.06);
  } else if (sid === 'S01' && T < 6.4) {
    // S01B: MCU Mother warm rim-lit with reading glasses
    const uB = smooth(seg(T, 3.2, 6.4));
    camera.fov = 26;
    camera.position.set(lerp(-0.46, -0.34, uB) + breathX, 1.24 + breathY, lerp(2.55, 2.38, uB));
    camera.lookAt(-0.42, 1.18, -0.18);
  } else {
    camera.fov = sc.fov;
    camera.position.set(
      lerp(sc.p0[0], sc.p1[0], su) + breathX,
      lerp(sc.p0[1], sc.p1[1], su) + breathY,
      lerp(sc.p0[2], sc.p1[2], su),
    );
    camera.lookAt(lerp(sc.l0[0], sc.l1[0], su), lerp(sc.l0[1], sc.l1[1], su), lerp(sc.l0[2], sc.l1[2], su));
  }
  camera.updateProjectionMatrix();

  hideAll();
  drawClock(T);
  sunShaft.visible = (sid === 'S01' || sid === 'S07' || sid === 'S08');
  sunShaftMat.opacity = sid === 'S08' ? 0.18 : (sid === 'S07' ? 0.15 : 0.13);

  // Update floating dust motes
  const dp = dustGeo.attributes.position;
  for (let i = 0; i < dustCount; i++) {
    dp.array[i * 3] = dustBase[i * 3] + Math.sin(T * 0.4 + i) * 0.09;
    dp.array[i * 3 + 1] = dustBase[i * 3 + 1] + Math.cos(T * 0.3 + i * 1.3) * 0.07;
  }
  dp.needsUpdate = true;

  // Update rain drops if visible
  const animRain = (opacity = 0.36) => {
    rainGroup.visible = true;
    rainMat.opacity = opacity;
    for (const d of rainDrops) {
      const u = d.userData;
      d.position.set(u.x - ((T * u.sp * 0.14) % 1.0), 3.6 - ((u.y + T * u.sp) % 3.8), u.z);
    }
  };

  if (sid === 'S01') {
    // Shot 1 — The ritual: Mother sets plates & straightens empty chair by 1 cm
    diningSet.visible = true;
    scene.background.set('#141214');
    keySpot.intensity = 3.6; keySpot.color.set('#FFB36B');
    hemi.color.set('#4D668A'); hemi.intensity = 0.30;
    porchLight.intensity = 1.6;
    winPaneMat.color.set('#385378');

    const chairShift = smooth(seg(T, EV.s01_chair_straighten, EV.s01_chair_straighten + 0.55)) * 0.05;
    chairCard.mesh.visible = true;
    chairCard.mesh.position.set(0.56 - chairShift, 0.0, 0.14);
    window.EmptyChairProps.drawEmptyChair(chairCard.ctx, { seatLit: false, caneHooked: false });
    chairCard.tex.needsUpdate = true;
    chairShadow.position.set(0.60 - chairShift, 0.005, 0.12);

    motherCard.mesh.visible = true;
    motherCard.mesh.position.set(-0.44, 0.34, -0.22);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: T < EV.s01_chair_straighten ? 'set_plate' : 'stand',
      expr: 'calm',
      lightSide: 'left',
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    tablePropsCard.mesh.visible = true;
    tablePropsCard.mesh.position.set(0.0, 0.90, 0.06);
    window.EmptyChairProps.drawTableSettings(tablePropsCard.ctx, { covered: false, steamPhase: Td });
    tablePropsCard.tex.needsUpdate = true;
  } else if (sid === 'S02') {
    // Shot 2 — The call: phone glows cool blue on Mother's face -> frozen son -> dies
    diningSet.visible = true;
    scene.background.set('#111218');
    const isConnected = T >= EV.s02_connect && T < EV.s02_call_dead;
    const isDead = T >= EV.s02_call_dead;
    const phoneState = isDead ? 'dead' : (isConnected ? 'frozen_son' : 'ringing');
    phoneLight.intensity = isDead ? 0.0 : (isConnected ? 2.1 : 1.1);
    keySpot.intensity = isDead ? 2.8 : 3.2;

    chairCard.mesh.visible = true;
    chairCard.mesh.position.set(0.54, 0.0, -0.35);
    window.EmptyChairProps.drawEmptyChair(chairCard.ctx, { seatLit: false });
    chairCard.tex.needsUpdate = true;

    motherCard.mesh.visible = true;
    motherCard.mesh.position.set(-0.30, 0.50, -0.10);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: 'sit',
      expr: isDead ? 'quiet_ache' : 'hopeful',
      lightSide: isDead ? 'left' : 'split',
      mouthOpen: mRms,
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    phoneCard.mesh.visible = true;
    phoneCard.mesh.position.set(0.24, 0.98, 0.28);
    window.EmptyChairProps.drawPhoneStand(phoneCard.ctx, { screenState: phoneState, shimmer: T });
    phoneCard.tex.needsUpdate = true;
  } else if (sid === 'S03') {
    // Shot 3 — Eating alone: covers his plate with steel bowl, half-full water glass, chair in shade
    diningSet.visible = true;
    scene.background.set('#101116');
    keySpot.intensity = 3.1;
    hemi.intensity = 0.26;

    chairCard.mesh.visible = true;
    chairCard.mesh.position.set(0.56, 0.0, 0.06);
    window.EmptyChairProps.drawEmptyChair(chairCard.ctx, { seatLit: false });
    chairCard.tex.needsUpdate = true;

    motherCard.mesh.visible = true;
    motherCard.mesh.position.set(-0.48, 0.50, -0.14);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: 'sit',
      expr: 'quiet_ache',
      lightSide: 'left',
      mouthOpen: mRms,
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    tablePropsCard.mesh.visible = true;
    tablePropsCard.mesh.position.set(0.0, 0.90, 0.06);
    window.EmptyChairProps.drawTableSettings(tablePropsCard.ctx, {
      covered: T >= EV.s03_bowl_cover,
      halfGlass: T >= EV.s03_water_pour,
      steamPhase: Td,
    });
    tablePropsCard.tex.needsUpdate = true;
  } else if (sid === 'S04') {
    // Shot 4 — The other window: exterior rain insert, Mrs. Rahman silhouette in lit window across lane
    laneSet.visible = true;
    scene.background.set('#0B101C');
    hemi.color.set('#3A5378'); hemi.intensity = 0.25;
    keySpot.intensity = 0.4;
    porchLight.intensity = 2.4;
    porchLight.position.set(0.75, 2.15, -1.3);
    animRain(0.42);

    rahmanCard.mesh.visible = true;
    rahmanCard.mesh.position.set(-0.76, 1.15, -1.72);
    rahmanCard.mesh.scale.set(0.46, 0.46, 1);
    window.EmptyChairRahman.drawRahman(rahmanCard.ctx, { pose: 'silhouette' });
    rahmanCard.tex.needsUpdate = true;
  } else if (sid === 'S05') {
    // Shot 5 — Rain evening, second failure -> cut to Mrs. Rahman's lit window during N7 intro -> cut back inside for knock!
    const showRahmanWin = EV.s05_rahman_win_start != null && T >= EV.s05_rahman_win_start && T < EV.s05_rahman_win_end;
    if (showRahmanWin) {
      laneSet.visible = true;
      scene.background.set('#0B101E');
      hemi.color.set('#3A537A'); hemi.intensity = 0.28;
      keySpot.intensity = 0.5;
      porchLight.intensity = 2.4;
      porchLight.position.set(0.38, 1.90, -1.2);
      animRain(0.68);
      camera.fov = 29;
      camera.position.set(-0.56, 1.15, 4.45);
      camera.lookAt(-0.62, 1.05, -1.65);
      camera.updateProjectionMatrix();

      rahmanCard.mesh.visible = true;
      rahmanCard.mesh.position.set(-0.76, 1.15, -1.72);
      rahmanCard.mesh.scale.set(0.46, 0.46, 1);
      window.EmptyChairRahman.drawRahman(rahmanCard.ctx, { pose: 'silhouette' });
      rahmanCard.tex.needsUpdate = true;

      reflRibbons.forEach((r, idx) => {
        r.material.opacity = 0.22 + Math.sin(T * 2.5 + idx) * 0.05;
      });
    } else {
      diningSet.visible = true;
      scene.background.set('#0E1320');
      winPaneMat.color.set('#284672');
      hemi.color.set('#3C5F92'); hemi.intensity = 0.38;
      const flicker = 1.0 + Math.sin(T * 19.0) * 0.03;
      keySpot.intensity = 2.9 * flicker;

      const hasKnock = T >= EV.s05_knock - 0.25;
      doorSilMat.opacity = hasKnock ? smooth(seg(T, EV.s05_knock - 0.25, EV.s05_knock + 0.1)) * 0.78 : 0.0;

      chairCard.mesh.visible = true;
      chairCard.mesh.position.set(0.56, 0.0, 0.05);
      window.EmptyChairProps.drawEmptyChair(chairCard.ctx, { seatLit: false });
      chairCard.tex.needsUpdate = true;

      motherCard.mesh.visible = true;
      motherCard.mesh.position.set(-0.36, 0.50, -0.12);
      window.EmptyChairMother.drawMother(motherCard.ctx, {
        pose: 'sit',
        expr: hasKnock ? 'listening' : 'quiet_ache',
        lightSide: 'split',
        mouthOpen: mRms,
        blink: mBlink,
        headTilt: hasKnock ? -0.06 : 0.04,
      });
      motherCard.tex.needsUpdate = true;

      tablePropsCard.mesh.visible = true;
      tablePropsCard.mesh.position.set(0.0, 0.90, 0.06);
      window.EmptyChairProps.drawTableSettings(tablePropsCard.ctx, { covered: true, steamPhase: Td });
      tablePropsCard.tex.needsUpdate = true;

      phoneCard.mesh.visible = true;
      phoneCard.mesh.position.set(-0.06, 0.94, 0.34);
      window.EmptyChairProps.drawPhoneStand(phoneCard.ctx, {
        screenState: T < EV.s05_phone_die ? 'ringing' : 'off',
        shimmer: T,
      });
      phoneCard.tex.needsUpdate = true;
    }
  } else if (sid === 'S06') {
    // Shot 6 — The door: Mother inside warm, Mrs. Rahman outside blue/wet holding two steaming tea cups
    diningSet.visible = true;
    tableGroup.visible = false;
    scene.background.set('#0F1522');
    keySpot.intensity = 3.2;
    porchLight.intensity = 2.8;
    porchLight.position.set(0.95, 2.05, -0.35);
    animRain(0.32);

    motherCard.mesh.visible = true;
    motherCard.mesh.position.set(-0.30, 0.14, 0.04);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: 'doorway',
      expr: 'listening',
      lightSide: 'left',
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    rahmanCard.mesh.visible = true;
    rahmanCard.mesh.position.set(0.36, 0.12, -0.04);
    rahmanCard.mesh.scale.set(1, 1, 1);
    window.EmptyChairRahman.drawRahman(rahmanCard.ctx, {
      pose: 'stand',
      expr: 'dry_calm',
      lightSide: 'top',
      holdingTray: true,
      wetRain: true,
      steamPhase: T,
      mouthOpen: rRms,
      blink: rBlink,
    });
    rahmanCard.tex.needsUpdate = true;
  } else if (sid === 'S07') {
    // Shot 7 — PEAK: The chair is pulled out into warm light -> seat brightens!
    diningSet.visible = true;
    scene.background.set('#161314');
    keySpot.intensity = 3.9;
    hemi.intensity = 0.32;

    const pullU = smooth(seg(T, EV.s07_chair_scrape, EV.s07_chair_scrape + 0.85));
    const satDown = T >= EV.s07_cane_tap;
    const chairX = lerp(0.56, 0.38, pullU);

    chairCard.mesh.visible = true;
    chairCard.mesh.position.set(chairX, 0.0, 0.06);
    window.EmptyChairProps.drawEmptyChair(chairCard.ctx, {
      seatLit: pullU > 0.35,
      caneHooked: satDown,
    });
    chairCard.tex.needsUpdate = true;
    chairShadow.position.set(chairX + lerp(0.08, -0.04, pullU), 0.005, 0.06);

    motherCard.mesh.visible = true;
    motherCard.mesh.position.set(lerp(-0.24, -0.38, smooth(seg(T, EV.s07_cane_tap, EV.s07_uncover + 0.5))), 0.36, -0.14);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: pullU > 0.05 && !satDown ? 'reach_chair' : 'stand',
      expr: 'calm',
      lightSide: 'left',
      armReach: pullU > 0.05 && !satDown ? 0.9 : 0.2,
      mouthOpen: mRms,
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    rahmanCard.mesh.visible = true;
    rahmanCard.mesh.position.set(lerp(0.54, 0.38, smooth(seg(T, EV.s07_chair_scrape + 0.6, EV.s07_cane_tap + 0.2))), satDown ? 0.50 : 0.28, 0.08);
    rahmanCard.mesh.scale.set(1, 1, 1);
    window.EmptyChairRahman.drawRahman(rahmanCard.ctx, {
      pose: satDown ? 'sit' : 'stand',
      expr: 'dry_calm',
      lightSide: 'left',
      showCane: !satDown,
      blink: rBlink,
    });
    rahmanCard.tex.needsUpdate = true;

    tablePropsCard.mesh.visible = true;
    tablePropsCard.mesh.position.set(0.0, 0.90, 0.06);
    window.EmptyChairProps.drawTableSettings(tablePropsCard.ctx, {
      covered: T < EV.s07_uncover,
      steamPhase: Td,
    });
    tablePropsCard.tex.needsUpdate = true;
  } else if (sid === 'S08') {
    // Shot 8 — Eating together: shared warm light, equal water glasses, Mother's first real laugh
    diningSet.visible = true;
    scene.background.set('#181414');
    keySpot.intensity = 3.9;
    keySpot.color.set('#FFBE74');
    hemi.color.set('#6E7C94'); hemi.intensity = 0.36;

    chairCard.mesh.visible = true;
    chairCard.mesh.position.set(0.46, 0.0, 0.02);
    window.EmptyChairProps.drawEmptyChair(chairCard.ctx, { seatLit: true, caneHooked: true });
    chairCard.tex.needsUpdate = true;

    motherCard.mesh.visible = true;
    motherCard.mesh.position.set(-0.42, 0.50, -0.06);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: 'sit',
      expr: T >= EV.s08_piano_enter - 0.1 ? 'warm_laugh' : 'hopeful',
      lightSide: 'left',
      mouthOpen: mRms,
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    rahmanCard.mesh.visible = true;
    rahmanCard.mesh.position.set(0.42, 0.50, 0.06);
    rahmanCard.mesh.scale.set(1, 1, 1);
    window.EmptyChairRahman.drawRahman(rahmanCard.ctx, {
      pose: 'sit',
      expr: 'wry_warm',
      lightSide: 'left',
      showCane: false,
      mouthOpen: rRms,
      blink: rBlink,
    });
    rahmanCard.tex.needsUpdate = true;

    tablePropsCard.mesh.visible = true;
    tablePropsCard.mesh.position.set(0.0, 0.90, 0.14);
    window.EmptyChairProps.drawTableSettings(tablePropsCard.ctx, {
      covered: false,
      equalGlasses: true,
      steamPhase: Td,
    });
    tablePropsCard.tex.needsUpdate = true;
  } else if (sid === 'S09') {
    // Shot 9 — Professional ending: rain stopped, two lit windows + porch light reflecting 3 gold ribbons on wet stone. NO TEXT CARD.
    laneSet.visible = true;
    scene.background.set('#0B1120');
    hemi.color.set('#3E5880'); hemi.intensity = 0.28;
    keySpot.intensity = 0.6;
    porchLight.intensity = 3.2;
    porchLight.position.set(0.38, 1.90, -1.2);

    const doorClosed = T >= EV.s09_door_close;
    motherCard.mesh.visible = !doorClosed;
    motherCard.mesh.position.set(0.38, 0.02, -1.62);
    motherCard.mesh.scale.set(0.76, 0.76, 1);
    window.EmptyChairMother.drawMother(motherCard.ctx, {
      pose: 'doorway',
      expr: 'dignity',
      lightSide: 'right',
      mouthOpen: mRms,
      blink: mBlink,
    });
    motherCard.tex.needsUpdate = true;

    rahmanCard.mesh.visible = true;
    rahmanCard.mesh.position.set(-0.76, 1.15, -1.72);
    rahmanCard.mesh.scale.set(0.46, 0.46, 1);
    window.EmptyChairRahman.drawRahman(rahmanCard.ctx, { pose: 'silhouette' });
    rahmanCard.tex.needsUpdate = true;

    // Gentle shimmer on wet lane ribbons
    reflRibbons.forEach((r, idx) => {
      r.material.opacity = 0.26 + Math.sin(T * 1.4 + idx) * 0.03;
    });

    if (T >= EV.s09_fade) {
      veilEl.style.opacity = String(smooth(seg(T, EV.s09_fade, shot.t1)));
    }
  }

  // Subtle alive breathing on characters
  motherCard.mesh.scale.y = (sid === 'S09' ? 0.76 : 1.0) * (1.0 + Math.sin(T * 2.0) * 0.011);
  if (sid !== 'S04' && sid !== 'S09' && !(sid === 'S05' && EV.s05_rahman_win_start != null && T >= EV.s05_rahman_win_start && T < EV.s05_rahman_win_end)) {
    rahmanCard.mesh.scale.y = 1.0 + Math.sin(T * 1.85 + 1.1) * 0.011;
  }

  // Let's Eat measured transition grammar: 0.8s fade-through at S03->S04, soft 0.75-0.80s dissolves at S04->S05, S07->S08, S08->S09
  let veil = Number(veilEl.style.opacity || '0');
  const fadeThru = (edgeT, halfDur) => Math.max(0, 1 - Math.abs(T - edgeT) / halfDur);
  veil = Math.max(veil, fadeThru(0.0, 0.35)); // gentle opening fade-in
  veil = Math.max(veil, fadeThru(SHOTS[3].t0, 0.42)); // S03 -> S04 fade-through-black (0.84s)
  veil = Math.max(veil, fadeThru(SHOTS[4].t0, 0.36) * 0.72); // S04 -> S05 soft dissolve (0.72s)
  veil = Math.max(veil, fadeThru(SHOTS[7].t0, 0.36) * 0.65); // S07 -> S08 soft dissolve (0.72s)
  veil = Math.max(veil, fadeThru(SHOTS[8].t0, 0.40) * 0.75); // S08 -> S09 soft dissolve (0.80s)
  veilEl.style.opacity = String(clamp(veil, 0, 1).toFixed(3));

  renderTitleCard(T);
  renderCaptions(T, showCaps);
  post.composer.render();
}

// =========================================================================
// HAND-WRITTEN BRUSH-STROKE TITLE REVEAL (YZSIcq5qrWs inspired: soft warm dim veil
// + organic left-to-right stroke-by-stroke write-on for 'the EMPTY CHAIR')
// =========================================================================
const TITLE_STROKES = {
  E: [
    [[0.78, 0.08], [0.16, 0.08], [0.12, 0.50], [0.16, 0.92], [0.80, 0.92]],
    [[0.15, 0.50], [0.66, 0.48]],
  ],
  M: [
    [[0.08, 0.94], [0.14, 0.10], [0.50, 0.62], [0.84, 0.10], [0.92, 0.94]],
  ],
  P: [
    [[0.18, 0.94], [0.18, 0.10]],
    [[0.18, 0.12], [0.62, 0.10], [0.84, 0.24], [0.82, 0.44], [0.58, 0.56], [0.18, 0.56]],
  ],
  T: [
    [[0.06, 0.12], [0.94, 0.10]],
    [[0.50, 0.12], [0.48, 0.94]],
  ],
  Y: [
    [[0.10, 0.10], [0.48, 0.52], [0.88, 0.10]],
    [[0.48, 0.52], [0.46, 0.94]],
  ],
  C: [
    [[0.84, 0.22], [0.62, 0.08], [0.30, 0.14], [0.12, 0.42], [0.14, 0.72], [0.34, 0.92], [0.66, 0.92], [0.86, 0.78]],
  ],
  H: [
    [[0.16, 0.08], [0.16, 0.94]],
    [[0.84, 0.08], [0.82, 0.94]],
    [[0.16, 0.50], [0.83, 0.49]],
  ],
  A: [
    [[0.10, 0.94], [0.48, 0.08], [0.88, 0.94]],
    [[0.25, 0.64], [0.73, 0.62]],
  ],
  I: [
    [[0.30, 0.10], [0.70, 0.10]],
    [[0.50, 0.10], [0.50, 0.92]],
    [[0.28, 0.92], [0.72, 0.92]],
  ],
  R: [
    [[0.18, 0.94], [0.18, 0.10]],
    [[0.18, 0.12], [0.60, 0.10], [0.82, 0.24], [0.78, 0.44], [0.54, 0.54], [0.18, 0.54]],
    [[0.48, 0.54], [0.86, 0.94]],
  ],
};

function strokePolylinePartial(ctx, pts, frac, jitterSeed) {
  if (frac <= 0 || pts.length < 2) return;
  let total = 0;
  const segLens = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segLens.push(d);
    total += d;
  }
  const target = total * clamp(frac, 0, 1);
  let acc = 0;
  ctx.beginPath();
  const jx = Math.sin(jitterSeed * 12.7) * 1.4;
  const jy = Math.cos(jitterSeed * 9.3) * 1.4;
  ctx.moveTo(pts[0][0] + jx, pts[0][1] + jy);
  for (let i = 1; i < pts.length; i++) {
    const d = segLens[i - 1];
    if (acc + d <= target) {
      ctx.lineTo(pts[i][0] + Math.sin((jitterSeed + i) * 11.3) * 1.2, pts[i][1] + Math.cos((jitterSeed + i) * 7.9) * 1.2);
      acc += d;
    } else {
      const u = d > 1e-4 ? (target - acc) / d : 0;
      const px = lerp(pts[i - 1][0], pts[i][0], u);
      const py = lerp(pts[i - 1][1], pts[i][1], u);
      ctx.lineTo(px, py);
      break;
    }
  }
  ctx.stroke();
}

function drawBrushWord(ctx, word, cx, cy, boxW, boxH, gap, progress, opts) {
  const letters = word.split('');
  const totalW = letters.length * boxW + (letters.length - 1) * gap;
  const startX = cx - totalW * 0.5;
  const n = letters.length;
  for (let li = 0; li < n; li++) {
    const ch = letters[li];
    const strokes = TITLE_STROKES[ch];
    if (!strokes) continue;
    const lp = clamp((progress * n - li * 0.72) / (1.0 + (n - 1) * 0.28), 0, 1);
    if (lp <= 0) continue;
    const ox = startX + li * (boxW + gap);
    const oy = cy - boxH * 0.5 + Math.sin(li * 1.7) * 5;
    const mapped = strokes.map((st) => st.map(([u, v]) => [ox + u * boxW, oy + v * boxH]));
    const sc = mapped.length;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (opts.outerColor) {
      ctx.strokeStyle = opts.outerColor;
      ctx.lineWidth = opts.outerWidth;
      ctx.shadowColor = opts.glowColor || 'transparent';
      ctx.shadowBlur = opts.glowBlur || 0;
      for (let si = 0; si < sc; si++) {
        const sp = clamp(lp * sc - si, 0, 1);
        strokePolylinePartial(ctx, mapped[si], sp, opts.boil + li * 7 + si * 3);
      }
    }
    ctx.strokeStyle = opts.fillColor;
    ctx.lineWidth = opts.innerWidth;
    ctx.shadowColor = opts.innerGlow || 'transparent';
    ctx.shadowBlur = opts.innerGlowBlur || 0;
    for (let si = 0; si < sc; si++) {
      const sp = clamp(lp * sc - si, 0, 1);
      strokePolylinePartial(ctx, mapped[si], sp, opts.boil + li * 7 + si * 3);
    }
    ctx.restore();
  }
}

function renderTitleCard(T) {
  if (!titleCtx) return;
  titleCtx.clearRect(0, 0, 1080, 1920);
  const t0 = EV.title_start;
  const t1 = EV.title_end;
  if (t0 == null || t1 == null || T < t0 || T > t1) return;

  const dt = T - t0;
  const dur = t1 - t0;
  const fadeIn = smooth(seg(dt, 0.0, 0.70));
  const fadeOut = 1.0 - smooth(seg(dt, dur - 0.90, dur));
  const masterA = fadeIn * fadeOut;
  const boil = Math.floor(T * 15); // 15 fps organic hand-drawn boil

  // 1. Soft warm-dark atmospheric dim veil (scene stays alive behind it)
  titleCtx.save();
  titleCtx.fillStyle = `rgba(14, 11, 13, ${(0.50 * masterA).toFixed(3)})`;
  titleCtx.fillRect(0, 0, 1080, 1920);

  // Subtle warm radial spotlight behind the title
  const rg = titleCtx.createRadialGradient(540, 880, 40, 540, 880, 460);
  rg.addColorStop(0, `rgba(255, 178, 92, ${(0.14 * masterA).toFixed(3)})`);
  rg.addColorStop(1, 'rgba(255, 178, 92, 0)');
  titleCtx.fillStyle = rg;
  titleCtx.fillRect(0, 0, 1080, 1920);

  titleCtx.globalAlpha = masterA;

  // 2. Delicate italic 'the' floating gently above
  const theA = smooth(seg(dt, 0.35, 0.90));
  if (theA > 0.01) {
    titleCtx.save();
    titleCtx.globalAlpha = masterA * theA * 0.92;
    titleCtx.font = "italic 600 58px Georgia, 'Times New Roman', serif";
    titleCtx.textAlign = 'center';
    titleCtx.fillStyle = '#F7E7CE';
    titleCtx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    titleCtx.shadowBlur = 16;
    titleCtx.fillText('the', 540, 742 + (1 - theA) * 14);
    titleCtx.restore();
  }

  // 3. 'EMPTY' — warm amber hand-lettered brush write-on (unhurried 1.55s draw)
  const emptyP = smooth(seg(dt, 0.60, 2.15));
  const amberGrad = titleCtx.createLinearGradient(220, 780, 860, 910);
  amberGrad.addColorStop(0, '#FFC56E');
  amberGrad.addColorStop(0.55, '#FF9E40');
  amberGrad.addColorStop(1, '#F27D2C');
  drawBrushWord(titleCtx, 'EMPTY', 540, 855, 106, 132, 26, emptyP, {
    outerColor: 'rgba(22, 13, 10, 0.88)',
    outerWidth: 32,
    glowColor: 'rgba(255, 168, 72, 0.45)',
    glowBlur: 24,
    fillColor: amberGrad,
    innerWidth: 20,
    boil,
  });

  // Tiny warm glowing porch-bulb spark perched near top-right of 'EMPTY'
  const bulbA = smooth(seg(dt, 1.90, 2.40));
  if (bulbA > 0.01) {
    const bx = 852;
    const by = 772;
    const bg = titleCtx.createRadialGradient(bx, by, 2, bx, by, 38);
    bg.addColorStop(0, `rgba(255, 246, 210, ${(0.95 * bulbA * masterA).toFixed(3)})`);
    bg.addColorStop(0.35, `rgba(255, 186, 84, ${(0.55 * bulbA * masterA).toFixed(3)})`);
    bg.addColorStop(1, 'rgba(255, 186, 84, 0)');
    titleCtx.fillStyle = bg;
    titleCtx.beginPath();
    titleCtx.arc(bx, by, 38, 0, Math.PI * 2);
    titleCtx.fill();
  }

  // 4. 'CHAIR' — deep hearth-ink brush write-on with warm golden-cream rim (unhurried 1.55s draw)
  const chairP = smooth(seg(dt, 1.70, 3.25));
  drawBrushWord(titleCtx, 'CHAIR', 540, 1030, 108, 134, 24, chairP, {
    outerColor: '#FFE1A8',
    outerWidth: 30,
    glowColor: 'rgba(255, 198, 112, 0.55)',
    glowBlur: 22,
    fillColor: '#19110D',
    innerWidth: 20,
    boil: boil + 19,
  });

  // 5. Hairline gold rule drawing outward + refined 'A BIG BROTHER FILM' subtitle (holds 1.65s cleanly before 0.90s fade-out)
  const subA = smooth(seg(dt, 2.95, 3.65));
  if (subA > 0.01) {
    titleCtx.save();
    titleCtx.globalAlpha = masterA * subA * 0.85;
    const halfW = 170 * subA;
    titleCtx.strokeStyle = 'rgba(255, 205, 128, 0.72)';
    titleCtx.lineWidth = 2.5;
    titleCtx.beginPath();
    titleCtx.moveTo(540 - halfW, 1146);
    titleCtx.lineTo(540 + halfW, 1146);
    titleCtx.stroke();

    titleCtx.font = "700 28px 'Nunito', sans-serif";
    titleCtx.textAlign = 'center';
    titleCtx.fillStyle = '#EED9B8';
    titleCtx.fillText('A   B I G   B R O T H E R   F I L M', 540, 1194);
    titleCtx.restore();
  }

  titleCtx.restore();
}

// =========================================================================
// DEDICATED COVER RENDERER (§9: Vertical 1080x1920 'EMPTY CHAIR' + Horizontal 1280x720 no text)
// =========================================================================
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
  if (titleCtx) titleCtx.clearRect(0, 0, 1080, 1920);
  capEl.style.opacity = '0';
  coverEl.style.opacity = mode === 'vertical' ? '1' : '0';

  diningSet.visible = true;
  scene.background.set('#141214');
  keySpot.intensity = 3.6; keySpot.color.set('#FFB36B');
  hemi.color.set('#4D668A'); hemi.intensity = 0.28;
  porchLight.intensity = 1.8;
  drawClock(20.0);

  camera.fov = mode === 'horizontal' ? 28 : 33;
  camera.aspect = cw / ch;
  camera.position.set(0.0, 0.94, mode === 'horizontal' ? 3.45 : 4.25);
  camera.lookAt(0.06, 0.72, 0.0);
  camera.updateProjectionMatrix();

  motherCard.mesh.visible = true;
  motherCard.mesh.position.set(-0.44, 0.50, -0.12);
  motherCard.mesh.scale.set(1, 1, 1);
  window.EmptyChairMother.drawMother(motherCard.ctx, { pose: 'sit', expr: 'quiet_ache', lightSide: 'left' });
  motherCard.tex.needsUpdate = true;

  chairCard.mesh.visible = true;
  chairCard.mesh.position.set(0.52, 0.0, 0.08);
  window.EmptyChairProps.drawEmptyChair(chairCard.ctx, { seatLit: false });
  chairCard.tex.needsUpdate = true;

  tablePropsCard.mesh.visible = true;
  tablePropsCard.mesh.position.set(0.0, 0.90, 0.06);
  window.EmptyChairProps.drawTableSettings(tablePropsCard.ctx, { covered: true, steamPhase: 1.0 });
  tablePropsCard.tex.needsUpdate = true;

  post.composer.render();
}

window.render = renderFrame;
window.renderCover = renderCover;
window.READY = true;
renderFrame(0, true);
