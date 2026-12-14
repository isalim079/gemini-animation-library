import * as THREE from 'three';

const WIDTH = 1080;
const HEIGHT = 1920;
const ASPECT = WIDTH / HEIGHT;

const glCanvas = document.getElementById('gl');
const captionEl = document.getElementById('caption-lower-left');
const titleEndEl = document.getElementById('title-end');

const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(WIDTH, HEIGHT, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;

await document.fonts.ready;
const timeline = await fetch('./timeline.json').then((r) => r.json());

// Deterministic PRNG (Director Bible Law 3)
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const loader = new THREE.TextureLoader();
async function loadTex(url) {
  const tex = await loader.loadAsync(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

// Load separated multiplane layers
const [
  b6Bg, b6Mid, b6Fg,
  curBg, curWall, curActorBody,
  hanBg, hanBike, hanArch, hanActorsBody,
] = await Promise.all([
  loadTex('./assets/scenes/bedroom/6am_layers/01_bg_bedroom.png'),
  loadTex('./assets/scenes/bedroom/6am_layers/02_mid_bed_big_brother.png'),
  loadTex('./assets/scenes/bedroom/6am_layers/03_fg_bedside_table.png'),
  loadTex('./assets/scenes/bedroom/curtain_layers/01_bg_rainy_exterior.png'),
  loadTex('./assets/scenes/bedroom/curtain_layers/02_mid_window_wall.png'),
  loadTex('./assets/scenes/bedroom/curtain_layers/03_actor_big_brother_body.png'),
  loadTex('./assets/scenes/window_street/handoff_layers/01_bg_street_and_room.png'),
  loadTex('./assets/scenes/window_street/handoff_layers/02_mid_jack_bicycle.png'),
  loadTex('./assets/scenes/window_street/handoff_layers/03_mid_window_architecture.png'),
  loadTex('./assets/scenes/window_street/handoff_layers/04_actors_bodies.png'),
]);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#14181d');
const camera = new THREE.PerspectiveCamera(26, ASPECT, 0.04, 25);

function makePlane(group, texture, z, refCamZ = 2.22, refFov = 28, overscan = 1.05, transparent = true) {
  const visH = 2 * (refCamZ - z) * Math.tan(THREE.MathUtils.degToRad(refFov * 0.5));
  const visW = visH * ASPECT;
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent,
    depthWrite: !transparent,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(visW * overscan, visH * overscan), mat);
  mesh.position.set(0, 0, z);
  group.add(mesh);
  return mesh;
}

function makeCanvasLayer(group, z, refCamZ = 2.22, refFov = 28, overscan = 1.04, cw = 1080, ch = 1920) {
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const mesh = makePlane(group, tex, z, refCamZ, refFov, overscan, true);
  return { canvas, ctx, tex, mesh, w: cw, h: ch };
}

// ============================================================
// SCENE 1: BEDROOM 6:00 A.M.
// ============================================================
const gBedroom6am = new THREE.Group();
scene.add(gBedroom6am);
makePlane(gBedroom6am, b6Bg, -0.52, 2.24, 26, 1.08, false);
const b6MidMesh = makePlane(gBedroom6am, b6Mid, -0.16, 2.24, 26, 1.04, true);
makePlane(gBedroom6am, b6Fg, 0.22, 2.24, 26, 1.03, true);
const b6Fx = makeCanvasLayer(gBedroom6am, 0.28, 2.24, 26, 1.04, 540, 960);

// ============================================================
// SCENE 2: BEDROOM CURTAIN PULL (Shot 5 · 15.0–19.0 s)
//   - Exterior BG -> Rain FX -> Window Wall -> Animated Linen Curtains ->
//     Big Brother Body -> Animated 12fps Arms & Gripping Hands -> Spreading Warm Light FX
// ============================================================
const gCurtainOpen = new THREE.Group();
scene.add(gCurtainOpen);
makePlane(gCurtainOpen, curBg, -0.68, 2.20, 28, 1.10, false);
const curRainFx = makeCanvasLayer(gCurtainOpen, -0.52, 2.20, 28, 1.08, 540, 960);
makePlane(gCurtainOpen, curWall, -0.34, 2.20, 28, 1.05, true);
const curPanelsLayer = makeCanvasLayer(gCurtainOpen, -0.12, 2.20, 28, 1.04, 1080, 1920);
const curArmsLayer = makeCanvasLayer(gCurtainOpen, 0.04, 2.20, 28, 1.03, 1080, 1920);
const curActorMesh = makePlane(gCurtainOpen, curActorBody, 0.12, 2.20, 28, 1.03, true);
const curSunFx = makeCanvasLayer(gCurtainOpen, 0.28, 2.20, 28, 1.04, 540, 960);

// ============================================================
// SCENE 3: WINDOW NEWSPAPER HANDOFF (Shot 8 · 26.0–30.0 s)
//   - Street/Interior Floor BG -> Grounded Bicycle -> Rain FX ->
//     Open Window Architecture -> Actor Bodies -> Animated 12fps Arms/Hands/Newspaper -> Atmosphere FX
// ============================================================
const gWindowHandoff = new THREE.Group();
scene.add(gWindowHandoff);
makePlane(gWindowHandoff, hanBg, -0.64, 2.20, 28, 1.10, false);
makePlane(gWindowHandoff, hanBike, -0.32, 2.20, 28, 1.05, true);
const hanRainFx = makeCanvasLayer(gWindowHandoff, -0.20, 2.20, 28, 1.06, 540, 960);
makePlane(gWindowHandoff, hanArch, -0.04, 2.20, 28, 1.04, true);
const hanActorsMesh = makePlane(gWindowHandoff, hanActorsBody, 0.08, 2.20, 28, 1.03, true);
const hanTransferLayer = makeCanvasLayer(gWindowHandoff, 0.16, 2.20, 28, 1.03, 1080, 1920);
const hanAtmoFx = makeCanvasLayer(gWindowHandoff, 0.30, 2.20, 28, 1.04, 540, 960);

// Seeded rain & dust particles
const rnd = mulberry32(9911426);
const rainSeeds = Array.from({ length: 95 }, () => ({
  x: rnd(),
  y: rnd(),
  speed: 0.75 + rnd() * 0.75,
  len: 14 + rnd() * 20,
  alpha: 0.16 + rnd() * 0.22,
}));
const dustSeeds = Array.from({ length: 34 }, () => ({
  x: rnd(),
  y: rnd(),
  r: 0.9 + rnd() * 1.9,
  phase: rnd() * Math.PI * 2,
  speed: 0.18 + rnd() * 0.24,
}));

function smoothstep(x) {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

function easeInOutCubic(x) {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function step12(t) {
  return Math.floor(t * 12 + 1e-6) / 12;
}

function drawVignette(ctx, w, h, strength = 0.24, tint = '18,22,28') {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.24, w * 0.5, h * 0.5, h * 0.65);
  g.addColorStop(0, `rgba(${tint},0)`);
  g.addColorStop(1, `rgba(${tint},${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// ============================================================
// SHOT 1 FX: Cool Dawn Beam + Dust Motes
// ============================================================
function drawBedroom6amFx(t) {
  const { ctx, tex, w, h } = b6Fx;
  ctx.clearRect(0, 0, w, h);

  const g = ctx.createLinearGradient(w * 0.66, h * 0.10, w * 0.35, h * 0.66);
  g.addColorStop(0, 'rgba(182, 214, 232, 0.16)');
  g.addColorStop(0.55, 'rgba(160, 194, 216, 0.06)');
  g.addColorStop(1, 'rgba(160, 194, 216, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(w * 0.64, h * 0.07);
  ctx.lineTo(w * 0.69, h * 0.07);
  ctx.lineTo(w * 0.42, h * 0.72);
  ctx.lineTo(w * 0.22, h * 0.72);
  ctx.closePath();
  ctx.fill();

  for (const d of dustSeeds.slice(0, 18)) {
    const px = (d.x * 0.55 + 0.22) * w + Math.sin(t * 0.7 + d.phase) * 5;
    const py = ((d.y - t * d.speed * 0.04 + 1) % 1) * h * 0.65 + h * 0.08;
    const a = 0.12 + 0.08 * Math.sin(t * 1.4 + d.phase);
    ctx.fillStyle = `rgba(220, 236, 245, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawVignette(ctx, w, h, 0.28, '16,22,28');
  tex.needsUpdate = true;
}

// ============================================================
// SHOT 5 ANIMATION: Curtain Pull (15.0–19.0 s)
//   - Matched cream-oatmeal linen curtains slide smoothly along the wooden rod
//   - Both hands visibly grip the inner linen hems and travel outward with them (12 fps)
//   - Warm mist-filtered morning light dynamically spreads as the gap opens (60 fps)
// ============================================================
function getCurtainOpenProgress(t) {
  // 15.0–15.35: hands settle on closed seam; 15.35–18.0: smooth unhurried pull open; 18.0–19.0: pause as light settles
  return easeInOutCubic((t - 15.35) / 2.65);
}

function drawCurtainPanelsAndArms(t) {
  const t12 = step12(t);
  const openSmooth = getCurtainOpenProgress(t);
  const open12 = getCurtainOpenProgress(t12);

  // Inner hem X positions at grip height (y = 865):
  // Closed seam: left hem = 532, right hem = 548 -> Open wide: left hem = 284, right hem = 796
  const leftHemX = THREE.MathUtils.lerp(532, 284, openSmooth);
  const rightHemX = THREE.MathUtils.lerp(548, 796, openSmooth);
  const leftHandX = THREE.MathUtils.lerp(528, 284, open12);
  const rightHandX = THREE.MathUtils.lerp(552, 796, open12);
  const gripY = 868 + Math.sin(open12 * Math.PI) * -14;

  // 1. Draw sliding UNIFIED cream-oatmeal linen curtains on curPanelsLayer
  {
    const { ctx, tex } = curPanelsLayer;
    ctx.clearRect(0, 0, 1080, 1920);

    const drawPanel = (outerX, innerX, isLeft) => {
      const topY = 198;
      const botY = 1485;
      const pinchX = innerX + (isLeft ? -16 : 16) * Math.sin(openSmooth * Math.PI * 0.85);
      const botInnerX = innerX + (isLeft ? -26 : 26) * openSmooth;

      // Base linen fill (identical #D6CBB7 to Shot 1)
      ctx.beginPath();
      ctx.moveTo(outerX, topY);
      ctx.lineTo(innerX, topY);
      ctx.quadraticCurveTo(innerX, 540, pinchX, gripY);
      ctx.quadraticCurveTo(pinchX + (isLeft ? -12 : 12), 1180, botInnerX, botY);
      ctx.lineTo(outerX + (isLeft ? -12 : 12), botY);
      ctx.closePath();
      ctx.fillStyle = '#D6CBB7';
      ctx.fill();

      // Soft organic vertical linen folds (gather tighter as panel compresses!)
      ctx.save();
      ctx.clip();
      const numFolds = 4;
      for (let i = 0; i < numFolds; i++) {
        const frac = (i + 0.35) / numFolds;
        const fxTop = THREE.MathUtils.lerp(outerX, innerX, frac);
        const fxMid = THREE.MathUtils.lerp(outerX, pinchX, frac);
        const fxBot = THREE.MathUtils.lerp(outerX, botInnerX, frac);
        const fw = Math.abs(innerX - outerX) / (numFolds * 2.1);

        ctx.beginPath();
        ctx.moveTo(fxTop - fw * 0.5, topY);
        ctx.quadraticCurveTo(fxMid - fw * 0.55, gripY, fxBot - fw * 0.7, botY);
        ctx.lineTo(fxBot + fw * 0.7, botY);
        ctx.quadraticCurveTo(fxMid + fw * 0.55, gripY, fxTop + fw * 0.5, topY);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? 'rgba(179,165,142,0.58)' : 'rgba(148,135,114,0.36)';
        ctx.fill();
      }

      // Cool dawn shade fades OUT as warm morning light spreads IN across the linen!
      const coolAlpha = 0.32 * (1 - openSmooth);
      if (coolAlpha > 0.005) {
        ctx.fillStyle = `rgba(93,119,143,${coolAlpha.toFixed(3)})`;
        ctx.fillRect(0, topY, 1080, botY - topY);
      }

      // Warm mist-filtered sunlight rim catching the inner edge of the linen
      const rimGrad = ctx.createLinearGradient(
        innerX, 0,
        innerX + (isLeft ? -54 : 54), 0,
      );
      rimGrad.addColorStop(0, `rgba(255,238,200,${(0.32 + 0.44 * openSmooth).toFixed(3)})`);
      rimGrad.addColorStop(1, 'rgba(255,238,200,0)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(0, topY, 1080, botY - topY);
      ctx.restore();

      // Clean graphite-brown ink contour
      ctx.beginPath();
      ctx.moveTo(outerX, topY);
      ctx.lineTo(innerX, topY);
      ctx.quadraticCurveTo(innerX, 540, pinchX, gripY);
      ctx.quadraticCurveTo(pinchX + (isLeft ? -12 : 12), 1180, botInnerX, botY);
      ctx.lineTo(outerX + (isLeft ? -12 : 12), botY);
      ctx.closePath();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Curtain rings sliding smoothly along rod (y = 194)
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 3.2;
      for (let r = 0; r < 6; r++) {
        const rx = THREE.MathUtils.lerp(outerX + (isLeft ? 18 : -18), innerX + (isLeft ? -12 : 12), r / 5);
        ctx.beginPath();
        ctx.ellipse(rx, 194, 7, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    drawPanel(88, leftHemX, true);
    drawPanel(992, rightHemX, false);
    tex.needsUpdate = true;
  }

  // 2. Draw Big Brother's 12fps animated arms & gripping hands LOCKED to the curtain hems!
  {
    const { ctx, tex } = curArmsLayer;
    ctx.clearRect(0, 0, 1080, 1920);
    const breathY = Math.sin(t12 * 1.7) * 3.5;

    const drawPullArm = (isLeft, handX, handY) => {
      const shX = isLeft ? 426 : 656;
      const shY = 928 + breathY;
      // Natural elbow bend curving downward/outward as hand pulls curtain apart
      const elX = THREE.MathUtils.lerp(shX, handX, 0.52) + (isLeft ? -18 : 18);
      const elY = THREE.MathUtils.lerp(shY, handY, 0.52) + 46 * (1 - open12 * 0.45);

      // Bare warm-brown forearm (shoulder -> elbow -> wrist)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.quadraticCurveTo(elX, elY, handX, handY);
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 48;
      ctx.stroke();
      ctx.strokeStyle = '#B77750';
      ctx.lineWidth = 41;
      ctx.stroke();

      // Warm sunlit rim on upper edge of forearm
      ctx.beginPath();
      ctx.moveTo(shX, shY - 8);
      ctx.quadraticCurveTo(elX, elY - 10, handX, handY - 8);
      ctx.strokeStyle = `rgba(244,210,162,${(0.20 + 0.35 * open12).toFixed(3)})`;
      ctx.lineWidth = 8;
      ctx.stroke();

      // Short sand sleep tee sleeve covering upper arm cleanly
      const slX = THREE.MathUtils.lerp(shX, elX, 0.62);
      const slY = THREE.MathUtils.lerp(shY, elY, 0.62);
      ctx.beginPath();
      ctx.moveTo(shX + (isLeft ? 10 : -10), shY - 34);
      ctx.lineTo(slX + (isLeft ? -14 : 14), slY - 26);
      ctx.lineTo(slX + (isLeft ? 10 : -10), slY + 34);
      ctx.lineTo(shX + (isLeft ? 12 : -12), shY + 42);
      ctx.closePath();
      ctx.fillStyle = '#E6D1A9';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 3.4;
      ctx.stroke();

      // Detailed hand visibly gripping the linen curtain hem (curled fingers + thumb + fabric pinch crease!)
      ctx.save();
      ctx.translate(handX, handY);
      const dir = isLeft ? -1 : 1;

      // Pinched linen fold gathered inside the fist
      ctx.beginPath();
      ctx.moveTo(dir * 6, -34);
      ctx.quadraticCurveTo(dir * 16, 0, dir * 4, 38);
      ctx.strokeStyle = '#948772';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Palm & curled fingers wrapping around inner edge of curtain
      ctx.beginPath();
      ctx.roundRect(isLeft ? -26 : -14, -24, 40, 48, 16);
      ctx.fillStyle = '#B77750';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Thumb pressing firmly against the front of the linen
      ctx.beginPath();
      ctx.ellipse(isLeft ? 12 : -12, -16, 11, 16, dir * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#CC8E68';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Finger knuckle separation lines
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 2.2;
      for (const fy of [-9, 2, 13]) {
        ctx.beginPath();
        ctx.moveTo(isLeft ? -22 : -4, fy);
        ctx.lineTo(isLeft ? 4 : 22, fy);
        ctx.stroke();
      }
      ctx.restore();
    };

    drawPullArm(true, leftHandX, gripY);
    drawPullArm(false, rightHandX, gripY);

    // Subtle warm sunlit shoulder highlight overlay on Big Brother's upper back as curtains open
    if (open12 > 0.05) {
      const shGlow = ctx.createRadialGradient(540, 880, 20, 540, 910, 210);
      shGlow.addColorStop(0, `rgba(255,232,188,${(0.32 * open12).toFixed(3)})`);
      shGlow.addColorStop(1, 'rgba(255,232,188,0)');
      ctx.fillStyle = shGlow;
      ctx.fillRect(360, 760, 360, 260);
    }
    tex.needsUpdate = true;
  }

  // 3. Exterior rain behind window (60 fps)
  {
    const { ctx, tex, w, h } = curRainFx;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (const r of rainSeeds) {
      const rx = (0.14 + r.x * 0.74) * w;
      const ry = ((r.y + t * r.speed) % 1) * (h * 0.58) + h * 0.13;
      ctx.strokeStyle = `rgba(228, 240, 248, ${(r.alpha * 1.05).toFixed(3)})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4.5, ry + r.len);
      ctx.stroke();
    }
    tex.needsUpdate = true;
  }

  // 4. Dynamic warm morning light spreading as the curtain gap opens (60 fps!)
  {
    const { ctx, tex, w, h } = curSunFx;
    ctx.clearRect(0, 0, w, h);

    // Cool dawn shadow when curtains are nearly closed, lifting as gap widens
    const coolRoom = 0.24 * (1 - openSmooth);
    if (coolRoom > 0.005) {
      ctx.fillStyle = `rgba(48, 66, 84, ${coolRoom.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Spreading volumetric warm mist-filtered sunlight through the exact opening width!
    const gapHalf = (rightHemX - leftHemX) * 0.25; // mapped to 540px canvas
    const beamAlpha = 0.06 + 0.24 * openSmooth;
    const shaft = ctx.createRadialGradient(w * 0.50, h * 0.28, 12, w * 0.50, h * 0.42, Math.max(40, gapHalf * 2.1));
    shaft.addColorStop(0, `rgba(255, 238, 198, ${beamAlpha.toFixed(3)})`);
    shaft.addColorStop(0.55, `rgba(244, 198, 134, ${(beamAlpha * 0.48).toFixed(3)})`);
    shaft.addColorStop(1, 'rgba(229, 175, 117, 0)');
    ctx.fillStyle = shaft;
    ctx.fillRect(0, 0, w, h);

    // Diagonal sun rays widening across the room walls & Big Brother's shoulders
    if (openSmooth > 0.08) {
      const rayW = Math.max(12, gapHalf * 0.72);
      const rayGrad = ctx.createLinearGradient(w * 0.5, h * 0.16, w * 0.55, h * 0.82);
      rayGrad.addColorStop(0, `rgba(255, 242, 206, ${(0.20 * openSmooth).toFixed(3)})`);
      rayGrad.addColorStop(0.65, `rgba(246, 204, 142, ${(0.08 * openSmooth).toFixed(3)})`);
      rayGrad.addColorStop(1, 'rgba(246, 204, 142, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - rayW, h * 0.14);
      ctx.lineTo(w * 0.5 + rayW, h * 0.14);
      ctx.lineTo(w * 0.5 + rayW * 1.9, h * 0.84);
      ctx.lineTo(w * 0.5 - rayW * 1.5, h * 0.84);
      ctx.closePath();
      ctx.fill();
    }

    // Floating warm dust motes waking up in the sunbeam
    for (const d of dustSeeds) {
      const px = (0.18 + d.x * 0.64) * w + Math.sin(t * 0.8 + d.phase) * 7;
      const py = ((d.y - t * d.speed * 0.05 + 1) % 1) * h * 0.62 + h * 0.18;
      const a = (0.04 + 0.22 * openSmooth) * (0.65 + 0.35 * Math.sin(t * 1.7 + d.phase));
      ctx.fillStyle = `rgba(255, 240, 204, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, d.r * 1.05, 0, Math.PI * 2);
      ctx.fill();
    }

    drawVignette(ctx, w, h, 0.24, '22,20,18');
    tex.needsUpdate = true;
  }
}

// ============================================================
// SHOT 8 ANIMATION: Newspaper Handoff (26.0–30.0 s)
//   - Phase 1 (26.0–27.1): Jack extends folded newspaper across open sill; Big Brother reaches out
//   - Phase 2 (27.1–28.25): BOTH hands firmly grip the single folded newspaper (Still 3 at t=28.00)
//   - Phase 3 (28.25–28.60): Big Brother takes the weight (slight 7px gravity dip + pull left) BEFORE Jack lets go
//   - Phase 4 (28.60–30.0): Jack opens hand & draws back cleanly; Big Brother brings paper inward
// ============================================================
function drawNewspaperHandoff(t) {
  const t12 = step12(t);
  const localT = THREE.MathUtils.clamp(t12 - 26.0, 0, 4.0);

  const reachP = easeInOutCubic(localT / 1.10);            // 0..1 from 26.0..27.1
  const weightP = smoothstep((localT - 2.25) / 0.35);      // 0..1 from 28.25..28.60 (Big Brother takes weight!)
  const releaseP = easeInOutCubic((localT - 2.60) / 1.15); // 0..1 from 28.60..29.75 (Jack releases & draws back!)

  // Single folded newspaper coordinates (world center)
  const paperX = THREE.MathUtils.lerp(586, 496, reachP) - weightP * 14 - releaseP * 112;
  const paperY = 1044 - Math.sin(reachP * Math.PI) * 10 + weightP * 7 + releaseP * 38;
  const paperRot = THREE.MathUtils.lerp(-0.16, -0.07, reachP) - weightP * 0.04 + releaseP * 0.14;

  // Big Brother's right hand coordinates (reaches from x=330 to left edge of paper, then keeps holding it!)
  const bbHandX = reachP < 1
    ? THREE.MathUtils.lerp(336, paperX - 68, reachP)
    : paperX - 68;
  const bbHandY = reachP < 1
    ? THREE.MathUtils.lerp(1110, paperY + 2, reachP) - Math.sin(reachP * Math.PI) * 18
    : paperY + 2;

  // Jack's right hand coordinates (holds right edge of paper until releaseP > 0, then opens & pulls back!)
  const jackGripX = paperX + 70;
  const jackGripY = paperY - 4;
  const jackHandX = releaseP > 0
    ? THREE.MathUtils.lerp(jackGripX, 646, releaseP)
    : jackGripX;
  const jackHandY = releaseP > 0
    ? THREE.MathUtils.lerp(jackGripY, 1086, releaseP) + Math.sin(releaseP * Math.PI) * 18
    : jackGripY;
  const jackReleased = releaseP > 0.08;

  // 1. Draw arms, hands & ONE single folded newspaper on hanTransferLayer (12 fps)
  {
    const { ctx, tex } = hanTransferLayer;
    ctx.clearRect(0, 0, 1080, 1920);
    const breathY = Math.sin(t12 * 1.8) * 2.5;

    // --- BIG BROTHER'S RIGHT ARM (Short-sleeved sand sleep tee + bare warm-brown forearm) ---
    const bbShX = 186;
    const bbShY = 986 + breathY;
    const bbElX = THREE.MathUtils.lerp(bbShX, bbHandX, 0.46);
    const bbElY = THREE.MathUtils.lerp(bbShY, bbHandY, 0.46) + 34 * (1 - reachP * 0.4);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bbShX, bbShY);
    ctx.quadraticCurveTo(bbElX, bbElY, bbHandX, bbHandY);
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 44;
    ctx.stroke();
    ctx.strokeStyle = '#B77750';
    ctx.lineWidth = 37;
    ctx.stroke();

    // Sand sleep tee short sleeve
    const bbSlX = THREE.MathUtils.lerp(bbShX, bbElX, 0.65);
    const bbSlY = THREE.MathUtils.lerp(bbShY, bbElY, 0.65);
    ctx.beginPath();
    ctx.moveTo(bbShX - 24, bbShY - 36);
    ctx.lineTo(bbSlX + 18, bbSlY - 26);
    ctx.lineTo(bbSlX - 6, bbSlY + 34);
    ctx.lineTo(bbShX - 34, bbShY + 38);
    ctx.closePath();
    ctx.fillStyle = '#E6D1A9';
    ctx.fill();
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 3.4;
    ctx.stroke();

    // --- JACK'S RIGHT ARM (Muted clay-red rain jacket sleeve) ---
    const jShX = 724;
    const jShY = 1020 + breathY;
    const jElX = THREE.MathUtils.lerp(jShX, jackHandX, 0.48);
    const jElY = THREE.MathUtils.lerp(jShY, jackHandY, 0.48) + 28;

    ctx.beginPath();
    ctx.moveTo(jShX, jShY);
    ctx.quadraticCurveTo(jElX, jElY, jackHandX + 14, jackHandY + 4);
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 48;
    ctx.stroke();
    ctx.strokeStyle = '#A95142';
    ctx.lineWidth = 41;
    ctx.stroke();
    // Jacket sleeve cel-shadow edge
    ctx.beginPath();
    ctx.moveTo(jShX, jShY + 12);
    ctx.quadraticCurveTo(jElX, jElY + 12, jackHandX + 14, jackHandY + 14);
    ctx.strokeStyle = '#7D362A';
    ctx.lineWidth = 10;
    ctx.stroke();

    // --- ONE SINGLE FOLDED NEWSPAPER ---
    ctx.save();
    ctx.translate(paperX, paperY);
    ctx.rotate(paperRot);
    // Paper body
    ctx.beginPath();
    ctx.moveTo(-96, -38);
    ctx.lineTo(94, -42);
    ctx.lineTo(102, 34);
    ctx.lineTo(-88, 38);
    ctx.closePath();
    ctx.fillStyle = '#EFEAE0';
    ctx.fill();
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Folded bottom page edges
    ctx.beginPath();
    ctx.moveTo(-90, 22);
    ctx.lineTo(100, 18);
    ctx.strokeStyle = '#CFC7B8';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-88, 30);
    ctx.lineTo(101, 26);
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Masthead & columns
    ctx.fillStyle = 'rgba(86, 91, 96, 0.82)';
    ctx.fillRect(-72, -28, 140, 11);
    ctx.strokeStyle = '#565B60';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-72, -8); ctx.lineTo(-8, -10);
    ctx.moveTo(-72, 2); ctx.lineTo(-12, 0);
    ctx.moveTo(-72, 12); ctx.lineTo(-18, 10);
    ctx.stroke();
    ctx.fillStyle = '#CFC7B8';
    ctx.fillRect(8, -11, 56, 22);
    ctx.strokeRect(8, -11, 56, 22);
    ctx.restore();

    // --- BIG BROTHER'S RIGHT HAND (wrapping left side of newspaper — thumb on top, fingers beneath) ---
    ctx.save();
    ctx.translate(bbHandX, bbHandY);
    ctx.beginPath();
    ctx.roundRect(-24, -14, 54, 38, 13);
    ctx.fillStyle = '#B77750';
    ctx.fill();
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Thumb gripping top of folded newspaper
    ctx.beginPath();
    ctx.ellipse(6, -13, 22, 10, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#CC8E68';
    ctx.fill();
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 3); ctx.lineTo(26, 2);
    ctx.moveTo(2, 13); ctx.lineTo(24, 12);
    ctx.strokeStyle = '#242627';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // --- JACK'S RIGHT HAND (gripping right side until weight is taken, then visibly opening & releasing!) ---
    ctx.save();
    ctx.translate(jackHandX, jackHandY);
    if (!jackReleased) {
      ctx.beginPath();
      ctx.roundRect(-30, -14, 54, 38, 13);
      ctx.fillStyle = '#B87C56';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Thumb on top
      ctx.beginPath();
      ctx.ellipse(-6, -13, 22, 10, 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#CA916C';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, 3); ctx.lineTo(-26, 2);
      ctx.moveTo(-2, 13); ctx.lineTo(-24, 12);
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      // Relaxed open hand after releasing the newspaper!
      ctx.beginPath();
      ctx.roundRect(-24, -12, 46, 36, 14);
      ctx.fillStyle = '#B87C56';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Open thumb lifted slightly
      ctx.beginPath();
      ctx.ellipse(-8, -18, 16, 9, 0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#CA916C';
      ctx.fill();
      ctx.strokeStyle = '#242627';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.restore();

    tex.needsUpdate = true;
  }

  // 2. Exterior rain on street side (60 fps)
  {
    const { ctx, tex, w, h } = hanRainFx;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(w * 0.47, 0, w * 0.53, h);
    ctx.clip();
    ctx.lineCap = 'round';
    for (const r of rainSeeds) {
      const rx = (0.48 + r.x * 0.54) * w;
      const ry = ((r.y + t * r.speed * 1.1) % 1) * h;
      ctx.strokeStyle = `rgba(220, 236, 246, ${(r.alpha * 1.1).toFixed(3)})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5.5, ry + r.len * 1.15);
      ctx.stroke();
    }
    ctx.restore();
    tex.needsUpdate = true;
  }

  // 3. Soft daylight & overhang drips (60 fps)
  {
    const { ctx, tex, w, h } = hanAtmoFx;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.9 + i * 0.27) % 1;
      const dx = (0.65 + i * 0.024) * w;
      const dy = (0.28 + ph * 0.52) * h;
      ctx.fillStyle = `rgba(224, 239, 248, ${(0.45 * (1 - ph)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 1.3, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawVignette(ctx, w, h, 0.22, '18,22,26');
    tex.needsUpdate = true;
  }
}

function sampleCamera(shot, t) {
  const keys = shot.camera;
  let k0 = keys[0];
  let k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (t >= keys[i].t && t <= keys[i + 1].t) {
      k0 = keys[i];
      k1 = keys[i + 1];
      break;
    }
  }
  const span = Math.max(1e-5, k1.t - k0.t);
  const u = smoothstep((t - k0.t) / span);
  const p = [
    THREE.MathUtils.lerp(k0.p[0], k1.p[0], u),
    THREE.MathUtils.lerp(k0.p[1], k1.p[1], u),
    THREE.MathUtils.lerp(k0.p[2], k1.p[2], u),
  ];
  const l = [
    THREE.MathUtils.lerp(k0.l[0], k1.l[0], u),
    THREE.MathUtils.lerp(k0.l[1], k1.l[1], u),
    THREE.MathUtils.lerp(k0.l[2], k1.l[2], u),
  ];
  const f = THREE.MathUtils.lerp(k0.f, k1.f, u);

  // Director Bible §2.5: subtle camera breath always on
  const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  const a = 0.0030 * d;
  p[0] += (0.6 * Math.sin(0.9 * t) + 0.25 * Math.sin(2.3 * t + 1)) * a;
  p[1] += (0.5 * Math.sin(1.1 * t + 2) + 0.2 * Math.sin(2.9 * t)) * a;

  camera.fov = f;
  camera.updateProjectionMatrix();
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(l[0], l[1], l[2]);
}

function updateOverlays(shot, t) {
  if (shot.caption) {
    const c = shot.caption;
    const enter = smoothstep((t - c.in) / c.fadeIn);
    const exit = 1 - smoothstep((t - c.out) / c.fadeOut);
    const alpha = enter * exit;
    captionEl.textContent = c.text;
    captionEl.style.opacity = alpha.toFixed(3);
    captionEl.style.transform = `translateY(${((1 - enter) * 18).toFixed(1)}px)`;
  } else {
    captionEl.style.opacity = '0';
  }

  if (shot.titleCard) {
    const tc = shot.titleCard;
    const blackAlpha = smoothstep((t - tc.fadeBlackStart) / (tc.fadeBlackEnd - tc.fadeBlackStart));
    const titleAlpha = smoothstep((t - tc.in) / 0.45);
    titleEndEl.textContent = tc.text;
    titleEndEl.style.background = `rgba(0,0,0,${blackAlpha.toFixed(3)})`;
    titleEndEl.style.opacity = Math.max(blackAlpha, titleAlpha).toFixed(3);
  } else {
    titleEndEl.style.opacity = '0';
  }
}

window.DUR = timeline.duration;

window.render = (time) => {
  const t = THREE.MathUtils.clamp(time, 0, timeline.duration);
  let activeShot = timeline.shots[timeline.shots.length - 1];
  for (const s of timeline.shots) {
    if (t >= s.start && t < s.end) {
      activeShot = s;
      break;
    }
  }

  gBedroom6am.visible = activeShot.scene === 'bedroom_6am';
  gCurtainOpen.visible = activeShot.scene === 'bedroom_curtain_open';
  gWindowHandoff.visible = activeShot.scene === 'window_handoff';

  sampleCamera(activeShot, t);

  const t12 = step12(t);
  if (gBedroom6am.visible) {
    b6MidMesh.position.y = Math.sin(t12 * 1.9) * 0.0022;
    drawBedroom6amFx(t);
  } else if (gCurtainOpen.visible) {
    curActorMesh.position.y = Math.sin(t12 * 1.7) * 0.0022;
    drawCurtainPanelsAndArms(t);
  } else if (gWindowHandoff.visible) {
    hanActorsMesh.position.y = Math.sin(t12 * 1.8) * 0.0018;
    drawNewspaperHandoff(t);
  }

  updateOverlays(activeShot, t);
  renderer.render(scene, camera);
};

window.renderCover = () => window.render(28.0);
window.render(0);
window.READY = true;
