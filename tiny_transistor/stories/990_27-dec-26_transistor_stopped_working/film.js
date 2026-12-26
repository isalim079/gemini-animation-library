// Tiny Transistor — "The Transistor Who Stopped Working" (Story 990)
// Three.js r170 · 1920x1080 (16:9) · 60 fps native · Deterministic window.render(t)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { canvasTex, createT1, createC1, createR1, createCPU } from './characters.js';
import { createMosfetStage } from './mosfet_demo.js';

const TL = await (await fetch('./timeline.json')).json();
const EV = TL.events;
const SC = Object.fromEntries(TL.scenes.map(s => [s.scene, s]));
const DLG = TL.dialogue;
const D = Object.fromEntries(DLG.map(d => [d.id, d]));
const DUR = TL.duration;
const W = 1920, H = 1080;

// ---------------------------------------------------------------- utils
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / Math.max(1e-5, b - a)); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeInOut = k => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const backOut = k => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const step12 = t => Math.floor(t * 12 + 1e-6) / 12;
const pulse = (t, t0, dur) => (t >= t0 && t < t0 + dur) ? 1 - (t - t0) / dur : 0;
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const lerpV3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------------------------------------------------------- renderer & scene
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#060c18');
scene.fog = new THREE.FogExp2('#071020', 0.055);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

const camera = new THREE.PerspectiveCamera(38, W / H, 0.02, 80);

// ---------------------------------------------------------------- lights
const hemi = new THREE.HemisphereLight('#62c4ff', '#0b1526', 0.75);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight('#bfe6ff', 1.45);
keyLight.position.set(2.8, 5.2, 3.6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 18;
keyLight.shadow.camera.left = -4.5;
keyLight.shadow.camera.right = 4.5;
keyLight.shadow.camera.top = 4.5;
keyLight.shadow.camera.bottom = -4.5;
keyLight.shadow.bias = -0.0003;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#2ae8ff', 0.7);
rimLight.position.set(-3.5, 2.8, -3.5);
scene.add(rimLight);

const stationLight = new THREE.PointLight('#38ffb0', 0.85, 3.2, 2);
stationLight.position.set(0, 0.72, 0.95);
scene.add(stationLight);

const alarmLight = new THREE.PointLight('#ff2438', 0, 5.5, 2);
alarmLight.position.set(0, 1.35, 0.35);
scene.add(alarmLight);

// ---------------------------------------------------------------- electronic city world
const WORLD = new THREE.Group();
scene.add(WORLD);

// Silicon die ground with crisp procedural PCB trace grid
{
  const { ctx, tex } = canvasTex(1024, 1024);
  ctx.fillStyle = '#08111f';
  ctx.fillRect(0, 0, 1024, 1024);
  // Subtle micro-grid
  ctx.strokeStyle = 'rgba(36, 130, 195, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
  }
  // Copper/gold bus traces
  const r = mulberry32(42);
  ctx.strokeStyle = 'rgba(42, 224, 255, 0.28)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 42; i++) {
    const x = Math.floor(r() * 32) * 32;
    const y = Math.floor(r() * 32) * 32;
    const len = (2 + Math.floor(r() * 8)) * 32;
    ctx.beginPath(); ctx.moveTo(x, y);
    if (r() > 0.5) ctx.lineTo(x + len, y); else ctx.lineTo(x, y + len);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 200, 70, 0.45)';
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.36, metalness: 0.42 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  WORLD.add(floor);
}

// Giant chip exterior lid (visible only during Scene 1 opening dive t < 3.4s)
const chipLid = new THREE.Group();
{
  const lidMat = new THREE.MeshStandardMaterial({ color: '#141922', roughness: 0.38, metalness: 0.62 });
  // Frame with central viewport opening so camera dives straight through into the city
  const bars = [
    [0, 3.6, 5.2, 10, 1.4, 3.4],
    [0, 3.6, -5.2, 10, 1.4, 3.4],
    [-4.8, 3.6, 0, 3.6, 1.4, 7.0],
    [4.8, 3.6, 0, 3.6, 1.4, 7.0],
  ];
  for (const [x, y, z, sx, sy, sz] of bars) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(sx, sy, sz, 2, 0.08), lidMat);
    m.position.set(x, y, z);
    chipLid.add(m);
  }
  // Glowing cyan portal rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.04, 12, 64), new THREE.MeshBasicMaterial({ color: '#2ae8ff', transparent: true, opacity: 0.7 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 3.0;
  chipLid.add(rim);
  WORLD.add(chipLid);
}

// City buildings: giant capacitors, IC skyscrapers, resistor bridges
const cityLights = [];
{
  const r = mulberry32(990);
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#131d2e', roughness: 0.32, metalness: 0.72 });
  const capBlue = new THREE.MeshStandardMaterial({ color: '#1b479e', roughness: 0.35, metalness: 0.45 });
  const capSilver = new THREE.MeshStandardMaterial({ color: '#a8b4c4', roughness: 0.28, metalness: 0.85 });
  const resTan = new THREE.MeshStandardMaterial({ color: '#b59264', roughness: 0.48, metalness: 0.15 });

  for (let i = 0; i < 64; i++) {
    const ang = (i / 64) * Math.PI * 2 + (r() - 0.5) * 0.18;
    const rad = 2.6 + r() * 7.5;
    const x = Math.cos(ang) * rad;
    const z = Math.sin(ang) * rad - 0.5;
    // Keep central avenue, hero stations & Scene 8 zoom-out corridor completely unobstructed
    if (Math.abs(x) < 3.4 && z > -2.8 && z < 9.5) continue;

    const kind = i % 3;
    const h = 0.65 + r() * 2.4;
    const distFromCenter = Math.hypot(x, z - 0.8);

    const glowMat = new THREE.MeshBasicMaterial({ color: '#2ae8ff' });
    cityLights.push({ mat: glowMat, dist: distFromCenter, phase: r() * 6.28, baseCol: i % 4 === 0 ? '#36ffb0' : '#2ae8ff' });

    if (kind === 0) {
      // Giant IC skyscraper
      const w = 0.38 + r() * 0.42;
      const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, w, 2, 0.025), darkMetal);
      b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; WORLD.add(b);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, 0.045, w + 0.015), glowMat);
      strip.position.set(x, h * 0.78, z); WORLD.add(strip);
      const strip2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, 0.03, w + 0.015), glowMat);
      strip2.position.set(x, h * 0.42, z); WORLD.add(strip2);
    } else if (kind === 1) {
      // Giant Capacitor silo tower
      const radC = 0.22 + r() * 0.22;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radC, radC, h, 20), capBlue);
      cyl.position.set(x, h / 2, z); cyl.castShadow = cyl.receiveShadow = true; WORLD.add(cyl);
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(radC * 0.96, radC, 0.06, 20), capSilver);
      capTop.position.set(x, h + 0.03, z); WORLD.add(capTop);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radC + 0.015, 0.014, 8, 24), glowMat);
      ring.rotation.x = Math.PI / 2; ring.position.set(x, h * 0.65, z); WORLD.add(ring);
    } else {
      // Giant horizontal Resistor bridge on two metallic pylons
      const w = 0.65 + r() * 0.55;
      const y = 0.35 + r() * 0.55;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, w, 16), resTan);
      bar.rotation.z = Math.PI / 2; bar.position.set(x, y, z); WORLD.add(bar);
      for (const sx of [-w * 0.45, w * 0.45]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, y, 10), capSilver);
        leg.position.set(x + sx, y / 2, z); WORLD.add(leg);
      }
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.116, 0.06, 16), glowMat);
      band.rotation.z = Math.PI / 2; band.position.set(x, y, z); WORLD.add(band);
    }
  }
}

// ---------------------------------------------------------------- T1's Switching Station & Glowing Circuit Traces
const PAD_Y = 0.052;
const T1_POS = [0.0, PAD_Y, 0.85];
const C1_SUPPLY_POS = [-0.82, PAD_Y, 0.62];

// Station plinth
{
  const padMat = new THREE.MeshStandardMaterial({ color: '#1b273b', metalness: 0.72, roughness: 0.28 });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.05, 36), padMat);
  pad.position.set(T1_POS[0], 0.025, T1_POS[2]);
  pad.receiveShadow = true;
  WORLD.add(pad);

  // Supply-stabilizer pylon for C1 (Scene 6)
  const supBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 28), padMat);
  supBase.position.set(C1_SUPPLY_POS[0], 0.025, C1_SUPPLY_POS[2]);
  WORLD.add(supBase);
  const supCore = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.38, 20), new THREE.MeshStandardMaterial({ color: '#193b6b', emissive: '#2ae8ff', emissiveIntensity: 0.65, metalness: 0.5, roughness: 0.25 }));
  supCore.position.set(C1_SUPPLY_POS[0] - 0.16, 0.21, C1_SUPPLY_POS[2] - 0.12);
  WORLD.add(supCore);
}

// 3D Glowing Trace Conduits:
// 1. Gate Control Input trace: from Supply Station (-0.82, 0.62) -> T1 Station (0, 0.85)
// 2. Main Output Signal trace: from T1 Station (0, 0.85) -> CPU (0, -1.0)
// 3. City highway traces radiating outward
const gateTraceMat = new THREE.MeshBasicMaterial({ color: '#32E8FF' });
const outTraceMat = new THREE.MeshBasicMaterial({ color: '#36FFB0' });
const cityTraceMat = new THREE.MeshBasicMaterial({ color: '#2ae8ff' });

const gateCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.98, 0.025, 0.50),
  new THREE.Vector3(-0.62, 0.025, 0.72),
  new THREE.Vector3(-0.28, 0.025, 0.85),
  new THREE.Vector3(0.0, 0.025, 0.85),
]);
WORLD.add(new THREE.Mesh(new THREE.TubeGeometry(gateCurve, 32, 0.016, 8, false), gateTraceMat));

const outCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.0, 0.025, 0.85),
  new THREE.Vector3(0.0, 0.025, 0.10),
  new THREE.Vector3(0.0, 0.025, -0.95),
]);
WORLD.add(new THREE.Mesh(new THREE.TubeGeometry(outCurve, 28, 0.022, 8, false), outTraceMat));

// Extra city light-stream highways
const highwayCurves = [];
for (const xOff of [-1.4, -0.7, 0.7, 1.4]) {
  const crv = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xOff, 0.02, 4.5),
    new THREE.Vector3(xOff, 0.02, 0.5),
    new THREE.Vector3(xOff * 0.8, 0.02, -4.5),
  ]);
  WORLD.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 24, 0.012, 6, false), cityTraceMat));
  highwayCurves.push(crv);
}

// Animated glowing signal packets on city highways + hero gate/out traces
const cityPackets = [];
const pktGeo = new THREE.SphereGeometry(0.028, 12, 8);
const pktMat = new THREE.MeshBasicMaterial({ color: '#6effd0' });
for (let i = 0; i < 24; i++) {
  const m = new THREE.Mesh(pktGeo, pktMat);
  WORLD.add(m);
  cityPackets.push({ mesh: m, lane: i % highwayCurves.length, offset: (i / 24) });
}

const heroGatePulse = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFC400' }));
WORLD.add(heroGatePulse);
const heroOutPulse = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
WORLD.add(heroOutPulse);

// Expanding restoration shockwave ring (Scene 7)
const waveRing = new THREE.Mesh(
  new THREE.RingGeometry(0.92, 1.0, 64),
  new THREE.MeshBasicMaterial({ color: '#46ffb8', transparent: true, opacity: 0, side: THREE.DoubleSide })
);
waveRing.rotation.x = -Math.PI / 2;
waveRing.position.set(0, 0.04, 0.85);
WORLD.add(waveRing);

// ---------------------------------------------------------------- Giant Holographic Voltage Display (Scene 4)
const voltTex = canvasTex(768, 420);
const voltBoard = new THREE.Group();
{
  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.33, 0.025, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: '#0d1828', metalness: 0.8, roughness: 0.25 })
  );
  voltBoard.add(frame);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.29), new THREE.MeshBasicMaterial({ map: voltTex.tex, toneMapped: false }));
  scr.position.z = 0.015;
  voltBoard.add(scr);
  // Stand post
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.22, 12), new THREE.MeshStandardMaterial({ color: '#7a8a9e', metalness: 0.85, roughness: 0.25 }));
  post.position.y = -0.25;
  voltBoard.add(post);
  voltBoard.position.set(-0.42, 0.34, 0.62);
  voltBoard.rotation.y = 0.35;
  WORLD.add(voltBoard);
}

function drawVoltageDisplay(level, statusText, isLow) {
  const c = voltTex.ctx;
  const Wv = 768, Hv = 420;
  c.fillStyle = isLow ? '#1a080d' : '#061926';
  c.fillRect(0, 0, Wv, Hv);
  const col = isLow ? '#FF3A4E' : '#36FFB0';
  c.strokeStyle = col; c.lineWidth = 8;
  c.strokeRect(12, 12, Wv - 24, Hv - 24);

  c.fillStyle = '#B8DCFF';
  c.font = '800 32px "Avenir Next", Arial'; c.textAlign = 'left';
  c.fillText('GATE CONTROL SIGNAL MONITOR', 38, 62);

  // Healthy reference bar (top)
  c.fillStyle = '#8FAAC2'; c.font = '700 24px "Avenir Next", Arial';
  c.fillText('REQUIRED THRESHOLD', 38, 122);
  c.fillStyle = '#122436'; c.fillRect(38, 136, 692, 34);
  c.fillStyle = '#36FFB0'; c.fillRect(38, 136, 692 * 0.78, 34);
  // Threshold marker
  c.fillStyle = '#FFC400'; c.fillRect(38 + 692 * 0.78 - 4, 126, 8, 54);

  // Incoming actual voltage bar (bottom)
  c.fillStyle = '#FFFFFF'; c.font = '800 26px "Avenir Next", Arial';
  c.fillText('INCOMING INPUT VOLTAGE', 38, 224);
  c.fillStyle = '#122436'; c.fillRect(38, 238, 692, 42);
  c.fillStyle = col; c.fillRect(38, 238, 692 * clamp(level, 0.05, 1), 42);

  // Big clear status banner
  c.fillStyle = isLow ? 'rgba(255,40,60,0.22)' : 'rgba(54,255,176,0.18)';
  c.fillRect(38, 308, 692, 76);
  c.fillStyle = col; c.font = '900 44px "Avenir Next", Arial'; c.textAlign = 'center';
  c.fillText(statusText, Wv / 2, 362);

  voltTex.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- Scene 8 Endless Transistor Army (InstancedMesh)
const armyGroup = new THREE.Group();
WORLD.add(armyGroup);
{
  const bodyGeo = new RoundedBoxGeometry(0.044, 0.044, 0.024, 2, 0.006);
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#2D3139', roughness: 0.4, metalness: 0.2 });
  const bootGeo = new THREE.BoxGeometry(0.036, 0.014, 0.02);
  const bootMat = new THREE.MeshStandardMaterial({ color: '#FFC400', emissive: '#ffaa00', emissiveIntensity: 0.35, roughness: 0.4 });
  const eyeGeo = new THREE.BoxGeometry(0.026, 0.012, 0.004);
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#FFF6D0' });

  const positions = [];
  for (let row = 0; row < 16; row++) {
    for (let col = -9; col <= 9; col++) {
      const x = col * 0.42 + (row % 2) * 0.14;
      const z = 1.65 + row * 0.48;
      if (Math.abs(x) < 0.55 && z < 2.2) continue; // keep foreground heroes clear
      positions.push([x, z]);
    }
  }
  const N = positions.length;
  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, N);
  const boots = new THREE.InstancedMesh(bootGeo, bootMat, N);
  const eyes = new THREE.InstancedMesh(eyeGeo, eyeMat, N);
  const m = new THREE.Matrix4();
  positions.forEach(([x, z], i) => {
    m.makeTranslation(x, 0.056, z); bodies.setMatrixAt(i, m);
    m.makeTranslation(x, 0.012, z); boots.setMatrixAt(i, m);
    m.makeTranslation(x, 0.062, z - 0.013); eyes.setMatrixAt(i, m);
  });
  armyGroup.add(bodies, boots, eyes);
  armyGroup.visible = false;
}

// Ambient floating digital dust / electron motes
const motes = (() => {
  const N = 220;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3);
  const r = mulberry32(77);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (r() - 0.5) * 9;
    pos[i * 3 + 1] = 0.15 + r() * 3.2;
    pos[i * 3 + 2] = (r() - 0.5) * 9;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: '#58e8ff', size: 0.025, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  WORLD.add(pts);
  return { pts, base: pos.slice() };
})();

// ---------------------------------------------------------------- Characters & Scene 5 MOSFET Stage
const T1 = createT1(WORLD);
const C1 = createC1(WORLD);
const R1 = createR1(WORLD);
const CPU = createCPU(WORLD);
CPU.group.position.set(0, 0, -1.65);

const mosfetStage = createMosfetStage(scene);

// ---------------------------------------------------------------- Post-processing
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.36, 0.48, 0.84);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const gradePass = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    uCold: { value: 0 },
    uFlash: { value: 0 },
    uTime: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uCold, uFlash, uTime; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = c * 0.96 + vec3(0.012, 0.018, 0.028);
      vec3 coldC = mix(c, vec3(c.r * 1.08, c.g * 0.84, c.b * 0.90), uCold * 0.45);
      c = mix(c, coldC, uCold);
      c = mix(c, vec3(1.0, 0.94, 0.78), clamp(uFlash, 0.0, 0.85));
      float v = smoothstep(0.95, 0.25, distance(vUv, vec2(0.5)));
      c *= mix(0.76, 1.0, v);
      float g = (hash(floor(vUv * vec2(960.0, 540.0)) + fract(uTime * 17.3)) - 0.5) * 0.015;
      gl_FragColor = vec4(clamp(c + g, 0.0, 1.0), 1.0);
    }`,
});
composer.addPass(gradePass);

// ---------------------------------------------------------------- Helper: active dialogue & lip-sync
function getActiveLine(t) {
  for (const d of DLG) {
    if (t >= d.t0 && t <= d.t1) return d;
  }
  return null;
}

function getMouth(speaker, t) {
  const ln = getActiveLine(t);
  if (!ln || ln.speaker !== speaker) return 0;
  const idx = Math.floor((t - ln.t0) * 12);
  return ln.mouth[clamp(idx, 0, ln.mouth.length - 1)] || 0;
}

function blinkAt(t, period, phase) {
  const u = (t + phase) % period;
  return (u > period - 0.14) ? 1 : 0;
}

// ---------------------------------------------------------------- Camera Director (Cut-based per scene + smooth motion)
function getCameraShot(t) {
  const s1 = SC[1], s2 = SC[2], s3 = SC[3], s4 = SC[4], s5 = SC[5], s6 = SC[6], s7 = SC[7], s8 = SC[8];

  // SCENE 1: Dive through giant chip into Electronic City -> Push-in to T1 at station
  if (t < s2.t0) {
    const tCut1B = D.S01_02_T1.t0 - 0.75;
    if (t < tCut1B) {
      const k = easeInOut((t - s1.t0) / Math.max(0.1, tCut1B - s1.t0));
      return {
        p: lerpV3([0.0, 4.4, 3.2], [0.55, 1.15, 2.55], k),
        l: lerpV3([0.0, 0.35, -0.4], [0.0, 0.42, 0.25], k),
        f: lerp(42, 36, k),
        shake: 0,
      };
    } else {
      const k = easeInOut((t - tCut1B) / Math.max(0.1, s2.t0 - tCut1B));
      return {
        p: lerpV3([0.24, 0.24, 1.48], [0.08, 0.16, 1.24], k),
        l: lerpV3([0.0, 0.10, 0.85], [0.0, 0.09, 0.85], k),
        f: 33,
        shake: pulse(t, EV.s1_t1_switch_on, 0.18) * 0.004,
      };
    }
  }

  // SCENE 2: T1 fails to switch -> Pull back as city lights go dark
  if (t < s3.t0) {
    if (t < EV.s2_red_alarm) {
      const k = easeInOut((t - s2.t0) / Math.max(0.1, EV.s2_red_alarm - s2.t0));
      return {
        p: lerpV3([0.06, 0.15, 1.22], [-0.04, 0.14, 1.16], k),
        l: [0.0, 0.09, 0.85],
        f: 32,
        shake: 0,
      };
    } else {
      const k = easeInOut((t - EV.s2_red_alarm) / Math.max(0.1, s3.t0 - EV.s2_red_alarm));
      return {
        p: lerpV3([-0.04, 0.16, 1.24], [0.55, 0.72, 2.35], k),
        l: lerpV3([0.0, 0.10, 0.85], [0.0, 0.35, -0.2], k),
        f: lerp(33, 38, k),
        shake: pulse(t, EV.s2_red_alarm, 0.22) * 0.005,
      };
    }
  }

  // SCENE 3: Cut to CPU Control Room (glitch) -> Cut to T1 + C1 rushing in
  if (t < s4.t0) {
    const tCut3B = D.S03_02_C1.t0 - 0.65;
    if (t < tCut3B) {
      const k = easeInOut((t - s3.t0) / Math.max(0.1, tCut3B - s3.t0));
      return {
        p: lerpV3([0.0, 0.92, 0.42], [0.0, 1.05, 0.05], k),
        l: [0.0, 1.06, -1.12],
        f: 36,
        shake: (t > EV.s3_cpu_glitch && t < EV.s3_cpu_freeze) ? 0.005 : 0,
      };
    } else {
      const k = easeInOut((t - tCut3B) / Math.max(0.1, s4.t0 - tCut3B));
      return {
        p: lerpV3([-0.14, 0.18, 1.48], [0.02, 0.17, 1.38], k),
        l: [-0.09, 0.09, 0.85],
        f: 34,
        shake: 0,
      };
    }
  }

  // SCENE 4: R1 arrives -> Voltage Meter insert -> Reaction three-shot
  if (t < s5.t0) {
    const tInsert0 = EV.s4_low_volt_reveal - 0.15;
    const tInsert1 = D.S04_09_R1.t0 + 0.85;
    if (t < tInsert0) {
      const k = easeInOut((t - s4.t0) / Math.max(0.1, tInsert0 - s4.t0));
      return {
        p: lerpV3([0.12, 0.22, 1.62], [-0.05, 0.19, 1.48], k),
        l: [-0.02, 0.10, 0.85],
        f: 34,
        shake: 0,
      };
    } else if (t < tInsert1) {
      // Crisp Insert CU on the INPUT VOLTAGE: TOO LOW monitor
      const k = easeInOut((t - tInsert0) / Math.max(0.1, tInsert1 - tInsert0));
      return {
        p: lerpV3([-0.15, 0.36, 1.32], [-0.21, 0.34, 1.14], k),
        l: [-0.42, 0.34, 0.62],
        f: 32,
        shake: 0,
      };
    } else {
      const k = easeInOut((t - tInsert1) / Math.max(0.1, s5.t0 - tInsert1));
      return {
        p: lerpV3([0.08, 0.20, 1.52], [-0.02, 0.18, 1.44], k),
        l: [0.0, 0.10, 0.85],
        f: 34,
        shake: 0,
      };
    }
  }

  // SCENE 5: Technical 3D MOSFET Cutaway (y=30) -> Side-by-side -> Back to characters
  if (t < s6.t0) {
    if (t < EV.s5_split_demo) {
      const k = easeInOut((t - s5.t0) / Math.max(0.1, EV.s5_split_demo - s5.t0));
      return {
        p: lerpV3([0.0, 31.35, 3.65], [0.0, 31.18, 3.25], k),
        l: [0.0, 30.82, 0.0],
        f: 36,
        shake: 0,
      };
    } else if (t < EV.s5_return_chars) {
      const k = easeInOut((t - EV.s5_split_demo) / Math.max(0.1, EV.s5_return_chars - EV.s5_split_demo));
      return {
        p: lerpV3([0.0, 31.32, 4.35], [0.0, 31.22, 4.05], k),
        l: [0.0, 30.72, 0.0],
        f: 38,
        shake: 0,
      };
    } else {
      const k = easeInOut((t - EV.s5_return_chars) / Math.max(0.1, s6.t0 - EV.s5_return_chars));
      return {
        p: lerpV3([0.05, 0.20, 1.50], [-0.05, 0.19, 1.44], k),
        l: [0.0, 0.10, 0.85],
        f: 34,
        shake: 0,
      };
    }
  }

  // SCENE 6: Teamwork — C1 supply discharge -> Control trace recovery -> T1 hero ignition!
  if (t < s7.t0) {
    const tCut6B = D.S06_03_R1.t0 - 0.25;
    if (t < tCut6B) {
      const k = easeInOut((t - s6.t0) / Math.max(0.1, tCut6B - s6.t0));
      return {
        p: lerpV3([-0.22, 0.26, 1.42], [-0.62, 0.22, 1.24], k),
        l: lerpV3([-0.25, 0.12, 0.78], [-0.80, 0.12, 0.62], k),
        f: 34,
        shake: pulse(t, EV.s6_c1_discharge, 0.35) * 0.005,
      };
    } else {
      const k = easeInOut((t - tCut6B) / Math.max(0.1, s7.t0 - tCut6B));
      return {
        p: lerpV3([-0.35, 0.24, 1.42], [0.05, 0.15, 1.18], k),
        l: lerpV3([-0.22, 0.10, 0.82], [0.0, 0.09, 0.85], k),
        f: lerp(35, 31, k),
        shake: pulse(t, EV.s6_mega_pulse, 0.35) * 0.009,
      };
    }
  }

  // SCENE 7: City Restoration Wave -> CPU Normal -> T1 Bragging
  if (t < s8.t0) {
    const tCut7B = EV.s7_cpu_normal - 0.10;
    const tCut7C = D.S07_02_T1.t0 - 0.35;
    if (t < tCut7B) {
      const k = easeInOut((t - s7.t0) / Math.max(0.1, tCut7B - s7.t0));
      return {
        p: lerpV3([0.85, 1.25, 3.10], [-0.65, 1.55, 3.65], k),
        l: [0.0, 0.42, 0.15],
        f: 40,
        shake: 0,
      };
    } else if (t < tCut7C) {
      const k = easeInOut((t - tCut7B) / Math.max(0.1, tCut7C - tCut7B));
      return {
        p: lerpV3([0.0, 1.05, 0.38], [0.0, 1.05, 0.16], k),
        l: [0.0, 1.06, -1.12],
        f: 36,
        shake: 0,
      };
    } else {
      const k = easeInOut((t - tCut7C) / Math.max(0.1, s8.t0 - tCut7C));
      return {
        p: lerpV3([0.12, 0.20, 1.50], [-0.04, 0.18, 1.42], k),
        l: [0.0, 0.10, 0.85],
        f: 34,
        shake: 0,
      };
    }
  }

  // SCENE 8: T1 proud in front of CPU -> CPU punchline -> Frozen T1 -> Epic Zoom-Out to Billions!
  const tPunch0 = EV.s8_cpu_punchline - 0.25;
  const tReact0 = EV.s8_comedic_impact;
  const tZoom0 = EV.s8_zoom_out;
  if (t < tPunch0) {
    const k = easeInOut((t - s8.t0) / Math.max(0.1, tPunch0 - s8.t0));
    return {
      p: lerpV3([0.05, 0.22, 1.48], [0.02, 0.16, 1.24], k),
      l: [0.0, 0.14, 0.55],
      f: 34,
      shake: 0,
    };
  } else if (t < tReact0) {
    // Cut to giant deadpan CPU screen
    const k = easeInOut((t - tPunch0) / Math.max(0.1, tReact0 - tPunch0));
    return {
      p: lerpV3([0.0, 1.06, 0.24], [0.0, 1.06, 0.08], k),
      l: [0.0, 1.06, -1.12],
      f: 35,
      shake: 0,
    };
  } else if (t < tZoom0) {
    // Hold on frozen T1, laughing C1, head-shaking R1
    const k = easeInOut((t - tReact0) / Math.max(0.1, tZoom0 - tReact0));
    return {
      p: lerpV3([0.0, 0.18, 1.44], [0.0, 0.19, 1.52], k),
      l: [0.0, 0.10, 0.85],
      f: 34,
      shake: pulse(t, EV.s8_comedic_impact, 0.20) * 0.006,
    };
  } else {
    // Epic pull-out revealing endless sea of identical T1 transistors!
    const k = easeInOut((t - tZoom0) / Math.max(0.1, DUR - tZoom0));
    return {
      p: lerpV3([0.0, 0.22, 1.55], [0.0, 2.45, 7.60], k),
      l: lerpV3([0.0, 0.10, 0.85], [0.0, 0.25, 2.85], k),
      f: lerp(34, 44, k),
      shake: 0,
    };
  }
}

// ---------------------------------------------------------------- Character Acting Director (stepped 12 fps)
function updateCharacters(t) {
  const ts = step12(t);
  const breathe = Math.sin(ts * 2.6) * 0.45;
  const s2 = SC[2].t0, s3 = SC[3].t0, s4 = SC[4].t0, s5 = SC[5].t0, s6 = SC[6].t0, s7 = SC[7].t0, s8 = SC[8].t0;

  // --- T1 ---
  const t1 = {
    pos: [...T1_POS], ry: 0.08, bob: breathe, sq: 1, lean: 0, tilt: 0,
    expr: 'proud', look: [0, 0], mouth: getMouth('t1', t), blink: blinkAt(ts, 3.8, 0.4),
    glow: 0.55, ticks: 0,
    arms: [{ side: 0.25, fwd: 0, el: 0.2 }, { side: 0.25, fwd: 0, el: 0.2 }],
    legs: [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }],
  };

  if (ts < s2) {
    // Scene 1: proudly switching ON
    const onPulse = sstep(EV.s1_t1_switch_on - 0.1, EV.s1_t1_switch_on + 0.15, ts);
    t1.glow = 0.45 + 0.55 * onPulse;
    t1.ticks = pulse(ts, EV.s1_t1_switch_on, 0.7);
    if (ts >= EV.s1_t1_switch_on) {
      t1.expr = 'happy';
      t1.arms = [{ side: 1.95, fwd: -0.2, el: 0.3 }, { side: 1.95, fwd: -0.2, el: 0.3 }];
      t1.bob = breathe + Math.abs(Math.sin((ts - EV.s1_t1_switch_on) * 7)) * 2.2;
    }
  } else if (ts < s3) {
    // Scene 2: fails subtly, then strains hard, then worried
    t1.glow = 0.08;
    if (ts < D.S02_01_T1.t0) {
      t1.expr = 'determined'; t1.lean = 0.08;
    } else if (ts < D.S02_02_T1.t0) {
      t1.expr = 'shocked'; t1.tilt = 0.10; t1.look = [0.4, 0];
    } else if (ts < EV.s2_red_alarm) {
      t1.expr = 'strained'; t1.lean = 0.22; t1.sq = 0.90;
      t1.arms = [{ side: 0.9, fwd: 0.6, el: 1.0 }, { side: 0.9, fwd: 0.6, el: 1.0 }];
      t1.pos[0] += Math.sin(ts * 48) * 0.004;
    } else {
      t1.expr = 'worried'; t1.lean = 0.06; t1.look = [-0.4, 0.3];
    }
  } else if (ts < s4) {
    // Scene 3: panicked talking with C1
    t1.glow = 0.05;
    t1.ry = -0.35;
    t1.expr = 'worried';
    if (ts >= D.S03_03_T1.t0 && ts <= D.S03_05_T1.t1) {
      t1.arms = [{ side: 1.35, fwd: 0.25, el: 0.4 }, { side: 1.35, fwd: 0.25, el: 0.4 }];
      t1.bob = breathe + Math.abs(Math.sin(ts * 12)) * 1.4;
    }
  } else if (ts < s5) {
    // Scene 4: offended when blamed, then hopeful & relieved
    t1.glow = 0.08;
    t1.ry = 0.18;
    if (ts >= D.S04_04_T1.t0 && ts < EV.s4_low_volt_reveal) {
      t1.expr = 'offended';
      t1.arms = [{ side: 0.55, fwd: 0.3, el: 1.2 }, { side: 0.55, fwd: 0.3, el: 1.2 }];
    } else if (ts >= D.S04_10_T1.t0) {
      t1.expr = 'sheepish'; t1.tilt = 0.07;
    } else {
      t1.expr = 'worried';
    }
  } else if (ts < s6) {
    // Scene 5: vindicated when back to characters
    t1.glow = 0.15;
    t1.expr = ts >= D.S05_04_T1.t0 ? 'happy' : 'neutral';
    if (ts >= D.S05_04_T1.t0) {
      t1.arms = [{ side: 2.1, fwd: 0, el: 0.25 }, { side: 2.1, fwd: 0, el: 0.25 }];
    }
  } else if (ts < s7) {
    // Scene 6: deep breath -> eyes widen -> SWITCHING ON!
    if (ts < EV.s6_t1_ignite) {
      t1.glow = 0.18;
      t1.expr = 'determined';
      t1.lean = 0.12;
      t1.sq = 0.94 + 0.04 * Math.sin(ts * 4);
    } else {
      const dOn = ts - EV.s6_t1_ignite;
      t1.glow = 1.0;
      t1.ticks = clamp(1.0 - dOn * 0.4, 0.35, 1.0);
      t1.expr = 'happy';
      t1.sq = dOn < 0.25 ? 1.14 : 1.0;
      t1.arms = [{ side: 2.4, fwd: -0.2, el: 0.2 }, { side: 2.4, fwd: -0.2, el: 0.2 }];
      t1.bob = breathe + Math.abs(Math.sin(dOn * 9)) * 2.5;
    }
  } else if (ts < s8) {
    // Scene 7: bragging proudly on his station
    t1.glow = 0.85;
    t1.ticks = 0.55;
    t1.expr = 'proud';
    t1.ry = Math.sin(ts * 1.4) * 0.18;
    t1.arms = [{ side: 0.55, fwd: 0.25, el: 1.15 }, { side: 0.55, fwd: 0.25, el: 1.15 }];
    t1.bob = breathe + Math.abs(Math.sin(ts * 5.2)) * 1.6;
  } else {
    // Scene 8: proud -> FROZEN on punchline -> sheepish deflated
    if (ts < EV.s8_comedic_impact) {
      t1.glow = 0.88; t1.expr = 'proud';
      t1.arms = [{ side: 1.85, fwd: 0, el: 0.3 }, { side: 1.85, fwd: 0, el: 0.3 }];
    } else if (ts < D.S08_03_T1.t0) {
      t1.glow = 0.15; t1.expr = 'frozen'; t1.bob = 0; t1.blink = 0;
      t1.arms = [{ side: 0.18, fwd: 0, el: 0.1 }, { side: 0.18, fwd: 0, el: 0.1 }];
    } else {
      t1.glow = 0.12; t1.expr = 'sheepish'; t1.lean = 0.12;
      t1.look = [Math.sin(ts * 1.8) * 0.7, 0];
    }
  }
  T1.apply(t1);

  // --- C1 ---
  const c1 = {
    visible: ts >= EV.s3_c1_rush - 0.2,
    pos: [-0.24, PAD_Y, 0.88], ry: 0.36, bob: breathe * 1.1, sq: 1, lean: 0, tilt: 0,
    expr: 'cheerful', look: [0.3, 0], mouth: getMouth('c1', t), blink: blinkAt(ts, 4.3, 1.2),
    charge: 0.88, dischargeGlow: 0,
    arms: [{ side: 0.3, fwd: 0, el: 0.25 }, { side: 0.3, fwd: 0, el: 0.25 }],
    legs: [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }],
  };
  if (ts >= EV.s3_c1_rush && ts < EV.s3_c1_rush + 0.75) {
    // Bouncing rush into station
    const k = clamp((ts - EV.s3_c1_rush) / 0.75);
    c1.pos = lerpV3([-0.95, PAD_Y, 0.88], [-0.24, PAD_Y, 0.88], easeOut(k));
    c1.pos[1] += Math.abs(Math.sin(k * Math.PI * 3)) * 0.032;
    c1.expr = 'alarmed';
    c1.legs = [{ hip: Math.sin(k * 18) * 0.6, knee: 0.4 }, { hip: -Math.sin(k * 18) * 0.6, knee: 0.4 }];
  } else if (ts >= s3 && ts < s4) {
    c1.expr = 'alarmed';
    c1.arms = [{ side: 1.2, fwd: 0.2, el: 0.5 }, { side: 1.2, fwd: 0.2, el: 0.5 }];
  } else if (ts >= s4 && ts < s6) {
    c1.pos = [-0.24, PAD_Y, 0.88];
    c1.expr = ts < EV.s4_low_volt_reveal ? 'skeptical' : 'cheerful';
  } else if (ts >= s6 && ts < s7) {
    // Moves to supply-stabilizer pylon and discharges stored energy!
    const kMove = sstep(D.S06_02_C1.t0, D.S06_02_C1.t1 + 0.25, ts);
    c1.pos = lerpV3([-0.24, PAD_Y, 0.88], C1_SUPPLY_POS, kMove);
    c1.ry = lerp(0.36, -0.35, kMove);
    c1.expr = 'determined';
    if (ts >= EV.s6_c1_discharge) {
      const kDis = clamp((ts - EV.s6_c1_discharge) / 1.35);
      c1.charge = lerp(0.88, 0.25, kDis);
      c1.dischargeGlow = Math.sin(kDis * Math.PI) * 1.1;
      c1.arms = [{ side: 1.75, fwd: 0.6, el: 0.2 }, { side: 1.75, fwd: 0.6, el: 0.2 }];
      c1.sq = 1.0 + 0.08 * Math.sin(ts * 24);
    }
  } else if (ts >= s7 && ts < s8) {
    c1.pos = [-0.24, PAD_Y, 0.90]; c1.ry = 0.32; c1.charge = 0.65;
    c1.expr = 'cheerful';
    if (ts >= EV.s7_c1_clap) {
      const clap = Math.sin(ts * 20) * 0.45;
      c1.arms = [{ side: 0.6 + clap, fwd: 0.9, el: 0.5 }, { side: 0.6 + clap, fwd: 0.9, el: 0.5 }];
    }
  } else if (ts >= s8) {
    c1.pos = [-0.24, PAD_Y, 0.90]; c1.ry = 0.30; c1.charge = 0.75;
    if (ts >= EV.s8_c1_laugh) {
      c1.expr = 'laughing';
      c1.bob = breathe + Math.abs(Math.sin(ts * 14)) * 2.4;
      c1.tilt = Math.sin(ts * 10) * 0.12;
    }
  }
  C1.apply(c1);

  // --- R1 ---
  const r1 = {
    visible: ts >= s4 - 0.1,
    pos: [0.24, PAD_Y, 0.88], ry: -0.36, bob: breathe * 0.7, sq: 1, lean: 0, tilt: 0,
    expr: 'calm', look: [-0.2, 0], mouth: getMouth('r1', t), blink: blinkAt(ts, 5.1, 2.0),
    scanning: false,
    arms: [{ side: 0.2, fwd: 0, el: 0.25 }, { side: 0.2, fwd: 0, el: 0.25 }],
    legs: [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }],
  };
  if (ts >= s4 && ts < s4 + 1.0) {
    const k = clamp((ts - s4) / 1.0);
    r1.pos = lerpV3([0.82, PAD_Y, 0.88], [0.24, PAD_Y, 0.88], easeOut(k));
    r1.legs = [{ hip: Math.sin(k * 12) * 0.45, knee: 0.3 }, { hip: -Math.sin(k * 12) * 0.45, knee: 0.3 }];
  } else if (ts >= D.S04_03_R1.t0 && ts < EV.s4_scan_start) {
    r1.expr = 'sarcastic';
  } else if (ts >= EV.s4_scan_start && ts < EV.s4_low_volt_reveal + 0.8) {
    r1.pos = [0.16, PAD_Y, 0.84];
    r1.ry = -0.58;
    r1.scanning = true;
    r1.expr = ts >= EV.s4_low_volt_reveal ? 'eureka' : 'calm';
    r1.arms = [{ side: 0.55, fwd: 1.05, el: 0.15 }, { side: 0.2, fwd: 0, el: 0.3 }];
  } else if (ts >= D.S04_11_R1.t0 && ts < s5) {
    r1.expr = 'sarcastic';
  } else if (ts >= s6 && ts < s7) {
    r1.pos = [0.24, PAD_Y, 0.86];
    r1.ry = -0.50;
    r1.arms = [{ side: 0.75, fwd: 0.7, el: 0.2 }, { side: 0.2, fwd: 0, el: 0.25 }];
  } else if (ts >= s7 && ts < s8) {
    r1.expr = 'smile';
  } else if (ts >= s8) {
    r1.expr = ts >= EV.s8_c1_laugh ? 'sarcastic' : 'smile';
    if (ts >= EV.s8_c1_laugh && ts < D.S08_03_T1.t0) {
      r1.ry = -0.36 + Math.sin(ts * 9) * 0.28; // shaking head
    }
  }
  R1.apply(r1);

  // --- CPU ---
  let cpuMode = 'normal';
  if (t >= EV.s2_red_alarm && t < EV.s3_cpu_freeze) cpuMode = 'error';
  else if (t >= EV.s3_cpu_freeze && t < EV.s7_cpu_normal) cpuMode = 'frozen';
  else if (t >= EV.s7_cpu_normal && t < s8) cpuMode = 'restored';
  else if (t >= EV.s8_cpu_punchline - 0.3) cpuMode = 'deadpan';
  CPU.update(t, cpuMode, getMouth('cpu', t));
}

// ---------------------------------------------------------------- World State & Lighting Update
function updateWorld(t) {
  const s2 = SC[2].t0, s5 = SC[5].t0, s6 = SC[6].t0, s7 = SC[7].t0, s8 = SC[8].t0;

  // Opening chip lid only visible during Scene 1 dive
  chipLid.visible = t < EV.chip_dive_end + 0.6;

  // Scene 5 MOSFET cutaway visibility
  let mosfetMode = 'hidden';
  if (t >= s5 && t < EV.s5_split_demo) mosfetMode = 'single';
  else if (t >= EV.s5_split_demo && t < EV.s5_return_chars) mosfetMode = 'split';
  mosfetStage.update(t, mosfetMode);

  // Scene 8 endless transistor army
  armyGroup.visible = t >= EV.s8_zoom_out - 0.1;

  // City power level: 1.0 normal -> drops during failure -> radial wave restoration in Scene 7
  const failMix = sstep(EV.s2_red_alarm, EV.s2_lights_out + 0.6, t) * (1 - sstep(EV.s7_city_wave, EV.s7_city_wave + 2.2, t));
  const waveRadius = t >= EV.s7_city_wave ? (t - EV.s7_city_wave) * 5.2 : -1;

  // Restoration wave ring
  if (t >= EV.s7_city_wave && t < EV.s7_city_wave + 2.6) {
    const k = (t - EV.s7_city_wave) / 2.6;
    waveRing.scale.setScalar(0.4 + k * 10.5);
    waveRing.material.opacity = (1 - k) * 0.85;
  } else {
    waveRing.material.opacity = 0;
  }

  // City building lights
  for (const cl of cityLights) {
    let on = 1.0;
    if (t >= EV.s2_lights_out && t < EV.s7_city_wave) {
      on = 0.08 + 0.08 * Math.max(0, Math.sin(t * 7 + cl.phase));
    } else if (t >= EV.s7_city_wave && t < EV.s7_city_wave + 2.5) {
      on = cl.dist <= waveRadius ? 1.0 : 0.10;
    }
    const col = new THREE.Color(failMix > 0.45 ? '#ff2a3c' : cl.baseCol);
    col.multiplyScalar(on);
    cl.mat.color.copy(col);
  }

  // Hero traces & packets
  const isFailing = t >= EV.s2_red_alarm && t < EV.s6_mega_pulse;
  if (isFailing) {
    const flash = 0.45 + 0.55 * Math.abs(Math.sin(t * 8));
    outTraceMat.color.setRGB(flash, 0.08, 0.12);
    const gateRec = sstep(EV.s6_signal_recover, EV.s6_signal_travel, t);
    gateTraceMat.color.setRGB(lerp(0.6, 0.2, gateRec), lerp(0.25, 0.92, gateRec), lerp(0.18, 1.0, gateRec));
  } else {
    outTraceMat.color.set('#36FFB0');
    gateTraceMat.color.set('#32E8FF');
  }
  cityTraceMat.color.set(failMix > 0.5 ? '#3a1420' : '#2ae8ff');

  // City highway light packets
  const pktSpeed = failMix > 0.5 ? 0.04 : 0.34;
  pktMat.color.set(failMix > 0.5 ? '#ff384b' : '#58ffd0');
  cityPackets.forEach(p => {
    const u = (p.offset + t * pktSpeed) % 1;
    p.mesh.position.copy(highwayCurves[p.lane].getPoint(u));
    p.mesh.visible = failMix < 0.85 || (t * 4) % 1 > 0.5;
  });

  // Hero gate pulse traveling toward T1 (Scene 2 weak, Scene 6 strong)
  if (t >= s2 && t < EV.s2_red_alarm) {
    const u = ((t - s2) * 0.45) % 1;
    heroGatePulse.position.copy(gateCurve.getPoint(u));
    heroGatePulse.scale.setScalar(0.55);
    heroGatePulse.material.color.set('#ff6b4a');
    heroGatePulse.visible = true;
  } else if (t >= EV.s6_signal_travel && t < EV.s6_t1_ignite + 0.15) {
    const u = clamp((t - EV.s6_signal_travel) / Math.max(0.1, EV.s6_t1_ignite - EV.s6_signal_travel));
    heroGatePulse.position.copy(gateCurve.getPoint(u));
    heroGatePulse.scale.setScalar(1.35);
    heroGatePulse.material.color.set('#FFC400');
    heroGatePulse.visible = true;
  } else {
    heroGatePulse.visible = false;
  }

  // Hero output pulse firing from T1 to CPU (Scene 1 & Scene 6!)
  if (t >= EV.s1_t1_switch_on && t < EV.s1_t1_switch_on + 1.2) {
    const u = clamp((t - EV.s1_t1_switch_on) / 1.1);
    heroOutPulse.position.copy(outCurve.getPoint(u));
    heroOutPulse.scale.setScalar(1.1);
    heroOutPulse.material.color.set('#36FFB0');
    heroOutPulse.visible = true;
  } else if (t >= EV.s6_mega_pulse && t < EV.s6_mega_pulse + 1.4) {
    const u = clamp((t - EV.s6_mega_pulse) / 1.2);
    heroOutPulse.position.copy(outCurve.getPoint(0.12 + u * 0.88));
    heroOutPulse.scale.setScalar(1.05);
    heroOutPulse.material.color.set('#36FFB0');
    heroOutPulse.visible = true;
  } else {
    heroOutPulse.visible = false;
  }

  // Voltage Monitor Board (healthy green in Scene 1, red TOO LOW in Scenes 2-5, restored green in Scene 6+)
  if (t < s2) {
    drawVoltageDisplay(0.88 + 0.02 * Math.sin(t * 5), 'INPUT VOLTAGE: NORMAL', false);
  } else if (t < EV.s6_signal_recover) {
    drawVoltageDisplay(0.24 + 0.03 * Math.sin(t * 9), 'INPUT VOLTAGE: TOO LOW', true);
  } else {
    const vLvl = lerp(0.24, 0.90, sstep(EV.s6_signal_recover, EV.s6_signal_travel, t));
    drawVoltageDisplay(vLvl, 'INPUT VOLTAGE: RESTORED', false);
  }

  // Floating dust / electron motes
  const posAttr = motes.pts.geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const bx = motes.base[i * 3], by = motes.base[i * 3 + 1], bz = motes.base[i * 3 + 2];
    posAttr.setXYZ(i, bx + Math.sin(t * 0.4 + i) * 0.08, by + ((t * 0.06 + i * 0.13) % 1.4) - 0.7, bz + Math.cos(t * 0.35 + i) * 0.08);
  }
  posAttr.needsUpdate = true;

  // Lighting mood & post-processing
  alarmLight.intensity = failMix > 0.3 ? (0.8 + 0.9 * Math.abs(Math.sin(t * 7))) * failMix : 0;
  stationLight.color.set(isFailing ? '#ff4455' : (t >= EV.s6_mega_pulse ? '#ffdd78' : '#38ffb0'));
  stationLight.intensity = isFailing ? 0.55 : (t >= EV.s6_mega_pulse && t < s7 ? 2.2 : 1.0);
  hemi.intensity = lerp(0.80, 0.42, failMix);

  const flash = pulse(t, EV.s6_mega_pulse, 0.28) * 0.26 + pulse(t, EV.s1_t1_switch_on, 0.16) * 0.14;
  bloomPass.strength = 0.32 + pulse(t, EV.s6_mega_pulse, 0.45) * 0.24;
  gradePass.uniforms.uCold.value = failMix;
  gradePass.uniforms.uFlash.value = flash;
  gradePass.uniforms.uTime.value = t;
}

// ---------------------------------------------------------------- Captions (deterministic DOM overlay)
const capsEl = document.getElementById('caps');

function formatWords(text, t, t0, t1) {
  // Parse *highlighted phrase* spans first so multi-word & punctuated keywords never show raw '*'
  const tokens = [];
  const parts = text.split(/(\*[^*]+\*)/g);
  for (const part of parts) {
    if (!part) continue;
    const isK = part.startsWith('*') && part.endsWith('*');
    const clean = isK ? part.slice(1, -1) : part;
    for (const w of clean.trim().split(/\s+/)) {
      if (w) tokens.push({ w, isK });
    }
  }
  const out = [];
  const exit = sstep(t1 - 0.18, t1, t);
  tokens.forEach(({ w, isK }, i) => {
    const wt = t - (t0 + i * 0.055);
    const p = clamp(wt / 0.18);
    const sc = p < 1 ? backOut(p) * (isK ? 1.06 : 1.0) : (isK ? 1.04 : 1.0);
    const op = clamp(p * 2.2) * (1 - exit);
    const dy = (1 - easeOut(p)) * 18 - exit * 14;
    out.push(`<span class="w${isK ? ' k' : ''}" style="opacity:${op.toFixed(3)};transform:translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)})">${w}</span>`);
  });
  return out.join(' ');
}

function updateCaptions(t) {
  let html = '';
  // Active dialogue caption
  const cap = TL.captions.find(c => t >= c.t0 && t <= c.t1);
  if (cap) {
    const spk = cap.speaker;
    const label = spk === 'narrator' ? '' : `<div class="speaker-pill pill-${spk}">${spk.toUpperCase()}</div>`;
    html += `<div class="cap spk-${spk}" style="top:896px">${label}<span class="line">${formatWords(cap.text, t, cap.t0, cap.t1)}</span></div>`;
  }
  // End title card & TINY TRANSISTOR badge during final zoom-out
  if (t >= EV.s8_end_badge) {
    const k = easeOut(clamp((t - EV.s8_end_badge) / 0.6));
    html += `<div class="title-card" style="top:140px;opacity:${k.toFixed(3)};transform:translateY(${((1 - k) * 24).toFixed(1)}px)">
      <span class="line">The Transistor Who <span class="k">Stopped Working</span></span>
    </div>`;
    const kb = backOut(clamp((t - EV.s8_end_badge - 0.55) / 0.35));
    if (t >= EV.s8_end_badge + 0.55) {
      html += `<div class="badge" style="top:256px;opacity:${clamp((t - EV.s8_end_badge - 0.55) * 4).toFixed(3)};transform:scale(${kb.toFixed(3)})"><span>TINY TRANSISTOR</span></div>`;
    }
  }
  capsEl.innerHTML = html;
}

// ---------------------------------------------------------------- Main deterministic render(t)
window.render = function (t) {
  const shot = getCameraShot(t);
  const d = Math.hypot(shot.p[0] - shot.l[0], shot.p[1] - shot.l[1], shot.p[2] - shot.l[2]);
  const a = 0.0038 * d;
  const bx = (0.6 * Math.sin(0.9 * t) + 0.25 * Math.sin(2.3 * t + 1)) * a;
  const by = (0.5 * Math.sin(1.1 * t + 2) + 0.2 * Math.sin(2.9 * t)) * a;
  const sx = shot.shake ? Math.sin(t * 92) * shot.shake * d : 0;
  const sy = shot.shake ? Math.cos(t * 77) * shot.shake * d : 0;

  camera.fov = shot.f;
  camera.near = clamp(0.03 * d, 0.005, 0.08);
  camera.updateProjectionMatrix();
  camera.position.set(shot.p[0] + bx + sx, shot.p[1] + by + sy, shot.p[2]);
  camera.lookAt(shot.l[0], shot.l[1], shot.l[2]);

  updateWorld(t);
  updateCharacters(t);
  updateCaptions(t);
  composer.render();
};

window.renderCover = function (tArg) {
  // High-CTR YouTube thumbnail: dramatic crisis moment (NOT the resolved ending!)
  // Looming crimson SYSTEM ERROR CPU behind panicked hero close-up T1 + bold 2-word curiosity hook.
  const t = (typeof tArg === 'number' && !Number.isNaN(tArg)) ? tArg : EV.s3_cpu_glitch + 0.5;
  window.render(t);

  // Force dramatic high-contrast crisis staging for the thumbnail
  CPU.update(t, 'error', 2);
  const origCpuY = CPU.group.position.y;
  const origCpuX = CPU.group.position.x;
  // Drop & shift CPU slightly left so its massive red X X eyes & SYSTEM ERROR banner loom right behind T1!
  CPU.group.position.set(-0.22, -0.52, -1.65);
  voltBoard.visible = false; // remove cluttering small monitor text so CPU ERROR + T1 dominate cleanly
  armyGroup.visible = false;
  chipLid.visible = false;

  // Hero T1: large foreground right-of-center, panicked wide eyes, hands raised in alarm, golden boots/gloves popping
  T1.apply({
    visible: true,
    pos: [0.145, PAD_Y + 0.015, 0.88],
    ry: -0.24,
    tilt: 0.08,
    bob: 1.5,
    sq: 1.04,
    lean: -0.04,
    expr: 'shocked',
    look: [-0.35, 0.05],
    mouth: 3,
    blink: 0,
    glow: 0.32,
    ticks: 0.95,
    arms: [{ side: 2.08, fwd: 0.25, el: 0.55 }, { side: 2.08, fwd: 0.25, el: 0.55 }],
    legs: [{ hip: 0.10, knee: 0.14 }, { hip: -0.08, knee: 0.12 }],
  });

  // Hide C1 & R1 from cluttering the tight hero thumbnail — 1 clear focal subject (T1) vs looming CPU!
  C1.apply({ visible: false });
  R1.apply({ visible: false });

  // High-contrast orange/gold key on T1 + blazing crimson alarm light on background CPU
  keyLight.intensity = 2.15;
  keyLight.color.set('#fff0d6');
  alarmLight.intensity = 3.8;
  alarmLight.position.set(-0.25, 0.85, -0.45);
  stationLight.color.set('#FFC400');
  stationLight.intensity = 1.6;
  bloomPass.strength = 0.44;
  gradePass.uniforms.uCold.value = 0.22;
  gradePass.uniforms.uFlash.value = 0.0;

  // Dramatic low-angle hero close-up: T1 huge on right third, giant red X X CPU looming behind center-left
  camera.fov = 35;
  camera.near = 0.01;
  camera.updateProjectionMatrix();
  camera.position.set(0.05, 0.16, 1.24);
  camera.lookAt(0.03, 0.19, 0.40);
  camera.rotation.z = -0.038; // subtle kinetic crisis Dutch angle
  composer.render();
  CPU.group.position.set(origCpuX, origCpuY, -1.65);
  voltBoard.visible = true;

  capsEl.innerHTML = `
    <div class="cover-wrap">
      <div class="cover-vignette"></div>
      <div class="cover-hook">
        <span class="h1">1 TINY</span>
        <span class="h2">FAILURE!</span>
      </div>
      <div class="cover-callout">NOT BROKEN?!</div>
      <svg class="cover-arrow" viewBox="0 0 460 170" fill="none">
        <path d="M18 118 Q 220 155 412 52" stroke="#0D111A" stroke-width="26" stroke-linecap="round"/>
        <path d="M18 118 Q 220 155 412 52" stroke="#FFC400" stroke-width="13" stroke-linecap="round"/>
        <polygon points="442,36 376,34 406,86" fill="#FFC400" stroke="#0D111A" stroke-width="8" stroke-linejoin="round"/>
      </svg>
      <div class="cover-chip-tag">TINY TRANSISTOR</div>
    </div>`;
};

window.DUR = DUR;
window.DEFAULT_STILLS = [
  0.0,
  SC[1].t0 + 4.5,
  EV.s1_t1_switch_on + 0.2,
  EV.s2_sig2_fail,
  EV.s2_lights_out + 0.3,
  EV.s3_cpu_glitch + 0.6,
  D.S03_03_T1.t0 + 0.6,
  EV.s4_low_volt_reveal + 0.5,
  SC[5].t0 + 1.2,
  EV.s5_split_demo + 1.2,
  EV.s6_c1_discharge + 0.5,
  EV.s6_mega_pulse + 0.15,
  EV.s7_city_wave + 1.1,
  EV.s8_cpu_punchline + 0.6,
  EV.s8_comedic_impact + 0.4,
  DUR - 1.0,
];
window.READY = true;
window.render(0);
