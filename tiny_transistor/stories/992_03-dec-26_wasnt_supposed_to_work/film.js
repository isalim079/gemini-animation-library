import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1080;
const H = 1920;

const TIMELINE = await fetch('./timeline.json').then((r) => r.json());
const DUR = TIMELINE.duration;
window.DUR = DUR;

// ---------------------------------------------------------------------------
// Helpers & Palette (2D Painterly Ink & Watercolor Wash — Tiny Transistor)
// ---------------------------------------------------------------------------
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const range01 = (t, a, b) => smooth((t - a) / Math.max(1e-5, b - a));
const step12 = (t) => Math.floor(t * 12 + 1e-4) / 12;
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const PAL = {
  ink: '#241E1A',
  inkDark: '#151820',
  paper: '#EDE2CB',
  paperWarm: '#E3D1AE',
  wood: '#8A6747',
  woodDark: '#4D3624',
  mahogany: '#332117',
  slate: '#1F2A26',
  chalk: '#F3ECE0',
  gold: '#FFC400',
  goldDeep: '#D99300',
  amber: '#F4B858',
  cyan: '#59D5FF',
  crtDark: '#13241C',
  crtGreen: '#74F09E',
  red: '#E8453C',
  cream: '#F5EBD6',
  skin: '#E6C29F',
  suitSlate: '#4C535D',
  suitBrown: '#695747',
  glass: 'rgba(182, 218, 240, 0.42)',
};

function hermiteScalar(k0, k1, m0, m1, u) {
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * k1 + (u3 - u2) * m1;
}

function sampleKeys(keys, t) {
  if (t <= keys[0].t) return keys[0];
  const last = keys[keys.length - 1];
  if (t >= last.t) return last;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  const kPrev = keys[Math.max(0, i - 1)];
  const kNext = keys[Math.min(keys.length - 1, i + 2)];
  const dt = k1.t - k0.t;
  const u = (t - k0.t) / dt;
  const slope = (fn) => {
    const v0 = fn(k0), v1 = fn(k1), vp = fn(kPrev), vn = fn(kNext);
    const m0 = i === 0 ? (v1 - v0) : ((v1 - vp) / Math.max(0.01, k1.t - kPrev.t)) * dt;
    const m1 = i === keys.length - 2 ? (v1 - v0) : ((vn - v0) / Math.max(0.01, kNext.t - k0.t)) * dt;
    return hermiteScalar(v0, v1, m0 * 0.72, m1 * 0.72, u);
  };
  return {
    pos: [slope((k) => k.pos[0]), slope((k) => k.pos[1]), slope((k) => k.pos[2])],
    look: [slope((k) => k.look[0]), slope((k) => k.look[1]), slope((k) => k.look[2])],
    fov: slope((k) => k.fov),
  };
}

// ---------------------------------------------------------------------------
// Renderer, Scene & Post-Processing (Strict 1:1 Native 1080x1920)
// ---------------------------------------------------------------------------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x221b16);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 40);

// Helper to create crisp 2D Canvas Plane in the Three.js Multiplane World
function make2DPlane(cw, ch, worldW, worldH, x, y, z, drawFn = null, opts = {}) {
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');
  if (drawFn) drawFn(ctx, cw, ch);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: opts.transparent !== false,
    depthWrite: opts.depthWrite ?? false,
    opacity: opts.opacity ?? 1.0,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return { c, ctx, tex, mat, mesh };
}

// 2D Ink Drawing Primitives
function inkLine(ctx, x1, y1, x2, y2, lw = 4, color = PAL.ink) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function inkRoundRect(ctx, x, y, w, h, r, fill, lw = 5, stroke = PAL.ink) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// LAYER 0 (z = -1.6): Continuous 2D Watercolor Lab Wall & Mahogany Bench Room
// ---------------------------------------------------------------------------
make2DPlane(2048, 1024, 15.0, 7.5, 0.0, 1.85, -1.6, (g, cw, ch) => {
  // Mottled warm parchment plaster
  const grad = g.createLinearGradient(0, 0, 0, ch);
  grad.addColorStop(0, '#DFCEB0');
  grad.addColorStop(0.62, '#EADCC2');
  grad.addColorStop(0.621, '#3D281B');
  grad.addColorStop(1, '#291A11');
  g.fillStyle = grad;
  g.fillRect(0, 0, cw, ch);

  // Watercolor mottling blotches
  for (let i = 0; i < 60; i++) {
    const bx = hash(i * 3.1) * cw;
    const by = hash(i * 7.7) * ch * 0.62;
    const br = 60 + hash(i * 11.3) * 180;
    const rg = g.createRadialGradient(bx, by, 5, bx, by, br);
    rg.addColorStop(0, i % 2 === 0 ? 'rgba(175,142,102,0.12)' : 'rgba(255,248,230,0.14)');
    rg.addColorStop(1, 'rgba(175,142,102,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
  }

  // Dark mahogany chair rail + wood paneling vertical seams
  const railY = ch * 0.62;
  g.fillStyle = '#5B3D28';
  g.fillRect(0, railY - 12, cw, 24);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, railY - 12); g.lineTo(cw, railY - 12); g.moveTo(0, railY + 12); g.lineTo(cw, railY + 12); g.stroke();

  for (let x = 80; x < cw; x += 180) {
    g.strokeStyle = 'rgba(22, 12, 8, 0.45)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, railY + 14); g.lineTo(x, ch); g.stroke();
  }

  // Background Lab Shelves with soft inked bottles & schematic posters
  g.strokeStyle = 'rgba(74, 58, 44, 0.35)';
  g.lineWidth = 3;
  // Left shelf
  g.strokeRect(180, 120, 260, 14);
  g.strokeRect(205, 56, 36, 64);
  g.strokeRect(252, 42, 46, 78);
  g.strokeRect(310, 66, 32, 54);
  // Right wall schematic blueprint
  g.fillStyle = 'rgba(54, 72, 82, 0.16)';
  g.fillRect(1460, 90, 280, 190);
  g.strokeRect(1460, 90, 280, 190);
  g.beginPath(); g.arc(1600, 185, 42, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(1540, 185); g.lineTo(1660, 185); g.stroke();
}, { transparent: false, depthWrite: true });

// ---------------------------------------------------------------------------
// LAYER 1 (z = -0.95): Workbench Surface (extends across whole right-center lab)
// ---------------------------------------------------------------------------
make2DPlane(2048, 512, 13.0, 2.2, 0.8, 0.08, -0.95, (g, cw, ch) => {
  const grad = g.createLinearGradient(0, 0, 0, ch);
  grad.addColorStop(0, '#96714E');
  grad.addColorStop(0.14, '#8A6747');
  grad.addColorStop(1, '#583E28');
  g.fillStyle = grad;
  g.fillRect(0, 0, cw, ch);
  // Hand-inked bench top edge line
  g.fillStyle = '#5D422C';
  g.fillRect(0, 0, cw, 28);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, 3); g.lineTo(cw, 3); g.moveTo(0, 28); g.lineTo(cw, 28); g.stroke();
  // Subtle wood grain strokes
  g.strokeStyle = 'rgba(36, 30, 26, 0.18)';
  g.lineWidth = 3;
  for (let i = 0; i < 42; i++) {
    const x = hash(i * 5.2) * cw;
    const y = 52 + hash(i * 9.1) * (ch - 75);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 65 + hash(i) * 90, y); g.stroke();
  }
}, { transparent: false, depthWrite: true });

// ---------------------------------------------------------------------------
// ZONE A (x = -4.0, y = 2.05, z = -0.9): Beat 1 — Shockley's 1945 Chalkboard
// ---------------------------------------------------------------------------
const chalkPlane = make2DPlane(1024, 768, 2.25, 1.68, -4.0, 2.05, -0.92);

function drawChalkBoard(p, t) {
  const g = chalkPlane.ctx;
  g.clearRect(0, 0, 1024, 768);

  // Wood frame & dark slate board
  inkRoundRect(g, 28, 28, 968, 700, 18, '#5E412B', 8, PAL.ink);
  inkRoundRect(g, 58, 58, 908, 636, 8, '#1B2522', 6, PAL.ink);
  // Wooden chalk tray
  inkRoundRect(g, 18, 712, 988, 34, 8, '#4B3321', 6, PAL.ink);
  inkRoundRect(g, 690, 696, 62, 16, 4, '#F4EFE4', 4, PAL.ink);

  // Subtle chalk smudge
  g.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 12; i++) {
    g.beginPath();
    g.ellipse(150 + i * 65, 220 + (i % 3) * 140, 75, 24, 0.2, 0, Math.PI * 2);
    g.fill();
  }

  // Animated 2D Chalk Drawing (already mid-draw at frame 1!)
  g.fillStyle = PAL.chalk;
  g.strokeStyle = PAL.chalk;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const hdr = 'FIELD-EFFECT AMPLIFIER';
  const hdrLen = Math.min(hdr.length, Math.floor(lerp(12, hdr.length + 1, clamp(p * 2.4, 0, 1))));
  g.font = '800 38px "Courier New", monospace';
  g.fillText(hdr.slice(0, hdrLen), 96, 134);

  g.font = '700 28px "Courier New", monospace';
  g.fillStyle = '#FFC400';
  g.fillText('BELL LABS · 1945 IDEA', 96, 178);
  g.fillStyle = PAL.chalk;

  // Gate Plate + "+" charges
  const pGate = clamp((p - 0.08) / 0.22, 0, 1);
  if (pGate > 0) {
    g.lineWidth = 6;
    g.strokeRect(128, 242, 310 * pGate, 40);
    const nPlus = Math.floor(pGate * 5);
    g.font = '800 30px "Courier New", monospace';
    for (let i = 0; i < nPlus; i++) g.fillText('+', 156 + i * 60, 226);
  }

  // Germanium slab
  const pGe = clamp((p - 0.24) / 0.22, 0, 1);
  if (pGe > 0) {
    g.lineWidth = 6;
    g.strokeRect(128, 368, 310 * pGe, 84);
    if (pGe > 0.5) {
      g.fillStyle = '#FFD56B';
      g.font = '800 44px "Courier New", monospace';
      g.fillText('Ge', 252, 424);
      g.fillStyle = PAL.chalk;
    }
  }

  // Vertical field arrows pushing down
  const pArr = clamp((p - 0.40) / 0.18, 0, 1);
  if (pArr > 0) {
    g.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const ax = 172 + i * 72;
      const ay1 = 294 + 62 * pArr;
      g.beginPath(); g.moveTo(ax, 294); g.lineTo(ax, ay1); g.stroke();
      if (pArr > 0.7) {
        g.beginPath();
        g.moveTo(ax - 10, ay1 - 12); g.lineTo(ax, ay1); g.lineTo(ax + 10, ay1 - 12);
        g.stroke();
      }
    }
  }

  // Output wire & BIG GAIN? sine wave
  const pOut = clamp((p - 0.55) / 0.35, 0, 1);
  if (pOut > 0) {
    g.strokeStyle = PAL.gold;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(442, 410);
    g.lineTo(442 + 108 * clamp(pOut * 2, 0, 1), 410);
    g.stroke();
    g.fillStyle = PAL.gold;
    g.font = '800 28px "Courier New", monospace';
    g.fillText('OUT', 462, 388);

    if (pOut > 0.32) {
      const wp = (pOut - 0.32) / 0.68;
      g.beginPath();
      const maxX = 562 + 340 * wp;
      for (let x = 562; x <= maxX; x += 5) {
        const amp = 18 + ((x - 562) / 340) * 74;
        const y = 410 + Math.sin((x - 562) * 0.045 - t * 2.5) * amp;
        if (x === 562) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      if (wp > 0.62) {
        g.font = '800 40px "Courier New", monospace';
        g.fillStyle = '#FFEAA8';
        g.fillText('BIG GAIN?', 624, 286);
      }
    }
  }

  if (p > 0.80) {
    g.font = 'italic 30px Georgia, serif';
    g.fillStyle = 'rgba(243, 236, 224, 0.86)';
    g.fillText('— W. Shockley, 1945', 560, 616);
  }
  chalkPlane.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// ZONE B (x = -1.35, y = 2.02, z = -0.90): Beat 2 — Three 2D Illustrated Scientists
// ---------------------------------------------------------------------------
const scientistsPlane = make2DPlane(1536, 768, 3.2, 1.6, -1.35, 2.02, -0.90);

function drawScientistChar(g, cx, cy, ts, spec, lit) {
  g.save();
  g.translate(cx, cy);

  // Backlit warm window panel behind scientist
  const winW = 410, winH = 630;
  inkRoundRect(g, -winW / 2, -winH / 2, winW, winH, 16, '#433326', 8, PAL.ink);
  const bgCol = lit > 0.1 ? `rgba(245, 214, 152, ${0.25 + 0.72 * lit})` : 'rgba(56, 46, 38, 0.85)';
  inkRoundRect(g, -winW / 2 + 22, -winH / 2 + 22, winW - 44, winH - 44, 10, bgCol, 5, PAL.ink);

  // Subtle ribbed window tint
  g.fillStyle = 'rgba(255,255,255,0.08)';
  for (let rx = -winW / 2 + 36; rx < winW / 2 - 36; rx += 28) {
    g.fillRect(rx, -winH / 2 + 24, 8, winH - 48);
  }

  // Nameplate banner at top of window
  inkRoundRect(g, -172, -winH / 2 + 44, 344, 82, 10, '#2B1B11', 5, PAL.ink);
  g.strokeStyle = '#E7B03A';
  g.lineWidth = 3;
  g.strokeRect(-162, -winH / 2 + 52, 324, 66);
  g.fillStyle = '#FFD56B';
  g.font = '800 32px "Avenir Next", Arial, sans-serif';
  g.textAlign = 'center';
  g.fillText(spec.name, 0, -winH / 2 + 86);
  g.fillStyle = '#F2D99B';
  g.font = '700 18px "Courier New", monospace';
  g.fillText(spec.role, 0, -winH / 2 + 110);

  if (lit > 0.08) {
    g.globalAlpha = clamp(lit * 1.15, 0, 1);
    const bob = Math.sin(ts * 3.0 + spec.phase) * 4;
    const armSwing = Math.sin(ts * 5.0 + spec.phase) * 12;

    // 2D Hand-inked Scientist Character (matches 994 Origin style!)
    g.save();
    g.translate(0, 118 + bob);

    // Suit torso & tie
    g.fillStyle = spec.suit;
    g.strokeStyle = PAL.ink;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-98, 170);
    g.lineTo(-82, -10);
    g.lineTo(82, -10);
    g.lineTo(98, 170);
    g.closePath();
    g.fill();
    g.stroke();

    // Shirt V + Tie
    g.fillStyle = PAL.cream;
    g.beginPath(); g.moveTo(-30, -10); g.lineTo(0, 74); g.lineTo(30, -10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = spec.tie;
    g.beginPath(); g.moveTo(-10, -8); g.lineTo(-14, 96); g.lineTo(0, 116); g.lineTo(14, 96); g.lineTo(10, -8); g.closePath(); g.fill(); g.stroke();

    // Neck & Head
    inkRoundRect(g, -18, -38, 36, 32, 6, PAL.skin, 5, PAL.ink);
    g.fillStyle = PAL.skin;
    g.beginPath();
    g.moveTo(-54, -135);
    g.lineTo(54, -135);
    g.lineTo(48, -42);
    g.lineTo(0, -28);
    g.lineTo(-48, -42);
    g.closePath();
    g.fill();
    g.stroke();

    // Hair style per scientist
    g.fillStyle = spec.hair;
    if (spec.id === 'bardeen') {
      // Balding crown with side hair
      g.beginPath(); g.arc(-46, -110, 18, Math.PI * 0.5, Math.PI * 1.5); g.fill(); g.stroke();
      g.beginPath(); g.arc(46, -110, 18, -Math.PI * 0.5, Math.PI * 0.5); g.fill(); g.stroke();
    } else {
      g.beginPath();
      g.moveTo(-56, -115);
      g.quadraticCurveTo(-48, -162, 0, -158);
      g.quadraticCurveTo(50, -162, 56, -115);
      g.lineTo(52, -132);
      g.lineTo(-52, -132);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Expressive eyes + glasses
    const blink = (ts + spec.phase) % 3.4 > 3.22 ? 0.15 : 1.0;
    for (const side of [-1, 1]) {
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(side * 22, -88, 15, 15 * blink, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (blink > 0.4) {
        g.fillStyle = PAL.ink;
        g.beginPath(); g.arc(side * 22 + 2, -88, 5.5, 0, Math.PI * 2); g.fill();
      }
      // Glasses frame
      g.lineWidth = 4;
      g.strokeRect(side * 22 - 19, -106, 38, 34);
    }
    inkLine(g, -3, -90, 3, -90, 4, PAL.ink);
    // Mouth (thinking / focused)
    inkLine(g, -14, -52, 14, -54 + (spec.id === 'brattain' ? 4 : 0), 4.5, PAL.ink);

    // Animated Arm + Prop
    g.strokeStyle = PAL.ink;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(64, 24);
    g.quadraticCurveTo(106, 48 + armSwing * 0.5, 118, 12 + armSwing);
    g.lineWidth = 22;
    g.strokeStyle = PAL.ink;
    g.stroke();
    g.lineWidth = 13;
    g.strokeStyle = PAL.cream;
    g.stroke();

    // Hand + iconic prop
    const hx = 118, hy = 12 + armSwing;
    g.fillStyle = PAL.skin;
    g.lineWidth = 5;
    g.strokeStyle = PAL.ink;
    g.beginPath(); g.arc(hx, hy, 16, 0, Math.PI * 2); g.fill(); g.stroke();

    if (spec.id === 'shockley') {
      inkLine(g, hx + 8, hy - 8, hx + 48, hy - 58, 5, '#E7B03A');
    } else if (spec.id === 'bardeen') {
      g.strokeStyle = PAL.ink;
      g.lineWidth = 5;
      g.fillStyle = 'rgba(182, 224, 248, 0.55)';
      g.beginPath(); g.arc(hx + 22, hy - 22, 22, 0, Math.PI * 2); g.fill(); g.stroke();
    } else {
      inkLine(g, hx + 6, hy - 6, hx + 46, hy + 28, 6, '#D99300');
    }

    g.restore();
  }
  g.restore();
}

const SCIENTISTS = [
  { id: 'shockley', name: 'W. SHOCKLEY', role: 'FIELD-EFFECT THEORY', suit: '#4C535D', tie: '#8C3B2B', hair: '#3B2B20', phase: 0.2, x: 266 },
  { id: 'bardeen',  name: 'J. BARDEEN',  role: 'SURFACE STATES',      suit: '#5B4C3E', tie: '#3A5A6B', hair: '#4A382B', phase: 1.4, x: 768 },
  { id: 'brattain', name: 'W. BRATTAIN', role: 'LAB EXPERIMENTS',     suit: '#465249', tie: '#9A6C2E', hair: '#2D221A', phase: 2.7, x: 1270 },
];

function drawScientistsBay(t, ts) {
  const g = scientistsPlane.ctx;
  g.clearRect(0, 0, 1536, 768);
  const dl = TIMELINE.events.door_lights;
  SCIENTISTS.forEach((s, idx) => {
    const lit = range01(t, dl[idx], dl[idx] + 0.25);
    drawScientistChar(g, s.x, 384, ts, s, lit);
  });
  scientistsPlane.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// ZONE C (x = +1.75, y = 0.85, z = -0.82): Beat 3 & 4 — 2D Oscilloscope, Vacuum Tubes & PSU
// ---------------------------------------------------------------------------
const benchEquipPlane = make2DPlane(1408, 960, 2.75, 1.88, 1.75, 0.88, -0.82);

function drawVacuumTube2D(g, x, y, warm, t) {
  g.save();
  g.translate(x, y);
  // Brass pins & Ribbed octal base
  for (const px of [-32, -16, 16, 32]) {
    inkRoundRect(g, px - 5, 80, 10, 22, 2, '#D9A438', 3.5, PAL.ink);
  }
  inkRoundRect(g, -48, 42, 96, 40, 8, '#282C34', 5, PAL.ink);
  inkLine(g, -42, 58, 42, 58, 3, '#4B5260');
  // Tapered ST glass envelope
  g.fillStyle = PAL.glass;
  g.strokeStyle = PAL.ink;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-42, 42);
  g.lineTo(-42, -32);
  g.quadraticCurveTo(-42, -96, 0, -108);
  g.quadraticCurveTo(42, -96, 42, -32);
  g.lineTo(42, 42);
  g.closePath();
  g.fill();
  g.stroke();

  // Chrome mercury getter dome
  g.fillStyle = '#9BA4AE';
  g.beginPath();
  g.arc(0, -68, 36, Math.PI * 1.12, Math.PI * 1.88);
  g.closePath();
  g.fill();
  g.stroke();

  // Finned dark steel anode plates & glowing red/orange filaments
  inkRoundRect(g, -26, -42, 52, 74, 4, '#2D3139', 4, PAL.ink);
  if (warm > 0.04) {
    const pulse = warm * (0.85 + 0.15 * Math.sin(t * 10));
    g.strokeStyle = `rgba(255, 108, 32, ${pulse})`;
    g.lineWidth = 6;
    for (const fx of [-12, 0, 12]) {
      g.beginPath(); g.moveTo(fx, -32); g.lineTo(fx, 22); g.stroke();
    }
    const rg = g.createRadialGradient(0, -6, 6, 0, -6, 65);
    rg.addColorStop(0, `rgba(255, 130, 40, ${0.42 * pulse})`);
    rg.addColorStop(1, 'rgba(255, 130, 40, 0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(0, -6, 65, 0, Math.PI * 2); g.fill();
  }
  // Glass specular streak
  inkLine(g, -28, -58, -28, 24, 4, 'rgba(255,255,255,0.65)');
  g.restore();
}

function drawBenchEquipment(t) {
  const g = benchEquipPlane.ctx;
  g.clearRect(0, 0, 1408, 960);

  const ev = TIMELINE.events;
  const psuUp = range01(t, ev.psu_on, ev.psu_on + 0.14);
  const tubeWarm = range01(t, 7.35, 8.7);
  const crtPow = range01(t, ev.crt_on, ev.crt_on + 0.55);
  const goldSurge = range01(t, ev.surge, ev.scope_boom);

  // 1. Three Vacuum Tubes on Pre-Amp Chassis (right-back)
  const tubeBaseY = 588;
  inkRoundRect(g, 830, 668, 360, 120, 12, '#3D4842', 6, PAL.ink);
  for (let i = 0; i < 3; i++) {
    drawVacuumTube2D(g, 900 + i * 110, tubeBaseY, tubeWarm, t);
  }

  // 2. B+ Power Supply + Voltmeter + Toggle Switch (far right)
  inkRoundRect(g, 1020, 500, 340, 290, 16, '#363F3B', 6, PAL.ink);
  inkRoundRect(g, 1044, 524, 292, 242, 10, '#222624', 4, PAL.ink);
  // Analog Voltmeter
  inkRoundRect(g, 1068, 548, 174, 124, 10, '#F0E6CB', 5, PAL.ink);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 4;
  g.beginPath(); g.arc(1155, 656, 86, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
  g.fillStyle = PAL.ink;
  g.font = '800 18px "Courier New", monospace';
  g.textAlign = 'center';
  g.fillText('VOLTS B+', 1155, 646);
  const mVal = t < ev.needle_kick ? 0.04 : t < 10.0 ? 0.72 + Math.sin(t * 8) * 0.03 : t < 15.2 ? 0.1 + Math.sin(t * 22) * 0.03 : 0.82;
  const mAng = lerp(Math.PI * 1.2, Math.PI * 1.8, mVal);
  inkLine(g, 1155, 656, 1155 + Math.cos(mAng) * 76, 656 + Math.sin(mAng) * 76, 5, '#D12B22');
  // Pilot lamp + Toggle switch
  g.fillStyle = psuUp > 0.2 ? '#FF3A28' : '#5E1814';
  g.strokeStyle = PAL.ink;
  g.lineWidth = 4;
  g.beginPath(); g.arc(1288, 578, 18, 0, Math.PI * 2); g.fill(); g.stroke();
  inkRoundRect(g, 1274, 636, 28, 34, 6, '#B8C0C8', 4, PAL.ink);
  const swY = lerp(678, 616, psuUp);
  inkLine(g, 1288, 652, 1288, swY, 10, '#E2E6EC');

  // 3. Hero 1947 CRT Oscilloscope + Brass Run Counter (center-left of plane)
  const sx = 240, sy = 310, sw = 560, sh = 480;
  // Brass Flip-Counter on top!
  inkRoundRect(g, sx + 120, sy - 88, 320, 86, 12, '#C8993C', 6, PAL.ink);
  inkRoundRect(g, sx + 140, sy - 70, 280, 50, 8, '#1B1916', 4, PAL.ink);
  let runNo = 112;
  if (t >= ev.probe_taps[0] + 0.15) runNo = 113;
  if (t >= ev.probe_taps[1] + 0.15) runNo = 114;
  if (t >= ev.probe_taps[2] + 0.15) runNo = 115;
  g.fillStyle = '#F5EDD8';
  g.font = '800 32px "Courier New", monospace';
  g.textAlign = 'center';
  g.fillText(`RUN No. ${runNo}`, sx + 280, sy - 35);

  // Scope cabinet
  inkRoundRect(g, sx, sy, sw, sh, 24, '#36443D', 7, PAL.ink);
  inkRoundRect(g, sx + 22, sy + 22, sw - 44, sh - 44, 16, '#28332E', 4, PAL.ink);

  // Circular CRT screen
  const cx = sx + 235, cy = sy + 235, cr = 175;
  g.fillStyle = '#C8993C';
  g.strokeStyle = PAL.ink;
  g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cy, cr + 16, 0, Math.PI * 2); g.fill(); g.stroke();

  g.fillStyle = PAL.crtDark;
  g.beginPath(); g.arc(cx, cy, cr, 0, Math.PI * 2); g.fill(); g.stroke();

  if (crtPow > 0.02) {
    g.save();
    g.beginPath(); g.arc(cx, cy, cr - 4, 0, Math.PI * 2); g.clip();
    // Phosphor grid
    g.strokeStyle = `rgba(90, 210, 130, ${0.24 * crtPow})`;
    g.lineWidth = 2;
    for (let gx = cx - 150; gx <= cx + 150; gx += 50) {
      g.beginPath(); g.moveTo(gx, cy - cr); g.lineTo(gx, cy + cr); g.stroke();
    }
    for (let gy = cy - 150; gy <= cy + 150; gy += 50) {
      g.beginPath(); g.moveTo(cx - cr, gy); g.lineTo(cx + cr, gy); g.stroke();
    }

    // Probe spike jitter on Beat 4
    let spike = 0;
    for (const pt of ev.probe_taps) {
      const dt = t - pt;
      if (dt >= 0 && dt <= 0.45) spike = Math.max(spike, Math.exp(-dt * 8.5));
    }

    // Waveform
    const traceCol = goldSurge > 0.2 ? '#FFC400' : PAL.crtGreen;
    for (let pass = 0; pass < 2; pass++) {
      g.strokeStyle = pass === 0 ? traceCol : '#FFFFFF';
      g.lineWidth = pass === 0 ? (10 + 6 * goldSurge) : 4;
      g.globalAlpha = pass === 0 ? 0.55 * crtPow : 0.95 * crtPow;
      g.beginPath();
      for (let x = cx - cr + 12; x <= cx + cr - 12; x += 4) {
        const nx = (x - (cx - cr + 12)) / (cr * 2 - 24);
        const noise = Math.sin(nx * 50 + t * 36) * 2;
        const tapJit = spike * Math.sin(nx * 32 - t * 28) * Math.exp(-Math.pow((nx - 0.5) * 4, 2)) * 24;
        const bigWave = goldSurge * 124 * Math.sin(nx * Math.PI * 5.0 - t * 11.0) * (0.35 + 0.65 * Math.sin(nx * Math.PI));
        const y = cy + noise + tapJit + bigWave;
        if (x === cx - cr + 12) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    if (goldSurge > 0.45) {
      g.fillStyle = '#FFE894';
      g.font = '800 28px "Courier New", monospace';
      g.fillText('×100 GAIN!', cx, cy + 125);
    }
    g.restore();
  }

  // Scope side knobs & binding post
  for (let i = 0; i < 3; i++) {
    const ky = sy + 145 + i * 95;
    g.fillStyle = '#1B1917';
    g.strokeStyle = PAL.ink;
    g.lineWidth = 5;
    g.beginPath(); g.arc(sx + 478, ky, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    inkLine(g, sx + 478, ky, sx + 478 + Math.cos(i * 1.1) * 18, ky + Math.sin(i * 1.1) * 18, 4, '#E7B03A');
  }
  // Input terminal post (left lower corner of scope)
  g.fillStyle = '#C8993C';
  g.beginPath(); g.arc(sx + 56, sy + 412, 16, 0, Math.PI * 2); g.fill(); g.stroke();

  // Failure probe jabbing & spark (Beat 4)
  if (t >= 9.9 && t <= 15.2) {
    let jab = 0;
    for (const pt of ev.probe_taps) {
      const dt = t - pt;
      if (dt >= -0.18 && dt <= 0.35) jab = Math.max(jab, Math.exp(-Math.pow(dt * 9.5, 2)));
    }
    const px = sx + 56 + (1 - jab) * 55;
    const py = sy + 412 - (1 - jab) * 70;
    inkLine(g, px + 140, py - 180, px + 26, py - 32, 22, PAL.ink);
    inkLine(g, px + 140, py - 180, px + 26, py - 32, 14, '#242A32');
    inkLine(g, px + 26, py - 32, px, py, 7, '#FFC400');

    const spAge = t - ev.spark_fail;
    if (spAge >= 0 && spAge < 0.25) {
      g.save();
      g.translate(sx + 56, sy + 412);
      g.strokeStyle = '#A8F4FF';
      g.lineWidth = 5;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + spAge * 8;
        g.beginPath();
        g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        g.lineTo(Math.cos(a) * (36 + spAge * 140), Math.sin(a) * (36 + spAge * 140));
        g.stroke();
      }
      g.restore();
    }
  }

  benchEquipPlane.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// ZONE D/E/F (x = +0.25, y = 0.62, z = -0.35): Crystal Pedestal + 2D T1 + Micro Lattice + Gold Wedge
// ---------------------------------------------------------------------------
const crystalHeroPlane = make2DPlane(1280, 1280, 1.85, 1.85, 0.25, 0.72, -0.35);

function drawCrystalHero(t, ts) {
  const g = crystalHeroPlane.ctx;
  g.clearRect(0, 0, 1280, 1280);
  const ev = TIMELINE.events;

  // Pedestal Base & Germanium Crystal (centered around x=720, y=940)
  const gx = 720, gy = 900;
  // Brass pedestal
  inkRoundRect(g, gx - 165, gy + 56, 330, 56, 12, '#342A23', 6, PAL.ink);
  inkRoundRect(g, gx - 125, gy + 24, 250, 36, 8, '#C8993C', 5, PAL.ink);

  // Crystal Cutaway fade during Beat 6 macro dive!
  const diveIn = range01(t, 19.9, 21.3) * (1 - range01(t, 26.2, 27.3));
  const breakP = range01(t, ev.contact, ev.contact + 0.5);

  // Germanium Crystal Body
  inkRoundRect(g, gx - 96, gy - 54, 192, 80, 8, diveIn > 0.2 ? '#1A242D' : '#8A939E', 6, PAL.ink);
  if (diveIn <= 0.2) {
    g.fillStyle = '#B8C0CA';
    g.fillRect(gx - 88, gy - 46, 176, 18);
  }

  // Micro-World Surface States & Lattice (drawn crisp inside/above crystal during dive!)
  if (diveIn > 0.04) {
    g.save();
    g.globalAlpha = diveIn;
    // Lattice atoms inside dark crystal cutaway
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        const ax = gx - 72 + col * 28 + (row % 2) * 10;
        const ay = gy - 22 + row * 20;
        g.fillStyle = '#5CA8E6';
        g.strokeStyle = PAL.ink;
        g.lineWidth = 2.5;
        g.beginPath(); g.arc(ax, ay, 6, 0, Math.PI * 2); g.fill(); g.stroke();
      }
    }

    // Crimson Surface-State Trapped Electron Barrier!
    const barAlpha = 1 - breakP * 0.85;
    if (barAlpha > 0.05) {
      g.fillStyle = `rgba(232, 69, 60, ${0.32 * barAlpha})`;
      g.fillRect(gx - 92, gy - 62, 184, 18);
      for (let i = 0; i < 8; i++) {
        const ex = gx - 78 + i * 22 + Math.sin(t * 22 + i * 1.7) * 4 + breakP * 28 * Math.sign(i - 3.5);
        const ey = gy - 53 + Math.cos(t * 18 + i * 1.3) * 3 - breakP * 18;
        g.fillStyle = '#FF483B';
        g.strokeStyle = PAL.ink;
        g.lineWidth = 2.5;
        g.beginPath(); g.arc(ex, ey, 7, 0, Math.PI * 2); g.fill(); g.stroke();
        inkLine(g, ex - 3, ey, ex + 3, ey, 2, '#FFFFFF');
      }
    }

    // Shockley's Blue Electric Field Arrows deflecting off the crimson crust!
    if (1 - breakP > 0.08) {
      g.save();
      g.globalAlpha = diveIn * (1 - breakP * 0.85);
      for (let i = 0; i < 5; i++) {
        const cyc = (t * 0.9 + i * 0.2) % 1;
        const bx = gx - 64 + i * 32;
        const by = cyc < 0.55 ? lerp(gy - 190, gy - 70, cyc / 0.55) : lerp(gy - 70, gy - 140, (cyc - 0.55) / 0.45);
        const dx = cyc < 0.55 ? 0 : ((cyc - 0.55) / 0.45) * 28 * (i < 2 ? -1 : 1);
        const ang = cyc < 0.55 ? 0 : (i < 2 ? -0.75 : 0.75);
        g.save();
        g.translate(bx + dx, by);
        g.rotate(ang);
        inkLine(g, 0, -26, 0, 12, 6, PAL.cyan);
        g.fillStyle = PAL.cyan;
        g.beginPath(); g.moveTo(-9, 6); g.lineTo(0, 20); g.lineTo(9, 6); g.closePath(); g.fill();
        g.restore();
      }
      g.restore();
    }
    g.restore();
  }

  // Brattain's Iconic 2D Triangular Perspex Wedge + Two Gold Foil Point Contacts!
  const wedgeDrop = range01(t, 24.2, ev.contact);
  const wy = lerp(gy - 240, gy - 58, wedgeDrop);
  // Brass support post on left of pedestal
  inkRoundRect(g, gx - 150, gy - 205, 16, 240, 4, '#B8974A', 5, PAL.ink);
  inkLine(g, gx - 142, wy - 86, gx, wy - 86, 8, PAL.ink);
  inkLine(g, gx - 142, wy - 86, gx, wy - 86, 4, '#D9A438');

  // Triangular wedge + golden contacts (matching 994's signature 2D silhouette!)
  g.save();
  g.translate(gx, wy);
  g.fillStyle = 'rgba(220, 238, 252, 0.58)';
  g.strokeStyle = PAL.ink;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-66, -124);
  g.lineTo(66, -124);
  g.lineTo(8, 0);
  g.lineTo(-8, 0);
  g.closePath();
  g.fill();
  g.stroke();

  // Left & right golden foil strips
  g.fillStyle = '#E7B03A';
  g.beginPath(); g.moveTo(-54, -122); g.lineTo(-8, -122); g.lineTo(-3, 0); g.lineTo(-10, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(8, -122); g.lineTo(54, -122); g.lineTo(10, 0); g.lineTo(3, 0); g.closePath(); g.fill(); g.stroke();
  g.restore();

  // Input cyan wave (left) & Giant Amplified Golden Wave (right → toward oscilloscope!)
  if (t >= ev.contact) {
    const surgeP = range01(t, ev.contact, ev.surge);
    // Small cyan input sine wave
    g.strokeStyle = PAL.cyan;
    g.lineWidth = 5;
    g.beginPath();
    for (let x = gx - 240; x <= gx - 14; x += 6) {
      const y = gy - 68 + Math.sin(x * 0.08 - t * 10) * 12;
      if (x === gx - 240) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();

    // Giant golden output wave surging right toward the scope!
    g.strokeStyle = PAL.gold;
    g.lineWidth = 8;
    g.beginPath();
    const outEnd = gx + 12 + 460 * surgeP;
    for (let x = gx + 12; x <= outEnd; x += 5) {
      const env = clamp((x - gx) / 140, 0.25, 1.0);
      const y = gy - 72 + Math.sin(x * 0.055 - t * 12) * 64 * env * surgeP;
      if (x === gx + 12) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();

    // Contact golden spark burst
    const cAge = t - ev.contact;
    if (cAge >= 0 && cAge < 0.65) {
      g.save();
      g.translate(gx, gy - 58);
      g.strokeStyle = '#FFE875';
      g.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r0 = 10 + cAge * 40;
        const r1 = 26 + cAge * 130;
        g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
      }
      g.restore();
    }
  }

  // Crystal Tap Ripple Ring (Beat 5)
  for (const tp of ev.t1_taps) {
    const dt = t - tp;
    if (dt >= 0 && dt < 0.5) {
      const rp = dt / 0.5;
      g.strokeStyle = `rgba(255, 196, 0, ${1 - rp})`;
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(gx - 28, gy - 54, 16 + rp * 54, 6 + rp * 20, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // Canonical 2D T1 Character (TinyT1Rig.drawT1 stepped on 2s @ 12 fps!)
  let px = 395, py = 1012, scale = 1.65;
  let expr = 'happy', onEnergy = 0, rot = 0, sx = 1, sy = 1;
  let handL = { dx: -70, dy: -66, ang: 15 };
  let handR = { dx: 70, dy: -66, ang: -15 };
  let footL = { dx: -22, dy: 0, ang: 0 };
  let footR = { dx: 22, dy: 0, ang: 0 };

  if (t >= ev.t1_on) {
    onEnergy = clamp((t - ev.t1_on) / 0.25, 0, 1);
    expr = 'onGlow';
  }
  if (t >= ev.t1_steps[0] && t < ev.t1_taps[0]) {
    const wp = clamp((ts - ev.t1_steps[0]) / (ev.t1_taps[0] - ev.t1_steps[0]), 0, 1);
    const hop = Math.abs(Math.sin(wp * Math.PI * 3));
    px = lerp(395, 515, wp);
    py = lerp(1012, 855, smooth(wp)) - hop * 36;
    sy = 1 + hop * 0.08;
    sx = 1 / sy;
    footL = { dx: -24 + Math.sin(wp * Math.PI * 6) * 16, dy: -hop * 10, ang: 0 };
    footR = { dx: 24 - Math.sin(wp * Math.PI * 6) * 16, dy: -hop * 10, ang: 0 };
    handL = { dx: -68, dy: -74 + Math.sin(wp * Math.PI * 6) * 18, ang: 20 };
    handR = { dx: 74, dy: -74 - Math.sin(wp * Math.PI * 6) * 18, ang: -20 };
  } else if (t >= ev.t1_taps[0] && t < 20.1) {
    px = 515;
    py = 855;
    let tapDip = 0;
    for (const tp of ev.t1_taps) {
      const dt = ts - tp;
      if (dt >= -0.12 && dt <= 0.22) tapDip = Math.max(tapDip, Math.exp(-Math.pow(dt * 12, 2)));
    }
    rot = 6 + tapDip * 5;
    handR = { dx: 108, dy: -18 + tapDip * 26, ang: 55 }; // Points straight down onto crystal surface!
    handL = { dx: -68, dy: -56 + Math.sin(ts * 2.5) * 6, ang: 10 };
  } else if (t >= 20.1 && t < 28.8) {
    // Steps cleanly aside while macro view & wedge descend so arm never blocks lattice/wedge!
    const backP = range01(t, 20.1, 20.6);
    px = lerp(515, 410, backP);
    py = lerp(855, 1012, backP);
    rot = lerp(6, 0, backP);
    handR = { dx: lerp(108, 70, backP), dy: lerp(-18, -66, backP), ang: lerp(55, -15, backP) };
    handL = { dx: -70, dy: -66, ang: 15 };
  } else if (t >= 28.8) {
    expr = 'joy';
    const hop = Math.abs(Math.sin(ts * 4.2));
    px = 410;
    py = 1012 - hop * 68;
    sy = 1 + hop * 0.10;
    sx = 1 / sy;
    handL = { dx: -76, dy: -122 + Math.sin(ts * 8) * 16, ang: -45 };
    handR = { dx: 76, dy: -122 - Math.sin(ts * 8) * 16, ang: 45 };
  }

  const blink = (ts % 3.1) > 2.94 ? 1 : 0;
  window.TinyT1Rig.drawT1(g, {
    px, py, scale, rot, sx, sy,
    facing: 1,
    lookX: 0.4,
    lookY: t >= ev.t1_taps[0] && t < 25.0 ? 0.5 : 0.0,
    expr, blink, onEnergy,
    handL, handR, footL, footR,
  });

  crystalHeroPlane.tex.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Connecting Copper/Gold Output Wire (behind wave/bench) & Foreground Paper
// ---------------------------------------------------------------------------
const wireCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.42, 0.36, -0.37),
  new THREE.Vector3(0.70, 0.22, -0.52),
  new THREE.Vector3(0.95, 0.28, -0.68),
  new THREE.Vector3(1.14, 0.42, -0.81),
]);
const wireMesh = new THREE.Mesh(
  new THREE.TubeGeometry(wireCurve, 32, 0.007, 8, false),
  new THREE.MeshBasicMaterial({ color: 0xcd8c32 }),
);
scene.add(wireMesh);

const wirePulses = [];
const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffe472, transparent: true, opacity: 0 });
for (let i = 0; i < 6; i++) {
  const p = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), pulseMat);
  scene.add(p);
  wirePulses.push(p);
}

// Foreground 2D inked crumpled paper note (Beat 4 failure toss, z = +0.18)
const paperPlane = make2DPlane(256, 256, 0.24, 0.24, 1.5, 0.8, 0.18, (g) => {
  g.fillStyle = '#EFE5D1';
  g.strokeStyle = PAL.ink;
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(75, 45); g.lineTo(170, 58); g.lineTo(205, 118); g.lineTo(175, 195);
  g.lineTo(95, 208); g.lineTo(48, 148); g.lineTo(52, 82); g.closePath();
  g.fill(); g.stroke();
  inkLine(g, 82, 96, 152, 134, 4, '#6A5B4E');
  inkLine(g, 145, 86, 98, 154, 4, '#6A5B4E');
});
paperPlane.mesh.visible = false;

// Atmospheric 2D Golden Dust Motes across the room (always gently drifting)
const dustCount = 160;
const dustPos = new Float32Array(dustCount * 3);
const dustSeeds = [];
for (let i = 0; i < dustCount; i++) {
  const sx = lerp(-5.2, 3.6, (i * 0.6180339) % 1);
  const sy = lerp(0.15, 3.1, (i * 0.381966) % 1);
  const sz = lerp(-1.25, -0.05, (i * 0.754877) % 1);
  dustPos[i * 3] = sx; dustPos[i * 3 + 1] = sy; dustPos[i * 3 + 2] = sz;
  dustSeeds.push({ sx, sy, sz, sp: 0.4 + (i % 7) * 0.1, ph: i * 0.8 });
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,238,186,0.95)');
  rg.addColorStop(1, 'rgba(255,210,110,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
})();
const dustMat = new THREE.PointsMaterial({
  size: 0.026,
  map: dustTex,
  transparent: true,
  opacity: 0.55,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
scene.add(new THREE.Points(dustGeo, dustMat));

// ---------------------------------------------------------------------------
// Post-Processing: Subtle Bloom + Painterly Watercolor Paper & Warm Cinema Grade
// ---------------------------------------------------------------------------
const composer = new EffectComposer(
  renderer,
  new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }),
);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.24, 0.38, 0.90);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const PainterlyShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uCold: { value: 0 },
    uFlash: { value: 0 },
    uHush: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uCold;
    uniform float uFlash;
    uniform float uHush;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;

      // Cool steel-blue contrast flip during Beat 4 refusal
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      vec3 coldC = mix(vec3(luma), c, 0.78) * vec3(0.84, 0.95, 1.10);
      c = mix(c, coldC, uCold * 0.72);

      // Dramatic hush dim before T1 speaks
      c *= mix(1.0, 0.62, uHush);

      // Breakthrough warm golden surge
      c += vec3(0.18, 0.13, 0.04) * uFlash;

      // Subtle diagonal warm sunlight shaft
      float shaft = smoothstep(0.65, 0.0, abs((vUv.x * 0.7 + vUv.y * 0.5) - 0.58));
      c += vec3(0.035, 0.025, 0.010) * shaft * (1.0 - uCold * 0.8);

      // Gentle 9:16 storybook vignette
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.15);
      float vig = smoothstep(0.98, 0.30, dot(d, d));
      c *= mix(0.74, 1.0, vig);

      // Tactile paper tooth + 16mm grain
      float tooth = (hash(floor(vUv * vec2(540.0, 960.0))) - 0.5) * 0.020;
      float grain = (hash(vUv * 900.0 + fract(uTime * 12.0)) - 0.5) * 0.016;
      c = clamp(c + tooth + grain, 0.0, 1.0);
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};
const painterlyPass = new ShaderPass(PainterlyShader);
composer.addPass(painterlyPass);

// ---------------------------------------------------------------------------
// One Continuous 1:1 Camera Spline Across the 2D Multiplane Stage (Zero Cuts!)
// ---------------------------------------------------------------------------
const CAM_KEYS = [
  { t: 0.00,  pos: [-4.36, 2.02, 2.46], look: [-4.32, 1.98, -0.92], fov: 46 },
  { t: 1.70,  pos: [-4.04, 2.00, 2.18], look: [-4.02, 1.96, -0.92], fov: 44 },
  { t: 3.25,  pos: [-3.82, 1.98, 2.05], look: [-3.84, 1.94, -0.92], fov: 44 },
  { t: 4.00,  pos: [-2.12, 1.94, 1.55], look: [-2.10, 1.88, -0.90], fov: 43 },
  { t: 5.20,  pos: [-1.35, 1.94, 1.52], look: [-1.35, 1.88, -0.90], fov: 43 },
  { t: 6.55,  pos: [-0.55, 1.92, 1.55], look: [-0.58, 1.86, -0.90], fov: 43 },
  { t: 7.50,  pos: [ 2.28, 0.92, 1.48], look: [ 2.25, 0.72, -0.82], fov: 42 },
  { t: 8.85,  pos: [ 1.62, 0.92, 1.36], look: [ 1.55, 0.76, -0.82], fov: 41 },
  { t: 10.10, pos: [ 1.24, 0.92, 1.08], look: [ 1.22, 0.80, -0.82], fov: 39 },
  { t: 12.60, pos: [ 1.22, 0.90, 0.88], look: [ 1.22, 0.78, -0.82], fov: 38 },
  { t: 14.30, pos: [ 1.20, 0.88, 0.82], look: [ 1.22, 0.78, -0.82], fov: 37 },
  { t: 15.40, pos: [ 0.14, 0.78, 1.28], look: [ 0.14, 0.70, -0.35], fov: 42 },
  { t: 17.50, pos: [ 0.18, 0.76, 1.22], look: [ 0.18, 0.69, -0.35], fov: 42 },
  { t: 19.65, pos: [ 0.22, 0.70, 1.08], look: [ 0.24, 0.60, -0.35], fov: 40 },
  { t: 21.10, pos: [ 0.34, 0.36, 0.56], look: [ 0.35, 0.26, -0.35], fov: 42 },
  { t: 23.60, pos: [ 0.35, 0.34, 0.52], look: [ 0.35, 0.25, -0.35], fov: 42 },
  { t: 25.15, pos: [ 0.36, 0.44, 0.72], look: [ 0.36, 0.34, -0.35], fov: 42 },
  { t: 26.40, pos: [ 0.78, 0.62, 0.94], look: [ 0.78, 0.52, -0.58], fov: 42 },
  { t: 27.65, pos: [ 1.22, 0.88, 0.98], look: [ 1.22, 0.76, -0.82], fov: 40 },
  { t: 29.85, pos: [ 0.58, 0.96, 3.04], look: [ 0.58, 0.82, -0.60], fov: 49 },
  { t: 34.00, pos: [ 0.56, 1.02, 3.24], look: [ 0.56, 0.80, -0.60], fov: 50 },
];

// ---------------------------------------------------------------------------
// Captions Engine (Proper *multi-word phrase* parser, zero literal '*')
// ---------------------------------------------------------------------------
const capsRoot = document.getElementById('caps');

function parseLineTokens(ln) {
  const out = [];
  const re = /\*([^*]+)\*/g;
  let lastIdx = 0;
  let m;
  const pushPlain = (txt, isKey) => {
    for (const w of txt.trim().split(/\s+/)) {
      if (w) out.push({ text: w, isKey });
    }
  };
  while ((m = re.exec(ln)) !== null) {
    if (m.index > lastIdx) pushPlain(ln.slice(lastIdx, m.index), false);
    pushPlain(m[1], true);
    lastIdx = re.lastIndex;
  }
  if (lastIdx < ln.length) pushPlain(ln.slice(lastIdx), false);
  return out;
}

function buildCaptionDOM() {
  for (const c of TIMELINE.captions) {
    const el = document.createElement('div');
    const isBubble = c.speaker === 'T1';
    el.className = 'cap' + (c.mood ? ` ${c.mood}` : '') + (isBubble ? ' bubble' : '');
    if (c.pos === 'top') el.style.top = '230px';
    else if (c.pos === 'top_mid') el.style.top = '220px';
    else el.style.top = c.mood === 'title' ? '1210px' : '1265px';

    if (isBubble) {
      const tag = document.createElement('div');
      tag.className = 'tag';
      tag.textContent = 'T1';
      el.appendChild(tag);
    }

    const words = [];
    for (const ln of c.lines) {
      const lineDiv = document.createElement('span');
      lineDiv.className = 'line';
      for (const tok of parseLineTokens(ln)) {
        const span = document.createElement('span');
        span.className = tok.isKey ? 'w k' : 'w';
        span.textContent = tok.text;
        lineDiv.appendChild(span);
        words.push(span);
      }
      el.appendChild(lineDiv);
    }
    el.style.display = 'none';
    capsRoot.appendChild(el);
    c._el = el;
    c._words = words;
  }

  const badge = document.createElement('div');
  badge.className = 'badge';
  badge.style.top = '545px';
  badge.innerHTML = '<span>TINY TRANSISTOR · DEC 1947</span>';
  badge.style.display = 'none';
  capsRoot.appendChild(badge);
  TIMELINE._badge = badge;
}
buildCaptionDOM();

function updateCaptions(t) {
  for (const c of TIMELINE.captions) {
    if (t < c.t0 - 0.05 || t > c.t1 + 0.15) {
      c._el.style.display = 'none';
      continue;
    }
    c._el.style.display = 'block';
    const fadeIn = clamp((t - c.t0) / 0.16, 0, 1);
    const fadeOut = c.t1 >= DUR ? 1 : clamp((c.t1 - t) / 0.18, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    c._el.style.opacity = alpha.toFixed(3);
    const rise = (1 - smooth(fadeIn)) * 22;
    c._el.style.transform = `translateY(${rise.toFixed(1)}px)`;

    c._words.forEach((w, idx) => {
      const wt = t - (c.t0 + idx * 0.075);
      const p = clamp(wt / 0.16, 0, 1);
      const s = p < 0.7 ? lerp(0.75, 1.07, p / 0.7) : lerp(1.07, 1.0, (p - 0.7) / 0.3);
      w.style.opacity = clamp(p * 1.4, 0, 1).toFixed(3);
      w.style.transform = `scale(${s.toFixed(3)})`;
    });
  }

  const bt = TIMELINE.events.title_hit;
  if (t >= bt) {
    const bp = clamp((t - bt) / 0.25, 0, 1);
    TIMELINE._badge.style.display = 'block';
    TIMELINE._badge.style.opacity = smooth(bp).toFixed(3);
    TIMELINE._badge.style.transform = `translateY(${((1 - smooth(bp)) * 20).toFixed(1)}px)`;
  } else {
    TIMELINE._badge.style.display = 'none';
  }
}

// ---------------------------------------------------------------------------
// Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
window.render = function render(t) {
  const ev = TIMELINE.events;
  const ts = step12(t);

  // 1. Continuous 1:1 Camera Spline + Subtle Living Drift
  const camState = sampleKeys(CAM_KEYS, t);
  const driftX = Math.sin(t * 0.9) * 0.004;
  const driftY = Math.cos(t * 1.15) * 0.003;
  camera.position.set(camState.pos[0] + driftX, camState.pos[1] + driftY, camState.pos[2]);
  camera.lookAt(camState.look[0], camState.look[1], camState.look[2]);
  camera.fov = camState.fov;
  camera.updateProjectionMatrix();

  // 2. Dust Motes Always Drifting
  const dAttr = dustGeo.attributes.position;
  for (let i = 0; i < dustCount; i++) {
    const s = dustSeeds[i];
    dAttr.setXYZ(
      i,
      s.sx + Math.sin(t * s.sp + s.ph) * 0.05,
      s.sy + Math.cos(t * s.sp * 0.7 + s.ph) * 0.04,
      s.sz + Math.sin(t * s.sp * 0.5 + s.ph) * 0.04,
    );
  }
  dAttr.needsUpdate = true;

  // 3. Update Animated 2D Multiplane Layers
  const chalkP = clamp(lerp(0.22, 1.0, (t - ev.chalk_start) / (ev.chalk_end - ev.chalk_start)), 0.22, 1.0);
  drawChalkBoard(chalkP, t);
  drawScientistsBay(t, ts);
  drawBenchEquipment(t);
  drawCrystalHero(t, ts);

  // 4. Foreground Crumpled Note Drift (Beat 4 failure)
  const pAge = t - ev.crumple;
  if (pAge >= 0 && pAge < 1.35) {
    paperPlane.mesh.visible = true;
    const pp = pAge / 1.35;
    paperPlane.mesh.position.set(lerp(1.48, 0.85, pp), lerp(1.18, 0.45, pp * pp), 0.18);
    paperPlane.mesh.rotation.z = t * 3.8;
  } else {
    paperPlane.mesh.visible = false;
  }

  // 5. Golden Energy Pulses Riding Output Wire to Oscilloscope
  const pulseActive = range01(t, ev.contact + 0.05, ev.surge);
  pulseMat.opacity = pulseActive * 0.95;
  wirePulses.forEach((orb, idx) => {
    orb.visible = pulseActive > 0.05;
    if (orb.visible) {
      const u = (t * 0.95 + idx / wirePulses.length) % 1;
      orb.position.copy(wireCurve.getPointAt(u));
      orb.scale.setScalar(0.85 + 0.4 * Math.sin(t * 16 + idx));
    }
  });

  // 6. Contrast Flip, Hush Dip & Golden Breakthrough Grade
  const coldOn = range01(t, 9.85, 10.25) * (1 - range01(t, 15.10, 15.65));
  const hushDip = range01(t, ev.hush[0], ev.hush[0] + 0.35) * (1 - range01(t, ev.hush[1], ev.hush[1] + 0.35));
  painterlyPass.uniforms.uTime.value = t;
  painterlyPass.uniforms.uCold.value = coldOn;
  painterlyPass.uniforms.uHush.value = hushDip;
  painterlyPass.uniforms.uFlash.value =
    Math.exp(-Math.pow((t - ev.scope_boom) * 2.4, 2)) * 0.85 +
    Math.exp(-Math.pow((t - ev.contact) * 3.8, 2)) * 0.42;

  composer.render();
  updateCaptions(t);
};

window.render(0);
window.READY = true;
