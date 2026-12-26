// Scene 05 Technical 3D N-Channel Enhancement-Mode MOSFET Cutaway + Side-by-Side Demo
// Shows GATE, SOURCE, DRAIN terminals and compares LOW V_GS (OFF / Blocked) vs SUFFICIENT V_GS (ON / Flowing)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex } from './characters.js';

function makeLabelSprite(text, subtext, accent = '#32E8FF', w = 420, h = 140) {
  const { ctx, tex } = canvasTex(w, h);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(8, 16, 30, 0.88)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 48px "Avenir Next", Arial';
  ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, subtext ? 68 : 84);
  if (subtext) {
    ctx.fillStyle = accent;
    ctx.font = '700 26px "Avenir Next", Arial';
    ctx.fillText(subtext, w / 2, 108);
  }
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(w / 520, h / 520, 1);
  return sp;
}

function buildMosfetUnit(isOn, labelTitle, labelSub) {
  const g = new THREE.Group();

  // P-type silicon substrate
  const subMat = new THREE.MeshStandardMaterial({ color: '#1b283b', roughness: 0.45, metalness: 0.35 });
  const substrate = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.50, 0.72, 3, 0.03), subMat);
  substrate.position.y = 0.25;
  g.add(substrate);

  // N+ Source & Drain wells embedded at top corners of substrate
  const wellMat = new THREE.MeshStandardMaterial({ color: '#2b5e8f', roughness: 0.32, metalness: 0.4, emissive: '#10345c', emissiveIntensity: 0.45 });
  const srcWell = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.22, 0.66, 2, 0.02), wellMat);
  srcWell.position.set(-0.50, 0.41, 0.04); g.add(srcWell);
  const drnWell = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.22, 0.66, 2, 0.02), wellMat);
  drnWell.position.set(0.50, 0.41, 0.04); g.add(drnWell);

  // Insulating Oxide layer (SiO2) under Gate
  const oxMat = new THREE.MeshStandardMaterial({ color: '#8cc9e8', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.62 });
  const oxide = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.66), oxMat);
  oxide.position.set(0, 0.535, 0.03); g.add(oxide);

  // Metallic Gate electrode + stem
  const gateMat = new THREE.MeshStandardMaterial({
    color: isOn ? '#ffd452' : '#808a99',
    metalness: 0.85, roughness: 0.25,
    emissive: isOn ? '#ffaa00' : '#ff2a3c',
    emissiveIntensity: isOn ? 0.45 : 0.15,
  });
  const gatePlate = new THREE.Mesh(new RoundedBoxGeometry(0.60, 0.09, 0.56, 2, 0.015), gateMat);
  gatePlate.position.set(0, 0.615, 0.03); g.add(gatePlate);
  const gatePost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.28, 16), gateMat);
  gatePost.position.set(0, 0.78, 0.03); g.add(gatePost);

  // Source & Drain metal contacts
  const metalMat = new THREE.MeshStandardMaterial({ color: '#d0d7e2', metalness: 0.9, roughness: 0.22 });
  for (const sx of [-0.50, 0.50]) {
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.08, 0.52, 2, 0.015), metalMat);
    pad.position.set(sx, 0.55, 0.03); g.add(pad);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 16), metalMat);
    post.position.set(sx, 0.68, 0.03); g.add(post);
  }

  // Conductive inversion channel between Source and Drain (visible/glowing only when ON)
  const chanMat = new THREE.MeshBasicMaterial({
    color: isOn ? '#38FFB0' : '#FF384B',
    transparent: true,
    opacity: isOn ? 0.88 : 0.12,
  });
  const channel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.58), chanMat);
  channel.position.set(0, 0.46, 0.05);
  g.add(channel);

  // Electron packets flowing (when ON) or blocked at source (when OFF)
  const packets = [];
  const pktGeo = new THREE.SphereGeometry(0.048, 14, 10);
  const pktMat = new THREE.MeshBasicMaterial({ color: isOn ? '#7CFFD0' : '#FF6674' });
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(pktGeo, pktMat);
    g.add(m);
    packets.push(m);
  }

  // Gate voltage pulse indicator
  const vDot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), new THREE.MeshBasicMaterial({ color: isOn ? '#FFC400' : '#FF4252' }));
  vDot.position.set(0, 0.94, 0.03);
  g.add(vDot);

  // Top header badge if provided (for side-by-side comparison)
  if (labelTitle) {
    const sp = makeLabelSprite(labelTitle, labelSub, isOn ? '#36FFB0' : '#FF4A5A', 540, 150);
    sp.position.set(0, 1.54, 0.05);
    g.add(sp);
  }

  function update(t) {
    if (isOn) {
      packets.forEach((m, i) => {
        const u = ((t * 0.95 + i / packets.length) % 1);
        m.position.set(-0.56 + u * 1.12, 0.46 + Math.sin(t * 9 + i) * 0.015, 0.22);
      });
      chanMat.opacity = 0.72 + 0.22 * Math.sin(t * 7);
      vDot.scale.setScalar(1.0 + 0.18 * Math.sin(t * 6));
    } else {
      // Blocked at the source side, bouncing impotently against the closed channel
      packets.forEach((m, i) => {
        const bounce = Math.abs(Math.sin(t * 3.8 + i * 0.9)) * 0.08;
        m.position.set(-0.52 + (i % 3) * 0.07 - bounce, 0.44 + (i > 2 ? 0.05 : -0.04), 0.22);
      });
      vDot.scale.setScalar(0.65 + 0.15 * Math.sin(t * 10));
    }
  }

  return { group: g, update };
}

export function createMosfetStage(parent) {
  const stage = new THREE.Group();
  // Placed at a clean isolated studio coordinate (y = 30) so Scene 5 cuts cleanly without city clutter
  stage.position.set(0, 30, 0);
  parent.add(stage);

  // Sleek dark holographic floor grid
  const floorTex = canvasTex(512, 512);
  const fc = floorTex.ctx;
  fc.fillStyle = '#07111e'; fc.fillRect(0, 0, 512, 512);
  fc.strokeStyle = 'rgba(50, 220, 255, 0.18)'; fc.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    fc.beginPath(); fc.moveTo(i, 0); fc.lineTo(i, 512); fc.stroke();
    fc.beginPath(); fc.moveTo(0, i); fc.lineTo(512, i); fc.stroke();
  }
  floorTex.tex.wrapS = floorTex.tex.wrapT = THREE.RepeatWrapping;
  floorTex.tex.repeat.set(6, 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ map: floorTex.tex, roughness: 0.4, metalness: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  stage.add(floor);

  // Studio lights dedicated to the technical stage
  const key = new THREE.DirectionalLight('#d8f4ff', 1.8);
  key.position.set(2, 5, 4); stage.add(key);
  const rim = new THREE.PointLight('#2ae8ff', 2.2, 8, 2);
  rim.position.set(-2.5, 2.5, -2); stage.add(rim);

  // Part A: Single large N-channel MOSFET cutaway with GATE / SOURCE / DRAIN labels
  const singleGroup = new THREE.Group();
  stage.add(singleGroup);
  const heroUnit = buildMosfetUnit(false, null, null);
  heroUnit.group.scale.setScalar(1.25);
  singleGroup.add(heroUnit.group);

  const lblTitle = makeLabelSprite('N-CHANNEL MOSFET', 'LOW GATE VOLTAGE (OFF)', '#FF4A5A', 540, 145);
  lblTitle.position.set(0, 1.72, 0.15); singleGroup.add(lblTitle);
  const lblGate = makeLabelSprite('GATE', 'Control Input', '#FFC400', 340, 118);
  lblGate.position.set(0, 1.32, 0.15); singleGroup.add(lblGate);
  const lblSrc = makeLabelSprite('SOURCE', 'Current In', '#56D4FF', 340, 118);
  lblSrc.position.set(-1.14, 0.88, 0.15); singleGroup.add(lblSrc);
  const lblDrn = makeLabelSprite('DRAIN', 'Current Out', '#56D4FF', 340, 118);
  lblDrn.position.set(1.14, 0.88, 0.15); singleGroup.add(lblDrn);

  // Part B: Side-by-side comparison (LEFT: OFF / BLOCKED, RIGHT: ON / FLOWING)
  const splitGroup = new THREE.Group();
  stage.add(splitGroup);
  const leftOff = buildMosfetUnit(false, 'LOW GATE VOLTAGE', 'TRANSISTOR OFF — BLOCKED');
  leftOff.group.position.set(-1.18, 0.05, 0);
  splitGroup.add(leftOff.group);

  const rightOn = buildMosfetUnit(true, 'SUFFICIENT VOLTAGE', 'TRANSISTOR ON — CURRENT FLOWS');
  rightOn.group.position.set(1.18, 0.05, 0);
  splitGroup.add(rightOn.group);

  // Vertical glowing divider bar
  const div = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.9, 0.025), new THREE.MeshBasicMaterial({ color: '#32E8FF', transparent: true, opacity: 0.45 }));
  div.position.set(0, 0.95, 0);
  splitGroup.add(div);

  function update(t, mode) {
    // mode: 'hidden' | 'single' | 'split'
    stage.visible = mode !== 'hidden';
    if (!stage.visible) return;
    singleGroup.visible = mode === 'single';
    splitGroup.visible = mode === 'split';
    if (mode === 'single') {
      heroUnit.update(t);
      heroUnit.group.rotation.y = Math.sin(t * 0.45) * 0.14;
    } else if (mode === 'split') {
      leftOff.update(t);
      rightOn.update(t);
    }
  }

  return { stage, update };
}
