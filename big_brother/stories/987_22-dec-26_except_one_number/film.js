// Big Brother (@bigBrother079) — "He Deleted Everything of Dad's. Except One Number."
// 987_22-dec-26_except_one_number · 1080x1920 · 60 fps native · deterministic window.render(t)
// 2D drawn Arif & phone UI in a layered, dimensional 2:14 AM navy bedroom.
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const TL = await (await fetch('./timeline.json')).json();
const FPS = TL.fps || 60;
const DUR = TL.dur;
const EV = TL.events;
const SHOTS = Object.fromEntries(TL.shots.map((s) => [s.id, s]));
const CAPS = TL.captions;
const CLEAN_MODE = new URLSearchParams(window.location.search).get('clean') === '1';

window.DUR = DUR;
window.FPS = FPS;
await document.fonts.load('800 60px Nunito');
await document.fonts.load('900 68px Nunito');

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (u) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const step12 = (t) => Math.floor(t * 12 + 1e-6) / 12;

const glCanvas = document.getElementById('gl');
const thumbCanvas = document.getElementById('thumbCanvas');
const thumbCtx = thumbCanvas.getContext('2d');
const capEl = document.getElementById('captions');
const endQEl = document.getElementById('endQuestion');
const coverEl = document.getElementById('coverTitle');

const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.setSize(1080, 1920, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0C1220');
scene.fog = new THREE.FogExp2('#0D1424', 0.045);

const camera = new THREE.PerspectiveCamera(28, 1080 / 1920, 0.05, 40);
const post = makePost(renderer, scene, camera, 1080, 1920, { ssaa: 1, ao: false });

// ---------------------------------------------------------------------------
// Motivated 2:14 AM Lighting Rig
// - Phone glow key (below-front): cool blue #82BDFF -> warm amber #FFB866
// - Moonlight window fill (left): #5C82B0
// - Red digital clock rim (right): #D63333
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight('#2E4266', '#0A0D16', 0.42);
scene.add(hemi);

const phoneKey = new THREE.PointLight('#82BDFF', 3.2, 8, 1.5);
phoneKey.position.set(0.0, 0.45, 0.48);
scene.add(phoneKey);

const moonFill = new THREE.DirectionalLight('#6B95CC', 1.15);
moonFill.position.set(-4.0, 2.2, 1.5);
scene.add(moonFill);

const redClockRim = new THREE.PointLight('#E03B3B', 2.2, 6, 1.5);
redClockRim.position.set(1.55, 1.05, -0.2);
scene.add(redClockRim);

const frontCardFill = new THREE.DirectionalLight('#D8E6F8', 0.36);
frontCardFill.position.set(0, 0.8, 3.8);
scene.add(frontCardFill);

// ---------------------------------------------------------------------------
// Set: Dark 2:14 AM Bedroom (Navy Wall, Moon Window Left, Red Clock Right, Bed + Pillow + Duvet)
// ---------------------------------------------------------------------------
function mat(hex, rough = 0.92) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0.02 });
}

const room = new THREE.Group();
scene.add(room);

// Navy back wall
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), mat('#111A2C', 0.94));
backWall.position.set(0, 2.0, -1.65);
backWall.receiveShadow = true;
room.add(backWall);

// Moonlit window on LEFT (escape / cool fill source)
const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 0.08), mat('#0B101C'));
winFrame.position.set(-1.32, 1.52, -1.60);
room.add(winFrame);
const winGlass = new THREE.Mesh(
  new THREE.PlaneGeometry(1.10, 1.60),
  new THREE.MeshBasicMaterial({ color: '#3F638E' }),
);
winGlass.position.set(-1.32, 1.52, -1.55);
room.add(winGlass);
// Window mullion crossbars
const mulH = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.04), mat('#0B101C'));
mulH.position.set(-1.32, 1.52, -1.53);
room.add(mulH);
const mulV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.62, 0.04), mat('#0B101C'));
mulV.position.set(-1.32, 1.52, -1.53);
room.add(mulV);

// Nightstand & Red Digital Clock "2:14" on RIGHT
const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.56), mat('#181B24', 0.88));
nightstand.position.set(1.25, 0.33, -1.10);
room.add(nightstand);

const clockCanvas = document.createElement('canvas');
clockCanvas.width = 256; clockCanvas.height = 128;
const clockCtx = clockCanvas.getContext('2d');
clockCtx.fillStyle = '#0B0B10';
clockCtx.fillRect(0, 0, 256, 128);
clockCtx.strokeStyle = '#242630';
clockCtx.lineWidth = 8;
clockCtx.strokeRect(4, 4, 248, 120);
clockCtx.fillStyle = '#FF3838';
clockCtx.shadowColor = '#FF2020';
clockCtx.shadowBlur = 18;
clockCtx.font = '900 72px Nunito, sans-serif';
clockCtx.textAlign = 'center';
clockCtx.textBaseline = 'middle';
clockCtx.fillText('2:14', 128, 66);
const clockTex = new THREE.CanvasTexture(clockCanvas);
clockTex.colorSpace = THREE.SRGBColorSpace;
const clockBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.14), mat('#111218'));
clockBox.position.set(1.15, 0.74, -1.02);
room.add(clockBox);
const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.13), new THREE.MeshBasicMaterial({ map: clockTex }));
clockFace.position.set(1.15, 0.74, -0.945);
room.add(clockFace);

// Bed + Navy Duvet + Soft Pillow (center)
const bedMattress = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 2.6), mat('#18233A', 0.94));
bedMattress.position.set(0, 0.18, -0.15);
bedMattress.receiveShadow = true;
room.add(bedMattress);

// Soft Pillow (for S9–S10 phone resting on pillow!)
const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 0.72), mat('#24314A', 0.95));
pillow.position.set(0, 0.42, -0.98);
room.add(pillow);

// Top-down Pillow / Duvet Backdrop Card (used in top-down macro/phone shots S1, S3, S4, S5, S8, S10)
const duvetTex = (() => {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(512, 512, 80, 512, 512, 680);
  g.addColorStop(0, '#222E47');
  g.addColorStop(0.6, '#141D30');
  g.addColorStop(1, '#0A0F1A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  // Subtle fabric fold lines
  ctx.strokeStyle = 'rgba(10, 14, 24, 0.42)';
  ctx.lineWidth = 18;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 140 + i * 165);
    ctx.quadraticCurveTo(512, 95 + i * 165 + (i % 2 ? 40 : -35), 1024, 165 + i * 165);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();
const topDownBedPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(3.8, 5.8),
  new THREE.MeshStandardMaterial({ map: duvetTex, roughness: 0.95 }),
);
topDownBedPlane.position.set(0, 0.37, 0.05);
topDownBedPlane.rotation.x = -Math.PI / 2;
topDownBedPlane.receiveShadow = true;
room.add(topDownBedPlane);

// ---------------------------------------------------------------------------
// 3D Smartphone Prop (One authoritative transform, generic bezel + live UI screen)
// ---------------------------------------------------------------------------
const phoneGroup = new THREE.Group();
scene.add(phoneGroup);

const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.028, 0.88), mat('#161820', 0.42));
phoneBody.castShadow = true;
phoneGroup.add(phoneBody);

const uiCanvas = document.createElement('canvas');
uiCanvas.width = 640; uiCanvas.height = 1180;
const uiCtx = uiCanvas.getContext('2d');
const uiTex = new THREE.CanvasTexture(uiCanvas);
uiTex.colorSpace = THREE.SRGBColorSpace;
uiTex.anisotropy = 8;

const screenMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(0.42, 0.81),
  new THREE.MeshBasicMaterial({ map: uiTex }),
);
screenMesh.rotation.x = -Math.PI / 2;
screenMesh.position.y = 0.0155;
phoneGroup.add(screenMesh);

// Subtle warm/cool halo glow under phone on duvet
const haloCanvas = document.createElement('canvas');
haloCanvas.width = 256; haloCanvas.height = 256;
const haloCtx = haloCanvas.getContext('2d');
const hg = haloCtx.createRadialGradient(128, 128, 10, 128, 128, 128);
hg.addColorStop(0, 'rgba(255,255,255,0.65)');
hg.addColorStop(1, 'rgba(255,255,255,0)');
haloCtx.fillStyle = hg;
haloCtx.fillRect(0, 0, 256, 256);
const haloTex = new THREE.CanvasTexture(haloCanvas);
const phoneHaloMat = new THREE.MeshBasicMaterial({
  map: haloTex, color: '#82BDFF', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending,
});
const phoneHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.45), phoneHaloMat);
phoneHalo.rotation.x = -Math.PI / 2;
phoneHalo.position.set(0, 0.376, 0.05);
room.add(phoneHalo);

// ---------------------------------------------------------------------------
// 2D Character Card: Arif (drawn by arif_rig.js at 12fps)
// ---------------------------------------------------------------------------
const arifCanvas = document.createElement('canvas');
arifCanvas.width = 1080; arifCanvas.height = 1440;
const arifCtx = arifCanvas.getContext('2d');
const arifTex = new THREE.CanvasTexture(arifCanvas);
arifTex.colorSpace = THREE.SRGBColorSpace;
const arifCard = new THREE.Mesh(
  new THREE.PlaneGeometry(1.32, 1.76),
  new THREE.MeshBasicMaterial({ map: arifTex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide }),
);
arifCard.position.set(0, 1.06, -0.35);
scene.add(arifCard);

// ---------------------------------------------------------------------------
// Helpers: Captions (Big Brother Shorts exact spec: 6f entrance, gold keyword)
// ---------------------------------------------------------------------------
function parseCap(str) {
  const out = [];
  const re = /\*([^*]+)\*/g;
  let last = 0, m;
  const push = (txt, isKey) => { for (const w of txt.trim().split(/\s+/)) if (w) out.push({ text: w, isKey }); };
  while ((m = re.exec(str)) !== null) {
    if (m.index > last) push(str.slice(last, m.index), false);
    push(m[1], true);
    last = re.lastIndex;
  }
  if (last < str.length) push(str.slice(last), false);
  return out;
}

const CAP_ITEMS = CAPS.map((c) => {
  const toks = parseCap(c.text);
  const wds = TL.words[c.id] || [];
  const items = toks.map((tk, i) => ({
    ...tk,
    onset: wds[i]?.t0 ?? lerp(c.t0, c.t1 - 0.18, i / Math.max(1, toks.length)),
  }));
  return { c, items };
});

function updateCaptions(t) {
  if (CLEAN_MODE) {
    capEl.style.opacity = '0';
    return;
  }
  let active = null;
  for (const it of CAP_ITEMS) {
    if (t >= it.c.t0 && t <= it.c.t1) { active = it; break; }
  }
  if (!active) {
    capEl.style.opacity = '0';
    return;
  }
  capEl.className = active.c.speaker === 'narrator' ? 'narr' : (active.c.speaker === 'dad' ? 'dad' : '');
  const ent = clamp((t - active.c.t0) / 0.10); // 6 frames @ 60fps
  const dy = lerp(10, 0, smooth(ent));
  const sc = lerp(0.98, 1.0, smooth(ent));
  capEl.style.opacity = lerp(0.80, 1.0, smooth(ent)).toFixed(3);
  capEl.style.transform = `translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)})`;

  // Split into <= 2 balanced lines
  const mid = active.items.length > 5 ? Math.ceil(active.items.length / 2) : active.items.length;
  const rows = active.items.length > 5 ? [active.items.slice(0, mid), active.items.slice(mid)] : [active.items];
  capEl.innerHTML = rows.map((row) =>
    row.map((w) => {
      const hit = w.isKey && t >= w.onset;
      const dt = t - w.onset;
      let wSc = 1.0;
      if (hit && dt < 0.14) {
        wSc = dt < 0.067 ? lerp(1.0, 1.04, dt / 0.067) : lerp(1.04, 1.0, (dt - 0.067) / 0.073);
      }
      const cls = hit ? 'w k' : 'w';
      return `<span class="${cls}" style="transform:scale(${wSc.toFixed(3)})">${w.text}</span>`;
    }).join(' '),
  ).join('<br>');
}

function rmsAt(arr, t) {
  const f = clamp(Math.floor(t * FPS), 0, arr.length - 1);
  return arr[f] || 0;
}

// ---------------------------------------------------------------------------
// Main Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
window.render = function render(tRaw) {
  const t = clamp(tRaw, 0, DUR);
  const t12 = step12(t);
  const dadRms = rmsAt(TL.rms_dad, t);
  const arifRms = rmsAt(TL.rms_arif, t12);
  const breath = Math.sin(t * 1.45);
  const blink = (Math.abs((t12 % 4.4) - 3.6) < 0.10) ? 1.0 : 0.0;

  // Clear 2D foreground thumb canvas
  thumbCtx.clearRect(0, 0, 1080, 1920);
  endQEl.style.opacity = '0';
  coverEl.style.opacity = '0';

  // Identify active scene S01..S10
  let sid = 'S10';
  for (const s of TL.shots) {
    if (t >= s.t0 && t < s.t1) { sid = s.id; break; }
  }
  const S = SHOTS[sid];
  const u = seg(t, S.t0, S.t1);

  // Default visibility
  arifCard.visible = false;
  phoneGroup.visible = true;
  phoneHalo.visible = true;
  phoneGroup.position.set(0, 0.39, 0.05);
  phoneGroup.rotation.set(0, 0, 0);
  phoneGroup.scale.set(1, 1, 1);

  let warmth = 0.0;
  let phoneLightInt = 3.2;

  // -------------------------------------------------------------------------
  // S01: Voicemail Hook (Top-down macro phone, locked 0.4s then push 100->104)
  // -------------------------------------------------------------------------
  if (sid === 'S01') {
    const push = smooth(seg(t, S.t0 + 0.40, S.t1));
    const camY = lerp(2.05, 1.97, push);
    camera.fov = 25;
    camera.position.set(0, camY, 0.06);
    camera.lookAt(0, 0.39, 0.05);
    post.dof.focus = camY - 0.39;
    post.dof.aper = 46;

    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
      mode: 'delete_dialog', waveAmp: dadRms, t,
    });
    uiTex.needsUpdate = true;

    // Hovering thumb with subtle tremor over Delete
    const tremX = Math.sin(t * 22) * 3.5 * (t < EV.s01_silence ? 1 : 0.2);
    const tremY = Math.cos(t * 19) * 2.5 * (t < EV.s01_silence ? 1 : 0.2);
    window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
      x: 710, y: 1185, scale: 1.05, press: 0.12, tremorX: tremX, tremorY: tremY, redGlow: 0.45,
    });
  }

  // -------------------------------------------------------------------------
  // S02: Introduce Arif (MCU slightly low, push 100->103, phone glow below)
  // -------------------------------------------------------------------------
  else if (sid === 'S02') {
    arifCard.visible = true;
    phoneGroup.visible = false;
    phoneHalo.visible = false;
    const camZ = lerp(2.45, 2.38, smooth(u));
    camera.fov = 28;
    camera.position.set(0.0, 0.92, camZ);
    camera.lookAt(0.0, 1.05, -0.35);
    post.dof.focus = camZ + 0.35;
    post.dof.aper = 44;

    const flick = (u > 0.55 && u < 0.72) ? 1.0 : 0.0;
    arifCtx.clearRect(0, 0, 1080, 1440);
    window.BigBrotherArif.drawArifFront(arifCtx, {
      x: 540, y: 660, scale: 1.48, view: 'mcu',
      blink, lookX: flick * 2, lookY: lerp(7, 1, flick),
      browKnit: 0.42, wetGloss: 0.28, jawLock: smooth(seg(u, 0.6, 0.9)),
      breath, warmth: 0.0, phoneGlow: 0.90, phase: t12,
    });
    arifTex.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // S03: Sweep Acceleration (Top-down phone: apps -> photos -> chat stop)
  // -------------------------------------------------------------------------
  else if (sid === 'S03') {
    const camY = lerp(2.04, 1.98, smooth(u));
    camera.fov = 25;
    camera.position.set(0, camY, 0.06);
    camera.lookAt(0, 0.39, 0.05);
    post.dof.focus = camY - 0.39;
    post.dof.aper = 46;

    let mode = 'sweep_apps';
    if (t >= EV.s03_chat_stop) mode = 'sweep_chat';
    else if (t >= EV.s03_photos) mode = 'sweep_photos';
    phoneLightInt = mode === 'sweep_chat' ? 2.4 : 2.9;

    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, { mode, t });
    uiTex.needsUpdate = true;

    // Mechanical thumb taps on apps/photos, halts on Dad's chat!
    const tapPulse = mode === 'sweep_chat' ? 0.0 : Math.max(0, Math.sin(t * 14));
    const tx = mode === 'sweep_chat' ? 760 : lerp(740, 680, tapPulse);
    const ty = mode === 'sweep_chat' ? 1240 : lerp(1080, 1020, tapPulse);
    window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
      x: tx, y: ty, scale: 1.0, press: tapPulse * 0.7,
    });
  }

  // -------------------------------------------------------------------------
  // S04: Last Room Pause (Contacts Dad only -> auto-dim -> wake tap -> Delete returns)
  // -------------------------------------------------------------------------
  else if (sid === 'S04') {
    const camY = lerp(2.05, 2.01, smooth(u));
    camera.fov = 25;
    camera.position.set(0, camY, 0.06);
    camera.lookAt(0, 0.39, 0.05);
    post.dof.focus = camY - 0.39;
    post.dof.aper = 46;

    const isAfterWake = t >= EV.s04_wake_tap;
    const dimAmt = isAfterWake ? 0.0 : smooth(seg(t, EV.s04_dim, EV.s04_dim + 0.55));
    const refl = isAfterWake ? 0.0 : dimAmt;
    phoneLightInt = lerp(2.8, 0.9, dimAmt);

    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
      mode: isAfterWake ? 'delete_dialog' : 'contacts_only',
      dim: dimAmt, reflectionAlpha: refl, t,
    });
    uiTex.needsUpdate = true;

    if (t >= EV.s04_wake_tap - 0.25) {
      const wakePress = 1 - Math.abs(seg(t, EV.s04_wake_tap - 0.15, EV.s04_wake_tap + 0.15) - 0.5) * 2;
      window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
        x: 710, y: 1185, scale: 1.05, press: clamp(wakePress) * 0.85, redGlow: isAfterWake ? 0.45 : 0,
      });
    }
  }

  // -------------------------------------------------------------------------
  // S05: One Tap Peak Pressure (ECU thumb/Delete, tear refracts Delete, "One tap.")
  // -------------------------------------------------------------------------
  else if (sid === 'S05') {
    const push = smooth(seg(t, S.t0, EV.s05_thumb_halt));
    const camY = lerp(1.76, 1.66, push);
    camera.fov = 22;
    camera.position.set(0.0, camY, 0.18);
    camera.lookAt(0.0, 0.39, 0.16);
    post.dof.focus = camY - 0.39;
    post.dof.aper = 42;

    const tearAmt = smooth(seg(t, EV.s05_tear_drop, EV.s05_tear_drop + 0.22));
    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
      mode: 'delete_dialog', tearDrop: tearAmt, t,
    });
    uiTex.needsUpdate = true;

    // Thumb lowers with heavy tremor, halts millimetres above glass, then lifts slightly
    const lower = smooth(seg(t, S.t0, EV.s05_thumb_halt));
    const lift = smooth(seg(t, EV.s05_thumb_halt, S.t1));
    const press = clamp(lower * 0.86 - lift * 0.55);
    const trem = (1 - lift * 0.6) * 5.0;
    window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
      x: lerp(700, 625, lower) + lift * 24,
      y: lerp(1120, 1045, lower) + lift * 35,
      scale: 1.24, press,
      tremorX: Math.sin(t * 28) * trem,
      tremorY: Math.cos(t * 24) * trem * 0.7,
      redGlow: 0.78,
    });
  }

  // -------------------------------------------------------------------------
  // S06: Cancel Break (Thumb curves to Cancel & taps -> CU Arif face, "I can't.")
  // -------------------------------------------------------------------------
  else if (sid === 'S06') {
    if (t < EV.s06_face_cut) {
      // Part A: Thumb curves smoothly down-left to Cancel and taps
      camera.fov = 23;
      camera.position.set(0.0, 1.78, 0.18);
      camera.lookAt(0.0, 0.39, 0.16);
      post.dof.focus = 1.39;
      post.dof.aper = 44;

      const curve = smooth(seg(t, S.t0, EV.s06_cancel_tap));
      const tapped = t >= EV.s06_cancel_tap;
      const cancelPress = tapped ? 1.0 : 0.0;
      window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
        mode: t >= EV.s06_cancel_tap + 0.20 ? 'contacts_only' : 'delete_dialog',
        tearDrop: t >= EV.s06_cancel_tap + 0.20 ? 0 : 1.0,
        cancelPress, t,
      });
      uiTex.needsUpdate = true;

      const tx = lerp(650, 610, curve) + Math.sin(curve * Math.PI) * 55;
      const ty = lerp(1070, 1210, curve);
      window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
        x: tx, y: ty, scale: 1.18, press: tapped ? 0.95 : 0.35, redGlow: (1 - curve) * 0.4,
      });
    } else {
      // Part B: Eye-level CU of Arif's face — eyes shut, brows tight, lip tremble, "I can't.", shoulders drop, tear right then left
      arifCard.visible = true;
      phoneGroup.visible = false;
      phoneHalo.visible = false;
      const fu = seg(t, EV.s06_face_cut, S.t1);
      const camZ = lerp(1.78, 1.71, smooth(fu));
      camera.fov = 24;
      camera.position.set(0.0, 1.12, camZ);
      camera.lookAt(0.0, 1.12, -0.35);
      post.dof.focus = camZ + 0.35;
      post.dof.aper = 40;

      const drop = smooth(seg(t, EV.s06_exhale, S.t1));
      const tearR = smooth(seg(t, EV.s06_face_cut + 0.35, S.t1 - 0.15));
      const tearL = smooth(seg(t, EV.s06_exhale + 0.15, S.t1));

      arifCtx.clearRect(0, 0, 1080, 1440);
      window.BigBrotherArif.drawArifFront(arifCtx, {
        x: 540, y: 690, scale: 1.85, view: 'cu',
        eyesClosed: 1.0 - drop * 0.25,
        browKnit: lerp(0.95, 0.55, drop),
        wetGloss: 0.95, tearR, tearL,
        mouthOpen: arifRms,
        lipTremble: 1.0 - drop * 0.65,
        shoulderDrop: drop,
        breath: breath * 0.6,
        warmth: 0.0, phoneGlow: 0.85, phase: t12,
      });
      arifTex.needsUpdate = true;
    }
  }

  // -------------------------------------------------------------------------
  // S07: Replay Residue (CU hold, rack focus thumb->eyes, Dad voicemail replays, Arif mouths & nods)
  // -------------------------------------------------------------------------
  else if (sid === 'S07') {
    arifCard.visible = true;
    phoneGroup.visible = false;
    phoneHalo.visible = false;
    camera.fov = 24;
    camera.position.set(0.0, 1.12, 1.72);
    camera.lookAt(0.0, 1.12, -0.35);
    // Rack focus from foreground thumb to Arif's eyes
    const rack = smooth(seg(t, S.t0, EV.s07_rack_focus + 0.5));
    post.dof.focus = lerp(1.15, 2.07, rack);
    post.dof.aper = 42;
    phoneLightInt = 2.2; // Dimmer cool blue, red clock rim strongest!

    const relax = smooth(seg(t, EV.s07_nod - 0.3, S.t1));
    const nod = Math.sin(seg(t, EV.s07_nod, EV.s07_nod + 0.65) * Math.PI) * 1.1;

    arifCtx.clearRect(0, 0, 1080, 1440);
    window.BigBrotherArif.drawArifFront(arifCtx, {
      x: 540, y: 695, scale: 1.85, view: 'cu',
      eyesClosed: lerp(0.2, 0.95, smooth(seg(u, 0.35, 0.72))),
      lookY: 5,
      browKnit: lerp(0.55, 0.12, relax),
      wetGloss: 0.85,
      tearR: 0.85,
      mouthOpen: dadRms * 0.38, // Quietly mouthing along with Dad's voicemail!
      smile: relax * 0.35,
      shoulderDrop: 0.85,
      headNod: nod,
      breath, warmth: 0.0, phoneGlow: 0.72, phase: t12,
    });
    arifTex.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // S08: Rename Warmth (Top-down contact edit, types "Home", amber house icon, "Still home.")
  // -------------------------------------------------------------------------
  else if (sid === 'S08') {
    const camY = lerp(2.04, 1.96, smooth(u));
    camera.fov = 25;
    camera.position.set(0, camY, 0.06);
    camera.lookAt(0, 0.39, 0.05);
    post.dof.focus = camY - 0.39;
    post.dof.aper = 46;

    const typeProg = seg(t, EV.s08_type_start, EV.s08_amber_bloom);
    const typedChars = Math.min(4, Math.floor(typeProg * 4.99));
    warmth = smooth(seg(t, EV.s08_amber_bloom - 0.25, EV.s08_amber_bloom + 0.55));
    phoneLightInt = lerp(2.8, 3.8, warmth);

    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
      mode: t >= EV.s08_save_chime ? 'almost_call' : 'rename_home',
      typedChars, warmth, t,
    });
    uiTex.needsUpdate = true;

    if (t < EV.s08_save_chime + 0.2) {
      const kTap = Math.max(0, Math.sin(t * 16)) * (typedChars < 4 ? 1 : 0);
      window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
        x: lerp(680, 620, typedChars / 4),
        y: lerp(1320, 1270, kTap),
        scale: 1.0, press: kTap * 0.75, warmth,
      });
    }
  }

  // -------------------------------------------------------------------------
  // S09: Almost Call (Profile medium, pull-back 100->97, lowers phone to pillow)
  // -------------------------------------------------------------------------
  else if (sid === 'S09') {
    arifCard.visible = true;
    phoneGroup.visible = true;
    warmth = 1.0;

    const pull = smooth(u);
    const camZ = lerp(2.58, 2.68, pull);
    camera.fov = 29;
    camera.position.set(0.05, 1.02, camZ);
    camera.lookAt(0.05, 0.96, -0.30);
    post.dof.focus = camZ + 0.30;
    post.dof.aper = 46;

    const lower = smooth(seg(t, EV.s09_withdraw, EV.s09_pillow_set));
    phoneLightInt = lerp(3.4, 1.8, lower);

    // Phone moves from Arif's hand down onto pillow
    phoneGroup.position.set(lerp(0.28, 0.36, lower), lerp(0.84, 0.52, lower), lerp(-0.12, -0.78, lower));
    phoneGroup.rotation.set(lerp(0.55, 0.0, lower), 0, 0);
    phoneGroup.scale.set(0.82, 0.82, 0.82);

    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
      mode: 'almost_call', typedChars: 4, warmth: 1.0, t,
    });
    uiTex.needsUpdate = true;

    arifCtx.clearRect(0, 0, 1080, 1440);
    window.BigBrotherArif.drawArifProfile(arifCtx, {
      x: 420, y: 680, scale: 1.48, phoneLower: lower, warmth: 1.0, breath,
    });
    arifTex.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // S10: Professional Ending & Seamless Loop (Top-down phone on pillow Dad-Home -> loop reset)
  // -------------------------------------------------------------------------
  else {
    const loopBack = smooth(seg(t, EV.s10_loop_reset, DUR));
    warmth = 1.0 - loopBack;
    camera.fov = 25;
    camera.position.set(0, 2.05, 0.06);
    camera.lookAt(0, 0.39, 0.05);
    post.dof.focus = 1.66;
    post.dof.aper = 46;
    phoneLightInt = lerp(3.5, 3.2, loopBack);

    window.BigBrotherPhoneUI.drawPhoneScreen(uiCtx, 640, 1180, {
      mode: loopBack > 0.55 ? 'delete_dialog' : 'pillow_home',
      typedChars: 4, warmth, t,
    });
    uiTex.needsUpdate = true;

    // Subtle reflection question (fades out cleanly before loop reset!)
    const qIn = smooth(seg(t, EV.s10_question, EV.s10_question + 0.50));
    const qOut = 1 - smooth(seg(t, EV.s10_loop_reset - 0.35, EV.s10_loop_reset));
    endQEl.style.opacity = CLEAN_MODE ? '0' : (qIn * qOut).toFixed(3);

    // Thumb eases smoothly back into Frame 0 hover position during loop reset
    if (loopBack > 0.45) {
      const thIn = smooth(seg(loopBack, 0.45, 1.0));
      window.BigBrotherArif.drawThumbOverlay(thumbCtx, {
        x: lerp(960, 710, thIn), y: lerp(1360, 1185, thIn),
        scale: 1.05, press: 0.12, redGlow: thIn * 0.45,
      });
    }
  }

  // Apply dynamic phone key light color (cool blue <-> warm amber)
  const keyCol = new THREE.Color('#82BDFF').lerp(new THREE.Color('#FFB866'), warmth);
  phoneKey.color.copy(keyCol);
  phoneKey.intensity = phoneLightInt;
  phoneHaloMat.color.copy(keyCol);
  phoneHaloMat.opacity = lerp(0.28, 0.44, warmth) * (phoneLightInt / 3.2);

  camera.updateProjectionMatrix();
  post.composer.render();
  updateCaptions(t);
};

// ---------------------------------------------------------------------------
// Cover Renderer (Vertical 1080x1920 + Horizontal 1920x1080)
// ---------------------------------------------------------------------------
window.renderCover = function renderCover(mode = 'vertical') {
  const tHero = SHOTS.S08.t1 - 0.4; // Warm amber Dad — Home glow!
  window.render(tHero);
  capEl.style.opacity = '0';
  endQEl.style.opacity = '0';
  coverEl.style.opacity = mode === 'vertical' ? '1' : '0';
};

window.READY = true;
