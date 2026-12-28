import * as THREE from 'three';

export function createBrushedGunmetalMaps() {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#243040';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#686868';
  rCtx.fillRect(0, 0, size, size);

  // Subtle brushed titanium striations & panel seam lines
  for (let y = 0; y < size; y += 2) {
    const v = 30 + ((y * 17) % 16);
    cCtx.fillStyle = `rgb(${v}, ${v + 10}, ${v + 24})`;
    cCtx.fillRect(0, y, size, 1);

    const rv = 88 + ((y * 23) % 36);
    rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
    rCtx.fillRect(0, y, size, 1);
  }

  cCtx.strokeStyle = '#121923';
  cCtx.lineWidth = 3;
  rCtx.strokeStyle = '#a4a4a4';
  rCtx.lineWidth = 3;
  for (let i = 32; i < size; i += 64) {
    cCtx.beginPath();
    cCtx.moveTo(0, i);
    cCtx.lineTo(size, i);
    cCtx.stroke();

    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i, size);
    cCtx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(0, i);
    rCtx.lineTo(size, i);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

const DEFAULT_VORTEX_PALETTE = {
  abyss: [0.004, 0.022, 0.01],
  deep: [0.015, 0.24, 0.09],
  mid: [0.05, 0.64, 0.22],
  bright: [0.28, 0.96, 0.42],
  haloMid: [0.05, 0.72, 0.32],
  haloBright: [0.45, 1.0, 0.62],
};

export function createPortalVortexMaterial(palette = DEFAULT_VORTEX_PALETTE) {
  const p = { ...DEFAULT_VORTEX_PALETTE, ...palette };
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseOpacity: { value: 0.96 },
      uBoost: { value: 0 },
      uAbyss: { value: new THREE.Color().setRGB(...p.abyss) },
      uDeep: { value: new THREE.Color().setRGB(...p.deep) },
      uMid: { value: new THREE.Color().setRGB(...p.mid) },
      uBright: { value: new THREE.Color().setRGB(...p.bright) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBaseOpacity;
      uniform float uBoost;
      uniform vec3 uAbyss;
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uBright;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;

        float angle = atan(vUv.y, vUv.x);
        float speed = uTime * (0.85 + uBoost * 1.9);

        // Logarithmic spiral warp pulling inward cleanly
        float twist = angle + 4.4 * (1.0 - smoothstep(0.05, 0.98, r)) - speed * 0.72;
        vec2 swirlCoord = vec2(cos(twist), sin(twist)) * (1.9 + r * 2.6) + vec2(r * 2.2 - speed * 0.35);
        float n1 = fbm(swirlCoord);
        float n2 = fbm(swirlCoord * 1.85 - vec2(speed * 0.45, -speed * 0.3));

        float spiralArms = pow(0.5 + 0.5 * sin(angle * 3.0 + 7.2 * (1.0 - r) - speed * 1.35 + n1 * 2.4), 2.1);
        float filaments = smoothstep(0.38, 0.86, n1 * 0.62 + n2 * 0.42 + spiralArms * 0.52);

        float coreVoid = smoothstep(0.16, 0.68, r);
        float rimGlow = smoothstep(0.68, 0.96, r) * (1.0 - smoothstep(0.96, 1.0, r));

        vec3 col = mix(uAbyss, uDeep, coreVoid * (0.38 + n1 * 0.58));
        col = mix(col, uMid, filaments * coreVoid * 0.82);
        col += uBright * pow(filaments, 2.6) * (0.32 + uBoost * 0.45) * coreVoid;
        col += uMid * rimGlow * (0.85 + uBoost * 0.7);
        col += uBright * (1.0 - smoothstep(0.0, 0.28, r)) * uBoost * 0.36;

        float edgeFade = 1.0 - smoothstep(0.91, 1.0, r);
        float alpha = clamp((0.84 + 0.16 * coreVoid) * edgeFade, 0.0, 1.0) * uBaseOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createPortalHaloMaterial(palette = DEFAULT_VORTEX_PALETTE) {
  const p = { ...DEFAULT_VORTEX_PALETTE, ...palette };
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.85 },
      uBoost: { value: 0 },
      uHaloMid: { value: new THREE.Color().setRGB(...p.haloMid) },
      uHaloBright: { value: new THREE.Color().setRGB(...p.haloBright) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uBoost;
      uniform vec3 uHaloMid;
      uniform vec3 uHaloBright;
      varying vec2 vUv;

      void main() {
        float r = length(vUv);
        if (r < 0.68 || r > 1.0) discard;

        float angle = atan(vUv.y, vUv.x);
        float ringBand = exp(-pow((r - 0.83) / 0.085, 2.0));
        float fineBand = exp(-pow((r - 0.89) / 0.032, 2.0)) * 0.7;

        float arcA = smoothstep(0.1, 0.85, sin(angle * 2.0 + uTime * 0.55) * 0.5 + 0.5);
        float arcB = smoothstep(0.2, 0.9, cos(angle * 3.0 - uTime * 0.38) * 0.5 + 0.5);
        float alpha = (ringBand * arcA + fineBand * arcB) * 0.42 * uIntensity * (1.0 + uBoost * 0.9);

        vec3 col = mix(uHaloMid, uHaloBright, arcB * 0.6 + uBoost * 0.4);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
