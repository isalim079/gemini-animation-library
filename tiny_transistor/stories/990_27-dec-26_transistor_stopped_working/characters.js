// 3D Inked Character Rigs for 'The Transistor Who Stopped Working' (Story 990)
// T1 (Canon 993 MOSFET), C1 (Electrolytic Capacitor), R1 (Axial Resistor), CPU (Central Processor Tower)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const mm = 0.001;
const INK_HEX = '#151820';

export function canvasTex(w, h, srgb = true) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, ctx, tex };
}

export function makeOutlineMat(thick = 0.78) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { thick: { value: thick }, col: { value: new THREE.Color(INK_HEX) } },
    vertexShader: `uniform float thick; void main(){ vec3 p = position + normalize(normal) * thick; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }`,
  });
}

function ink(mesh, outlineMat) {
  const o = new THREE.Mesh(mesh.geometry, outlineMat);
  mesh.add(o);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================================
// T1 — THE TRANSISTOR (Canon 993 3D Build)
// ============================================================================
export function createT1(parent) {
  const outlineMat = makeOutlineMat(0.75);
  const COL = { body: '#2D3139', metal: '#C8CCD2', yellow: '#FFC400', yellowLo: '#D99E00', ink: INK_HEX };
  const M = {
    body: new THREE.MeshStandardMaterial({ color: COL.body, roughness: 0.42, metalness: 0.18 }),
    metal: new THREE.MeshStandardMaterial({ color: COL.metal, roughness: 0.28, metalness: 0.78 }),
    yellow: new THREE.MeshStandardMaterial({ color: COL.yellow, roughness: 0.42, emissive: COL.yellow, emissiveIntensity: 0 }),
    yellowLo: new THREE.MeshStandardMaterial({ color: COL.yellowLo, roughness: 0.48, emissive: COL.yellow, emissiveIntensity: 0 }),
  };
  const face = canvasTex(512, 512);
  const faceGlow = canvasTex(512, 512);

  const root = new THREE.Group();
  root.scale.setScalar(mm * 1.45);
  parent.add(root);
  const rig = new THREE.Group();
  root.add(rig);

  const body = ink(new THREE.Mesh(new RoundedBoxGeometry(30, 30, 16, 5, 4), M.body), outlineMat);
  body.position.y = 39.5;
  rig.add(body);

  const faceMat = new THREE.MeshStandardMaterial({
    map: face.tex, transparent: true, roughness: 0.55,
    emissive: '#ffffff', emissiveMap: faceGlow.tex, emissiveIntensity: 0,
  });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(27, 27), faceMat);
  fp.position.set(0, 0, 8.08);
  body.add(fp);

  const ts = new THREE.Shape();
  ts.moveTo(-9, 0); ts.lineTo(-9, 12); ts.quadraticCurveTo(-9, 18, -3, 18);
  ts.lineTo(3, 18); ts.quadraticCurveTo(9, 18, 9, 12); ts.lineTo(9, 0); ts.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 11, 3.2, 0, Math.PI * 2, true); ts.holes.push(hole);
  const tg = new THREE.ExtrudeGeometry(ts, { depth: 1.8, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2 });
  const tab = ink(new THREE.Mesh(tg, M.metal), outlineMat);
  tab.position.set(0, 50, -5);
  rig.add(tab);

  const limb = (r, len, mat) => { const m = ink(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat), outlineMat); m.position.y = -len / 2; return m; };
  const joint = (r, mat) => ink(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat), outlineMat);

  const legs = [], arms = [];
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(s * 7, 24.5, 0); rig.add(hip);
    hip.add(limb(2.3, 9.5, M.metal));
    const knee = new THREE.Group(); knee.position.y = -9.5; hip.add(knee); knee.add(joint(2.3, M.metal));
    knee.add(limb(2.3, 9.2, M.metal));
    const ankle = new THREE.Group(); ankle.position.y = -9.2; knee.add(ankle);
    const boot = ink(new THREE.Mesh(new RoundedBoxGeometry(9.5, 6.5, 12.5, 3, 2.4), M.yellow), outlineMat);
    boot.position.set(0, -3, 2); ankle.add(boot);
    const cuff = ink(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 2.2, 14), M.yellowLo), outlineMat);
    cuff.position.set(0, 0.6, 0); ankle.add(cuff);
    legs.push({ hip, knee, s });

    const sh = new THREE.Group(); sh.position.set(s * 15.3, 44, 0); rig.add(sh); sh.add(joint(2.2, M.metal));
    sh.add(limb(1.9, 9, M.metal));
    const el = new THREE.Group(); el.position.y = -9; sh.add(el); el.add(joint(1.9, M.metal)); el.add(limb(1.9, 8, M.metal));
    const wr = new THREE.Group(); wr.position.y = -8; el.add(wr);
    const gl = ink(new THREE.Mesh(new THREE.SphereGeometry(4.6, 18, 14), M.yellow), outlineMat);
    gl.scale.set(1, 0.95, 0.9); gl.position.y = -3.6; wr.add(gl);
    const gc = ink(new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 2.4, 14), M.yellowLo), outlineMat);
    gc.position.y = 0.2; wr.add(gc);
    const th = ink(new THREE.Mesh(new THREE.SphereGeometry(2.0, 10, 8), M.yellow), outlineMat);
    th.position.set(-s * 3.4, -2.6, 2.6); wr.add(th);
    arms.push({ sh, el, wr, s });
  }

  const ticks = [];
  for (let i = 0; i < 3; i++) {
    const tk = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 6.5, 4, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 0.25), toneMapped: false }));
    const a = -0.6 + i * 0.6;
    tk.position.set(Math.sin(a) * 28, 67 + Math.cos(a) * 10, 0);
    tk.rotation.z = -a;
    rig.add(tk);
    ticks.push(tk);
  }
  const light = new THREE.PointLight('#ffc400', 0, 0.45, 2);
  light.position.set(0, 40, 26);
  rig.add(light);

  function drawFace(f) {
    const c = face.ctx, g = faceGlow.ctx;
    c.clearRect(0, 0, 512, 512);
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    const E = [[160, 198], [352, 198]];
    c.lineCap = 'round'; c.lineJoin = 'round';

    if (f.blink > 0.7) {
      c.strokeStyle = '#F4F1E8'; c.lineWidth = 16;
      for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 46, y + 6); c.quadraticCurveTo(x, y + 26, x + 46, y + 6); c.stroke(); }
    } else if (f.expr === 'happy') {
      c.strokeStyle = '#F4F1E8'; c.lineWidth = 20;
      for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 46, y + 18); c.quadraticCurveTo(x, y - 46, x + 46, y + 18); c.stroke(); }
    } else if (f.expr === 'strained') {
      c.strokeStyle = '#F4F1E8'; c.lineWidth = 18;
      // > < squint
      c.beginPath(); c.moveTo(118, 168); c.lineTo(192, 200); c.lineTo(118, 232); c.stroke();
      c.beginPath(); c.moveTo(394, 168); c.lineTo(320, 200); c.lineTo(394, 232); c.stroke();
    } else {
      const wide = f.expr === 'shocked' || f.expr === 'frozen' ? 1.18 : 1.0;
      const pupilR = f.expr === 'frozen' ? 17 : (f.expr === 'shocked' ? 21 : 27);
      for (const [x, y] of E) {
        c.fillStyle = '#FFFFFF'; c.strokeStyle = COL.ink; c.lineWidth = 9;
        c.beginPath(); c.ellipse(x, y, 56, 64 * wide, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = COL.ink;
        c.beginPath(); c.arc(x + f.look[0] * 20, y + 6 + f.look[1] * 18, pupilR, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(x + f.look[0] * 20 + 8, y - 3 + f.look[1] * 18, 7.5, 0, Math.PI * 2); c.fill();
        if (f.glow > 0.05) {
          g.fillStyle = `rgba(255,196,0,${(0.65 * f.glow).toFixed(3)})`;
          g.beginPath(); g.ellipse(x, y, 58, 66 * wide, 0, 0, Math.PI * 2); g.fill();
        }
      }
      // Brows
      c.strokeStyle = COL.ink; c.lineWidth = 22;
      for (const [i, [x, y]] of E.entries()) {
        const s = i === 0 ? 1 : -1;
        let tilt = 0;
        if (f.expr === 'determined' || f.expr === 'proud' || f.expr === 'offended') tilt = 0.55;
        else if (f.expr === 'worried' || f.expr === 'sheepish') tilt = -0.50;
        else if (f.expr === 'shocked') tilt = -0.25;
        const lift = f.expr === 'shocked' ? -24 : (f.expr === 'frozen' ? -14 : 0);
        c.beginPath();
        c.moveTo(x - s * 54, y - 82 + lift - tilt * 34);
        c.lineTo(x + s * 42, y - 72 + lift + tilt * 28);
        c.stroke();
      }
    }

    // Mouth (lip-sync overrides idle mouth when speaking)
    const mx = 256, my = 316;
    const mOpen = f.mouth || 0;
    if (mOpen >= 3) {
      c.fillStyle = '#7a1e26'; c.strokeStyle = '#F4F1E8'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(mx, my + 2, 36, 28, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#ff6b7d'; c.beginPath(); c.ellipse(mx, my + 16, 18, 10, 0, 0, Math.PI * 2); c.fill();
    } else if (mOpen === 2) {
      c.fillStyle = '#7a1e26'; c.strokeStyle = '#F4F1E8'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(mx, my, 28, 19, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (mOpen === 1) {
      c.fillStyle = '#7a1e26'; c.strokeStyle = '#F4F1E8'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(mx, my, 18, 12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (f.expr === 'happy' || f.expr === 'proud') {
      c.fillStyle = '#7a1e26'; c.strokeStyle = '#F4F1E8'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(mx - 56, my - 10); c.quadraticCurveTo(mx, my + 60, mx + 56, my - 10); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(mx - 38, my - 8, 76, 12);
    } else if (f.expr === 'worried' || f.expr === 'strained' || f.expr === 'sheepish') {
      c.strokeStyle = '#F4F1E8'; c.lineWidth = 12;
      c.beginPath(); c.moveTo(mx - 34, my + 14); c.quadraticCurveTo(mx, my - 14, mx + 34, my + 14); c.stroke();
    } else if (f.expr === 'frozen' || f.expr === 'shocked') {
      c.strokeStyle = '#F4F1E8'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(mx - 24, my + 6); c.lineTo(mx + 24, my + 6); c.stroke();
    } else {
      c.strokeStyle = '#F4F1E8'; c.lineWidth = 12;
      c.beginPath(); c.moveTo(mx - 36, my - 4); c.quadraticCurveTo(mx, my + 24, mx + 36, my - 4); c.stroke();
    }

    c.fillStyle = '#F4F1E8'; c.font = '900 104px "Avenir Next", Arial'; c.textAlign = 'center';
    c.fillText('T1', 256, 468);
    if (f.glow > 0.05) {
      g.fillStyle = `rgba(255,196,0,${(0.32 * f.glow).toFixed(3)})`;
      g.font = '900 104px "Avenir Next", Arial'; g.textAlign = 'center';
      g.fillText('T1', 256, 468);
    }
    face.tex.needsUpdate = true;
    faceGlow.tex.needsUpdate = true;
  }

  function apply(p) {
    root.visible = p.visible !== false;
    if (!root.visible) return;
    root.position.set(p.pos[0], p.pos[1], p.pos[2]);
    root.rotation.set(0, p.ry || 0, p.tilt || 0);
    const sq = p.sq || 1;
    rig.position.y = p.bob || 0;
    rig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    rig.rotation.x = p.lean || 0;
    const armP = p.arms || [{ side: 0.22, fwd: 0, el: 0.2 }, { side: 0.22, fwd: 0, el: 0.2 }];
    const legP = p.legs || [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }];
    arms.forEach((a, i) => {
      const q = armP[i] || armP[0];
      a.sh.rotation.set(-(q.fwd || 0), 0, a.s * (q.side ?? 0.22), 'XYZ');
      a.el.rotation.set(-(q.el || 0), 0, 0);
    });
    legs.forEach((l, i) => {
      const q = legP[i] || legP[0];
      l.hip.rotation.x = -(q.hip || 0);
      l.knee.rotation.x = q.knee || 0;
    });
    const glow = p.glow || 0;
    drawFace({ expr: p.expr || 'neutral', look: p.look || [0, 0], mouth: p.mouth || 0, blink: p.blink || 0, glow });
    faceMat.emissiveIntensity = 1.6 * glow;
    M.yellow.emissiveIntensity = M.yellowLo.emissiveIntensity = 0.45 * glow;
    light.intensity = 0.08 * glow;
    const tkVal = p.ticks || 0;
    ticks.forEach(tk => { tk.visible = tkVal > 0.05; tk.scale.setScalar(0.65 + 0.55 * tkVal); });
  }

  return { root, rig, apply };
}

// ============================================================================
// C1 — THE CAPACITOR (3D Inked Electrolytic Cylinder matching Design Sheet)
// ============================================================================
export function createC1(parent) {
  const outlineMat = makeOutlineMat(0.78);
  const bodyTex = canvasTex(512, 512);
  const bodyGlow = canvasTex(512, 512);
  const M = {
    body: new THREE.MeshStandardMaterial({
      map: bodyTex.tex, roughness: 0.34, metalness: 0.22,
      emissive: '#ffffff', emissiveMap: bodyGlow.tex, emissiveIntensity: 0.9,
    }),
    metal: new THREE.MeshStandardMaterial({ color: '#C8CCD2', roughness: 0.28, metalness: 0.78 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2D3139', roughness: 0.55, metalness: 0.15 }),
  };

  const root = new THREE.Group();
  root.scale.setScalar(mm * 1.48);
  parent.add(root);
  const rig = new THREE.Group();
  root.add(rig);

  // Cylinder body (radius 15.5, height 36)
  const cyl = ink(new THREE.Mesh(new THREE.CylinderGeometry(15.5, 15.5, 36, 36, 1, false), M.body), outlineMat);
  cyl.position.y = 40;
  // Rotate so UV 0.5 faces +Z (CylinderGeometry u=0.5 is at -Z when ry=0, so ry=Math.PI faces +Z)
  cyl.rotation.y = Math.PI;
  rig.add(cyl);

  // Top aluminum vent plate with X score
  const topVent = ink(new THREE.Mesh(new THREE.CylinderGeometry(14.8, 15.3, 3.2, 32), M.metal), outlineMat);
  topVent.position.y = 58.6;
  rig.add(topVent);
  const xMat = new THREE.MeshStandardMaterial({ color: '#555d68', roughness: 0.4, metalness: 0.6 });
  for (const ang of [Math.PI / 4, -Math.PI / 4]) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(20, 0.8, 1.4), xMat);
    groove.position.y = 60.2; groove.rotation.y = ang;
    rig.add(groove);
  }

  // Bottom rubber insulating collar
  const collar = ink(new THREE.Mesh(new THREE.CylinderGeometry(15.8, 15.2, 4.2, 32), M.dark), outlineMat);
  collar.position.y = 22.5;
  rig.add(collar);

  const limb = (r, len, mat) => { const m = ink(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat), outlineMat); m.position.y = -len / 2; return m; };
  const joint = (r, mat) => ink(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat), outlineMat);

  const legs = [], arms = [];
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(s * 6.8, 21, 0); rig.add(hip);
    hip.add(limb(2.3, 9, M.metal));
    const knee = new THREE.Group(); knee.position.y = -9; hip.add(knee); knee.add(joint(2.3, M.metal));
    knee.add(limb(2.3, 8.5, M.metal));
    const boot = ink(new THREE.Mesh(new RoundedBoxGeometry(9.2, 6.2, 12, 3, 2.2), M.dark), outlineMat);
    boot.position.set(0, -10.5, 2); knee.add(boot);
    legs.push({ hip, knee, s });

    const sh = new THREE.Group(); sh.position.set(s * 16, 43, 0); rig.add(sh); sh.add(joint(2.2, M.metal));
    sh.add(limb(1.9, 8.5, M.metal));
    const el = new THREE.Group(); el.position.y = -8.5; sh.add(el); el.add(joint(1.9, M.metal)); el.add(limb(1.9, 7.5, M.metal));
    const gl = ink(new THREE.Mesh(new THREE.SphereGeometry(4.4, 16, 12), M.metal), outlineMat);
    gl.position.y = -9.5; el.add(gl);
    arms.push({ sh, el, s });
  }

  const light = new THREE.PointLight('#47D7FF', 0, 0.55, 2);
  light.position.set(0, 42, 24);
  rig.add(light);

  function drawBody(f) {
    const c = bodyTex.ctx, g = bodyGlow.ctx;
    const ch = f.charge ?? 0.85;
    c.fillStyle = ch < 0.15 ? '#6A7B96' : '#2F6FED';
    c.fillRect(0, 0, 512, 512);
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);

    // Polarity stripe on left of front face (front is around x=256)
    c.fillStyle = '#5B9BFF'; c.fillRect(142, 20, 26, 472);
    c.fillStyle = '#FFFFFF'; c.fillRect(149, 44, 12, 424);

    // Vertical 5-segment charge meter on right flank of front face
    const mx = 342, my = 128, mw = 34, mh = 186;
    c.fillStyle = '#151820'; c.fillRect(mx, my, mw, mh);
    for (let i = 0; i < 5; i++) {
      const lit = ch >= (i + 0.15) / 5;
      const sy = my + mh - 32 - i * 34;
      c.fillStyle = lit ? '#47D7FF' : '#242d3a';
      c.fillRect(mx + 5, sy, mw - 10, 24);
      if (lit) {
        g.fillStyle = '#47D7FF';
        g.fillRect(mx + 5, sy, mw - 10, 24);
      }
    }

    // Face centered at x=252
    const E = [[218, 196], [290, 196]];
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (f.blink > 0.7) {
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 10;
      for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 20, y + 4); c.quadraticCurveTo(x, y + 16, x + 20, y + 4); c.stroke(); }
    } else if (f.expr === 'laughing') {
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 11;
      for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 20, y + 10); c.quadraticCurveTo(x, y - 22, x + 20, y + 10); c.stroke(); }
    } else {
      for (const [x, y] of E) {
        c.fillStyle = '#FFFFFF'; c.strokeStyle = INK_HEX; c.lineWidth = 6;
        c.beginPath(); c.ellipse(x, y, 24, 28, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = INK_HEX;
        c.beginPath(); c.arc(x + f.look[0] * 8, y + 2 + f.look[1] * 8, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(x + f.look[0] * 8 + 4, y - 2 + f.look[1] * 8, 3.5, 0, Math.PI * 2); c.fill();
      }
      c.strokeStyle = INK_HEX; c.lineWidth = 9;
      for (const [i, [x, y]] of E.entries()) {
        const s = i === 0 ? 1 : -1;
        let tilt = 0;
        if (f.expr === 'determined' || f.expr === 'skeptical') tilt = 0.45;
        else if (f.expr === 'alarmed') tilt = -0.5;
        c.beginPath();
        c.moveTo(x - s * 22, y - 36 - tilt * 14);
        c.lineTo(x + s * 18, y - 32 + tilt * 12);
        c.stroke();
      }
    }

    // Mouth
    const bx = 254, by = 266;
    const mOpen = f.mouth || 0;
    if (mOpen >= 2 || f.expr === 'laughing') {
      c.fillStyle = '#7a1e26'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(bx, by + 2, 22, mOpen >= 3 || f.expr === 'laughing' ? 18 : 12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (mOpen === 1) {
      c.fillStyle = '#7a1e26'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(bx, by, 14, 8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (f.expr === 'alarmed') {
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(bx - 20, by + 10); c.quadraticCurveTo(bx, by - 8, bx + 20, by + 10); c.stroke();
    } else {
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(bx - 22, by - 2); c.quadraticCurveTo(bx, by + 18, bx + 22, by - 2); c.stroke();
    }

    c.fillStyle = '#FFFFFF'; c.font = '900 48px "Avenir Next", Arial'; c.textAlign = 'center';
    c.fillText('C1', 254, 412);
    bodyTex.tex.needsUpdate = true;
    bodyGlow.tex.needsUpdate = true;
  }

  function apply(p) {
    root.visible = p.visible !== false;
    if (!root.visible) return;
    root.position.set(p.pos[0], p.pos[1], p.pos[2]);
    root.rotation.set(0, p.ry || 0, p.tilt || 0);
    const sq = p.sq || 1;
    rig.position.y = p.bob || 0;
    rig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    rig.rotation.x = p.lean || 0;
    const armP = p.arms || [{ side: 0.25, fwd: 0, el: 0.2 }, { side: 0.25, fwd: 0, el: 0.2 }];
    const legP = p.legs || [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }];
    arms.forEach((a, i) => {
      const q = armP[i] || armP[0];
      a.sh.rotation.set(-(q.fwd || 0), 0, a.s * (q.side ?? 0.25), 'XYZ');
      a.el.rotation.set(-(q.el || 0), 0, 0);
    });
    legs.forEach((l, i) => {
      const q = legP[i] || legP[0];
      l.hip.rotation.x = -(q.hip || 0);
      l.knee.rotation.x = q.knee || 0;
    });
    const charge = p.charge ?? 0.85;
    drawBody({ expr: p.expr || 'cheerful', look: p.look || [0, 0], mouth: p.mouth || 0, blink: p.blink || 0, charge });
    light.intensity = (p.dischargeGlow || 0) * 0.45 + charge * 0.04;
  }

  return { root, rig, apply };
}

// ============================================================================
// R1 — THE RESISTOR (3D Inked Axial Ceramic Resistor with Color Bands + Scanner)
// ============================================================================
export function createR1(parent) {
  const outlineMat = makeOutlineMat(0.75);
  const bodyTex = canvasTex(512, 512);
  const M = {
    body: new THREE.MeshStandardMaterial({ map: bodyTex.tex, roughness: 0.38, metalness: 0.08 }),
    metal: new THREE.MeshStandardMaterial({ color: '#C8CCD2', roughness: 0.26, metalness: 0.82 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2D3139', roughness: 0.5, metalness: 0.2 }),
    scan: new THREE.MeshBasicMaterial({ color: '#38F2FF', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }),
  };

  const root = new THREE.Group();
  root.scale.setScalar(mm * 1.48);
  parent.add(root);
  const rig = new THREE.Group();
  root.add(rig);

  // Peanut-profile ceramic resistor body (LatheGeometry)
  const pts = [
    new THREE.Vector2(0.01, -19),
    new THREE.Vector2(13.5, -19),
    new THREE.Vector2(15.2, -15),
    new THREE.Vector2(15.0, -9),
    new THREE.Vector2(13.2, -3),
    new THREE.Vector2(13.2, 3),
    new THREE.Vector2(15.0, 9),
    new THREE.Vector2(15.2, 15),
    new THREE.Vector2(13.5, 19),
    new THREE.Vector2(0.01, 19),
  ];
  const lathe = ink(new THREE.Mesh(new THREE.LatheGeometry(pts, 36), M.body), outlineMat);
  lathe.position.y = 41;
  lathe.rotation.y = Math.PI;
  rig.add(lathe);

  // Top metallic end cap + neat vertical axial wire curl
  const capTop = ink(new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11.5, 3.5, 24), M.metal), outlineMat);
  capTop.position.y = 61;
  rig.add(capTop);
  const antenna = ink(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 9, 12), M.metal), outlineMat);
  antenna.position.y = 66.5;
  rig.add(antenna);
  const tip = ink(new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), M.metal), outlineMat);
  tip.position.y = 71;
  rig.add(tip);

  const limb = (r, len, mat) => { const m = ink(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat), outlineMat); m.position.y = -len / 2; return m; };
  const joint = (r, mat) => ink(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat), outlineMat);

  const legs = [], arms = [];
  let scanCone = null, scanLight = null;
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(s * 6.5, 22, 0); rig.add(hip);
    hip.add(limb(2.1, 9.5, M.metal));
    const knee = new THREE.Group(); knee.position.y = -9.5; hip.add(knee); knee.add(joint(2.1, M.metal));
    knee.add(limb(2.1, 9.0, M.metal));
    const boot = ink(new THREE.Mesh(new RoundedBoxGeometry(9.0, 6.0, 12.2, 3, 2.2), M.dark), outlineMat);
    boot.position.set(0, -10.8, 2); knee.add(boot);
    legs.push({ hip, knee, s });

    const sh = new THREE.Group(); sh.position.set(s * 14.5, 43, 0); rig.add(sh); sh.add(joint(2.1, M.metal));
    sh.add(limb(1.8, 8.8, M.metal));
    const el = new THREE.Group(); el.position.y = -8.8; sh.add(el); el.add(joint(1.8, M.metal)); el.add(limb(1.8, 7.8, M.metal));
    const gl = ink(new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12), M.dark), outlineMat);
    gl.position.y = -9.6; el.add(gl);

    // Attach cyan scanner gadget to right hand (s === 1)
    if (s === 1) {
      const scGroup = new THREE.Group();
      scGroup.position.set(0, -11, 4);
      const scBody = new THREE.Mesh(new RoundedBoxGeometry(5, 3.5, 8, 2, 1), M.dark);
      scGroup.add(scBody);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.2, 12), new THREE.MeshBasicMaterial({ color: '#38F2FF' }));
      lens.rotation.x = Math.PI / 2; lens.position.z = 4.2;
      scGroup.add(lens);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(16, 48, 20, 1, true), M.scan);
      cone.rotation.x = -Math.PI / 2; cone.position.z = 28;
      scGroup.add(cone);
      const sl = new THREE.PointLight('#38F2FF', 0, 0.45, 2);
      sl.position.z = 16;
      scGroup.add(sl);
      scGroup.visible = false;
      el.add(scGroup);
      scanCone = scGroup;
      scanLight = sl;
    }
    arms.push({ sh, el, s });
  }

  function drawBody(f) {
    const c = bodyTex.ctx;
    // Warm tan ceramic base
    c.fillStyle = '#DFC092';
    c.fillRect(0, 0, 512, 512);
    // 4 resistor color bands (1k Ohm 5%: Brown, Black, Red, Gold)
    c.fillStyle = '#6E3B1E'; c.fillRect(0, 68, 512, 34);
    c.fillStyle = '#1B1F26'; c.fillRect(0, 118, 512, 26);
    c.fillStyle = '#D93829'; c.fillRect(0, 356, 512, 28);
    c.fillStyle = '#E5B53B'; c.fillRect(0, 410, 512, 26);

    // Face in the clean middle ceramic band (y=155..340, centered around x=256)
    const E = [[218, 218], [294, 218]];
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (f.blink > 0.7) {
      c.strokeStyle = INK_HEX; c.lineWidth = 9;
      for (const [x, y] of E) { c.beginPath(); c.moveTo(x - 20, y + 4); c.lineTo(x + 20, y + 4); c.stroke(); }
    } else {
      for (const [i, [x, y]] of E.entries()) {
        c.fillStyle = '#FFFFFF'; c.strokeStyle = INK_HEX; c.lineWidth = 5;
        c.beginPath(); c.ellipse(x, y, 22, 24, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = INK_HEX;
        c.beginPath(); c.arc(x + f.look[0] * 8, y + 3 + f.look[1] * 6, 9.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(x + f.look[0] * 8 + 3, y - 1 + f.look[1] * 6, 3, 0, Math.PI * 2); c.fill();

        // Calm half-lidded intellectual eyelid (except when surprised/eureka)
        if (f.expr !== 'eureka') {
          c.fillStyle = '#DFC092';
          c.fillRect(x - 25, y - 28, 50, f.expr === 'sarcastic' && i === 1 ? 10 : 18);
          c.strokeStyle = INK_HEX; c.lineWidth = 6;
          c.beginPath();
          const lidY = y - (f.expr === 'sarcastic' && i === 1 ? 16 : 9);
          c.moveTo(x - 24, lidY); c.lineTo(x + 24, lidY);
          c.stroke();
        }
      }
      // Eyebrows
      c.strokeStyle = INK_HEX; c.lineWidth = 7;
      c.beginPath(); c.moveTo(194, 184); c.lineTo(238, 186); c.stroke();
      c.beginPath(); c.moveTo(272, f.expr === 'sarcastic' ? 176 : 186); c.lineTo(318, f.expr === 'sarcastic' ? 182 : 184); c.stroke();
    }

    // Mouth
    const mx = 256, my = 278;
    const mOpen = f.mouth || 0;
    if (mOpen >= 2) {
      c.fillStyle = '#5c1c22'; c.strokeStyle = INK_HEX; c.lineWidth = 5;
      c.beginPath(); c.ellipse(mx, my, 18, mOpen >= 3 ? 13 : 9, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (mOpen === 1) {
      c.fillStyle = '#5c1c22'; c.strokeStyle = INK_HEX; c.lineWidth = 4;
      c.beginPath(); c.ellipse(mx, my, 12, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (f.expr === 'smile') {
      c.strokeStyle = INK_HEX; c.lineWidth = 7;
      c.beginPath(); c.moveTo(mx - 20, my - 2); c.quadraticCurveTo(mx, my + 14, mx + 20, my - 2); c.stroke();
    } else if (f.expr === 'sarcastic') {
      c.strokeStyle = INK_HEX; c.lineWidth = 7;
      c.beginPath(); c.moveTo(mx - 18, my + 4); c.quadraticCurveTo(mx + 6, my + 4, mx + 22, my - 6); c.stroke();
    } else {
      c.strokeStyle = INK_HEX; c.lineWidth = 7;
      c.beginPath(); c.moveTo(mx - 18, my + 2); c.lineTo(mx + 18, my + 2); c.stroke();
    }

    c.fillStyle = INK_HEX; c.font = '900 38px "Avenir Next", Arial'; c.textAlign = 'center';
    c.fillText('R1', 256, 336);
    bodyTex.tex.needsUpdate = true;
  }

  function apply(p) {
    root.visible = p.visible !== false;
    if (!root.visible) return;
    root.position.set(p.pos[0], p.pos[1], p.pos[2]);
    root.rotation.set(0, p.ry || 0, p.tilt || 0);
    const sq = p.sq || 1;
    rig.position.y = p.bob || 0;
    rig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    rig.rotation.x = p.lean || 0;
    const armP = p.arms || [{ side: 0.2, fwd: 0, el: 0.2 }, { side: 0.2, fwd: 0, el: 0.2 }];
    const legP = p.legs || [{ hip: 0, knee: 0 }, { hip: 0, knee: 0 }];
    arms.forEach((a, i) => {
      const q = armP[i] || armP[0];
      a.sh.rotation.set(-(q.fwd || 0), 0, a.s * (q.side ?? 0.2), 'XYZ');
      a.el.rotation.set(-(q.el || 0), 0, 0);
    });
    legs.forEach((l, i) => {
      const q = legP[i] || legP[0];
      l.hip.rotation.x = -(q.hip || 0);
      l.knee.rotation.x = q.knee || 0;
    });
    drawBody({ expr: p.expr || 'calm', look: p.look || [0, 0], mouth: p.mouth || 0, blink: p.blink || 0 });
    if (scanCone) {
      scanCone.visible = !!p.scanning;
      scanLight.intensity = p.scanning ? 0.35 : 0;
    }
  }

  return { root, rig, apply };
}

// ============================================================================
// CPU — THE CENTRAL CONTROLLER (Monolithic Tower + Giant Animated LED Face)
// ============================================================================
export function createCPU(parent) {
  const screen = canvasTex(1024, 640);
  const g = new THREE.Group();
  parent.add(g);

  const obsidian = new THREE.MeshStandardMaterial({ color: '#141c2b', metalness: 0.72, roughness: 0.28 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#1b2b44', metalness: 0.85, roughness: 0.2, emissive: '#00d8ff', emissiveIntensity: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ffcb52', metalness: 0.95, roughness: 0.22 });

  // Tiered plinth
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.22, 1.45, 3, 0.03), obsidian);
  base.position.y = 0.11; base.castShadow = base.receiveShadow = true; g.add(base);

  // Gold processor pins flanking the plinth
  const pinGeo = new THREE.BoxGeometry(0.035, 0.10, 0.12);
  for (let i = -7; i <= 7; i++) {
    for (const sz of [-1, 1]) {
      const pin = new THREE.Mesh(pinGeo, goldMat);
      pin.position.set(i * 0.105, 0.05, sz * 0.76);
      g.add(pin);
    }
  }

  // Main monolith body
  const tower = new THREE.Mesh(new RoundedBoxGeometry(1.48, 1.55, 1.05, 4, 0.04), obsidian);
  tower.position.y = 0.99; tower.castShadow = tower.receiveShadow = true; g.add(tower);

  // Glowing accent rails
  for (const sx of [-0.745, 0.745]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.44, 0.12), trimMat);
    rail.position.set(sx, 0.99, 0.44); g.add(rail);
  }

  // Screen bezel + giant LED face
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.30, 0.84, 0.06, 3, 0.02), new THREE.MeshStandardMaterial({ color: '#0c111a', metalness: 0.8, roughness: 0.3 }));
  bezel.position.set(0, 1.06, 0.52); g.add(bezel);

  const scrMat = new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.76), scrMat);
  scr.position.set(0, 1.06, 0.555); g.add(scr);

  // Rotating holographic rings above CPU crown
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.012, 12, 64), new THREE.MeshBasicMaterial({ color: '#2ae8ff', transparent: true, opacity: 0.75 }));
  ring1.rotation.x = Math.PI / 2; ring1.position.y = 1.92; g.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.008, 10, 48), new THREE.MeshBasicMaterial({ color: '#42ffb0', transparent: true, opacity: 0.65 }));
  ring2.rotation.x = Math.PI / 2; ring2.position.y = 2.02; g.add(ring2);

  const screenLight = new THREE.PointLight('#2ae8ff', 1.6, 5.0, 2);
  screenLight.position.set(0, 1.05, 1.05);
  g.add(screenLight);

  function update(t, mode = 'normal', mouth = 0) {
    const c = screen.ctx;
    const W = 1024, H = 640;
    const isErr = mode === 'error' || mode === 'frozen';
    const col = isErr ? '#FF384B' : (mode === 'restored' ? '#36FFB0' : '#32E8FF');
    trimMat.emissive.set(col);
    screenLight.color.set(col);
    ring1.material.color.set(col);
    ring1.rotation.z = mode === 'frozen' ? 0.4 : t * 0.45;
    ring2.rotation.z = mode === 'frozen' ? -0.2 : -t * 0.7;

    // Background scanline grid
    c.fillStyle = isErr ? '#1d070c' : '#06121f';
    c.fillRect(0, 0, W, H);
    c.fillStyle = isErr ? 'rgba(255,50,70,0.08)' : 'rgba(50,232,255,0.06)';
    for (let y = 0; y < H; y += 8) c.fillRect(0, y, W, 2);

    // Header bar
    c.fillStyle = col;
    c.font = '800 32px "Avenir Next", Menlo, monospace';
    c.textAlign = 'left';
    const header = isErr ? 'CPU CORE // CRITICAL FAULT' : (mode === 'restored' ? 'CPU CORE // SYSTEM RESTORED' : 'CPU CORE // CENTRAL CONTROLLER');
    c.fillText(header, 42, 62);
    c.textAlign = 'right';
    c.fillText(isErr ? 'ERR 0x00F4' : '99.98% SYNC', W - 42, 62);
    c.fillRect(42, 78, W - 84, 3);

    // Digital eyes
    const glitchX = mode === 'error' ? Math.sin(t * 95) * 18 : 0;
    const ey = 265;
    c.fillStyle = col;
    if (mode === 'deadpan') {
      // Half-lidded dry sarcastic eyes
      for (const ex of [330, 694]) {
        c.fillRect(ex - 92, ey - 14, 184, 52);
        c.fillStyle = '#06121f';
        c.fillRect(ex - 96, ey - 20, 192, 20);
        c.fillStyle = col;
      }
    } else if (isErr) {
      // X-shaped / jagged error eyes
      c.strokeStyle = col; c.lineWidth = 22;
      for (const ex of [330 + glitchX, 694 - glitchX * 0.6]) {
        c.beginPath(); c.moveTo(ex - 65, ey - 48); c.lineTo(ex + 65, ey + 48); c.stroke();
        c.beginPath(); c.moveTo(ex + 65, ey - 48); c.lineTo(ex - 65, ey + 48); c.stroke();
      }
    } else {
      // Sleek futuristic rectangular glowing eyes
      for (const ex of [330, 694]) {
        c.beginPath(); c.roundRect(ex - 86, ey - 48, 172, 92, 22); c.fill();
        c.fillStyle = '#d8fbff';
        c.beginPath(); c.roundRect(ex - 54, ey - 24, 108, 42, 12); c.fill();
        c.fillStyle = col;
      }
    }

    // Equalizer / digital mouth bar
    const my = 445;
    const bars = 11;
    const amp = mode === 'frozen' ? 0.15 : (mouth > 0 ? 0.35 + mouth * 0.28 : 0.12);
    for (let i = 0; i < bars; i++) {
      const dist = Math.abs(i - 5) / 5;
      const h = (14 + 78 * amp * (1 - dist * 0.65) * (0.65 + 0.35 * Math.sin(t * 28 + i * 1.3)));
      const bx = 512 + (i - 5) * 40 - 13;
      c.fillStyle = col;
      c.beginPath(); c.roundRect(bx, my - h / 2, 26, h, 6); c.fill();
    }

    // Banner text on error / restored
    if (isErr) {
      c.fillStyle = 'rgba(255,35,55,0.22)';
      c.fillRect(64, 515, W - 128, 84);
      c.strokeStyle = '#FF384B'; c.lineWidth = 4;
      c.strokeRect(64, 515, W - 128, 84);
      c.fillStyle = '#FFFFFF'; c.font = '900 40px "Avenir Next", Arial'; c.textAlign = 'center';
      c.fillText('SYSTEM ERROR — SIGNAL FAILURE', W / 2, 570);
      // Random glitch bars
      if (mode === 'error') {
        const idx = Math.floor(t * 24);
        c.fillStyle = 'rgba(255,80,100,0.45)';
        c.fillRect(0, (idx * 97) % H, W, 16);
        c.fillStyle = 'rgba(80,240,255,0.35)';
        c.fillRect(0, (idx * 173 + 120) % H, W, 10);
      }
    } else if (mode === 'restored') {
      c.fillStyle = '#36FFB0'; c.font = '900 38px "Avenir Next", Arial'; c.textAlign = 'center';
      c.fillText('ALL OPERATIONS NORMAL', W / 2, 574);
    }

    screen.tex.needsUpdate = true;
  }

  return { group: g, update, light: screenLight };
}
