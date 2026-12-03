// Tiny Transistor — "The Transistor That Wasn't Supposed to Work"
// three.js 0.170 · 1080x1920 · ONE continuous camera take · window.render(t) is a pure function of t.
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
const W = 1080, H = 1920;

// ---------------------------------------------------------------- utils
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeInOut = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const backOut = k => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const step12 = t => Math.floor(t * 12 + 1e-6) / 12;          // character acting on 2s
const pulse = (t, t0, dur) => (t >= t0 && t < t0 + dur) ? 1 - (t - t0) / dur : 0;
const mm = 0.001;

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#14110f');
scene.fog = new THREE.FogExp2('#1b1612', 0.16);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.22;

const camera = new THREE.PerspectiveCamera(38, W / H, 0.01, 30);

// ---------------------------------------------------------------- canvas helpers
function canvasTex(w, h, srgb = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, ctx, tex };
}
function noiseCanvas(w, h, seed, a0, a1, tint = [255, 255, 255]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); const img = x.createImageData(w, h); const r = mulberry32(seed);
  for (let i = 0; i < w * h; i++) { const v = r(); img.data[i * 4] = tint[0]; img.data[i * 4 + 1] = tint[1]; img.data[i * 4 + 2] = tint[2]; img.data[i * 4 + 3] = (a0 + (a1 - a0) * v) * 255; }
  x.putImageData(img, 0, 0); return c;
}
function mottled(ctx, w, h, seed, base, spots, n = 260, rMin = 20, rMax = 140, aMax = 0.09) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = rMin + r() * (rMax - rMin);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const c = spots[Math.floor(r() * spots.length)];
    g.addColorStop(0, `rgba(${c},${(r() * aMax).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

// ---------------------------------------------------------------- materials
const M = {
  wood: null, bench: null,
  brass: new THREE.MeshStandardMaterial({ color: '#b98a3e', metalness: 1, roughness: 0.32 }),
  gold: new THREE.MeshStandardMaterial({ color: '#ffcf5a', metalness: 1, roughness: 0.18, emissive: '#ffb000', emissiveIntensity: 0 }),
  steel: new THREE.MeshStandardMaterial({ color: '#9aa2ab', metalness: 0.9, roughness: 0.35 }),
  blackMetal: new THREE.MeshStandardMaterial({ color: '#23262b', metalness: 0.5, roughness: 0.5 }),
  greyPaint: new THREE.MeshStandardMaterial({ color: '#5f665f', metalness: 0.25, roughness: 0.55 }),
  enamelGreen: new THREE.MeshStandardMaterial({ color: '#2f4a3c', metalness: 0.3, roughness: 0.4, side: THREE.DoubleSide }),
  bakelite: new THREE.MeshStandardMaterial({ color: '#2a1c14', metalness: 0.1, roughness: 0.35 }),
  paper: new THREE.MeshStandardMaterial({ color: '#cfc5ae', roughness: 0.95 }),
  rubberRed: new THREE.MeshStandardMaterial({ color: '#8f2a22', roughness: 0.55 }),
  rubberBlack: new THREE.MeshStandardMaterial({ color: '#1d1a18', roughness: 0.5 }),
  ceramic: new THREE.MeshStandardMaterial({ color: '#e9e2d4', roughness: 0.3 }),
};
{ // wood textures
  const { ctx, tex } = canvasTex(1024, 512);
  mottled(ctx, 1024, 512, 7, '#4a2f1d', ['30,18,10', '96,62,36', '120,80,44'], 340, 10, 90, 0.18);
  const r = mulberry32(9);
  for (let i = 0; i < 160; i++) { ctx.strokeStyle = `rgba(20,10,5,${0.05 + r() * 0.12})`; ctx.lineWidth = 1 + r() * 2.5; ctx.beginPath(); const y = r() * 512; ctx.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + (r() - .5) * 3); ctx.stroke(); }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  M.bench = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.0, color: '#d8c2a8' });
  M.wood = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, color: '#b08f70' });
}

// ---------------------------------------------------------------- room
const ROOM = new THREE.Group(); scene.add(ROOM);
{
  const { ctx, tex } = canvasTex(1024, 512);
  mottled(ctx, 1024, 512, 21, '#5d6a5f', ['40,48,42', '120,124,104', '88,96,80', '150,140,110'], 420, 20, 160, 0.12);
  ctx.fillStyle = 'rgba(30,26,22,0.55)'; ctx.fillRect(0, 300, 1024, 212); // darker wainscot
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(0, 292, 1024, 10);
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(3, 1);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  wall.position.set(0.3, 1.8, -1.65); wall.receiveShadow = true; ROOM.add(wall);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshStandardMaterial({ map: M.bench.map, color: '#5b4636', roughness: 0.7 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0.3, 0, 0.6); fl.receiveShadow = true; ROOM.add(fl);
}

// ---------------------------------------------------------------- chalkboard (board px 2048x1132 ↔ 1.9m x 1.05m)
const BOARD = { x0: -2.1, x1: -0.2, y0: 1.32, y1: 2.37, z: -1.638 };
const board = canvasTex(2048, 1132);
const chalkNoise = noiseCanvas(256, 256, 77, 0, 1, [0, 0, 0]);
const boardBase = document.createElement('canvas'); boardBase.width = 2048; boardBase.height = 1132;
{
  const c = boardBase.getContext('2d');
  mottled(c, 2048, 1132, 31, '#22302b', ['60,80,72', '20,28,26', '120,140,130'], 380, 40, 260, 0.10);
  // old erased ghosts
  const r = mulberry32(5); c.strokeStyle = 'rgba(220,230,220,0.05)'; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { c.lineWidth = 30 + r() * 60; c.beginPath(); const x = r() * 2048, y = r() * 1132; c.moveTo(x, y); c.lineTo(x + 200 + r() * 300, y + (r() - .5) * 60); c.stroke(); }
}
{
  const g = new THREE.Group();
  const bw = BOARD.x1 - BOARD.x0, bh = BOARD.y1 - BOARD.y0;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshStandardMaterial({ map: board.tex, roughness: 0.92, emissive: '#ffffff', emissiveMap: board.tex, emissiveIntensity: 0.05 }));
  plane.position.set((BOARD.x0 + BOARD.x1) / 2, (BOARD.y0 + BOARD.y1) / 2, BOARD.z); plane.receiveShadow = true; g.add(plane);
  const fw = 0.045;
  const fr = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), M.wood); m.position.set(x, y, BOARD.z + 0.008); m.castShadow = true; g.add(m); };
  fr(bw + fw * 2, fw, plane.position.x, BOARD.y1 + fw / 2); fr(bw + fw * 2, fw, plane.position.x, BOARD.y0 - fw / 2);
  fr(fw, bh, BOARD.x0 - fw / 2, plane.position.y); fr(fw, bh, BOARD.x1 + fw / 2, plane.position.y);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.015, 0.06), M.wood); tray.position.set(plane.position.x, BOARD.y0 - fw - 0.005, BOARD.z + 0.035); g.add(tray);
  const r = mulberry32(3);
  for (let i = 0; i < 4; i++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.06 - i * 0.01, 10), M.ceramic); ch.rotation.z = Math.PI / 2; ch.rotation.y = (r() - .5) * .5; ch.position.set(-1.6 + i * 0.09 + r() * .03, BOARD.y0 - fw + 0.009, BOARD.z + 0.035); g.add(ch); }
  const eraser = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.025, 0.045, 2, 0.006), M.wood); eraser.position.set(-0.75, BOARD.y0 - fw + 0.016, BOARD.z + 0.035); g.add(eraser);
  ROOM.add(g);
}
// Chalk script: each element draws within [t0,t1]
const CH = [];
const T = (t0, t1, text, x, y, size, opt = {}) => CH.push({ kind: 'text', t0, t1, text, x, y, size, ...opt });
const P = (t0, t1, pts, opt = {}) => CH.push({ kind: 'path', t0, t1, pts, ...opt });
const arrow = (x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0), L = 26; return [[x0, y0], [x1, y1], [x1 - L * Math.cos(a - .45), y1 - L * Math.sin(a - .45)], [x1, y1], [x1 - L * Math.cos(a + .45), y1 - L * Math.sin(a + .45)]]; };
const PRE = -0.42; // pre-roll: frame 1 already shows chalk mid-stroke
T(PRE + 0.00, PRE + 0.55, 'FIELD-EFFECT', 150, 235, 78);
T(PRE + 0.45, PRE + 0.95, 'AMPLIFIER', 150, 320, 78);
P(PRE + 0.95, PRE + 1.20, [[200, 372], [640, 372], [640, 398], [200, 398], [200, 372]]);
T(PRE + 1.15, PRE + 1.30, '+  +  +  +  +', 240, 364, 36);
P(PRE + 1.30, PRE + 1.55, [[200, 478], [640, 478], [640, 560], [200, 560], [200, 478]]);
T(PRE + 1.50, PRE + 1.70, 'Ge', 395, 540, 54);
for (let i = 0; i < 4; i++) P(PRE + 1.70 + i * 0.07, PRE + 1.78 + i * 0.07, arrow(270 + i * 100, 406, 270 + i * 100, 470));
P(PRE + 2.00, PRE + 2.12, arrow(60, 520, 190, 520)); T(PRE + 2.02, PRE + 2.14, 'IN', 70, 500, 40);
P(PRE + 2.12, PRE + 2.26, arrow(650, 520, 830, 520)); T(PRE + 2.15, PRE + 2.28, 'OUT', 690, 500, 40);
P(PRE + 2.26, PRE + 2.70, Array.from({ length: 60 }, (_, i) => [850 + i * 7.5, 500 - Math.sin(i / 59 * Math.PI * 4) * (14 + i * 1.3)]));
T(PRE + 2.65, PRE + 3.00, 'BIG SIGNAL!', 900, 300, 66);
P(PRE + 3.00, PRE + 3.12, [[900, 322], [1280, 318]]);
T(PRE + 3.12, PRE + 3.60, '— W.S. 1945', 1090, 600, 46);
const chalkHead = { x: 0, y: 0, on: false };
function strokeLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function drawBoard(t) {
  const c = board.ctx; c.drawImage(boardBase, 0, 0);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  chalkHead.on = false;
  for (const e of CH) {
    const k = clamp((t - e.t0) / (e.t1 - e.t0)); if (k <= 0) continue;
    c.strokeStyle = 'rgba(238,240,232,0.88)'; c.fillStyle = 'rgba(238,240,232,0.9)';
    if (e.kind === 'text') {
      c.font = `${e.size}px "Chalkboard SE", "Comic Sans MS", cursive`;
      const w = c.measureText(e.text).width;
      c.save(); c.beginPath(); c.rect(e.x - 10, e.y - e.size * 1.1, (w + 20) * k, e.size * 1.5); c.clip();
      c.fillText(e.text, e.x, e.y); c.restore();
      if (k < 1) { chalkHead.on = true; chalkHead.x = e.x + w * k; chalkHead.y = e.y - e.size * 0.35 + Math.sin(t * 40) * e.size * 0.2; }
    } else {
      const L = strokeLen(e.pts) * k; let acc = 0;
      c.lineWidth = 7; c.beginPath(); c.moveTo(e.pts[0][0], e.pts[0][1]);
      let hx = e.pts[0][0], hy = e.pts[0][1];
      for (let i = 1; i < e.pts.length; i++) {
        const [x0, y0] = e.pts[i - 1], [x1, y1] = e.pts[i]; const s = Math.hypot(x1 - x0, y1 - y0);
        if (acc + s <= L) { c.lineTo(x1, y1); acc += s; hx = x1; hy = y1; }
        else { const f = (L - acc) / s; hx = x0 + (x1 - x0) * f; hy = y0 + (y1 - y0) * f; c.lineTo(hx, hy); break; }
      }
      c.stroke();
      if (k < 1) { chalkHead.on = true; chalkHead.x = hx; chalkHead.y = hy; }
    }
  }
  c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.35;
  const pat = c.createPattern(chalkNoise, 'repeat'); c.fillStyle = pat; c.fillRect(0, 0, 2048, 1132); c.restore();
  // chalk dust puffs at the writing head
  if (chalkHead.on) {
    const r = mulberry32(Math.floor(t * 30));
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(235,238,230,${0.25 + r() * 0.35})`; c.beginPath(); c.arc(chalkHead.x + (r() - .5) * 26, chalkHead.y + (r() - .2) * 30, 1.5 + r() * 2.5, 0, 7); c.fill(); }
  }
  board.tex.needsUpdate = true;
}
const boardToWorld = (px, py) => new THREE.Vector3(BOARD.x0 + px / 2048 * (BOARD.x1 - BOARD.x0), BOARD.y1 - py / 1132 * (BOARD.y1 - BOARD.y0), BOARD.z + 0.004);

// ---------------------------------------------------------------- office windows with scientists
const WIN = [
  { x: 0.15, name: 'W. SHOCKLEY', role: 'GROUP LEAD', on: EV.door_lights[0] },
  { x: 0.70, name: 'J. BARDEEN', role: 'THEORY', on: EV.door_lights[1] },
  { x: 1.25, name: 'W. BRATTAIN', role: 'EXPERIMENT', on: EV.door_lights[2] },
];
const frost = noiseCanvas(360, 680, 99, 0, 0.12);
const winLights = [];
for (const w of WIN) {
  w.tex = canvasTex(360, 680);
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.87), new THREE.MeshStandardMaterial({ map: w.tex.tex, emissive: '#ffffff', emissiveMap: w.tex.tex, emissiveIntensity: 0, roughness: 0.25, metalness: 0 }));
  glass.position.set(w.x, 1.925, -1.645); g.add(glass); w.glass = glass;
  const fr = (ww, hh, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.04), M.wood); m.position.set(x, y, -1.63); m.castShadow = true; g.add(m); };
  fr(0.54, 0.04, w.x, 2.38); fr(0.54, 0.05, w.x, 1.47); fr(0.04, 0.95, w.x - 0.25, 1.925); fr(0.04, 0.95, w.x + 0.25, 1.925);
  fr(0.46, 0.014, w.x, 2.06);
  const pl = new THREE.PointLight('#ffc98a', 0, 1.6, 2); pl.position.set(w.x, 1.95, -1.45); g.add(pl); winLights.push(pl);
  ROOM.add(g);
}
function winLevel(t, on) {
  if (t < on) return 0;
  const f = Math.floor((t - on) * 60);
  if (t < on + 0.2) return [1, 0.15, 0.9, 0.3, 1, 0.6, 1, 1, 0.8, 1, 1, 1][f % 12];
  return 1;
}
function drawWindow(i, t) {
  const w = WIN[i], c = w.tex.ctx, Wc = 360, Hc = 680; const L = winLevel(t, w.on);
  const g = c.createRadialGradient(180, 300, 20, 180, 340, 420);
  g.addColorStop(0, `rgb(${lerp(40, 236, L) | 0},${lerp(46, 190, L) | 0},${lerp(52, 128, L) | 0})`);
  g.addColorStop(1, `rgb(${lerp(26, 196, L) | 0},${lerp(30, 140, L) | 0},${lerp(36, 86, L) | 0})`);
  c.fillStyle = g; c.fillRect(0, 0, Wc, Hc);
  // silhouette (blurred through frosted glass), acting on 2s
  const ts = step12(t - w.on);
  c.save(); c.filter = 'blur(7px)'; c.fillStyle = `rgba(30,18,10,${0.3 + 0.62 * L})`;
  const body = (x, y, lean = 0) => { c.beginPath(); c.moveTo(x - 70, Hc); c.quadraticCurveTo(x - 74 + lean, y + 40, x - 40 + lean, y); c.lineTo(x + 40 + lean, y); c.quadraticCurveTo(x + 74 + lean, y + 40, x + 70, Hc); c.fill(); };
  const head = (x, y, r = 40) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillRect(x - 15, y + 20, 30, 40); };
  const arm = (pts, wdt = 26) => { c.lineWidth = wdt; c.lineCap = 'round'; c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); };
  if (i === 0) { // pacing, hand on chin
    const x = 170 + Math.sin(ts * 1.6) * 34; head(x, 300); body(x, 360, Math.sin(ts * 1.6) * 8);
    arm([[x + 40, 390], [x + 70, 450], [x + 22, 338]]);
  } else if (i === 1) { // seated, writing
    const bob = Math.sin(ts * 7) * 4; const x = 190; head(x - 10, 360 + bob); body(x, 420, -26);
    c.fillRect(30, 500, 300, 26);
    arm([[x - 30, 450], [x - 75, 492], [x - 110 + Math.sin(ts * 9) * 20, 500]]);
  } else { // holds a crystal up to the light
    const x = 180; const look = Math.sin(ts * 1.3) * 10; head(x + look, 290); body(x, 352);
    arm([[x + 40, 380], [x + 92, 300], [x + 84 + Math.sin(ts * 3) * 6, 232]]);
    arm([[x - 40, 380], [x - 20, 330], [x + 50, 250]], 22);
  }
  c.restore();
  c.globalAlpha = 1; c.drawImage(frost, 0, 0);
  // gold-leaf name
  c.save(); c.textAlign = 'center';
  c.font = 'bold 44px Georgia, serif'; c.lineWidth = 6; c.strokeStyle = 'rgba(30,18,6,0.85)';
  const gg = c.createLinearGradient(0, 70, 0, 120); gg.addColorStop(0, '#fff1b8'); gg.addColorStop(0.5, '#e0a22a'); gg.addColorStop(1, '#9a6510');
  c.fillStyle = gg; c.strokeText(w.name, 180, 150); c.fillText(w.name, 180, 150);
  c.font = 'bold 22px Georgia, serif'; c.letterSpacing = '6px'; c.strokeText(w.role, 180, 186); c.fillText(w.role, 180, 186);
  c.restore();
  w.tex.tex.needsUpdate = true;
  w.glass.material.emissiveIntensity = 0.08 + 0.5 * L;
  winLights[i].intensity = 0.55 * L;
}

// ---------------------------------------------------------------- calendar
{
  const { ctx, tex } = canvasTex(256, 320);
  ctx.fillStyle = '#efe6d0'; ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = '#8f2a22'; ctx.fillRect(0, 0, 256, 74);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center'; ctx.fillText('DECEMBER', 128, 36); ctx.font = 'bold 26px Georgia'; ctx.fillText('1947', 128, 66);
  ctx.fillStyle = '#2b2b2b'; ctx.font = '20px Georgia';
  for (let d = 1; d <= 31; d++) { const col = (d + 0) % 7, row = Math.floor((d + 0) / 7); ctx.fillText(String(d), 22 + col * 35, 112 + row * 40); }
  ctx.strokeStyle = '#c0261c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(22 + (16 % 7) * 35, 105 + Math.floor(16 / 7) * 40, 18, 0, 7); ctx.stroke();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.position.set(1.72, 1.29, -1.643); m.rotation.z = 0.02; ROOM.add(m);
}

// ---------------------------------------------------------------- bench + shelf
{
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 0.95), M.bench); top.position.set(0.3, 0.9, -1.17); top.receiveShadow = true; top.castShadow = true; ROOM.add(top);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.03), M.wood); apron.position.set(0.3, 0.82, -0.71); ROOM.add(apron);
  for (const x of [-1.3, 1.9]) for (const z of [-0.75, -1.6]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.06), M.wood); l.position.set(x, 0.44, z); ROOM.add(l); }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.025, 0.36), M.bench); shelf.position.set(0.6, 1.13, -1.43); shelf.castShadow = shelf.receiveShadow = true; ROOM.add(shelf);
  for (const x of [-0.3, 1.5]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.21, 0.34), M.wood); s.position.set(x, 1.015, -1.43); s.castShadow = true; ROOM.add(s); }
}

// ---------------------------------------------------------------- oscilloscope (on shelf)
const SCOPE = { x: 0.30, y: 1.2825, zf: -1.28, sx: 0.26, sy: 1.30, r: 0.068 };
const scopeScreen = canvasTex(512, 512);
const scopePanel = canvasTex(512, 422);
let crtLight;
{
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.28, 0.32, 4, 0.012), M.greyPaint); body.position.set(SCOPE.x, SCOPE.y, -1.44); body.castShadow = body.receiveShadow = true; g.add(body);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.272), new THREE.MeshStandardMaterial({ map: scopePanel.tex, roughness: 0.6, metalness: 0.2 }));
  panel.position.set(SCOPE.x, SCOPE.y, SCOPE.zf + 0.0005); g.add(panel);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(SCOPE.r + 0.006, 0.006, 12, 64), M.blackMetal); bezel.position.set(SCOPE.sx, SCOPE.sy, SCOPE.zf + 0.004); g.add(bezel);
  const scr = new THREE.Mesh(new THREE.CircleGeometry(SCOPE.r, 64), new THREE.MeshBasicMaterial({ map: scopeScreen.tex, toneMapped: true, color: new THREE.Color(1.25, 1.25, 1.25) }));
  scr.position.set(SCOPE.sx, SCOPE.sy, SCOPE.zf + 0.002); g.add(scr); SCOPE.mesh = scr;
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, clearcoat: 1 });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 24, 0, Math.PI * 2, 0, 0.35), glassM); glass.rotation.x = Math.PI / 2; glass.position.set(SCOPE.sx, SCOPE.sy, SCOPE.zf - 0.19 + 0.006); g.add(glass);
  for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.016, 24), M.bakelite); k.rotation.x = Math.PI / 2; k.position.set(0.41, 1.36 - i * 0.065, SCOPE.zf + 0.008); k.castShadow = true; g.add(k); }
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 16), M.brass); jack.rotation.x = Math.PI / 2; jack.position.set(0.18, 1.19, SCOPE.zf + 0.006); g.add(jack);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 24, Math.PI), M.steel); handle.position.set(SCOPE.x, SCOPE.y + 0.14, -1.44); g.add(handle);
  crtLight = new THREE.PointLight('#7dff9a', 0, 0.6, 2); crtLight.position.set(SCOPE.sx, SCOPE.sy, SCOPE.zf + 0.08); g.add(crtLight);
  ROOM.add(g);
}
let lastRun = -1;
function drawScopePanel(run) {
  if (run === lastRun) return; lastRun = run;
  const c = scopePanel.ctx; mottled(c, 512, 422, 41, '#6b726a', ['40,44,40', '130,136,124'], 120, 10, 80, 0.15);
  const cx = (SCOPE.sx - (SCOPE.x - 0.165)) / 0.33 * 512, cy = (1 - (SCOPE.sy - (SCOPE.y - 0.136)) / 0.272) * 422;
  c.fillStyle = '#151513'; c.beginPath(); c.arc(cx, cy, 128, 0, 7); c.fill();
  c.fillStyle = '#e8e2cf'; c.font = 'bold 15px Helvetica'; c.textAlign = 'center';
  ['VERT', 'HORIZ', 'SWEEP'].forEach((s, i) => c.fillText(s, 430, 70 + i * 100));
  c.fillText('INPUT', 76, 380);
  // masking-tape run label above the screen
  c.save(); c.translate(cx, 30); c.rotate(-0.025);
  c.fillStyle = '#e9dcae'; c.fillRect(-110, -20, 220, 40);
  c.fillStyle = '#1d1a16'; c.font = 'bold 28px "Marker Felt", "Chalkboard SE", sans-serif'; c.fillText(`RUN No. ${run}`, 0, 10);
  c.restore();
  scopePanel.tex.needsUpdate = true;
}
const TAPS = EV.probe_taps;
function drawScope(t) {
  const c = scopeScreen.ctx, S = 512;
  const on = sstep(EV.crt_on, EV.crt_on + 0.5, t);
  const g = c.createRadialGradient(256, 256, 10, 256, 256, 256); g.addColorStop(0, `rgb(${6 + on * 6},${16 + on * 22},${12 + on * 12})`); g.addColorStop(1, '#020604');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.strokeStyle = `rgba(110,200,140,${0.22 * on})`; c.lineWidth = 2;
  for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(i * 51.2, 0); c.lineTo(i * 51.2, S); c.stroke(); c.beginPath(); c.moveTo(0, i * 51.2); c.lineTo(S, i * 51.2); c.stroke(); }
  if (on <= 0) { scopeScreen.tex.needsUpdate = true; return; }
  const trace = (fy, col, wdt, x0 = 0, x1 = S) => {
    c.save(); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 22; c.lineWidth = wdt; c.lineJoin = 'round';
    c.beginPath(); for (let x = x0; x <= x1; x += 3) { const y = fy(x); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = wdt * 0.35; c.stroke(); c.restore();
  };
  const warm = clamp((t - EV.crt_on) / 0.5);
  const half = 256 * easeOut(warm);
  const noise = x => (hash1(x * 0.37 + Math.floor(t * 30) * 13.1) - 0.5) * 3.2;
  const contact = t >= EV.contact;
  if (!contact) {
    const fy = x => {
      let y = 256 + noise(x);
      for (const tp of TAPS) { const d = t - tp; if (d > 0 && d < 0.35) y -= Math.exp(-Math.pow((x - 260 - d * 400) / 14, 2)) * 46 * (1 - d / 0.35); }
      const ds = t - EV.spark; if (ds > 0 && ds < 0.3) y += (hash1(x * 1.7 + Math.floor(t * 60)) - 0.5) * 220 * (1 - ds / 0.3);
      return y;
    };
    trace(fy, '#6dff8e', 6, 256 - half, 256 + half);
  } else {
    const kIn = sstep(EV.contact, EV.contact + 0.3, t);
    const kOut = easeInOut((t - EV.surge) / (EV.scope_boom - EV.surge));
    const ph = t * 7.5;
    trace(x => 360 + Math.sin(x / 512 * Math.PI * 6 - ph) * 18 * kIn, '#5fd2ff', 5);
    trace(x => 180 - Math.sin(x / 512 * Math.PI * 6 - ph - 0.6) * (4 + 128 * kOut), '#ffc400', 8);
  }
  scopeScreen.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- power supply (on shelf)
const psuPanel = canvasTex(512, 342);
let psuNeedle, psuToggle, psuPilot;
{
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.2, 0.28, 4, 0.01), M.blackMetal); body.position.set(0.76, 1.2425, -1.46); body.castShadow = body.receiveShadow = true; g.add(body);
  const c = psuPanel.ctx; mottled(c, 512, 342, 51, '#2b2d30', ['10,10,12', '70,74,80'], 100, 10, 80, 0.2);
  c.fillStyle = '#efe6cc'; c.beginPath(); c.roundRect(40, 40, 250, 170, 14); c.fill();
  c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(165, 190, 110, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
  c.fillStyle = '#222'; c.font = 'bold 18px Helvetica'; c.textAlign = 'center';
  for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.18 + 0.64 * i / 6); c.fillRect(165 + Math.cos(a) * 110 - 2, 190 + Math.sin(a) * 110 - 2, 4, 4); c.fillText(String(i * 5), 165 + Math.cos(a) * 92, 196 + Math.sin(a) * 92); }
  c.fillText('VOLTS', 165, 160);
  c.fillStyle = '#d9d2bc'; c.font = 'bold 20px Helvetica'; c.fillText('POWER', 400, 120); c.fillText('B+ SUPPLY', 165, 270);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.194), new THREE.MeshStandardMaterial({ map: psuPanel.tex, roughness: 0.5 }));
  panel.position.set(0.76, 1.2425, -1.3195); g.add(panel);
  const pivot = new THREE.Group(); pivot.position.set(0.76 - 0.145 + 165 / 512 * 0.29, 1.2425 + 0.097 - 190 / 342 * 0.194, -1.317); g.add(pivot);
  const nd = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.058, 0.001), new THREE.MeshStandardMaterial({ color: '#b3261e' })); nd.position.y = 0.029; pivot.add(nd); psuNeedle = pivot;
  const tg = new THREE.Group(); tg.position.set(0.76 - 0.145 + 400 / 512 * 0.29, 1.2425 + 0.097 - 190 / 342 * 0.194, -1.316); g.add(tg);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 20), M.steel); plate.rotation.x = Math.PI / 2; tg.add(plate);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0045, 0.03, 12), M.steel); lever.position.y = 0.015; const lv = new THREE.Group(); lv.add(lever); tg.add(lv); psuToggle = lv;
  psuPilot = new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12), new THREE.MeshStandardMaterial({ color: '#5a1a10', emissive: '#ff4a1c', emissiveIntensity: 0 }));
  psuPilot.position.set(0.76 + 0.09, 1.2425 + 0.06, -1.316); g.add(psuPilot);
  ROOM.add(g);
}

// ---------------------------------------------------------------- crystal assembly
const C = new THREE.Vector3(0.27, 0.92, -1.02);
const CRY_TOP = 0.944;
let crystalMat, wedge, springMesh;
const wedgeGap = t => {
  if (t < EV.contact - 0.35) return 0.0042;
  if (t < EV.contact) return 0.0042 * (1 - easeInOut((t - (EV.contact - 0.35)) / 0.35));
  return Math.max(0, Math.sin((t - EV.contact) * 40) * 0.00012 * Math.exp(-(t - EV.contact) * 10));
};
{
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.006, 64), M.brass); base.position.set(C.x, 0.923, C.z); base.castShadow = base.receiveShadow = true; g.add(base);
  crystalMat = new THREE.MeshPhysicalMaterial({ color: '#59606a', metalness: 0.75, roughness: 0.28, clearcoat: 0.6, transparent: true, opacity: 1 });
  const cry = new THREE.Mesh(new RoundedBoxGeometry(0.028, 0.018, 0.028, 2, 0.0012), crystalMat); cry.position.set(C.x, CRY_TOP - 0.009, C.z); cry.castShadow = true; cry.receiveShadow = true; g.add(cry);
  for (const dx of [-0.042, 0.042]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.005, 0.012, 16), M.brass); p.position.set(C.x + dx, 0.932, C.z + 0.012); p.castShadow = true; g.add(p); }
  // spring post + arm
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.058, 12), M.steel); post.position.set(C.x, 0.926 + 0.029, C.z - 0.04); post.castShadow = true; g.add(post);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.04, 10), M.steel); arm.rotation.x = Math.PI / 2; arm.position.set(C.x, 0.984, C.z - 0.02); g.add(arm);
  // polystyrene wedge with split gold foil (mm units)
  wedge = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-7, 12); sh.lineTo(7, 12); sh.lineTo(0.7, 0); sh.lineTo(-0.7, 0); sh.closePath();
  const wg = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false }); wg.translate(0, 0, -4);
  const wm = new THREE.MeshPhysicalMaterial({ color: '#d8b070', transparent: true, opacity: 0.72, roughness: 0.25, transmission: 0, clearcoat: 0.8 });
  const wmesh = new THREE.Mesh(wg, wm); wmesh.castShadow = true; wedge.add(wmesh);
  const foilLen = Math.hypot(6.3, 12), ang = Math.atan2(12, 6.3);
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(foilLen, 0.14, 8.1), M.gold);
    f.position.set(s * 3.85 + s * 0.08 * Math.sin(ang), 6 - 0.08 * Math.cos(ang), 0); f.rotation.z = s * ang; wedge.add(f);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 8.1), M.gold); b.position.set(s * 0.45, -0.07, 0); wedge.add(b);
  }
  wedge.scale.setScalar(mm); wedge.position.set(C.x, CRY_TOP, C.z); g.add(wedge);
  // spring coil from arm end to wedge top
  const pts = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2 * 6; pts.push(new THREE.Vector3(Math.cos(a) * 0.0028, -i / 160, Math.sin(a) * 0.0028)); }
  springMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.0005, 6), M.steel);
  springMesh.position.set(C.x, 0.984, C.z - 0.002); g.add(springMesh);
  const armDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.02, 10), M.steel); armDrop.position.set(C.x, 0.984, C.z - 0.0); armDrop.visible = false; g.add(armDrop);
  // battery
  const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.065, 32), new THREE.MeshStandardMaterial({ color: '#2b4f7a', roughness: 0.5 })); bat.position.set(0.06, 0.952, -1.11); bat.castShadow = true; g.add(bat);
  const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 12), M.brass); bt.position.set(0.06, 0.988, -1.11); g.add(bt);
  ROOM.add(g);
}
// wires
const OUT_WIRE = new THREE.CatmullRomCurve3([
  [C.x + 0.042, 0.94, C.z + 0.012], [0.33, 0.924, -0.99], [0.36, 0.922, -1.08], [0.29, 0.922, -1.19], [0.21, 0.95, -1.236],
  [0.19, 1.07, -1.244], [0.188, 1.15, -1.246], [0.183, 1.185, -1.27], [0.18, 1.19, -1.279]].map(p => new THREE.Vector3(...p)));
{
  const ow = new THREE.Mesh(new THREE.TubeGeometry(OUT_WIRE, 200, 0.0017, 8), M.rubberBlack); ow.castShadow = true; ROOM.add(ow);
  const IN_WIRE = new THREE.CatmullRomCurve3([[C.x - 0.042, 0.94, C.z + 0.012], [0.2, 0.923, -0.99], [0.12, 0.922, -1.06], [0.075, 0.95, -1.1], [0.06, 0.99, -1.11]].map(p => new THREE.Vector3(...p)));
  const iw = new THREE.Mesh(new THREE.TubeGeometry(IN_WIRE, 120, 0.0017, 8), M.rubberRed); iw.castShadow = true; ROOM.add(iw);
}

// ---------------------------------------------------------------- desk lamp
const LAMP = { base: new THREE.Vector3(-0.05, 0.92, -1.18), shade: new THREE.Vector3(0.115, 1.075, -0.99) };
let lampSpot, lampBulb, lampInner, shaft;
{
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.016, 40), M.enamelGreen); b.position.copy(LAMP.base).y += 0.008; b.castShadow = true; g.add(b);
  const joint = new THREE.Vector3(-0.035, 1.16, -1.16);
  const seg = (a, bb, r) => { const d = new THREE.Vector3().subVectors(bb, a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), M.steel); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.castShadow = true; g.add(m); };
  seg(LAMP.base.clone().setY(0.93), joint, 0.0045); seg(joint, LAMP.shade.clone().add(new THREE.Vector3(-0.02, 0.02, -0.01)), 0.0045);
  const dir = new THREE.Vector3(C.x, CRY_TOP, C.z).sub(LAMP.shade).normalize();
  const shadeG = new THREE.Group(); shadeG.position.copy(LAMP.shade); shadeG.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); g.add(shadeG);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.05, 0.065, 40, 1, true), M.enamelGreen); shade.castShadow = true; shadeG.add(shade);
  lampInner = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.049, 0.064, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#f3ead6', emissive: '#ffcf8a', emissiveIntensity: 0, side: THREE.BackSide })); shadeG.add(lampInner);
  lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.016, 24, 16), new THREE.MeshStandardMaterial({ color: '#fff4dd', emissive: '#ffd79a', emissiveIntensity: 0 })); lampBulb.position.y = -0.012; shadeG.add(lampBulb);
  lampSpot = new THREE.SpotLight('#ffd49a', 0, 1.6, 0.62, 0.75, 1.6);
  lampSpot.position.copy(LAMP.shade).addScaledVector(dir, 0.01);
  lampSpot.target.position.set(C.x - 0.02, 0.92, C.z + 0.01);
  lampSpot.castShadow = true; lampSpot.shadow.mapSize.set(2048, 2048); lampSpot.shadow.camera.near = 0.01; lampSpot.shadow.camera.far = 1.5; lampSpot.shadow.bias = -0.0002; lampSpot.shadow.radius = 4;
  g.add(lampSpot, lampSpot.target);
  // volumetric shaft
  const len = 0.2;
  const sg = new THREE.CylinderGeometry(0.03, 0.12, len, 48, 1, true); sg.translate(0, -len / 2, 0);
  const sm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uI: { value: 0 }, uCol: { value: new THREE.Color('#ffcf8a') } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uI; uniform vec3 uCol; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge=pow(abs(dot(vN,vV)),2.2); float along=smoothstep(0.0,0.25,vUv.y)*smoothstep(1.0,0.55,vUv.y)*vUv.y; gl_FragColor=vec4(uCol*uI*edge*along*0.18,1.); }`,
  });
  shaft = new THREE.Mesh(sg, sm); shaft.position.copy(LAMP.shade); shaft.quaternion.copy(shadeG.quaternion); g.add(shaft);
  ROOM.add(g);
}

// ---------------------------------------------------------------- bench clutter
const crumples = [];
function crumpleGeo(seed, r) {
  const geo = new THREE.IcosahedronGeometry(r, 2); const p = geo.attributes.position; const rr = mulberry32(seed);
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.72 + rr() * 0.5); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}
{
  const r = mulberry32(12);
  [[-0.32, -0.95], [-0.42, -1.05], [0.55, -0.92], [-0.25, -1.3]].forEach(([x, z], i) => { const m = new THREE.Mesh(crumpleGeo(100 + i, 0.026), M.paper); m.position.set(x, 0.94, z); m.rotation.set(r() * 6, r() * 6, r() * 6); m.castShadow = m.receiveShadow = true; ROOM.add(m); });
  // notebook + pencil
  const nb = canvasTex(512, 360); { const c = nb.ctx; c.fillStyle = '#f1e8d2'; c.fillRect(0, 0, 512, 360); c.strokeStyle = 'rgba(80,110,160,.45)'; c.lineWidth = 2; for (let y = 50; y < 360; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); } c.fillStyle = '#2a2a3a'; c.font = 'italic 24px "Bradley Hand", "Snell Roundhand", cursive'; ['Dec. 1947', 'surface states?  (J.B.)', 'contacts closer... 0.05 mm', 'gold foil, split w/ razor', 'try again →'].forEach((s, i) => c.fillText(s, 30, 70 + i * 52)); }
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.008, 0.15), new THREE.MeshStandardMaterial({ map: nb.tex, roughness: 0.85 })); book.position.set(0.5, 0.924, -0.95); book.rotation.y = -0.25; book.castShadow = book.receiveShadow = true; ROOM.add(book);
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.16, 6), new THREE.MeshStandardMaterial({ color: '#e0a92e', roughness: 0.5 })); pencil.rotation.z = Math.PI / 2; pencil.rotation.y = 0.5; pencil.position.set(0.52, 0.932, -0.93); pencil.castShadow = true; ROOM.add(pencil);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.032, 0.09, 32), M.ceramic); mug.position.set(-0.22, 0.965, -1.05); mug.castShadow = true; ROOM.add(mug);
  const books = [['#6b2b24', 0.05], ['#2c4a3c', 0.04], ['#3b3b5e', 0.055]]; let y = 0.92;
  books.forEach(([col, h], i) => { const b = new THREE.Mesh(new RoundedBoxGeometry(0.24, h, 0.17, 2, 0.004), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })); b.position.set(-0.6, y + h / 2, -1.3); b.rotation.y = 0.1 * (i - 1); b.castShadow = b.receiveShadow = true; ROOM.add(b); y += h; });
  const tweez = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.0015, 0.006), M.steel); tweez.position.set(0.37, 0.921, -0.96); tweez.rotation.y = 0.7; ROOM.add(tweez);
  const razor = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.0008, 0.02), M.steel); razor.position.set(0.15, 0.9205, -0.94); razor.rotation.y = -0.3; ROOM.add(razor);
  // falling crumpled note (beat 4)
  const fall = new THREE.Mesh(crumpleGeo(400, 0.024), M.paper); fall.castShadow = true; ROOM.add(fall); crumples.push(fall);
}
function updateFallingNote(t) {
  const n = crumples[0]; const t0 = EV.crumple;
  const x0 = 0.31, z0 = -1.13, y0 = 1.55, yb = 0.944;
  if (t < t0) { n.position.set(x0, y0, z0); n.visible = false; return; }
  n.visible = true;
  const tf = Math.sqrt((y0 - yb) * 2 / 9.8);
  const d = t - t0;
  if (d < tf) { n.position.set(x0 + d * 0.03, y0 - 4.9 * d * d, z0); n.rotation.set(d * 9, d * 5, 0); }
  else { const e = d - tf; const b = Math.abs(Math.sin(e * 14)) * 0.03 * Math.exp(-e * 5); n.position.set(x0 + tf * 0.03 + 0.05 * (1 - Math.exp(-e * 3)), yb + b, z0 + 0.03 * (1 - Math.exp(-e * 3))); n.rotation.set(tf * 9 + (1 - Math.exp(-e * 3)) * 3, tf * 5, 0); }
}

// ---------------------------------------------------------------- T1 (3D build of the design sheet; mm units, scale 1.25)
const COL = { body: '#2D3139', metal: '#C8CCD2', yellow: '#FFC400', yellowLo: '#D99E00', ink: '#151820' };
const outlineMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { thick: { value: 0.75 }, col: { value: new THREE.Color(COL.ink) } },
  vertexShader: `uniform float thick; void main(){ vec3 p=position+normalize(normal)*thick; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader: `uniform vec3 col; void main(){ gl_FragColor=vec4(col,1.); }`,
});
function ink(mesh) { const o = new THREE.Mesh(mesh.geometry, outlineMat); mesh.add(o); mesh.castShadow = true; return mesh; }
const T1M = {
  body: new THREE.MeshStandardMaterial({ color: COL.body, roughness: 0.42, metalness: 0.15 }),
  metal: new THREE.MeshStandardMaterial({ color: COL.metal, roughness: 0.3, metalness: 0.75 }),
  yellow: new THREE.MeshStandardMaterial({ color: COL.yellow, roughness: 0.45, emissive: COL.yellow, emissiveIntensity: 0 }),
  yellowLo: new THREE.MeshStandardMaterial({ color: COL.yellowLo, roughness: 0.5, emissive: COL.yellow, emissiveIntensity: 0 }),
};
const face = canvasTex(512, 512), faceGlow = canvasTex(512, 512);
const T1 = {};
{
  const root = new THREE.Group(); root.scale.setScalar(mm * 1.25); scene.add(root); T1.root = root;
  const rig = new THREE.Group(); root.add(rig); T1.rig = rig;
  const body = ink(new THREE.Mesh(new RoundedBoxGeometry(30, 30, 16, 5, 4), T1M.body)); body.position.y = 39.5; rig.add(body); T1.body = body;
  const fm = new THREE.MeshStandardMaterial({ map: face.tex, transparent: true, roughness: 0.6, emissive: '#ffffff', emissiveMap: faceGlow.tex, emissiveIntensity: 0 });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(27, 27), fm); fp.position.set(0, 0, 8.06); body.add(fp); T1.faceMat = fm;
  const ts = new THREE.Shape(); ts.moveTo(-9, 0); ts.lineTo(-9, 12); ts.quadraticCurveTo(-9, 18, -3, 18); ts.lineTo(3, 18); ts.quadraticCurveTo(9, 18, 9, 12); ts.lineTo(9, 0); ts.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 11, 3.2, 0, Math.PI * 2, true); ts.holes.push(hole);
  const tg = new THREE.ExtrudeGeometry(ts, { depth: 1.8, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2 });
  const tab = ink(new THREE.Mesh(tg, T1M.metal)); tab.position.set(0, 50, -5); rig.add(tab); T1.tab = tab;
  const limb = (r, len, mat) => { const m = ink(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16), mat)); m.position.y = -len / 2; return m; };
  const joint = (r, mat) => ink(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat));
  T1.legs = []; T1.arms = [];
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(s * 7, 24.5, 0); rig.add(hip);
    hip.add(limb(2.3, 9.5, T1M.metal));
    const knee = new THREE.Group(); knee.position.y = -9.5; hip.add(knee); knee.add(joint(2.3, T1M.metal));
    knee.add(limb(2.3, 9.2, T1M.metal));
    const ankle = new THREE.Group(); ankle.position.y = -9.2; knee.add(ankle);
    const boot = ink(new THREE.Mesh(new RoundedBoxGeometry(9.5, 6.5, 12.5, 3, 2.4), T1M.yellow)); boot.position.set(0, -3, 2); ankle.add(boot);
    const cuff = ink(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 2.2, 16), T1M.yellowLo)); cuff.position.set(0, 0.6, 0); ankle.add(cuff);
    T1.legs.push({ hip, knee, s });
    const sh = new THREE.Group(); sh.position.set(s * 15.3, 44, 0); rig.add(sh); sh.add(joint(2.2, T1M.metal));
    sh.add(limb(1.9, 9, T1M.metal));
    const el = new THREE.Group(); el.position.y = -9; sh.add(el); el.add(joint(1.9, T1M.metal)); el.add(limb(1.9, 8, T1M.metal));
    const wr = new THREE.Group(); wr.position.y = -8; el.add(wr);
    const gl = ink(new THREE.Mesh(new THREE.SphereGeometry(4.6, 20, 16), T1M.yellow)); gl.scale.set(1, 0.95, 0.9); gl.position.y = -3.6; wr.add(gl);
    const gc = ink(new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 2.4, 16), T1M.yellowLo)); gc.position.y = 0.2; wr.add(gc);
    const th = ink(new THREE.Mesh(new THREE.SphereGeometry(2.0, 12, 10), T1M.yellow)); th.position.set(-s * 3.4, -2.6, 2.6); wr.add(th);
    const fing = ink(new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 5, 4, 10), T1M.yellow)); fing.position.set(0, -9.5, 0); fing.visible = false; wr.add(fing);
    T1.arms.push({ sh, el, wr, fing, s });
  }
  // ON sparkle ticks (from the sheet)
  T1.ticks = [];
  for (let i = 0; i < 3; i++) { const tk = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 6, 4, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.2), toneMapped: false })); const a = -0.6 + i * 0.6; tk.position.set(Math.sin(a) * 28, 66 + Math.cos(a) * 10, 0); tk.rotation.z = -a; rig.add(tk); T1.ticks.push(tk); }
  T1.light = new THREE.PointLight('#ffc400', 0, 0.12, 2); T1.light.position.set(0, 40, 22); rig.add(T1.light);
}
function drawFace(f) {
  const c = face.ctx, g = faceGlow.ctx; c.clearRect(0, 0, 512, 512); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
  const E = [[160, 200], [352, 200]];
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (f.eyes === 'off' || f.blink > 0.7) {
    c.strokeStyle = '#F4F1E8'; c.lineWidth = 16;
    for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 48, y + 4); c.quadraticCurveTo(x, y + 26, x + 48, y + 4); c.stroke(); }
  } else if (f.eyes === 'happy') {
    c.strokeStyle = '#F4F1E8'; c.lineWidth = 20;
    for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 46, y + 18); c.quadraticCurveTo(x, y - 46, x + 46, y + 18); c.stroke(); }
  } else {
    for (const [x, y] of E) {
      c.fillStyle = '#FFFFFF'; c.strokeStyle = COL.ink; c.lineWidth = 9;
      c.beginPath(); c.ellipse(x, y, 58, 66 * (f.wide || 1), 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = COL.ink; c.beginPath(); c.arc(x + f.look[0] * 22, y + 8 + f.look[1] * 20, 27, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + f.look[0] * 22 + 9, y - 2 + f.look[1] * 20, 8, 0, 7); c.fill();
      if (f.glow > 0) { g.fillStyle = `rgba(255,196,0,${0.55 * f.glow})`; g.beginPath(); g.ellipse(x, y, 60, 68, 0, 0, 7); g.fill(); }
    }
    // brows (determined)
    c.strokeStyle = COL.ink; c.lineWidth = 22;
    for (const [i, [x, y]] of E.entries()) { const s = i === 0 ? 1 : -1; const a = f.brow * 0.45; c.beginPath(); c.moveTo(x - s * 56, y - 82 - a * 40); c.lineTo(x + s * 40, y - 70 + a * 30); c.stroke(); }
  }
  // mouth
  c.strokeStyle = COL.ink; c.fillStyle = '#7a1e26'; c.lineWidth = 12;
  const mx = 256, my = 318;
  if (f.mouth === 'open') { c.beginPath(); c.ellipse(mx, my, 32, 24, 0, 0, 7); c.fill(); c.strokeStyle = '#F4F1E8'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#ff6b7d'; c.beginPath(); c.ellipse(mx, my + 12, 16, 9, 0, 0, 7); c.fill(); }
  else if (f.mouth === 'grin') { c.beginPath(); c.moveTo(mx - 62, my - 14); c.quadraticCurveTo(mx, my + 70, mx + 62, my - 14); c.closePath(); c.fill(); c.strokeStyle = '#F4F1E8'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#fff'; c.fillRect(mx - 44, my - 12, 88, 14); }
  else if (f.mouth === 'o') { c.beginPath(); c.ellipse(mx, my, 16, 20, 0, 0, 7); c.fill(); c.strokeStyle = '#F4F1E8'; c.lineWidth = 8; c.stroke(); }
  else if (f.mouth === 'smile') { c.strokeStyle = '#F4F1E8'; c.lineWidth = 12; c.beginPath(); c.moveTo(mx - 40, my - 6); c.quadraticCurveTo(mx, my + 26, mx + 40, my - 6); c.stroke(); }
  else { c.strokeStyle = '#F4F1E8'; c.lineWidth = 10; c.beginPath(); c.moveTo(mx - 26, my + 4); c.lineTo(mx + 26, my + 4); c.stroke(); }
  // T1 print
  c.fillStyle = '#F4F1E8'; c.font = '900 108px "Avenir Next", Arial'; c.textAlign = 'center'; c.fillText('T1', 256, 470);
  if (f.glow > 0) { g.fillStyle = `rgba(255,196,0,${0.25 * f.glow})`; g.font = '900 108px "Avenir Next", Arial'; g.textAlign = 'center'; g.fillText('T1', 256, 470); }
  face.tex.needsUpdate = true; faceGlow.tex.needsUpdate = true;
}
const T1_START = new THREE.Vector3(0.188, 0.92, -0.972), T1_WALK_END = new THREE.Vector3(0.214, 0.92, -0.978), T1_ON_BASE = new THREE.Vector3(0.232, 0.926, -0.986);
function t1Pose(t) {
  const ts = step12(t);
  const p = { pos: T1_START.clone(), ry: 0.12, bob: 0, sq: 1, lean: 0.08, tilt: 0,
    arms: [{ side: 0.18, fwd: 0, el: 0.15, point: false }, { side: 0.18, fwd: 0, el: 0.15, point: false }],
    legs: [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }],
    face: { eyes: 'off', brow: 0, look: [0, 0], mouth: 'flat', blink: 0, glow: 0, wide: 1 }, glow: 0, ticks: 0 };
  const breathe = Math.sin(ts * 2.4) * 0.35;
  if (ts < EV.t1_on) { p.bob = breathe; p.lean = 0.14; p.arms[0].side = p.arms[1].side = 0.12; return p; }
  // ON
  const dOn = ts - EV.t1_on;
  p.face.eyes = 'open'; p.face.glow = 1; p.glow = 1; p.lean = 0; p.face.brow = 0.6; p.face.look = [0.6, 0.1];
  p.glow = 0.55 + 0.45 * Math.exp(-dOn * 3);
  if (dOn < 0.5) { p.sq = [1.14, 1.08, 0.93, 0.97, 1.02, 1][Math.min(5, Math.floor(dOn * 12))]; p.ticks = 1 - dOn / 0.5; p.face.wide = 1.12; p.face.mouth = 'o'; p.arms[0].side = p.arms[1].side = 0.5 * (1 - dOn * 2) + 0.2; }
  // turn + walk
  const tw0 = 17.4, tw1 = 18.4;
  if (ts >= 17.3) p.ry = lerp(0.12, 1.15, sstep(17.3, 17.5, ts));
  if (ts >= tw0) {
    const k = clamp((ts - tw0) / (tw1 - tw0)); p.pos.lerpVectors(T1_START, T1_WALK_END, k);
    if (k < 1) { const ph = k * 4 * Math.PI; p.legs[0].hip = Math.sin(ph) * 0.5; p.legs[1].hip = -Math.sin(ph) * 0.5; p.legs[0].knee = Math.max(0, -Math.cos(ph)) * 0.7; p.legs[1].knee = Math.max(0, Math.cos(ph)) * 0.7; p.arms[0].fwd = -Math.sin(ph) * 0.45; p.arms[1].fwd = Math.sin(ph) * 0.45; p.bob = Math.abs(Math.sin(ph)) * 1.2; }
  }
  // hop onto the brass base
  const h0 = 18.4, h1 = EV.t1_tap;
  if (ts >= h0) {
    const k = clamp((ts - h0) / (h1 - h0)); p.pos.lerpVectors(T1_WALK_END, T1_ON_BASE, k); p.pos.y += Math.sin(k * Math.PI) * 0.012;
    if (k < 1) { p.sq = k < 0.3 ? 0.9 : 1.08; p.legs[0].knee = p.legs[1].knee = k < 0.3 ? 0.8 : 0.3; p.legs[0].hip = p.legs[1].hip = k < 0.3 ? 0.4 : 0.15; p.arms[0].side = p.arms[1].side = 0.9; }
    p.ry = lerp(1.15, 0.28, sstep(18.5, 18.85, ts));
    const land = ts - h1; if (land >= 0 && land < 0.25) { p.sq = [0.86, 0.94, 1.03, 1][Math.min(3, Math.floor(land * 12))]; }
  }
  // talks to camera, then points DOWN at the surface
  if (ts >= 18.85) {
    p.face.look = [0, 0.05]; p.face.brow = 0.25;
    const talk = ts >= 17.2 && ts < 20.4;
    if (talk) p.face.mouth = ['open', 'flat', 'smile', 'open', 'o', 'flat'][Math.floor(ts * 8) % 6];
    p.arms[1].side = 0.35; p.arms[1].el = 0.9; p.arms[1].fwd = 0.4; // hand on hip-ish
    const kp = sstep(19.3, 19.6, ts);
    p.arms[0].side = lerp(0.2, 0.72, kp); p.arms[0].fwd = lerp(0, -0.38, kp); p.arms[0].el = lerp(0.2, 0.05, kp); p.arms[0].point = kp > 0.4;
    if (kp > 0.5) { p.face.look = [0.7, 0.5]; p.tilt = -0.08; p.face.brow = 0.5; }
  } else if (ts >= 17.2 && ts < 18.85) { p.face.mouth = ['open', 'flat', 'smile', 'open'][Math.floor(ts * 8) % 4]; }
  // watching the experiment (macro beat: off-screen), then cheering
  if (ts >= 20.6) { p.arms[0].point = false; p.arms[0].side = 0.25; p.arms[0].fwd = 0; p.arms[1].side = 0.25; p.arms[1].el = 0.2; p.arms[1].fwd = 0; p.face.mouth = 'o'; p.face.look = [0.6, 0.6]; p.tilt = 0; }
  if (ts >= EV.scope_boom) {
    const c = ts - EV.scope_boom; const hop = Math.abs(Math.sin(c * Math.PI * 1.6));
    p.pos.y += hop * 0.006; p.sq = 1 + (hop > 0.9 ? 0.06 : hop < 0.15 ? -0.06 : 0);
    p.arms[0].side = p.arms[1].side = 2.5 + Math.sin(c * 10) * 0.18; p.arms[0].el = p.arms[1].el = 0.3;
    p.face.eyes = 'happy'; p.face.mouth = 'grin'; p.face.brow = 0; p.glow = 1; p.ticks = c < 0.6 ? 1 : 0.6 + 0.4 * Math.sin(c * 6);
    p.ry = 0.25 + Math.sin(c * 1.2) * 0.15;
  }
  // blinks
  if (p.face.eyes === 'open') { const bt = [17.9, 19.0, 20.1, 23.0]; for (const b of bt) if (ts >= b && ts < b + 0.1) p.face.blink = 1; }
  return p;
}
function applyT1(t) {
  const p = t1Pose(t);
  T1.root.position.copy(p.pos); T1.root.rotation.set(0, p.ry, p.tilt);
  T1.rig.position.y = p.bob; T1.rig.scale.set(1 / Math.sqrt(p.sq), p.sq, 1 / Math.sqrt(p.sq)); T1.rig.rotation.x = p.lean;
  T1.arms.forEach((a, i) => { const q = p.arms[i]; a.sh.rotation.set(-q.fwd, 0, a.s * q.side, 'XYZ'); a.el.rotation.set(-q.el, 0, 0); a.fing.visible = q.point; });
  T1.legs.forEach((l, i) => { const q = p.legs[i]; l.hip.rotation.x = -q.hip; l.knee.rotation.x = q.knee; });
  drawFace(p.face);
  T1.faceMat.emissiveIntensity = 1.8 * p.glow;
  T1M.yellow.emissiveIntensity = T1M.yellowLo.emissiveIntensity = 0.35 * p.glow;
  T1.light.intensity = 0.0025 * p.glow;
  T1.ticks.forEach((tk, i) => { tk.visible = p.ticks > 0.05; tk.scale.setScalar(0.6 + 0.6 * p.ticks); });
}

// ---------------------------------------------------------------- macro world: lattice, trapped electrons, field, current
const MAC = new THREE.Group(); scene.add(MAC);
const SP = 0.0009, NX = 15, NY = 4;
const atomGeo = new THREE.SphereGeometry(0.00017, 20, 14);
const atomMat = new THREE.MeshStandardMaterial({ color: '#9fb6cc', metalness: 0.3, roughness: 0.35, emissive: '#3a5878', emissiveIntensity: 0.6 });
const atoms = new THREE.InstancedMesh(atomGeo, atomMat, NX * NX * NY);
const bondGeo = new THREE.CylinderGeometry(0.00004, 0.00004, SP, 6);
const bonds = new THREE.InstancedMesh(bondGeo, new THREE.MeshStandardMaterial({ color: '#6f8aa6', emissive: '#203648', emissiveIntensity: 0.6 }), NX * NX * NY * 3);
{
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let ai = 0, bi = 0;
  const o = new THREE.Vector3(C.x - (NX - 1) / 2 * SP, CRY_TOP - 0.0003, C.z - (NX - 1) / 2 * SP);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (let k = 0; k < NX; k++) {
    const p = new THREE.Vector3(o.x + i * SP, o.y - j * SP, o.z + k * SP);
    m.makeTranslation(p.x, p.y, p.z); atoms.setMatrixAt(ai++, m);
    const dirs = [[new THREE.Vector3(1, 0, 0), i < NX - 1], [new THREE.Vector3(0, 0, 1), k < NX - 1], [new THREE.Vector3(0, -1, 0), j < NY - 1]];
    for (const [d, ok] of dirs) { if (!ok) continue; q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); m.compose(p.clone().addScaledVector(d, SP / 2), q, new THREE.Vector3(1, 1, 1)); bonds.setMatrixAt(bi++, m); }
  }
  bonds.count = bi; MAC.add(atoms, bonds);
}
const glowSprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
function makePoints(n) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMap: { value: glowSprite }, uScale: { value: 1 }, uA: { value: 1 } },
    vertexShader: `attribute float size; attribute vec3 color; varying vec3 vC; uniform float uScale; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=min(256.0, size*uScale/-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uA; varying vec3 vC; void main(){ vec4 s=texture2D(uMap,gl_PointCoord); gl_FragColor=vec4(vC*s.a*uA, 1.); }`,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; return pts;
}
const NE = 260, NF = 40, NC = 320;
const trapped = makePoints(NE), field = makePoints(NF), flow = makePoints(NC);
MAC.add(trapped, field, flow);
const fieldLines = (() => {
  const pos = new Float32Array(NF * 6); const r = mulberry32(808);
  for (let i = 0; i < NF; i++) { const x = C.x + (r() - .5) * 0.009, z = C.z + (r() - .5) * 0.009; pos.set([x, CRY_TOP + 0.007, z, x, CRY_TOP + 0.0002, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#4fa6ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); MAC.add(l); return l;
})();
const EREF = (() => { const r = mulberry32(2024); return Array.from({ length: NE }, () => [C.x + (r() - .5) * 0.0125, C.z + (r() - .5) * 0.0125, r() * 6.28, r()]); })();
const FREF = (() => { const r = mulberry32(31); return Array.from({ length: NF }, (_, i) => [fieldLines.geometry.attributes.position.array[i * 6], fieldLines.geometry.attributes.position.array[i * 6 + 2], r()]); })();
const CREF = (() => { const r = mulberry32(77); return Array.from({ length: NC }, () => [r(), r(), (r() - .5) * 0.006, r()]); })();
const macroVis = t => sstep(20.75, 21.35, t) * (1 - sstep(25.5, 26.1, t));
function updateMacro(t) {
  const v = macroVis(t); MAC.visible = v > 0.001;
  crystalMat.opacity = 1 - 0.86 * v; crystalMat.depthWrite = v < 0.5;
  if (!MAC.visible) return;
  atomMat.emissiveIntensity = 0.5;
  const freed = sstep(EV.contact, EV.contact + 0.6, t);
  // trapped surface electrons (red sheet) — jitter, then break free and get swept into the current
  { const P = trapped.geometry.attributes.position.array, Cc = trapped.geometry.attributes.color.array, S = trapped.geometry.attributes.size.array;
    for (let i = 0; i < NE; i++) { const [x, z, ph, rr] = EREF[i]; const j = Math.sin(t * 9 + ph) * 0.00006;
      const fx = x + j, fz = z + Math.cos(t * 7 + ph) * 0.00006;
      const k = clamp(freed * 1.4 - rr * 0.4);
      P[i * 3] = lerp(fx, C.x + (rr - 0.5) * 0.0016, k); P[i * 3 + 1] = CRY_TOP + 0.00012 - k * 0.0006; P[i * 3 + 2] = lerp(fz, C.z + (rr - 0.5) * 0.002, k);
      const fl = 0.7 + 0.3 * Math.sin(t * 13 + ph * 3);
      Cc[i * 3] = 2.2 * fl * (1 - k); Cc[i * 3 + 1] = 0.28 * fl * (1 - k); Cc[i * 3 + 2] = 0.12 * fl * (1 - k); S[i] = 0.00022; }
    trapped.geometry.attributes.position.needsUpdate = trapped.geometry.attributes.color.needsUpdate = trapped.geometry.attributes.size.needsUpdate = true; }
  // field: blue charges rain down and get stopped at the surface (blocked) until contact
  { const P = field.geometry.attributes.position.array, Cc = field.geometry.attributes.color.array, S = field.geometry.attributes.size.array;
    const fv = sstep(21.2, 21.8, t) * (1 - freed);
    for (let i = 0; i < NF; i++) { const [x, z, ph] = FREF[i]; const u = ((t * 0.9 + ph) % 1);
      const y = CRY_TOP + 0.007 - u * 0.0068; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      const hit = u > 0.9 ? (u - 0.9) / 0.1 : 0; Cc[i * 3] = (0.35 + 2.0 * hit) * fv; Cc[i * 3 + 1] = (0.75 + 0.2 * hit) * fv; Cc[i * 3 + 2] = (1.9 - 1.4 * hit) * fv; S[i] = 0.00024 * (1 + hit); }
    field.geometry.attributes.position.needsUpdate = field.geometry.attributes.color.needsUpdate = field.geometry.attributes.size.needsUpdate = true;
    fieldLines.material.opacity = 0.18 * fv; }
  // current flowing between the two gold contacts: cyan in → gold out (shallow arcs just under the surface)
  { const P = flow.geometry.attributes.position.array, Cc = flow.geometry.attributes.color.array, S = flow.geometry.attributes.size.array;
    const on = sstep(EV.contact + 0.02, EV.contact + 0.45, t); const speed = 0.7 + 1.6 * sstep(EV.surge, EV.scope_boom, t);
    for (let i = 0; i < NC; i++) { const [a, b, dz, rr] = CREF[i];
      if (i < 2) { // the two contact points themselves
        P[i * 3] = C.x + (i ? 0.00045 : -0.00045); P[i * 3 + 1] = CRY_TOP + 0.00005; P[i * 3 + 2] = C.z;
        const col = i ? [2.6, 1.7, 0.2] : [0.4, 1.6, 2.4]; const pz = 1 + 0.25 * Math.sin(t * 18 + i);
        for (let c = 0; c < 3; c++) Cc[i * 3 + c] = col[c] * on * pz; S[i] = 0.0008 * (i ? 1 + 0.5 * sstep(EV.surge, EV.scope_boom, t) : 0.8); continue; }
      const u = (a + t * speed * (0.6 + rr * 0.6)) % 1;
      const spread = 0.0007 + b * 0.0022; const x = C.x + (u - 0.5) * 0.0009 + Math.sin(u * Math.PI * 2) * 0.0;
      const ang = u * Math.PI; const zoff = dz * 1.2 * Math.sin(ang);
      P[i * 3] = C.x - 0.00045 + u * 0.0009 + (b - 0.5) * spread * Math.sin(ang) * 1.4; P[i * 3 + 1] = CRY_TOP + 0.00008 - Math.sin(ang) * (0.0003 + b * 0.0014); P[i * 3 + 2] = C.z + zoff;
      const cyan = [0.35, 1.5, 2.3], gold = [2.6, 1.6, 0.15]; const m = sstep(0.3, 0.7, u);
      for (let c = 0; c < 3; c++) Cc[i * 3 + c] = lerp(cyan[c], gold[c], m) * on * (0.7 + 0.3 * rr);
      S[i] = 0.0005 * (1 + m * 0.7); }
    flow.geometry.attributes.position.needsUpdate = flow.geometry.attributes.color.needsUpdate = flow.geometry.attributes.size.needsUpdate = true; }
  { const g = sstep(EV.contact, EV.scope_boom, t); atomMat.emissive.setRGB(lerp(0.23, 0.6, g), lerp(0.35, 0.36, g), lerp(0.47, 0.08, g)); }
  for (const pts of [trapped, field, flow]) pts.material.uniforms.uA.value = v;
}

// ---------------------------------------------------------------- wire pulse (output rides to the scope)
const wirePulse = makePoints(90); scene.add(wirePulse);
function updatePulse(t) {
  const on = sstep(EV.surge, EV.surge + 0.2, t) * (1 - sstep(27.4, 28.2, t));
  wirePulse.visible = on > 0.001; if (!wirePulse.visible) return;
  const P = wirePulse.geometry.attributes.position.array, Cc = wirePulse.geometry.attributes.color.array, S = wirePulse.geometry.attributes.size.array;
  for (let i = 0; i < 90; i++) { const u = clamp(((t - EV.surge) * 0.7 - i * 0.011)); const p = OUT_WIRE.getPointAt(u % 1);
    P[i * 3] = p.x; P[i * 3 + 1] = p.y + 0.002; P[i * 3 + 2] = p.z; const f = 1 - i / 90; Cc[i * 3] = 2.6 * f * on; Cc[i * 3 + 1] = 1.7 * f * on; Cc[i * 3 + 2] = 0.2 * f * on; S[i] = 0.008 * (0.5 + f); }
  wirePulse.geometry.attributes.position.needsUpdate = wirePulse.geometry.attributes.color.needsUpdate = wirePulse.geometry.attributes.size.needsUpdate = true;
}

// ---------------------------------------------------------------- dust motes (board beam + lamp cone)
const dust = makePoints(700); scene.add(dust);
const DREF = (() => { const r = mulberry32(555); return Array.from({ length: 700 }, (_, i) => i < 380 ? [0, -2.0 + r() * 1.9, 1.35 + r() * 1.1, -1.6 + r() * 0.9, r() * 6.28, r()] : [1, r(), r(), r(), r() * 6.28, r()]); })();
function updateDust(t, lampL) {
  const P = dust.geometry.attributes.position.array, Cc = dust.geometry.attributes.color.array, S = dust.geometry.attributes.size.array;
  const dir = new THREE.Vector3(C.x, CRY_TOP, C.z).sub(LAMP.shade);
  for (let i = 0; i < 700; i++) { const d = DREF[i];
    if (d[0] === 0) { P[i * 3] = d[1] + Math.sin(t * 0.3 + d[4]) * 0.03; P[i * 3 + 1] = d[2] + Math.sin(t * 0.2 + d[4] * 2) * 0.02 - ((t * 0.01 + d[5]) % 1) * 0.05; P[i * 3 + 2] = d[3]; const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.8 + d[4])); Cc[i * 3] = 0.9 * a; Cc[i * 3 + 1] = 0.82 * a; Cc[i * 3 + 2] = 0.7 * a; S[i] = 0.0035 * (0.5 + d[5]); }
    else { const u = d[1], rad = (0.12 * u) * Math.sqrt(d[2]); const ang = d[4] + t * 0.15 * (d[5] - 0.5);
      const base = LAMP.shade.clone().addScaledVector(dir, u); P[i * 3] = base.x + Math.cos(ang) * rad; P[i * 3 + 1] = base.y + Math.sin(t * 0.4 + d[4]) * 0.004; P[i * 3 + 2] = base.z + Math.sin(ang) * rad;
      const a = lampL * (0.3 + 0.7 * Math.abs(Math.sin(t * 1.1 + d[4]))); Cc[i * 3] = 1.2 * a; Cc[i * 3 + 1] = 0.95 * a; Cc[i * 3 + 2] = 0.6 * a; S[i] = 0.0016 * (0.4 + d[5]); }
  }
  dust.geometry.attributes.position.needsUpdate = dust.geometry.attributes.color.needsUpdate = dust.geometry.attributes.size.needsUpdate = true;
}

// ---------------------------------------------------------------- lights
const hemi = new THREE.HemisphereLight('#a9bfd6', '#3a2c20', 0.5); scene.add(hemi);
const win = new THREE.DirectionalLight('#a8c8ff', 0.9); win.position.set(-2.5, 3.2, 1.6); win.target.position.set(0.2, 1.0, -1.2);
win.castShadow = true; win.shadow.mapSize.set(2048, 2048); Object.assign(win.shadow.camera, { left: -2.5, right: 2.5, top: 2, bottom: -1, near: 0.5, far: 8 }); win.shadow.bias = -0.0004; win.shadow.radius = 3;
scene.add(win, win.target);
const boardSpot = new THREE.SpotLight('#ffe2b8', 2.2, 4, 0.5, 0.8, 1.2); boardSpot.position.set(-1.0, 2.9, 0.3); boardSpot.target.position.set(-1.25, 1.85, -1.64); scene.add(boardSpot, boardSpot.target);
const sparkLight = new THREE.PointLight('#bfe0ff', 0, 0.8, 2); sparkLight.position.set(C.x, CRY_TOP + 0.01, C.z + 0.02); scene.add(sparkLight);
const goldLight = new THREE.PointLight('#ffb52e', 0, 0.9, 2); goldLight.position.set(SCOPE.sx, SCOPE.sy - 0.05, SCOPE.zf + 0.15); scene.add(goldLight);
function lampLevel(t) {
  if (t < EV.lamp_on) return 0;
  const f = Math.floor((t - EV.lamp_on) * 60);
  let L = t < EV.lamp_on + 0.25 ? [1, 0.2, 0.9, 0.1, 1, 0.7, 1, 1, 0.85, 1, 1, 1, 1, 1, 1][Math.min(14, f)] : 1;
  const ds = t - EV.spark; if (ds > 0 && ds < 0.3) L *= [0.3, 1, 0.5, 1, 0.8, 1][Math.floor(ds * 20) % 6];
  return L;
}

// ---------------------------------------------------------------- ONE-TAKE camera (cubic Hermite through keys; smooth C1, never cuts)
const K = [
  { t: 0.0, p: [-1.80, 1.905, -0.22], l: [-1.74, 1.895, -1.65], f: 38 },
  { t: 1.6, p: [-1.70, 1.902, -0.24], l: [-1.70, 1.892, -1.65], f: 38 },
  { t: 2.6, p: [-1.36, 1.90, -0.26], l: [-1.34, 1.89, -1.65], f: 38 },
  { t: 3.7, p: [-0.93, 1.90, -0.30], l: [-0.97, 1.89, -1.65], f: 39 },
  { t: 5.0, p: [-0.22, 2.03, -0.36], l: [0.28, 2.08, -1.65], f: 41 },
  { t: 7.0, p: [0.58, 2.02, -0.36], l: [0.98, 2.06, -1.65], f: 41 },
  { t: 8.7, p: [0.98, 1.45, -0.74], l: [0.76, 1.27, -1.32], f: 36 },
  { t: 10.4, p: [0.52, 1.40, -0.70], l: [0.30, 1.27, -1.28], f: 36 },
  { t: 12.2, p: [0.33, 1.31, -0.68], l: [0.27, 1.27, -1.28], f: 36 },
  { t: 15.7, p: [0.278, 1.29, -0.76], l: [0.265, 1.268, -1.28], f: 36 },
  { t: 16.85, p: [0.27, 1.04, -0.70], l: [0.212, 0.985, -0.99], f: 34 },
  { t: 18.3, p: [0.285, 1.025, -0.73], l: [0.225, 0.982, -1.0], f: 34 },
  { t: 19.8, p: [0.285, 1.005, -0.80], l: [0.245, 0.972, -1.0], f: 34 },
  { t: 20.9, p: [0.276, 0.962, -0.97], l: [0.27, 0.946, -1.02], f: 34 },
  { t: 22.5, p: [0.2715, 0.9476, -1.0065], l: [0.27, 0.9443, -1.02], f: 34 },
  { t: 23.9, p: [0.2706, 0.9480, -0.9995], l: [0.27, 0.9460, -1.02], f: 34 },
  { t: 24.6, p: [0.2702, 0.9476, -0.9975], l: [0.27, 0.9454, -1.02], f: 34 },
  { t: 25.2, p: [0.2735, 0.9482, -0.9990], l: [0.27, 0.9450, -1.02], f: 34 },
  { t: 25.85, p: [0.30, 0.985, -0.90], l: [0.265, 0.965, -1.04], f: 35 },
  { t: 26.9, p: [0.30, 1.31, -0.70], l: [0.265, 1.28, -1.28], f: 36 },
  { t: 28.4, p: [0.315, 1.11, -0.62], l: [0.24, 0.952, -1.0], f: 34 },
  { t: 33.0, p: [0.35, 1.09, -0.44], l: [0.245, 0.93, -1.0], f: 34 },
].map(k => ({ t: k.t, v: [...k.p, ...k.l, k.f] }));
function tangent(i) {
  const n = K.length; const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)];
  return a.v.map((_, j) => (b.v[j] - a.v[j]) / (b.t - a.t));
}
const TAN = K.map((_, i) => tangent(i));
function camAt(t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], h = b.t - a.t, s = clamp((t - a.t) / h);
  const s2 = s * s, s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  return a.v.map((_, j) => h00 * a.v[j] + h10 * h * TAN[i][j] + h01 * b.v[j] + h11 * h * TAN[i + 1][j]);
}
function placeCamera(t) {
  const v = camAt(t);
  const pos = new THREE.Vector3(v[0], v[1], v[2]), look = new THREE.Vector3(v[3], v[4], v[5]);
  const d = pos.distanceTo(look);
  // gentle handheld breath, scaled to subject distance (tiny in macro)
  const a = 0.0045 * d;
  pos.x += (Math.sin(t * 0.9) * 0.6 + Math.sin(t * 2.3 + 1) * 0.25) * a; pos.y += (Math.sin(t * 1.1 + 2) * 0.5 + Math.sin(t * 2.9) * 0.2) * a;
  // impact shake at the spark + the scope boom
  const sh = pulse(t, EV.spark, 0.3) * 0.004 + pulse(t, EV.scope_boom, 0.45) * 0.006;
  if (sh > 0) { pos.x += Math.sin(t * 90) * sh * d; pos.y += Math.cos(t * 77) * sh * d; }
  // never let the camera sink into the crystal during the dive
  if (Math.abs(pos.x - C.x) < 0.02 && Math.abs(pos.z - C.z) < 0.02) pos.y = Math.max(pos.y, CRY_TOP + 0.003);
  camera.position.copy(pos); camera.fov = v[6]; camera.near = clamp(d * 0.04, 0.0004, 0.05); camera.far = 30; camera.updateProjectionMatrix();
  camera.lookAt(look);
  return d;
}

// ---------------------------------------------------------------- post
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 0.5, aperture: 0.002, maxblur: 0.006 });
composer.addPass(bokeh);
const NO_DEPTH = [shaft, dust, wirePulse, trapped, field, flow, fieldLines];
{ const orig = bokeh.render.bind(bokeh); bokeh.render = (...args) => { const vis = NO_DEPTH.map(o => o.visible); NO_DEPTH.forEach(o => o.visible = false); orig(...args); NO_DEPTH.forEach((o, i) => o.visible = vis[i]); }; }
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.4, 0.5, 0.9); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uFrame: { value: 0 }, uCold: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 0.32 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uFrame,uCold,uFlash,uVig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb;
      c = c*0.94 + vec3(0.035,0.027,0.02);                         // warm lifted blacks
      float l=dot(c,vec3(0.299,0.587,0.114));
      vec3 cold = mix(vec3(l), c, 0.45) * vec3(0.86,0.95,1.12);
      c = mix(c, cold, uCold);
      c += uFlash * vec3(1.0,0.78,0.32) * (0.6 + 0.4*l);
      vec2 q=vUv-0.5; q.x*=0.62; c *= 1.0 - uVig*smoothstep(0.18,0.62,length(q));
      c += (h(floor(vUv*vec2(540.,960.))+uFrame*7.31)-0.5)*0.018;   // soft 2px film grain (compresses cleanly)
      gl_FragColor=vec4(clamp(c,0.,1.),1.); }`,
});
composer.addPass(grade);

// ---------------------------------------------------------------- captions (DOM, deterministic per t)
const capsEl = document.getElementById('caps');
const CAP_Y = { 0: 1185, 1: 1185, 2: 1185, 3: 1185, 4: 250, 5: 1220, 6: 1220, 7: 1220, 8: 1130 };
function renderCaptions(t) {
  let html = '';
  TL.captions.forEach((cp, ci) => {
    if (t < cp.t0 || t > cp.t1 + 0.2) return;
    const out = clamp((t - cp.t1) / 0.2); const y = CAP_Y[ci];
    let wi = 0; const lines = cp.lines.map(line => {
      let key = false; return line.split(' ').map(tok => {
        const starts = tok.startsWith('*'); const ends = tok.endsWith('*') || tok.endsWith('*.') ;
        if (starts) key = true; const isK = key; const clean = tok.replace(/\*/g, ''); if (ends) key = false;
        const tw = (ci === 0 ? cp.t0 - 0.32 : cp.t0) + (wi++) * 0.085; const u = clamp((t - tw) / 0.22);
        const sc = u <= 0 ? 0.55 : backOut(u) * (isK ? 1.06 : 1.0); const op = clamp(u * 3) * (1 - out);
        const bl = (1 - clamp(u * 2)) * 6 + out * 8;
        return `<span class="w${isK ? ' k' : ''}" style="opacity:${op.toFixed(3)};transform:translateY(${((1 - easeOut(u)) * 26 - out * 20).toFixed(1)}px) scale(${sc.toFixed(3)});filter:blur(${bl.toFixed(2)}px)">${clean}</span>`;
      }).join(' ');
    });
    const inner = lines.map(l => `<span class="line">${l}</span>`).join('');
    if (cp.speaker) {
      const u = clamp((t - cp.t0 + 0.05) / 0.25); const sc = backOut(u) * (1 - out * 0.1);
      html += `<div class="bubble" style="top:${y}px;opacity:${(clamp(u * 3) * (1 - out)).toFixed(3)};transform:scale(${sc.toFixed(3)});transform-origin:50% 110%"><div class="tag">T1</div>${inner}</div>`;
    } else {
      html += `<div class="cap ${cp.mood || ''}" style="top:${y}px">${inner}</div>`;
      if (cp.mood === 'title') { const u = clamp((t - (cp.t0 + 0.9)) / 0.3); html += `<div class="badge" style="top:${y + 318}px;opacity:${clamp(u * 2).toFixed(3)};transform:scale(${(0.7 + 0.3 * backOut(u)).toFixed(3)})"><span>TINY TRANSISTOR</span></div>`; }
    }
  });
  capsEl.innerHTML = html;
}

// ---------------------------------------------------------------- per-frame update
function update(t) {
  t = clamp(t, 0, DUR);
  drawBoard(Math.min(t, 3.4));
  for (let i = 0; i < 3; i++) drawWindow(i, t);
  drawScopePanel(112 + TAPS.filter(x => t >= x).length);
  drawScope(t);
  // PSU
  const on = t >= EV.psu_on; psuToggle.rotation.x = on ? -0.5 : 0.5; psuPilot.material.emissiveIntensity = on ? 3.2 : 0;
  const nd = t - EV.needle; psuNeedle.rotation.z = nd < 0 ? 0.62 : -0.35 + 0.97 * Math.exp(-nd * 4) * Math.cos(nd * 14) * (nd < 0 ? 1 : 1) - 0.0;
  // lamp
  const L = lampLevel(t);
  lampSpot.intensity = 0.55 * L; lampBulb.material.emissiveIntensity = 4 * L; lampInner.material.emissiveIntensity = 0.9 * L; shaft.material.uniforms.uI.value = L;
  // CRT + spark + gold
  const crt = sstep(EV.crt_on, EV.crt_on + 0.5, t);
  crtLight.color.set(t >= EV.surge ? '#ffbe3a' : '#7dff9a'); crtLight.intensity = 0.1 * crt + 0.12 * sstep(EV.surge, EV.scope_boom, t);
  sparkLight.intensity = pulse(t, EV.spark, 0.12) * 1.4 + pulse(t, EV.spark + 0.16, 0.08) * 0.9 + pulse(t, EV.contact + 0.02, 0.1) * 0.004;
  const boom = sstep(EV.surge, EV.scope_boom, t);
  goldLight.intensity = 0.08 * boom * (1 + 0.6 * pulse(t, EV.scope_boom, 0.8));
  M.gold.emissiveIntensity = 0.22 * sstep(EV.contact, EV.surge, t) * macroVis(t);
  // mood: warm → cold (refusal) → warm (T1 ON) → gold (breakthrough)
  const cold = sstep(12.0, 12.8, t) * (1 - sstep(16.9, 17.4, t));
  const hush = sstep(15.8, 16.2, t) * (1 - sstep(16.8, 17.1, t));
  hemi.intensity = 0.5 * (1 - 0.35 * cold) * (1 - 0.35 * hush);
  win.intensity = 0.9 * (1 - 0.25 * hush);
  renderer.toneMappingExposure = 1.0 * (1 - 0.18 * hush);
  grade.uniforms.uCold.value = cold * 0.85;
  grade.uniforms.uFlash.value = pulse(t, EV.scope_boom, 0.45) * 0.3 + pulse(t, EV.t1_on, 0.25) * 0.12 + pulse(t, EV.spark, 0.1) * 0.25;
  grade.uniforms.uFrame.value = Math.floor(t * 60);
  bloom.strength = 0.4 + 0.25 * boom + pulse(t, EV.scope_boom, 0.6) * 0.35;
  updateFallingNote(t);
  applyT1(t);
  updateMacro(t);
  updatePulse(t);
  updateDust(t, L);
  const d = placeCamera(t);
  // depth of field follows the subject; macro gets a shallow, jewel-like focus
  bokeh.uniforms.focus.value = d; bokeh.uniforms.nearClip.value = camera.near; bokeh.uniforms.farClip.value = camera.far;
  bokeh.uniforms.aperture.value = clamp(0.0016 / Math.max(d, 0.01), 0.0005, 0.08);
  bokeh.uniforms.maxblur.value = d < 0.05 ? 0.009 : 0.006;
  bokeh.uniforms.aspect.value = W / H;
  const pScale = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  for (const pts of [trapped, field, flow, wirePulse, dust]) pts.material.uniforms.uScale.value = pScale;
  renderCaptions(t);
}

window.DUR = DUR;
window.renderCover = (t) => {
  update(t); composer.render();
  capsEl.innerHTML = `<div style="position:absolute;left:0;top:300px;width:1080px;text-align:center;font:900 132px/132px 'Avenir Next',Arial,sans-serif;color:#FFF8EC;letter-spacing:-2px;text-shadow:0 0 3px #151820,0 6px 0 #151820,0 16px 40px rgba(0,0,0,.7)">IT WASN'T<br><span style="color:#FFC400">SUPPOSED</span><br>TO WORK</div>
  <div style="position:absolute;left:0;top:1350px;width:1080px;text-align:center"><span style="font:800 44px/56px 'Avenir Next',Arial;letter-spacing:8px;color:#151820;background:#FFC400;border:6px solid #151820;border-radius:18px;padding:8px 30px 8px 38px">DECEMBER 1947</span></div>`;
  return true;
};
window.render = (t) => { update(t); composer.render(); return true; };
await document.fonts.load('84px "Chalkboard SE"').catch(() => {});
window.render(0);
window.READY = true;
