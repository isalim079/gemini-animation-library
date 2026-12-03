// MindFable — "What Sound Did You Hear?" (the McGurk effect) · story 996_07-dec-26_mcgurk
// three.js r170 · Lit Paper Diorama · 1080×1920 · 60 fps · window.render(T) is a pure function of T.
// Camera = numeric keys from scene.json (1:1 camera, master guide §7.7). Picture + sound read timeline.json.
import * as THREE from 'three';
import { makePost } from './lemo_post.js';

const SC = await (await fetch('./scene.json')).json();
const TL = await (await fetch('./timeline.json')).json();
const EV = TL.events, DUR = TL.duration, W = 1080, H = 1920, FPS = 60;
const MARK = SC.marks;
await document.fonts.load('900 60px Nunito');

// ------------------------------------------------------------------ math / easing (deterministic)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const EASE = {
  linear: k => k,
  easeInOutSine: k => -(Math.cos(Math.PI * k) - 1) / 2,
  easeInOutQuad: k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
  easeInOutCubic: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  easeOutCubic: k => 1 - Math.pow(1 - k, 3),
  easeInCubic: k => k * k * k,
  easeOutExpo: k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k),
  easeOutBack: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};
function bezier(x1, y1, x2, y2) {
  return x => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; const bx = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3; if (bx < x) lo = t; else hi = t; }
    return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3; };
}
const easeFn = e => typeof e === 'string' ? EASE[e] : (e && e.cubicBezier ? bezier(...e.cubicBezier) : EASE.linear);
const E = (name, k) => EASE[name](clamp(k));
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const step12 = T => Math.floor(T * 12 + 1e-6) / 12;       // characters step at 12 fps (§8.1)
const step30 = T => Math.floor(T * 30 + 1e-6) / 30;       // "footage" on the TV runs at 30 fps
const srgbHex = h => new THREE.Color(h);

// ------------------------------------------------------------------ renderer + post (§6.1, §6.8)
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = srgbHex('#10141C');
scene.fog = new THREE.FogExp2('#142028', 0.05);
const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 60);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1, ao: false });

// ------------------------------------------------------------------ textures
function canvasTex(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return { cv, ctx, tex };
}
const grain = (() => {               // §4.3 shared paper grain: 5 % luminance modulation, 0.5 m tile
  const { cv, ctx, tex } = canvasTex(512, 512); const img = ctx.createImageData(512, 512); const r = mulberry32(77);
  for (let i = 0; i < 512 * 512; i++) { const v = 243 + (r() - .5) * 24 + (r() < .02 ? -10 : 0); img.data[i * 4] = v; img.data[i * 4 + 1] = v - 1; img.data[i * 4 + 2] = v - 3; img.data[i * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true; return tex;
})();
function paper(hex, rep = 2, rough = .92) {
  const t = grain.clone(); t.repeat.set(rep, rep); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color: srgbHex(hex), map: t, roughness: rough, metalness: 0 });
}
function radialTex(inner, outer, size = 512, stops = [0, 1]) {
  const { cv, ctx, tex } = canvasTex(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(stops[0], inner); g.addColorStop(stops[1], outer); ctx.fillStyle = g; ctx.fillRect(0, 0, size, size); tex.needsUpdate = true; return tex;
}

// ------------------------------------------------------------------ lit-card material (§6.6): albedo × tint × gain + key-side rim, capped
const cardMats = [];
function cardMaterial(tex, opts = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, tint: { value: new THREE.Color(1, 1, 1) }, gain: { value: .9 }, rimCol: { value: new THREE.Color('#8FD0CC') },
      rimAmt: { value: 0 }, rimDir: { value: new THREE.Vector2(1, 0) }, texel: { value: 1 / 2048 }, rimW: { value: 7 }, cut: { value: opts.cut ?? .2 },
      emissive: { value: opts.emissive ?? 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform vec3 tint, rimCol; uniform float gain, rimAmt, texel, rimW, cut, emissive; uniform vec2 rimDir;
      void main(){ vec4 a = texture2D(map, vUv); if (a.a < cut) discard;
        vec3 col = a.rgb * tint * gain;
        float edge = a.a * (1.0 - texture2D(map, vUv + rimDir * texel * rimW).a);
        edge = max(edge, a.a * (1.0 - texture2D(map, vUv + rimDir * texel * rimW * 0.5).a));
        col += rimCol * rimAmt * edge;
        col = min(col, a.rgb * 1.30 + emissive);
        gl_FragColor = vec4(col, a.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: true, side: THREE.DoubleSide,
  });
  cardMats.push(m); return m;
}
function cardMesh(tex, w, h, { pivotBottom = true, castShadow = true, cut = .2 } = {}) {
  const g = new THREE.PlaneGeometry(w, h); if (pivotBottom) g.translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(g, cardMaterial(tex, { cut }));
  if (castShadow) { mesh.castShadow = true; mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 }); }
  return mesh;
}
function contactShadow(w, d, op = .32) {      // §4.6
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: radialTex('rgba(16,20,28,1)', 'rgba(16,20,28,0)', 256, [.15, 1]), transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
}
function glowSprite(hex, size, op = .5) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(hex, 'rgba(0,0,0,0)', 256, [0, 1]), color: 0xffffff, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(size, size, 1); return s;
}

// ------------------------------------------------------------------ light rig (§6.2): 7 slots
const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 25 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xffffff, .5); scene.add(fill, fill.target);
const rim = new THREE.DirectionalLight(0xffffff, 1); scene.add(rim, rim.target);
const front = new THREE.DirectionalLight(0xffffff, .4); scene.add(front, front.target);
const lampLight = new THREE.PointLight('#FFC48A', 4, 0, 2);
const tvLight = new THREE.PointLight('#A9C8F0', 3, 0, 2);
const ideaLight = new THREE.PointLight('#FFC94D', 0, 0, 2);
scene.add(lampLight, tvLight, ideaLight);

// Presets (§6.3 values; den key motivated by the TV; bloom threshold 1.0 so only emitters bloom, never the white cards)
const PRESET = {
  MYSTERIOUS: { exp: .86, hemi: ['#2A3A55', '#0E1218', .55], key: ['#9FB8D9', 1.3, [.55, .55, -.62]], fill: ['#3B4760', .18, [-.8, .2, .5]], rim: ['#8FD0CC', 2.1, [-.45, .5, -.8]], front: .32,
    fog: ['#142028', .05], bloom: [.34, .6, 1.0], grade: [.12, .88, -.04, .38], card: ['#D8E4F2', .70], cardRim: ['#9FD8E8', .55], lamp: 3.2, tv: 2.6, idea: 0 },
  DIM_TV_BLOCKED: { exp: .82, hemi: ['#2A3A55', '#0E1218', .42], key: ['#9FB8D9', .7, [.0, .55, -.85]], fill: ['#3B4760', .14, [-.8, .2, .5]], rim: ['#8FD0CC', 2.6, [0, .45, -.9]], front: .26,
    fog: ['#142028', .055], bloom: [.42, .7, 1.0], grade: [.14, .85, -.04, .42], card: ['#E2EAF4', .80], cardRim: ['#A8E2EC', .75], lamp: 2.6, tv: 1.0, idea: 0 },
  HAPPY: { exp: 1.0, hemi: ['#FFF2D9', '#5A4630', .9], key: ['#FFE6B8', 1.9, [.45, .85, .6]], fill: ['#FFE9C8', .6, [-.7, .35, .6]], rim: ['#FFD58A', 1.3, [-.4, .65, -.7]], front: .5,
    fog: ['#2A2622', .035], bloom: [.24, .55, 1.0], grade: [.05, 1.04, .07, .2], card: ['#FFF6E6', .88], cardRim: ['#FFD58A', .35], lamp: 6.5, tv: 2.2, idea: 0 },
  REVELATION: { exp: 1.0, hemi: ['#FFF4D6', '#3A2E1C', .95], key: ['#FFD27A', 2.4, [-.2, .9, .6]], fill: ['#FFE9C8', .55, [.7, .3, .6]], rim: ['#FFE7A8', 2.0, [.3, .6, -.75]], front: .55,
    fog: ['#2A2218', .03], bloom: [.32, .6, 1.0], grade: [.08, 1.05, .10, .18], card: ['#FFF3D6', .92], cardRim: ['#FFE7A8', .45], lamp: 7.5, tv: 1.6, idea: 5 },
  REVELATION_WARM: { exp: 1.0, hemi: ['#FFF4D6', '#3A2E1C', 1.0], key: ['#FFD27A', 2.4, [-.2, .9, .6]], fill: ['#FFE9C8', .6, [.7, .3, .6]], rim: ['#FFE7A8', 2.2, [.3, .6, -.75]], front: .55,
    fog: ['#2A2218', .03], bloom: [.34, .65, 1.0], grade: [.08, 1.06, .12, .15], card: ['#FFF3D6', .93], cardRim: ['#FFE7A8', .5], lamp: 8.5, tv: 1.4, idea: 3 },
};
const _c = new THREE.Color();
function applyPreset(p, anchor, cam) {
  renderer.toneMappingExposure = p.exp;
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2];
  for (const [L, spec] of [[key, p.key], [fill, p.fill], [rim, p.rim]]) {
    L.color.set(spec[0]); L.intensity = spec[1];
    const d = new THREE.Vector3(...spec[2]).normalize();
    L.target.position.set(...anchor); L.position.set(anchor[0] + d.x * 10, anchor[1] + d.y * 10, anchor[2] + d.z * 10);
  }
  front.intensity = p.front; front.target.position.set(...anchor);
  front.position.copy(cam.position).sub(new THREE.Vector3(...anchor)).normalize().multiplyScalar(10).add(new THREE.Vector3(...anchor));
  scene.fog.color.set(p.fog[0]); scene.fog.density = p.fog[1];
  post.bloom.strength = p.bloom[0]; post.bloom.radius = p.bloom[1]; post.bloom.threshold = p.bloom[2];
  const u = post.vig.uniforms; u.contrast.value = p.grade[0]; u.sat.value = p.grade[1]; u.warm.value = p.grade[2]; u.amt.value = p.grade[3];
  for (const m of cardMats) { m.uniforms.tint.value.set(p.card[0]); m.uniforms.gain.value = p.card[1]; m.uniforms.rimCol.value.set(p.cardRim[0]); m.uniforms.rimAmt.value = p.cardRim[1]; }
}

// ================================================================== SET 1: tv_den (new set, goes to the library)
const den = new THREE.Group(); scene.add(den);
{
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), (() => {
    const { cv, ctx, tex } = canvasTex(1024, 1024);                  // wide planks (≥ 24 px on screen), clay/umber
    ctx.fillStyle = '#4A3B2F'; ctx.fillRect(0, 0, 1024, 1024); const r = mulberry32(5);
    for (let y = 0; y < 1024; y += 128) { ctx.fillStyle = `rgba(${r() < .5 ? '30,22,16' : '96,78,60'},${.10 + r() * .10})`; ctx.fillRect(0, y, 1024, 128); ctx.fillStyle = 'rgba(20,14,10,.55)'; ctx.fillRect(0, y, 1024, 5); }
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 5); tex.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: .9 });
  })());
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; den.add(floor);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.25, 64), paper('#45506A', 3)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.0, 0.004, -0.15); rug.receiveShadow = true; den.add(rug);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), paper('#263043', 6)); wall.position.set(0, 3, -1.62); wall.receiveShadow = true; den.add(wall);
  const base = new THREE.Mesh(new THREE.BoxGeometry(14, .09, .03), paper('#3A2E24')); base.position.set(0, .045, -1.6); den.add(base);
  // window card with a painted night outside (perception of the world)
  const win = new THREE.Group(); win.position.set(-1.25, 1.42, -1.60); den.add(win);
  const winTex = (() => { const { cv, ctx, tex } = canvasTex(512, 640); const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#182030'); g.addColorStop(1, '#3B4760'); ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#10141C'; ctx.beginPath(); ctx.moveTo(0, 640); for (let x = 0; x <= 512; x += 64) ctx.lineTo(x, 470 - ((x * 37) % 90)); ctx.lineTo(512, 640); ctx.fill();
    ctx.fillStyle = 'rgba(201,207,216,.85)'; ctx.beginPath(); ctx.arc(370, 150, 38, 0, Math.PI * 2); ctx.fill(); tex.needsUpdate = true; return tex; })();
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(.62, .78), new THREE.MeshStandardMaterial({ map: winTex, roughness: 1, emissive: srgbHex('#9AA3B5'), emissiveIntensity: .12, emissiveMap: winTex }));
  win.add(pane);
  const frameM = paper('#3A2E24'); for (const [w, h, x, y] of [[.70, .05, 0, .41], [.70, .05, 0, -.41], [.05, .86, -.33, 0], [.05, .86, .33, 0], [.66, .03, 0, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .035), frameM); b.position.set(x, y, .02); win.add(b); }
  // shelf with books (one readable shape)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(.62, .035, .2), paper('#6E5846')); shelf.position.set(-.58, 1.62, -1.5); shelf.castShadow = true; den.add(shelf);
  const bookCols = ['#3B4760', '#7FA38A', '#6E5846', '#C4553A', '#66718A'];
  let bx = -.82; for (let i = 0; i < 7; i++) { const h = .14 + ((i * 53) % 7) * .012, w = .045 + ((i * 31) % 3) * .012; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .15), paper(bookCols[i % 5])); b.position.set(bx + w / 2, 1.64 + h / 2, -1.5); b.castShadow = true; den.add(b); bx += w + .006; }
  // floor lamp (warm practical, mandatory warm source in the dark)
  const lamp = new THREE.Group(); lamp.position.set(-1.0, 0, -1.25); den.add(lamp);
  const lm = paper('#2B2B2B', 1, .6);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.32, 12), lm); pole.position.y = .66; lamp.add(pole);
  const lbase = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .03, 32), lm); lbase.position.y = .015; lamp.add(lbase);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.13, .22, .24, 40, 1, true), new THREE.MeshStandardMaterial({ color: srgbHex('#EFE9DD'), emissive: srgbHex('#FFC48A'), emissiveIntensity: 1.4, side: THREE.DoubleSide, roughness: 1 }));
  shade.position.y = 1.36; lamp.add(shade);
  const lg = glowSprite('rgba(255,196,138,1)', 1.1, .55); lg.position.set(0, 1.3, .05); lamp.add(lg);
  lampLight.position.set(-1.0, 1.30, -1.15);
  // TV cabinet + big flat TV
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.76, .30, .40), paper('#3A2E24', 3)); cab.position.set(.40, .15, -1.36); cab.castShadow = cab.receiveShadow = true; den.add(cab);
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, .02, .42), paper('#6E5846')); cabTop.position.set(.40, .305, -1.36); den.add(cabTop);
  for (const x of [-.45, .45]) { const knob = new THREE.Mesh(new THREE.BoxGeometry(.5, .012, .01), paper('#6E5846')); knob.position.set(.40 + x, .20, -1.155); den.add(knob); }
  const tvBody = new THREE.Mesh(new THREE.BoxGeometry(1.46, .86, .06), new THREE.MeshStandardMaterial({ color: srgbHex('#10141C'), roughness: .55 })); tvBody.position.set(.40, .755, -1.31); tvBody.castShadow = true; den.add(tvBody);
  const tvFoot = new THREE.Mesh(new THREE.BoxGeometry(.36, .03, .18), tvBody.material); tvFoot.position.set(.40, .325, -1.33); den.add(tvFoot);
  const tvNeck = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .03), tvBody.material); tvNeck.position.set(.40, .345, -1.33); den.add(tvNeck);
  tvLight.position.set(.40, .75, -0.95);
  // pouf (Zico sits on it; its body hides his legs)
  const pouf = new THREE.Mesh(new THREE.CylinderGeometry(.27, .30, .25, 48), paper('#6E5846', 2)); pouf.position.set(MARK.pouf[0], .125, MARK.pouf[2] + .07); pouf.castShadow = pouf.receiveShadow = true; den.add(pouf);
  const poufTop = new THREE.Mesh(new THREE.CylinderGeometry(.255, .27, .03, 48), paper('#8A7058', 2)); poufTop.position.set(MARK.pouf[0], .255, MARK.pouf[2] + .07); poufTop.receiveShadow = true; den.add(poufTop);
}
// TV screen: canvas "footage" of a giant mouth (story object)
const TVC = canvasTex(1280, 726);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .771), new THREE.MeshBasicMaterial({ map: TVC.tex, color: new THREE.Color(1, 1, 1) }));
screen.position.set(.40, .755, -1.278); den.add(screen);
const screenGlow = glowSprite('rgba(150,190,230,1)', 2.6, .16); screenGlow.position.set(.40, .76, -1.22); den.add(screenGlow);

// Mouth articulation on the TV: GA = jaw opens, tongue back rises, LIPS NEVER CLOSE (that is the whole illusion).
const GA_ON = (() => {
  const on = [];
  for (let k = 4; k >= 1; k--) on.push(EV.tv1_syl[0] - .72 * k);           // silent GA loop already running at frame 0 (pre-roll)
  on.push(...EV.tv1_syl, ...EV.tv2_syl);
  return on;
})();
function gaOpen(T) {                 // 0 = rest (lips parted ~0.22), 1 = wide open; tongue hump before release
  let o = .0, tongue = 0;
  for (const s of GA_ON) {
    const a = T - s;
    if (a > -.16 && a < .5) {
      const rise = a < .06 ? E('easeOutCubic', seg(a, -.16, .06)) : 1 - E('easeInOutSine', seg(a, .10, .48));
      o = Math.max(o, rise);
      tongue = Math.max(tongue, a < .02 ? seg(a, -.16, -.04) * (1 - seg(a, -.02, .04)) : 0);
    }
  }
  return { o, tongue };
}
let tvKey = '';
function drawTV(T) {
  const { o, tongue } = gaOpen(step30(T));
  const k = o.toFixed(3) + '|' + tongue.toFixed(3);
  if (k === tvKey) return; tvKey = k;
  const c = TVC.ctx, w = 1280, h = 726;
  const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#D9A88C'); bg.addColorStop(1, '#B98468');   // skin close-up, peach family
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  const sh = c.createRadialGradient(640, 420, 80, 640, 420, 760); sh.addColorStop(0, 'rgba(255,230,210,.25)'); sh.addColorStop(1, 'rgba(60,30,20,.45)'); c.fillStyle = sh; c.fillRect(0, 0, w, h);
  // nose base + philtrum
  c.strokeStyle = 'rgba(110,60,45,.55)'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(560, 70); c.quadraticCurveTo(600, 118, 640, 104); c.quadraticCurveTo(680, 118, 720, 70); c.stroke();
  c.fillStyle = 'rgba(90,45,35,.35)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(640 + sx * 52, 78, 26, 13, sx * .25, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = 'rgba(150,90,70,.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(620, 120); c.lineTo(616, 205); c.moveTo(660, 120); c.lineTo(664, 205); c.stroke();
  // mouth geometry
  const cx = 640, cy = 330, mw = 255 + o * 18, gap = 18 + o * 150;          // gap > 0 always: no lip closure
  const upY = cy - 10 - o * 22, loY = upY + gap;
  const inner = new Path2D();
  inner.moveTo(cx - mw, cy); inner.bezierCurveTo(cx - mw * .6, upY - 6, cx + mw * .6, upY - 6, cx + mw, cy);
  inner.bezierCurveTo(cx + mw * .6, loY + 10, cx - mw * .6, loY + 10, cx - mw, cy); inner.closePath();
  c.fillStyle = '#3A1418'; c.fill(inner);
  c.save(); c.clip(inner);
  c.fillStyle = '#F2ECE0'; c.beginPath(); c.ellipse(cx, upY - 4, mw * .62, 30, 0, 0, Math.PI); c.fill();          // top teeth
  c.strokeStyle = 'rgba(58,20,24,.35)'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * mw * .16, upY - 4); c.lineTo(cx + i * mw * .16, upY + 22); c.stroke(); }
  const tY = loY - 18 - tongue * 70;                                         // back of tongue lifts for the /g/
  c.fillStyle = '#C9605A'; c.beginPath(); c.ellipse(cx, tY + 40, mw * .62, 70 + tongue * 20, 0, Math.PI, 0); c.lineTo(cx + mw * .62, loY + 60); c.lineTo(cx - mw * .62, loY + 60); c.fill();
  c.restore();
  // lips (muted rust, story object ink outline)
  const lip = (y0, y1, up) => { const p = new Path2D(); const d = up ? -1 : 1;
    p.moveTo(cx - mw - 14, cy); p.bezierCurveTo(cx - mw * .55, y0 + d * 6, cx - 40, y0 + d * (up ? 10 : 4), cx, y0 + (up ? 12 : 0));
    p.bezierCurveTo(cx + 40, y0 + d * (up ? 10 : 4), cx + mw * .55, y0 + d * 6, cx + mw + 14, cy);
    p.bezierCurveTo(cx + mw * .55, y1, cx - mw * .55, y1, cx - mw - 14, cy); p.closePath(); return p; };
  const top = lip(upY - 58, upY + 2, true), bot = lip(loY + 62, loY - 2, false);
  for (const [p, col] of [[top, '#A94E44'], [bot, '#B85A4E']]) { c.fillStyle = col; c.fill(p); c.strokeStyle = '#2B2B2B'; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(p); }
  c.fillStyle = 'rgba(255,220,200,.28)'; c.beginPath(); c.ellipse(cx, loY + 30, mw * .38, 12, 0, 0, Math.PI * 2); c.fill();
  // chin crease
  c.strokeStyle = 'rgba(110,60,45,.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx - 120, loY + 150); c.quadraticCurveTo(cx, loY + 175, cx + 120, loY + 150); c.stroke();
  // screen sheen
  const gl = c.createLinearGradient(0, 0, w, h); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h);
  TVC.tex.needsUpdate = true;
}

// ================================================================== ZICO card (canonical rig → CanvasTexture, 12 fps redraw on change)
const ZW = 2048, CARD = 1.1;                       // card = 1.1 H square
const ZC = canvasTex(ZW, ZW);
const RIG = window.MindFableZico;
const HR = (() => {                                // rig height feet→hair tip, measured once from the drawing (deterministic)
  const cv = document.createElement('canvas'); cv.width = 600; cv.height = 600; const x = cv.getContext('2d');
  RIG.drawZico(x, { x: 300, y: 500, scale: 1, expr: 'happy', backpack: false, armL: { dx: -50, dy: -60 }, armR: { dx: 50, dy: -60 } });
  const d = x.getImageData(0, 0, 600, 600).data; let top = 600, bot = 0;
  for (let y = 0; y < 600; y++) for (let i = 0; i < 600; i++) if (d[(y * 600 + i) * 4 + 3] > 128) { top = Math.min(top, y); bot = Math.max(bot, y); }
  return bot - top;
})();
const PX = ZW / CARD;                              // canvas px per world unit
const RS = PX / HR;                                // rig scale so Zico = 1.00 unit tall
const FEET_PX = ZW - 40;                           // feet line inside the canvas
const zico = cardMesh(ZC.tex, CARD, CARD); zico.material.uniforms.texel.value = 1 / ZW; den.add(zico);
const zShadow = contactShadow(.55, .12, .3); den.add(zShadow);
const R2W = RS / PX;                               // rig unit → world unit

function drawBlindfoldOnHead(c, lift, tilt) {      // head-local: band across the eyes (rust accent), knot + tails on the left
  c.save(); c.translate(0, -lift); c.rotate(tilt);
  const band = new Path2D(); band.moveTo(-66, -15); band.quadraticCurveTo(0, -22, 66, -15); band.lineTo(64, 15); band.quadraticCurveTo(0, 21, -64, 15); band.closePath();
  c.fillStyle = '#B4503A'; c.fill(band); c.strokeStyle = '#2B2B2B'; c.lineWidth = 4.6; c.lineJoin = 'round'; c.stroke(band);
  c.strokeStyle = 'rgba(58,20,24,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-50, -4); c.quadraticCurveTo(0, -9, 50, -4); c.moveTo(-50, 6); c.quadraticCurveTo(0, 10, 50, 6); c.stroke();
  c.fillStyle = '#9C4432'; c.beginPath(); c.ellipse(-68, 2, 10, 13, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#2B2B2B'; c.lineWidth = 4; c.stroke();
  for (const [dx, dy] of [[-30, 34], [-14, 40]]) { c.beginPath(); c.moveTo(-72, 8); c.quadraticCurveTo(-80 + dx * .3, 20, -76 + dx, 8 + dy); c.lineTo(-68 + dx, 4 + dy); c.quadraticCurveTo(-70, 18, -64, 10); c.closePath(); c.fillStyle = '#B4503A'; c.fill(); c.stroke(); }
  c.restore();
}
let zKey = '';
function drawZicoCard(st) {
  const k = JSON.stringify(st);
  if (k === zKey) return; zKey = k;
  const c = ZC.ctx; c.clearRect(0, 0, ZW, ZW);
  c.save(); c.translate(ZW / 2, FEET_PX);
  RIG.drawZico(c, { x: 0, y: 0, scale: RS, expr: st.expr, mouthOpen: st.mouth, armL: st.armL, armR: st.armR, bob: st.bob, headTilt: st.tilt,
    blink: st.blink, badge: st.badge, lookX: st.lookX, lookY: st.lookY, backpack: false });
  if (st.bf != null) {                             // blindfold drawn over the head (same transform chain as the rig's head)
    c.save(); c.translate(0, st.bob * RS); c.scale(RS, RS); c.translate(0, -172); c.rotate(st.tilt); drawBlindfoldOnHead(c, st.bf, st.bfTilt || 0); c.restore();
    if (st.handOnBf) {                             // the gripping hand is redrawn on top so it holds the band
      c.save(); c.translate(0, st.bob * RS); c.scale(RS, RS);
      const hx = st.armR.dx, hy = st.armR.dy; c.fillStyle = '#FFFFFF'; c.strokeStyle = '#2B2B2B'; c.lineWidth = 4.6;
      c.beginPath(); c.ellipse(hx, hy, 15, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
    }
  }
  c.restore();
  ZC.tex.needsUpdate = true;
}

// 3D blindfold card for the yank (frame 0 → lands on the floor)
const BFC = canvasTex(512, 180);
{ const c = BFC.ctx; c.translate(256, 90); c.scale(3.0, 3.0); drawBlindfoldOnHead(c, 0, 0); BFC.tex.needsUpdate = true; }
const bfCard = cardMesh(BFC.tex, .44, .155, { pivotBottom: false }); den.add(bfCard);

// Hands that slap over the screen (INSERT s04): mitten + gold cuff, ink outline
function handTex(flip) {
  const { cv, ctx: c, tex } = canvasTex(512, 640); c.translate(256, 330); c.scale(flip, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = '#F4B400'; c.strokeStyle = '#2B2B2B'; c.lineWidth = 14;
  c.beginPath(); c.moveTo(-120, 300); c.lineTo(-110, 150); c.quadraticCurveTo(0, 120, 110, 150); c.lineTo(120, 300); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#DE9800'; c.fillRect(-104, 150, 208, 22);
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.moveTo(-105, 160); c.bezierCurveTo(-150, 40, -120, -230, 0, -240); c.bezierCurveTo(120, -230, 150, 40, 105, 160); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-100, 40); c.bezierCurveTo(-200, 10, -215, -80, -160, -95); c.bezierCurveTo(-120, -100, -100, -40, -85, -20); c.fill(); c.stroke();
  c.strokeStyle = '#E3E8F0'; c.lineWidth = 10; c.beginPath(); c.moveTo(60, -180); c.quadraticCurveTo(95, -60, 70, 90); c.stroke();
  tex.needsUpdate = true; return tex;
}
const handL = cardMesh(handTex(-1), .30, .375, { pivotBottom: false }), handR = cardMesh(handTex(1), .30, .375, { pivotBottom: false });
den.add(handL, handR);

// ================================================================== SET 2: mind (signature S4 stand-in: abstract paper void, Gold Thread)
const mind = new THREE.Group(); mind.position.set(...MARK.mind); scene.add(mind);
{
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: radialTex('#4A3A2C', '#10141C', 1024, [0, 1]), fog: false }));
  bd.position.set(0, 1.0, -2.6); mind.add(bd);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 96), paper('#5B4A3A', 2)); disc.rotation.x = -Math.PI / 2; disc.receiveShadow = true; mind.add(disc);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.53, 96), paper('#EFE9DD')); ring.rotation.x = -Math.PI / 2; ring.position.y = .002; mind.add(ring);
}
const motes = (() => {                              // 90 dust motes, deterministic drift
  const n = 90, g = new THREE.BufferGeometry(), r = mulberry32(31), base = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { base[i * 3] = (r() - .5) * 3.2; base[i * 3 + 1] = .05 + r() * 1.6; base[i * 3 + 2] = (r() - .5) * 2.2 - .2; }
  g.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: srgbHex('#FFE7A8'), size: .012, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  mind.add(m); return { m, base, n };
})();
function drawObj(w, h, fn) { const t = canvasTex(w, h); t.ctx.lineJoin = 'round'; t.ctx.lineCap = 'round'; fn(t.ctx, w, h); t.tex.needsUpdate = true; return t.tex; }
const earTex = drawObj(512, 640, (c) => {
  c.translate(256, 320); c.strokeStyle = '#2B2B2B'; c.lineWidth = 16;
  const outer = new Path2D(); outer.moveTo(-40, 250); outer.bezierCurveTo(-150, 200, -200, -40, -120, -190); outer.bezierCurveTo(-40, -300, 170, -280, 190, -90);
  outer.bezierCurveTo(205, 40, 90, 70, 70, 160); outer.bezierCurveTo(55, 240, -10, 280, -40, 250); outer.closePath();
  c.fillStyle = '#4E6E9E'; c.fill(outer); c.stroke(outer);
  c.fillStyle = '#6F8DBB'; c.beginPath(); c.moveTo(-60, 120); c.bezierCurveTo(-120, 20, -100, -150, 10, -170); c.bezierCurveTo(110, -180, 140, -60, 90, -20); c.bezierCurveTo(40, 20, 0, 0, -10, 60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2E4A72'; c.beginPath(); c.ellipse(10, 20, 38, 52, -.3, 0, Math.PI * 2); c.fill(); c.lineWidth = 10; c.stroke();
});
const mouthTex = drawObj(640, 420, (c) => {
  c.translate(320, 210); c.strokeStyle = '#2B2B2B'; c.lineWidth = 16;
  c.fillStyle = '#6B191C'; c.beginPath(); c.ellipse(0, 10, 220, 95, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, -40, 150, 34, 0, 0, Math.PI); c.fill();
  c.fillStyle = '#EA6958'; c.beginPath(); c.ellipse(0, 75, 120, 44, 0, Math.PI, 0); c.fill();
  const up = new Path2D(); up.moveTo(-270, 0); up.bezierCurveTo(-180, -150, -60, -120, 0, -95); up.bezierCurveTo(60, -120, 180, -150, 270, 0); up.bezierCurveTo(140, -50, -140, -50, -270, 0); up.closePath();
  const lo = new Path2D(); lo.moveTo(-270, 0); lo.bezierCurveTo(-140, 70, 140, 70, 270, 0); lo.bezierCurveTo(200, 170, -200, 170, -270, 0); lo.closePath();
  for (const [p, col] of [[up, '#F4B400'], [lo, '#E8A800']]) { c.fillStyle = col; c.fill(p); c.stroke(p); }
  c.fillStyle = 'rgba(255,241,201,.6)'; c.beginPath(); c.ellipse(0, 105, 90, 16, 0, 0, Math.PI * 2); c.fill();
});
const brainTex = drawObj(720, 600, (c) => {
  c.translate(360, 300); c.strokeStyle = '#2B2B2B'; c.lineWidth = 16;
  const b = new Path2D(); const r = mulberry32(9);
  const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const rr = 1 + (r() - .5) * .10; pts.push([Math.cos(a) * 290 * rr, Math.sin(a) * 215 * rr - (Math.sin(a) > 0 ? 0 : 10)]); }
  b.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  for (let i = 1; i <= 18; i++) { const p = pts[i % 18], q = pts[(i + 1) % 18]; b.quadraticCurveTo(p[0] * 1.06, p[1] * 1.06, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  b.closePath(); c.fillStyle = '#7E6AA8'; c.fill(b); c.stroke(b);
  c.fillStyle = 'rgba(156,139,196,.75)'; c.beginPath(); c.ellipse(-90, -90, 140, 70, -.3, 0, Math.PI * 2); c.fill();
  c.lineWidth = 11; c.beginPath(); c.moveTo(0, -200); c.bezierCurveTo(-20, -100, 25, -20, 0, 120);
  for (const [x0, y0, x1, y1] of [[-230, -40, -80, -60], [-200, 80, -60, 40], [80, -130, 220, -60], [60, 60, 230, 90], [-130, -150, -40, -120], [100, 150, 190, 150]]) { c.moveTo(x0, y0); c.bezierCurveTo(x0 + 40, y0 - 50, x1 - 40, y1 + 50, x1, y1); }
  c.stroke();
});
function letterCard(txt) { return drawObj(480, 340, (c) => {
  c.fillStyle = '#EFE9DD'; c.strokeStyle = '#2B2B2B'; c.lineWidth = 14; c.beginPath(); c.roundRect(12, 12, 456, 316, 34); c.fill(); c.stroke();
  c.fillStyle = '#2B2B2B'; c.font = '900 210px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 240, 182);
}); }
const ear = cardMesh(earTex, .44, .55, { pivotBottom: false }), mouthCard = cardMesh(mouthTex, .55, .36, { pivotBottom: false }), brain = cardMesh(brainTex, .62, .52, { pivotBottom: false });
const baCard = cardMesh(letterCard('BA'), .27, .19, { pivotBottom: false }), daCard = cardMesh(letterCard('DA'), .27, .19, { pivotBottom: false });
mind.add(ear, mouthCard, brain, baCard, daCard);
for (const m of [ear, mouthCard, brain, baCard, daCard]) m.castShadow = false;
const brainShadow = contactShadow(.7, .16, .35); mind.add(brainShadow);
const brainGlow = glowSprite('rgba(255,201,77,1)', 1.4, 0); mind.add(brainGlow);
// paper bits burst on the smash (blue + gold), deterministic ballistic
const bits = (() => { const r = mulberry32(404), arr = [];
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.035, .022), new THREE.MeshBasicMaterial({ color: srgbHex(i % 2 ? '#F4B400' : '#4E6E9E'), side: THREE.DoubleSide }));
    const a = r() * Math.PI * 2, sp = .8 + r() * 1.2; arr.push({ m, vx: Math.cos(a) * sp, vy: Math.abs(Math.sin(a)) * sp * 1.2 + .4, vz: (r() - .2) * .8, spin: (r() - .5) * 18 }); mind.add(m); }
  return arr; })();
// Gold Thread (cause → effect): BA travels in on the left thread, DA leaves on the right
function threadMesh(pts) { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, .006, 6, false), new THREE.MeshStandardMaterial({ color: srgbHex('#F4B400'), emissive: srgbHex('#FFC94D'), emissiveIntensity: .9, roughness: .5 }));
  m.userData.curve = curve; mind.add(m); return m; }
const thL = threadMesh([[-.40, .44, .08], [-.31, .53, .04], [-.24, .52, 0], [-.15, .60, 0]]);
const thR = threadMesh([[.15, .60, 0], [.24, .52, 0], [.31, .53, .04], [.40, .44, .08]]);

// ================================================================== camera (§7.7 evaluation order)
const shots = SC.shots.map((s, i) => ({ ...s, T0: TL.shots[i].T0, T1: TL.shots[i].T1 }));
function shotAt(T) { let s = shots[0]; for (const x of shots) if (T >= x.T0 - 1e-9) s = x; return s; }
const V = (a) => new THREE.Vector3(...a);
function evalKeys(keys, u, curve) {
  if (u <= keys[0].t) return keys[0];
  if (u >= keys[keys.length - 1].t) return keys[keys.length - 1];
  let i = 0; while (keys[i + 1].t < u) i++;
  const a = keys[i], b = keys[i + 1];
  const k = easeFn(b.ease || 'linear')(clamp((u - a.t) / (b.t - a.t)));
  const lin = (p, q) => p.map((v, j) => lerp(v, q[j], k));
  if (curve === 'hermite' && keys.length > 2) {
    const p0 = keys[Math.max(0, i - 1)], p3 = keys[Math.min(keys.length - 1, i + 2)];
    const cr = (P0, P1, P2, P3) => P1.map((_, j) => { const m1 = (P2[j] - P0[j]) / 2, m2 = (P3[j] - P1[j]) / 2, t = k, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * P1[j] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * P2[j] + (t3 - t2) * m2; });
    return { pos: cr(p0.pos, a.pos, b.pos, p3.pos), target: cr(p0.target, a.target, b.target, p3.target), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll, b.roll, k), aper: lerp(a.aper, b.aper, k) };
  }
  return { pos: lin(a.pos, b.pos), target: lin(a.target, b.target), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll, b.roll, k), aper: lerp(a.aper, b.aper, k) };
}
function seededPhase(seed, i) { const r = mulberry32(seed * 97 + i * 13); return r() * Math.PI * 2; }
function shake(spec, t) {           // returns [yaw, pitch, roll] in degrees (deterministic)
  if (!spec || spec.type === 'none') return [0, 0, 0];
  if (spec.type === 'breath') { const f = spec.freq; const s = i => Math.sin(2 * Math.PI * f[0] * t + seededPhase(spec.seed, i)) * .5 + Math.sin(2 * Math.PI * f[1] * t + seededPhase(spec.seed, i + 3)) * .5;
    return [spec.amp * s(0), spec.amp * s(1), spec.amp * .6 * s(2)]; }
  if (spec.type === 'impact') { const a = t - spec.t0; if (a < 0) return [0, 0, 0]; const e = Math.exp(-a / spec.decay) * spec.amp;
    return [e * .35 * Math.sin(2 * Math.PI * 18 * a + 1), e * Math.sin(2 * Math.PI * 18 * a), e * .25 * Math.sin(2 * Math.PI * 18 * a + 2)]; }
  return [0, 0, 0];
}
function applyCamera(shot, T) {
  const c = shot.camera, t = T - shot.T0;
  const u = easeFn(c.timing)(clamp(t / shot.dur)) * shot.dur;
  const k = evalKeys(c.keys, u, c.curve);
  camera.position.set(...k.pos); camera.up.set(0, 1, 0); camera.lookAt(V(k.target));
  const sh = shake(c.shake, shot.id === 's11' ? t - shot.dur : t), d2r = Math.PI / 180;
  camera.rotateY(sh[0] * d2r); camera.rotateX(sh[1] * d2r); camera.rotateZ((k.roll + sh[2]) * d2r);
  camera.fov = k.fov;
  const d = V(k.pos).distanceTo(V(k.target));
  camera.near = clamp(.04 * d, .01, .5); camera.far = 60; camera.updateProjectionMatrix();
  post.dof.focus = d; post.dof.aper = k.aper; post.dof.maxCoc = 14;
  return { d, target: k.target };
}

// ================================================================== Zico performance (pose-to-pose, 12 fps drawings)
const RMS = TL.rms_60fps;
const zLines = TL.lines.filter(l => l.speaker === 'zico');
function lipsync(Tq) { for (const l of zLines) if (Tq >= l.T0 - .02 && Tq <= l.T1 + .02) return clamp(RMS[Math.min(RMS.length - 1, Math.round(Tq * FPS))] * 1.15); return 0; }
const BLINKS = [1.35, 4.2, 6.55, 12.6, 15.85, 19.2, 21.7];
function blinkAt(Tq) { for (const b of BLINKS) { const a = Tq - b; if (a >= 0 && a < .17) return a < .085 ? 1 : .5; } return 0; }
const arm = (dx, dy) => ({ dx: Math.round(dx), dy: Math.round(dy) });
const mixArm = (a, b, k) => arm(lerp(a.dx, b.dx, k), lerp(a.dy, b.dy, k));
const REST_L = arm(-56, -66), REST_R = arm(60, -70);

function zicoState(T) {
  if (T >= EV.preroll) return zicoState(T - DUR);   // last 0.16 s = frame-0 yank pre-roll (T in [-0.16, 0))
  const Tq = step12(T); const s = T < 0 ? 's01' : shotAt(T).id;
  const st = { at: MARK.pouf, seated: true, expr: 'curious', mouth: lipsync(Tq), armL: REST_L, armR: REST_R, bob: 0, tilt: 0, blink: blinkAt(Tq), badge: null,
    lookX: 4, lookY: 0, bf: null, handOnBf: false, sx: 1, sy: 1, dz: 0, visible: true };
  if (s === 's01') {
    const p = clamp((Tq + .16) / .34);                     // yank already in progress at frame 0 (pre-roll .16 s)
    if (Tq < .18) { st.bf = lerp(0, 95, E('easeInCubic', p)); st.bfTilt = -.25 * p; st.handOnBf = true; st.armR = arm(46 + 40 * p, -150 - 105 * p); st.expr = 'surprised'; st.lookX = 2; st.sy = 1.04; st.sx = .97; st.badge = '!'; }
    else {
      const k = E('easeOutBack', seg(Tq, .18, .55));
      st.expr = Tq < 1.0 ? 'surprised' : 'excited'; st.badge = Tq < .62 ? '!' : null;
      st.armR = Tq < .9 ? mixArm(arm(96, -268), REST_R, k) : mixArm(REST_R, arm(122, -128), E('easeOutCubic', seg(Tq, .9, 1.15)));   // then points at the TV
      st.armL = Tq < .9 ? REST_L : mixArm(REST_L, arm(-64, -96), seg(Tq, .9, 1.15));
      st.lookX = Tq < .9 ? 2 : 6; st.tilt = Tq < .9 ? -.06 : .05; st.bob = Tq < .55 ? -4 * (1 - k) : Math.sin(Tq * 9) * 1.5;
    }
  } else if (s === 's03') {
    const lean = E('easeOutCubic', seg(Tq, 5.0, 5.4));
    st.expr = Tq < 6.3 ? 'curious' : 'confident'; st.lookX = lerp(4, 0, lean); st.dz = .06 * lean; st.tilt = .08 * lean;
    st.armR = mixArm(REST_R, arm(70, -180), E('easeOutCubic', seg(Tq, 5.12, 5.45)));        // hand cupped to the ear
    st.badge = Tq >= 6.25 ? '?' : null;
  } else if (s === 's05') {
    st.at = MARK.block; st.seated = false; st.expr = 'thinking'; st.blink = 1; st.mouth = 0; st.lookX = 0;
    const settle = E('easeOutBack', seg(Tq, 8.30, 8.55));
    st.armL = mixArm(arm(-150, -230), arm(-158, -215), settle); st.armR = mixArm(arm(150, -230), arm(158, -215), settle);
    let nod = 0; for (const s0 of EV.tv2_syl) { const a = Tq - s0; if (a > 0 && a < .3) nod = Math.max(nod, Math.sin(a / .3 * Math.PI)); }
    st.tilt = .05 * nod; st.bob = 3 * nod;
  } else if (s === 's06') {
    st.at = MARK.block; st.seated = false; st.lookX = 0;
    const laugh = (Tq > 11.0 && Tq < 13.3);
    st.expr = 'excited'; st.mouth = Math.max(st.mouth, laugh ? .25 + .25 * (Math.sin(Tq * 34) > 0 ? 1 : 0) * (1 - seg(Tq, 12.9, 13.3)) : 0);
    st.armR = arm(28, -218);                                    // hand to forehead: disbelief
    st.armL = arm(-62, -92); st.bob = Math.sin(Tq * 17) * 3.5; st.tilt = -.06 + Math.sin(Tq * 8.5) * .04;
  } else if (s === 's08') {
    st.expr = 'happy'; st.lookX = 1;
    let tap = 0; for (const t0 of [EV.tap1, EV.tap2]) { const a = Tq - t0; if (a > -.1 && a < .15) tap = Math.max(tap, 1 - Math.abs(a) / .12); }
    st.armR = mixArm(arm(54, -222), arm(46, -236), clamp(tap)); st.armL = arm(-58, -76);
    st.tilt = .06 + .03 * tap;
  } else if (s === 's09') {
    const look = seg(Tq, EV.look, EV.look + .17);               // gaze to the lens over 2 drawings
    st.expr = Tq < 18.2 ? 'confident' : 'happy'; st.lookX = lerp(5, 0, look); st.tilt = lerp(.08, -.02, look);
    st.armL = REST_L; st.armR = mixArm(REST_R, arm(72, -112), E('easeOutCubic', seg(Tq, 19.0, 19.35)));   // small "here's the secret" hand
    st.dz = .04 * E('easeInOutCubic', seg(Tq, 17.3, 18.5));
  } else if (s === 's11') {
    const on = E('easeInOutCubic', seg(Tq, EV.blind_on0, EV.blind_on1));
    st.bf = lerp(46, 0, on); st.expr = 'confident'; st.lookX = 0;
    st.armL = mixArm(mixArm(arm(-72, -228), arm(-74, -184), on), arm(-60, -78), seg(Tq, EV.blind_on1, EV.blind_on1 + .2));
    st.armR = Tq < EV.point ? mixArm(mixArm(arm(72, -228), arm(74, -184), on), arm(66, -80), seg(Tq, EV.blind_on1, EV.blind_on1 + .2)) : mixArm(arm(66, -80), arm(104, -150), E('easeOutBack', seg(Tq, EV.point, EV.point + .25)));
    st.handOnBf = Tq < EV.blind_on1; st.tilt = Tq > EV.point ? -.05 : 0; st.bob = Tq > EV.point ? -2 : 0;
    if (Tq >= EV.reach) {                                           // cut on "and—": hand flies back up to grip the band
      const r = E('easeOutCubic', seg(Tq, EV.reach, EV.preroll));
      st.armR = mixArm(arm(104, -150), arm(46, -150), r); st.handOnBf = r > .6; st.mouth = 0; st.tilt = lerp(-.05, 0, r); st.bob = lerp(-2, 0, r);
      st.expr = r > .5 ? 'surprised' : 'confident';
    }
  } else { st.visible = false; }
  if (st.bf != null && !st.handOnBf) st.blink = 0;
  return st;
}
function placeZico(st) {
  zico.visible = st.visible; zShadow.visible = st.visible && !st.seated;
  if (!st.visible) return;
  const { at, seated, sx, sy, dz, visible, ...draw } = st;
  drawZicoCard(draw);
  zico.position.set(at[0], at[1], at[2] + dz); zico.scale.set(sx, sy, 1);
  zico.quaternion.copy(camera.quaternion); const e = new THREE.Euler().setFromQuaternion(zico.quaternion, 'YXZ'); zico.rotation.set(0, e.y, 0);   // Y-billboard
  zShadow.position.set(at[0], .006, at[2] + dz + .02);
}

// ================================================================== props per time
function blindfoldFlight(T) {
  bfCard.visible = false;
  if (shotAt(T).id !== 's01' || T < .18) return;
  const P = MARK.pouf, hy = P[1] + (172 + 95) * R2W, t = T;
  const k = seg(t, .18, EV.blindfold_land);
  const x = P[0] + .02 + lerp(0, .62, E('easeOutCubic', k));
  const y = k < .45 ? lerp(hy, hy + .32, E('easeOutCubic', k / .45)) : lerp(hy + .32, .012, E('easeInCubic', (k - .45) / .55));
  const z = P[2] + .05 + .25 * k;
  bfCard.visible = true; bfCard.position.set(x, y, z);
  bfCard.rotation.set(k >= 1 ? -Math.PI / 2 : -k * 2.2, 0, -k * 5.5);
}
function handsSlap(T) {
  const on = shotAt(T).id === 's04'; handL.visible = handR.visible = on; if (!on) return;
  const Tq = step12(T) + (T >= EV.slap - .02 && T < EV.slap + .1 ? (T - step12(T)) : 0);    // the slap itself runs on ones (§8.1 exception)
  const k = seg(Tq, 7.0, EV.slap), land = E('easeInCubic', k);
  const sq = Tq >= EV.slap ? 1 + .12 * Math.exp(-(Tq - EV.slap) / .06) * Math.cos((Tq - EV.slap) * 40) : 1;
  const M = MARK.tv_mouth;
  for (const [h, s] of [[handL, -1], [handR, 1]]) {
    h.position.set(M[0] + s * lerp(.42, .13, land), M[1] + lerp(-.55, -.02, land), M[2] + lerp(.95, .03, land));
    h.rotation.set(0, 0, s * lerp(.5, .14, land)); h.scale.set(sq, 2 - sq, 1);
  }
}
function mindProps(T) {
  const s = shotAt(T).id, inMind = s === 's07' || s === 's10';
  mind.visible = inMind; den.visible = !inMind;
  if (!inMind) return;
  const Tq = step12(T);
  const B0 = [0, .62, 0];
  // motes drift
  const pa = motes.m.geometry.attributes.position;
  for (let i = 0; i < motes.n; i++) { pa.array[i * 3] = motes.base[i * 3] + Math.sin(T * .3 + i) * .05; pa.array[i * 3 + 1] = motes.base[i * 3 + 1] + ((T * .04 + i * .013) % .3); }
  pa.needsUpdate = true;
  ear.visible = mouthCard.visible = false; brain.visible = true; baCard.visible = daCard.visible = false; thL.visible = thR.visible = s === 's10';
  for (const b of bits) b.m.visible = false;
  let bScale = 1, bsx = 1, bsy = 1;
  if (s === 's07') {
    const sm = EV.smash;
    if (Tq < sm) {
      brain.visible = false; ear.visible = mouthCard.visible = true; const sIn = E('easeOutBack', seg(Tq, 13.30, 13.50)); ear.scale.setScalar(.55 + .45 * sIn); mouthCard.scale.setScalar(.55 + .45 * sIn);
      const ant = E('easeOutCubic', seg(Tq, 13.30, 13.55)), go = E('easeInCubic', seg(Tq, 13.55, sm));
      ear.position.set(lerp(-.27 - .06 * ant, -.12, go), .66 + .05 * Math.sin(Tq * 6), 0); ear.rotation.set(0, 0, lerp(.18, -.25, go));
      mouthCard.position.set(lerp(.27 + .06 * ant, .12, go), .58 + .05 * Math.cos(Tq * 6), 0); mouthCard.rotation.set(0, 0, lerp(-.15, .2, go));
    } else {
      const a = T - sm;
      const sp = 1 + .35 * Math.exp(-a / .09) * Math.cos(a * 32);
      bsx = sp; bsy = 2 - sp; bScale = E('easeOutBack', seg(a, 0, .16));
      for (const b of bits) { if (a > 1.0) continue; b.m.visible = true; const g = 2.4;
        b.m.position.set(b.vx * a * .55, .62 + b.vy * a * .55 - .5 * g * a * a, b.vz * a * .5); b.m.rotation.set(b.spin * a, b.spin * a * .7, b.spin * a * .3); }
    }
  } else {
    const pulse = 1 + .06 * Math.exp(-Math.max(0, Tq - 21.0) / .2) * Math.sin(Math.max(0, Tq - 21.0) * 30) * (Tq > 21.0 && Tq < 21.6 ? 1 : 0);
    bsx = pulse; bsy = 2 - pulse;
    const kin = E('easeInOutCubic', seg(Tq, EV.ba_in, EV.ba_in + .62));
    if (Tq < EV.ba_in + .62) { baCard.visible = true; const p = thL.userData.curve.getPoint(.05 + .95 * kin); baCard.position.set(p.x, p.y + .12, p.z + .03); const sc = 1 - .8 * seg(kin, .75, 1); baCard.scale.set(sc, sc, 1); baCard.rotation.set(0, 0, .12 - .2 * kin); }
    if (Tq >= EV.da_out) { daCard.visible = true; const kout = E('easeOutBack', seg(Tq, EV.da_out, EV.da_out + .55)); const p = thR.userData.curve.getPoint(.15 + .85 * kout); daCard.position.set(p.x, p.y + .12, p.z + .03); const sc = .3 + .7 * clamp(kout * 1.5); daCard.scale.set(sc, sc, 1); daCard.rotation.set(0, 0, -.1 * kout); }
  }
  const bS = s === 's10' ? .78 : 1; brain.position.set(...B0); brain.scale.set(bS * bScale * bsx, bS * bScale * bsy, 1);
  brainShadow.position.set(0, .004, .05); brainShadow.visible = brain.visible;
  const glowK = s === 's07' ? (T >= EV.smash ? E('easeOutCubic', seg(T, EV.smash, EV.smash + .35)) : 0) : .8;
  brainGlow.position.set(0, .62, -.12); brainGlow.material.opacity = .32 * glowK;
  ideaLight.position.set(MARK.mind[0], .9, .7); ideaLight.intensity = 8 * glowK * (s === 's07' ? 1 : .7);
  for (const m of [ear, mouthCard, brain, baCard, daCard]) { m.quaternion.copy(camera.quaternion); const e = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ'); m.rotation.y = e.y; m.rotation.x = 0; }
}

// ================================================================== light per time (presets + motivated events)
function lights(T, shot, anchor) {
  const p = { ...PRESET[shot.light.preset] };
  // SHOCK events (§6.7): 2-frame exposure spike to ×1.45, τ = 0.18 s decay (max 2 per Short: slap, smash)
  for (const t0 of [EV.slap, EV.smash]) { const a = T - t0; if (a >= 0 && a < 1) { const s = a < 2 / 60 ? 1 : Math.exp(-(a - 2 / 60) / .18); p.exp *= 1 + .45 * s; } }
  if (shot.id === 's07' && T < EV.smash) { p.idea = 0; }
  applyPreset(p, anchor, camera);
  // practicals breathe ±3 % (0.23 + 0.37 Hz), never dead-constant (§6.7)
  const br = 1 + .015 * Math.sin(2 * Math.PI * .23 * T) + .015 * Math.sin(2 * Math.PI * .37 * T + 1.3);
  lampLight.intensity = p.lamp * br;
  const tvFlicker = 1 + .04 * Math.sin(2 * Math.PI * 7.1 * T) * .5 + .03 * Math.sin(2 * Math.PI * 11.3 * T);
  tvLight.intensity = p.tv * tvFlicker * (1 + .25 * gaOpen(T).o);
  screen.material.color.setScalar(shot.id === 's04' || shot.id === 's02' ? 1.0 : 1.25);
  screenGlow.material.opacity = (shot.light.preset === 'DIM_TV_BLOCKED' ? .26 : .16);
  if (!(shot.id === 's07' || shot.id === 's10')) { ideaLight.intensity = p.idea; ideaLight.position.set(MARK.pouf[0] + .3, 1.1, MARK.pouf[2] + .6); }
  // rim direction on the cards: from the key side, in screen space
  const kd = new THREE.Vector3(...p.key[2]).normalize(); const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const side = Math.sign(kd.dot(right)) || 1;
  for (const m of cardMats) m.uniforms.rimDir.value.set(side, -.15);
}

// ================================================================== captions + UI (screen space, never in 3D) — §13
const capsEl = document.getElementById('caps');
const hookEl = document.createElement('div'); hookEl.className = 'hook'; capsEl.appendChild(hookEl);
const badgeEl = document.createElement('div'); badgeEl.className = 'badge'; capsEl.appendChild(badgeEl);
const cardEl = document.createElement('div'); cardEl.className = 'rcard'; capsEl.appendChild(cardEl);
const capEl = document.createElement('div'); capEl.className = 'cap'; capsEl.appendChild(capEl);
let capKey = '';
function popScale(a) { if (a < 0) return 0; if (a < .07) return lerp(.86, 1.06, a / .07); if (a < .14) return lerp(1.06, 1.0, (a - .07) / .07); return 1; }
function ui(T) {
  const vis = [];
  // hook (fully visible at frame 0; exits with a short fade at its end)
  const hook = TL.ui.find(u => u.type === 'hook'), back = TL.ui.find(u => u.type === 'hook_return');
  if ((T >= hook.T0 && T < hook.T1) || T >= back.T0) { const fade = T >= back.T0 ? E('easeOutCubic', seg(T, back.T0, back.T1 - .04)) : 1 - seg(T, hook.T1 - .18, hook.T1);
    hookEl.style.opacity = fade; hookEl.innerHTML = `<span class="l">What Sound</span><span class="l">Did You <span class="k">Hear?</span></span>`; vis.push({ id: 'hook', text: hook.text, x0: 90, y0: 230, x1: 990, y1: 500 }); } else hookEl.style.opacity = 0;
  const b = TL.ui.find(u => u.type === 'badge' && T >= u.T0 && T < u.T1);
  if (b) { const k = E('easeOutBack', seg(T, b.T0, b.T0 + .22)), out = 1 - seg(T, b.T1 - .15, b.T1); badgeEl.style.opacity = out; badgeEl.style.transform = `translateX(-50%) scale(${.8 + .2 * k})`; badgeEl.textContent = b.text; vis.push({ id: 'badge', text: b.text, x0: 300, y0: 250, x1: 780, y1: 330 }); }
  else badgeEl.style.opacity = 0;
  const rc = TL.ui.find(u => u.type === 'research_card' && T >= u.T0 && T < u.T1);
  if (rc) { const k = E('easeOutCubic', seg(T, rc.T0, rc.T0 + .25)), out = 1 - seg(T, rc.T1 - .15, rc.T1); cardEl.style.opacity = Math.min(k, out); cardEl.style.transform = `translate(-50%, ${(1 - k) * -24}px)`;
    cardEl.innerHTML = `<span class="tag">STUDY</span>McGurk &amp; MacDonald<br><span class="sub">Nature, 1976</span>`; vis.push({ id: 'study', text: rc.text, x0: 290, y0: 230, x1: 790, y1: 400 }); }
  else cardEl.style.opacity = 0;
  // captions: word pops on spoken onsets (0.86 → 1.06 → 1.0 over 0.14 s), keyword gold, ≤ 2 lines
  const c = TL.captions.find(c => T >= c.T0 && T < c.T1);
  if (!c) { if (capKey) { capEl.innerHTML = ''; capKey = ''; } return vis; }
  const words = c.words.map((w, i) => ({ ...w, w: (c.line === 'Z6_loop' && i === c.words.length - 1 && w.w === 'and') ? 'and—' : w.w }));
  const n = words.length, split = n > 3 ? Math.ceil(n / 2) : n;
  const k = c.T0.toFixed(2);
  if (capKey !== k) { capKey = k;
    capEl.innerHTML = [words.slice(0, split), words.slice(split)].filter(x => x.length).map((ln, li) =>
      `<span class="line">${ln.map((w, j) => `<span class="w${w.key ? ' k' : ''}" data-i="${li ? split + j : j}">${w.w}</span>`).join(' ')}</span>`).join('');
  }
  capEl.querySelectorAll('.w').forEach(el => { const w = words[+el.dataset.i]; const s = popScale(T - w.t); el.style.opacity = s > 0 ? 1 : 0; el.style.transform = `scale(${s || .86})`; });
  vis.push({ id: 'cap', text: words.map(w => w.w).join(' '), x0: 60, y0: 1330, x1: 1020, y1: 1490 });
  return vis;
}

// ================================================================== page contract
let lastTexts = [];
window.DUR = DUR;
window.EV = [];
window.TEXTS = (T) => { window.render(T); return lastTexts; };
window.render = (T) => {
  T = clamp(T, 0, DUR - 1e-6);
  const shot = shotAt(T);
  mindProps(T);                                   // sets which set is visible
  const cam = applyCamera(shot, T);
  drawTV(T);
  const zs = zicoState(T); placeZico(zs);
  blindfoldFlight(T); handsSlap(T);
  lights(T, shot, cam.target);
  post.composer.render();
  lastTexts = ui(T);
};
await document.fonts.ready;
window.render(0);
window.READY = true;
