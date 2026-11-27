

import * as THREE from 'three';

export const auraVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const auraFragmentShader = `
  precision mediump float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;

  void main() {
    vec2 center = vUv - vec2(0.5);
    float dist = length(center) * 2.0;

    float wave = sin(dist * 13.0 - uTime * 3.6) * 0.5 + 0.5;

    float ring = smoothstep(0.96, 0.62, dist) * smoothstep(0.22, 0.58, dist);

    float alpha = ring * (0.42 + 0.58 * wave) * uIntensity;

    if (dist > 1.0) discard;
    
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createAuraMaterial(colorHex, initialTime = 0, intensity = 1.0) {
  const uniforms = {
    uColor: { value: new THREE.Color(colorHex) },
    uTime: { value: initialTime },
    uIntensity: { value: intensity }
  };

  const mat = new THREE.ShaderMaterial({
    vertexShader: auraVertexShader,
    fragmentShader: auraFragmentShader,
    uniforms: uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });

  return { material: mat, uniforms: uniforms };
}
