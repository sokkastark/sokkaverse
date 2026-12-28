import * as THREE from 'three';

function hash2D(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x, y, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2D(xi, yi, seed);
  const b = hash2D(xi + 1, yi, seed);
  const c = hash2D(xi, yi + 1, seed);
  const d = hash2D(xi + 1, yi + 1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, y, seed) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i += 1) {
    val += amp * valueNoise(x * freq, y * freq, seed + i * 11);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

export function createPlanetMaps(theme) {
  const width = 512;
  const height = 256;

  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = width;
  diffuseCanvas.height = height;
  const dCtx = diffuseCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d');

  const dImg = dCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const eImg = eCtx.createImageData(width, height);

  for (let y = 0; y < height; y += 1) {
    const v = y / height;
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const idx = (y * width + x) * 4;
      const n = fbm(u * 8, v * 4, theme.length * 13 + 3);
      const nFine = fbm(u * 22, v * 12, 41);

      let r = 20;
      let g = 30;
      let b = 50;
      let bump = n * 255;
      let er = 0;
      let eg = 0;
      let eb = 0;

      if (theme === 'architect') {
        const gridLine = Math.abs((u * 16) % 1 - 0.5) < 0.035 || Math.abs((v * 8) % 1 - 0.5) < 0.045;
        r = 46 + n * 78 + (gridLine ? 75 : 0);
        g = 24 + n * 42 + (gridLine ? 45 : 0);
        b = 98 + n * 120 + (gridLine ? 110 : 0);
        bump = gridLine ? 220 : n * 140;
        if (gridLine && nFine > 0.42) {
          er = 168;
          eg = 85;
          eb = 247;
        }
      } else if (theme === 'cinema') {
        const band = Math.sin(v * Math.PI * 10 + n * 3.5) * 0.5 + 0.5;
        r = 45 + band * 165 + nFine * 30;
        g = 32 + band * 105 + n * 40;
        b = 20 + (1 - band) * 58;
        bump = band * 170 + nFine * 75;
        if (band > 0.84 && n > 0.52) {
          er = 245;
          eg = 158;
          eb = 11;
        }
      } else if (theme === 'bioluminescent') {
        const land = n > 0.53;
        if (land) {
          r = 24 + nFine * 45;
          g = 54 + nFine * 85;
          b = 96 + nFine * 90;
          bump = 175 + nFine * 80;
          if (n > 0.64) {
            er = 56;
            eg = 249;
            eb = 215;
          }
        } else {
          r = 10 + n * 24;
          g = 36 + n * 65;
          b = 95 + n * 115;
          bump = 70;
        }
      } else if (theme === 'cyber') {
        const circuit = Math.abs(Math.sin(u * 38 + Math.floor(v * 14))) > 0.96 || Math.abs(Math.sin(v * 20)) > 0.96;
        r = 48 + n * 75;
        g = 38 + n * 52 + (circuit ? 120 : 0);
        b = 28 + n * 34 + (circuit ? 95 : 0);
        bump = circuit ? 240 : n * 130;
        if (circuit) {
          er = 52;
          eg = 211;
          eb = 153;
        }
      } else {
        const plasma = Math.abs(Math.sin((n * 4.5 + u * 2.0) * Math.PI));
        r = 8 + plasma * 40;
        g = 72 + plasma * 145;
        b = 128 + plasma * 125;
        bump = plasma * 200;
        if (plasma > 0.78) {
          er = 34;
          eg = 211;
          eb = 238;
        }
      }

      dImg.data[idx] = Math.min(255, r);
      dImg.data[idx + 1] = Math.min(255, g);
      dImg.data[idx + 2] = Math.min(255, b);
      dImg.data[idx + 3] = 255;

      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      eImg.data[idx] = er;
      eImg.data[idx + 1] = eg;
      eImg.data[idx + 2] = eb;
      eImg.data[idx + 3] = 255;
    }
  }

  dCtx.putImageData(dImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  const map = new THREE.CanvasTexture(diffuseCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;

  return { map, bumpMap, emissiveMap };
}

export function createAtmosphereMaterial(colorHex, intensity = 0.85, power = 3.2) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = clamp(0.68 - dot(vNormal, vViewDir), 0.0, 1.0);
        float glow = pow(rim, uPower) * uIntensity;
        gl_FragColor = vec4(uColor, glow);
      }
    `,
  });
}
