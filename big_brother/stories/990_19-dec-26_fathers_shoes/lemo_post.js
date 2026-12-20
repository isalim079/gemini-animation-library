// Self-contained MindFable post-processing chain (three.js r170)
// RenderPass -> UnrealBloomPass -> OutputPass -> display-space grade (contrast, sat, warm, vignette)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const GradeVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    contrast: { value: 0.04 },
    sat: { value: 1.02 },
    warm: { value: 0.04 },
    amt: { value: 0.22 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float contrast;
    uniform float sat;
    uniform float warm;
    uniform float amt;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;
      // Subtle contrast
      col = (col - 0.5) * (1.0 + contrast) + 0.5;
      // Saturation
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, sat);
      // Warmth shift
      col.r *= (1.0 + warm * 0.25);
      col.b *= (1.0 - warm * 0.22);
      // Soft radial vignette
      vec2 p = vUv - 0.5;
      float v = 1.0 - dot(p, p) * amt * 1.65;
      col *= clamp(v, 0.45, 1.0);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

export function makePost(renderer, scene, camera, width, height) {
  const rt = new THREE.WebGLRenderTarget(width, height, {
    samples: 4,
    type: THREE.HalfFloatType,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1);
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.20, 0.52, 1.0);
  composer.addPass(bloom);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const vig = new ShaderPass(GradeVignetteShader);
  composer.addPass(vig);

  // Stub DOF uniform holder for camera evaluator compatibility
  const dof = { uniforms: { focus: { value: 3.0 }, aperture: { value: 45 } } };

  return { composer, bloom, vig, dof };
}
