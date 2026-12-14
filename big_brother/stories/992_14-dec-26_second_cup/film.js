import * as THREE from 'three';

const width = 1080;
const height = 1920;
const aspect = width / height;
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas: stage, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(width, height, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;

const timeline = await fetch('./timeline.json').then((response) => response.json());
const loader = new THREE.TextureLoader();
const assets = await Promise.all(['table', 'kitchen', 'rafi-waiting', 'rafi-relief'].map(async (name) => {
  const texture = await loader.loadAsync(`./assets/${name}.png`);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return texture;
}));
const [table, kitchen, waiting, relief] = assets;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#161a21');
const camera = new THREE.PerspectiveCamera(26, aspect, 0.04, 20);
const insert = new THREE.Group();
const reaction = new THREE.Group();
scene.add(insert, reaction);

function heightAt(z) {
  return 2 * (2.1 - z) * Math.tan(THREE.MathUtils.degToRad(13));
}

function card(group, material, z, screenWidth, screenHeight, x, y) {
  const visibleHeight = heightAt(z);
  const visibleWidth = visibleHeight * aspect;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(visibleWidth * screenWidth, visibleHeight * screenHeight), material);
  mesh.position.set((x - 0.5) * visibleWidth, (0.5 - y) * visibleHeight, z);
  group.add(mesh);
  return mesh;
}

function plate(group, texture, z, material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })) {
  const imageAspect = texture.image.width / texture.image.height;
  const relativeAspect = imageAspect / aspect;
  const overscan = 1.07;
  const screenWidth = overscan * Math.max(relativeAspect, 1);
  const screenHeight = overscan * Math.max(1 / relativeAspect, 1);
  card(group, material, z, screenWidth, screenHeight, 0.5, 0.5);
}

function canvasLayer(group, z, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 540;
  canvas.height = 960;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
  });
  card(group, material, z, scale, scale, 0.5, 0.5);
  return { context, texture, width: canvas.width, height: canvas.height };
}

plate(insert, table, -0.06);
const steam = canvasLayer(insert, -0.058, 1.07);
const hallway = new THREE.ShaderMaterial({
  uniforms: { room: { value: kitchen }, open: { value: 0 } },
  vertexShader: `
    varying vec2 imageUv;
    void main() {
      imageUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D room;
    uniform float open;
    varying vec2 imageUv;
    void main() {
      vec2 uv = imageUv;
      float edge = 0.891;
      float top = 0.874 + 0.19 * (uv.x - edge);
      float base = 0.111 - 0.19 * (uv.x - edge);
      float heightMask = smoothstep(base, base + 0.008, uv.y)
        * (1.0 - smoothstep(top - 0.008, top, uv.y));
      float travel = open * 0.050 * heightMask;
      vec4 color = texture2D(room, uv);
      if (uv.x > edge) {
        float inner = uv.x - edge;
        vec4 door = texture2D(room, vec2(max(edge + 0.001, uv.x - travel), uv.y));
        float gradient = 0.75 + 0.25 * smoothstep(0.09, 0.82, uv.y);
        vec3 corridor = vec3(0.87, 0.48, 0.17) * gradient;
        color = mix(vec4(corridor, 1.0), door, smoothstep(travel - 0.0015, travel + 0.0015, inner));
      }
      gl_FragColor = color;
      #include <colorspace_fragment>
    }
  `,
});
plate(reaction, kitchen, -0.39, hallway);
const roomLight = canvasLayer(reaction, -0.25);

const actorMaterial = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {
    poseA: { value: waiting },
    poseB: { value: relief },
    transition: { value: 0 },
    warmth: { value: 0 },
  },
  vertexShader: `
    varying vec2 imageUv;
    void main() {
      imageUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D poseA;
    uniform sampler2D poseB;
    uniform float transition;
    uniform float warmth;
    varying vec2 imageUv;
    void main() {
      vec4 a = texture2D(poseA, imageUv);
      vec4 b = texture2D(poseB, imageUv);
      vec4 color = mix(vec4(a.rgb * a.a, a.a), vec4(b.rgb * b.a, b.a), transition);
      if (color.a < 0.015) discard;
      color.rgb /= color.a;
      float rim = smoothstep(0.28, 0.8, imageUv.x);
      color.rgb *= vec3(0.91, 0.92, 0.98) + warmth * rim * vec3(0.21, 0.10, 0.01);
      gl_FragColor = color;
      #include <colorspace_fragment>
    }
  `,
});
const actorHeight = 0.80;
const actorAspect = waiting.image.width / waiting.image.height;
const actor = card(reaction, actorMaterial, 0.14, actorHeight * actorAspect / aspect, actorHeight, 0.33, 0.660);
const actorBaseline = actor.position.y;
const actorStartX = actor.position.x;

function smooth(value) {
  const clamped = THREE.MathUtils.clamp(value, 0, 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function drawSteam(time) {
  const { context, width: w, height: h } = steam;
  context.clearRect(0, 0, w, h);

  const wake = 0.86 + 0.14 * smooth(time / 0.22);
  const screen = [[614, 841], [833, 883], [681, 1252], [433, 1195]];
  const onScreen = (u, v) => {
    const top = screen[0].map((point, index) => THREE.MathUtils.lerp(point, screen[1][index], u));
    const bottom = screen[3].map((point, index) => THREE.MathUtils.lerp(point, screen[2][index], u));
    return [
      THREE.MathUtils.lerp(top[0], bottom[0], v) * w / 941,
      THREE.MathUtils.lerp(top[1], bottom[1], v) * h / 1672,
    ];
  };
  const screenShape = (corners, fill) => {
    context.beginPath();
    for (const [u, v] of corners) context.lineTo(...onScreen(u, v));
    context.closePath();
    context.fillStyle = fill;
    context.fill();
  };
  const glow = context.createLinearGradient(...onScreen(0.48, 0.12), ...onScreen(0.5, 1));
  glow.addColorStop(0, `rgba(85,139,170,${wake * 0.78})`);
  glow.addColorStop(1, `rgba(26,46,70,${wake * 0.91})`);
  screenShape([[0.04, 0.015], [0.95, 0.02], [0.96, 0.96], [0.89, 0.986], [0.04, 0.986], [0.01, 0.94], [0.01, 0.055]], glow);
  const notice = wake * smooth(time / 0.16);
  screenShape([[0.08, 0.23], [0.91, 0.23], [0.91, 0.46], [0.08, 0.46]], `rgba(188,218,231,${notice * 0.64})`);
  screenShape([[0.17, 0.298], [0.31, 0.298], [0.31, 0.372], [0.17, 0.372]], `rgba(244,224,192,${notice * 0.92})`);
  for (const y of [0.313, 0.355, 0.397]) {
    screenShape([[0.40, y], [0.81, y], [0.81, y + 0.015], [0.40, y + 0.015]], `rgba(240,248,248,${notice * 0.76})`);
  }

  for (const [x, y, offset, size] of [[0.299, 0.513, 0.0, 1.0], [0.655, 0.333, 0.6, 0.74]]) {
    for (let strand = 0; strand < 3; strand++) {
      const phase = (time * 0.46 + strand / 3 + offset) % 1;
      const fade = Math.sin(phase * Math.PI);
      const left = w * x + (strand - 1) * 8 * size;
      const top = h * y - phase * 88 * size;
      const drift = Math.sin(phase * 6 + offset + strand) * 15 * size;
      const gradient = context.createLinearGradient(left, top + 12, left, top - 56 * size);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(0.53, `rgba(251,216,170,${fade * 0.24})`);
      gradient.addColorStop(1, 'transparent');
      context.strokeStyle = gradient;
      context.lineWidth = (3 + phase * 8) * size;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(left, top + 14 * size);
      context.bezierCurveTo(left - drift, top, left + drift * 1.45, top - 22 * size, left + drift, top - 53 * size);
      context.stroke();
    }
  }
  steam.texture.needsUpdate = true;
}

function drawRoom(time, open) {
  const { context, width: w, height: h } = roomLight;
  context.clearRect(0, 0, w, h);

  context.save();
  context.beginPath();
  context.rect(0.06 * w, 0.19 * h, 0.30 * w, 0.49 * h);
  context.clip();
  context.lineWidth = 0.65;
  for (let index = 0; index < 26; index++) {
    const x = (0.062 + 0.30 * ((index * 0.381966) % 1)) * w;
    const y = (0.19 + 0.49 * ((time * (0.15 + index % 4 * 0.06) + index * 0.618) % 1)) * h;
    context.strokeStyle = `rgba(165,206,232,${0.055 + index % 3 * 0.018})`;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - 2.5, y + 11 + index % 5 * 2);
    context.stroke();
  }
  context.restore();

  const glow = context.createRadialGradient(w * 0.80, h * 0.49, 2, w * 0.80, h * 0.49, w * 0.76);
  glow.addColorStop(0, `rgba(247,171,95,${open * 0.28})`);
  glow.addColorStop(0.3, `rgba(242,156,85,${open * 0.12})`);
  glow.addColorStop(1, 'rgba(232,138,65,0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, w, h);
  roomLight.texture.needsUpdate = true;
}

function animateCamera(t, shot) {
  const position = new THREE.Vector3(...shot.from).lerp(new THREE.Vector3(...shot.to), smooth((t - shot.start) / (shot.end - shot.start)));
  camera.position.copy(position);
  camera.lookAt(...shot.look);
}

window.DUR = timeline.duration;
window.render = (time) => {
  const t = THREE.MathUtils.clamp(time, 0, timeline.duration);
  const onInsert = t < timeline.cuts[0];
  insert.visible = onInsert;
  reaction.visible = !onInsert;
  const shot = timeline.camera[onInsert ? 0 : 1];
  animateCamera(t, shot);

  if (onInsert) {
    drawSteam(t);
  } else {
    const open = smooth((t - timeline.action.door) / 0.55);
    const poseTime = Math.floor((t + 0.000001) * 12) / 12;
    hallway.uniforms.open.value = open;
    actorMaterial.uniforms.transition.value = poseTime >= timeline.action.reaction + 0.12 ? 1 : 0;
    actorMaterial.uniforms.warmth.value = open;
    const settle = smooth((poseTime - timeline.action.reaction) / 0.6);
    actor.position.y = actorBaseline + settle * 0.006 + Math.sin(poseTime * 3.3) * 0.0018;
    actor.position.x = actorStartX + settle * 0.004;
    actor.rotation.z = 0.008 * settle - 0.005 * Math.sin(poseTime * 2.5);
    drawRoom(t, open);
  }
  renderer.render(scene, camera);
};
window.renderCover = () => window.render(4.2);
window.render(0);
window.READY = true;
