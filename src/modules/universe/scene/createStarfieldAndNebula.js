import * as THREE from 'three';

import { clamp01, fbm3D, smoothstep } from './planets/sphericalNoise.js';

function createVolumetricDustTexture(seed, tintA, tintB) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    const ny = (y + 0.5) / size * 2 - 1;
    for (let x = 0; x < size; x += 1) {
      const nx = (x + 0.5) / size * 2 - 1;
      const r = Math.hypot(nx, ny * 1.15);
      const edgeFade = 1.0 - smoothstep(0.24, 0.96, r);

      const warpX = (fbm3D(nx * 1.8 + 1.4, ny * 1.8, seed * 0.1, 3, seed) - 0.5) * 0.95;
      const warpY = (fbm3D(nx * 1.8, ny * 1.8 - 1.5, seed * 0.1, 3, seed + 19) - 0.5) * 0.95;
      const cloud = fbm3D((nx + warpX) * 2.1, (ny + warpY) * 2.1, seed * 0.05, 4, seed + 37);
      const filament = 1.0 - Math.abs(fbm3D((nx - warpY) * 3.2, (ny + warpX) * 3.2, 0.3, 3, seed + 53) * 2.0 - 1.0);
      const rift = fbm3D((nx + warpY) * 3.6, (ny - warpX) * 3.6, 0.6, 3, seed + 71);

      const base = smoothstep(0.34, 0.78, cloud * 0.72 + filament * 0.28);
      const density = clamp01(base * (1.0 - smoothstep(0.44, 0.76, rift) * 0.72) * edgeFade);
      const blend = smoothstep(0.30, 0.74, cloud * 0.65 + filament * 0.35);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(tintA[0] * (1 - blend) + tintB[0] * blend);
      img.data[idx + 1] = Math.round(tintA[1] * (1 - blend) + tintB[1] * blend);
      img.data[idx + 2] = Math.round(tintA[2] * (1 - blend) + tintB[2] * blend);
      img.data[idx + 3] = Math.round(density * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarLayer({
  count,
  minRadius,
  maxRadius,
  minSize,
  maxSize,
  minBright,
  maxBright,
  flankBias = 0,
  twinkleAmp = 0.10,
  paletteHex = ['#f8fafc', '#eef4ff', '#dbeafe', '#bfdbfe', '#cbd5e1'],
}) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const palette = paletteHex.map((hex) => new THREE.Color(hex));

  let placed = 0;
  let guard = 0;
  while (placed < count && guard < count * 10) {
    guard += 1;
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);

    const sx = Math.sin(phi) * Math.cos(theta);
    const sy = Math.sin(phi) * Math.sin(theta);
    const sz = Math.cos(phi);

    // Organic non-uniformity: favor flanking nebula corridors subtly while keeping central field natural
    if (flankBias > 0) {
      const diagWing = Math.min(
        Math.hypot(sx + 0.56, sy * 0.85 - 0.12),
        Math.hypot(sx - 0.58, sy * 0.85 - 0.05)
      );
      const wingProb = 1.0 - smoothstep(0.15, 0.92, diagWing) * flankBias;
      if (Math.random() > wingProb) continue;
    }

    const r = minRadius + Math.random() * (maxRadius - minRadius);
    positions[placed * 3] = r * sx;
    positions[placed * 3 + 1] = r * sy * 0.78;
    positions[placed * 3 + 2] = r * sz - 14;

    const c = palette[Math.floor(Math.random() * palette.length)];
    const bright = minBright + Math.pow(Math.random(), 2.2) * (maxBright - minBright);
    colors[placed * 3] = c.r * bright;
    colors[placed * 3 + 1] = c.g * bright;
    colors[placed * 3 + 2] = c.b * bright;

    sizes[placed] = minSize + Math.pow(Math.random(), 2.4) * (maxSize - minSize);
    phases[placed] = Math.random() * Math.PI * 2;
    placed += 1;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, placed * 3), 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors.subarray(0, placed * 3), 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes.subarray(0, placed), 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases.subarray(0, placed), 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uTwinkleAmp: { value: twinkleAmp },
      uStarsReveal: { value: 0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uTwinkleAmp;
      void main() {
        vColor = aColor;
        vTwinkle = (1.0 - uTwinkleAmp) + uTwinkleAmp * (0.5 + 0.5 * sin(uTime * 1.1 + aPhase));
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * (126.0 / max(-mvPosition.z, 14.0)), 0.7, 3.6);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uStarsReveal;
      void main() {
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        float r2 = dot(cxy, cxy);
        if (r2 > 1.0) discard;
        float core = exp(-r2 * 5.4);
        gl_FragColor = vec4(vColor, core * vTwinkle * uStarsReveal);
      }
    `,
  });

  return new THREE.Points(geometry, material);
}

function createNebulaSkyDome() {
  const geometry = new THREE.SphereGeometry(148, 48, 36);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uNebulaReveal: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      uniform float uNebulaReveal;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform float uNebulaReveal;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x),
              mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
              mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y),
          f.z
        );
      }

      float fbm(vec3 p) {
        float s = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          s += a * noise3(p);
          p *= 2.04;
          a *= 0.5;
        }
        return s;
      }

      void main() {
        vec3 d = normalize(vDir);
        vec3 voidColor = vec3(0.0005, 0.0013, 0.0040);

        // Domain-warped organic interstellar clouds & filamentary dust
        vec3 w1 = vec3(fbm(d * 1.9 + 1.1), fbm(d * 1.9 - 0.8), fbm(d * 1.9 + 2.5)) - 0.5;
        vec3 w2 = vec3(fbm(d * 3.4 + w1 * 1.2 + 0.4), fbm(d * 3.4 - w1 * 1.1), fbm(d * 3.4 + 1.7)) - 0.5;

        float macroCloud = fbm(d * 2.1 + w1 * 1.15 + w2 * 0.45);
        float fineWisp = fbm(d * 4.8 - w1 * 0.7 + w2 * 0.55);
        float ridge = 1.0 - abs(fbm(d * 3.2 + w2 * 0.85) * 2.0 - 1.0);
        float darkRift = smoothstep(0.40, 0.70, fbm(d * 3.6 + w1 * 0.55));

        // Flanking spatial composition: keep forward central viewing zone dark & clear
        float leftFlank = exp(-pow(d.x + 0.58, 2.0) * 4.5) * exp(-pow(d.y * 0.82 + d.x * 0.14, 2.0) * 2.5);
        float rightFlank = exp(-pow(d.x - 0.62, 2.0) * 4.0) * exp(-pow(d.y * 0.86 - (d.x - 0.56) * 0.78, 2.0) * 3.0);
        float centerClear = smoothstep(0.24, 0.66, length(vec2(d.x * 1.0, d.y * 1.2)));
        float periphMask = clamp(max(leftFlank, rightFlank) * 0.94 + centerClear * 0.08, 0.0, 1.0);

        float nebField = smoothstep(0.35, 0.76, macroCloud * 0.52 + fineWisp * 0.24 + ridge * 0.28);
        float nebDensity = clamp(nebField * periphMask * (1.0 - darkRift * 0.78), 0.0, 1.0);

        // Restrained linear-space astronomical palette (midnight blue, muted violet, deep teal, faint cyan)
        vec3 midnightBlue = vec3(0.0046, 0.0155, 0.054);
        vec3 mutedViolet = vec3(0.024, 0.0082, 0.056);
        vec3 deepTeal = vec3(0.0036, 0.024, 0.036);
        vec3 faintCyan = vec3(0.009, 0.048, 0.064);

        float violetZone = smoothstep(0.24, 0.74, (-d.x * 0.42 + d.y * 0.48 + 0.32) * 0.52 + macroCloud * 0.58);
        float tealZone = smoothstep(0.30, 0.76, (d.x * 0.40 - d.y * 0.28 + 0.32) * 0.52 + fineWisp * 0.54);
        float cyanCore = smoothstep(0.54, 0.84, ridge * 0.65 + fineWisp * 0.35) * smoothstep(0.32, 0.75, nebField);

        vec3 col = mix(midnightBlue, mutedViolet, violetZone * 0.82);
        col = mix(col, deepTeal, tealZone * 0.68);
        col = mix(col, faintCyan, cyanCore * 0.48);

        vec3 finalCol = mix(voidColor, col, clamp(nebDensity * 0.86, 0.0, 0.86)) * uNebulaReveal;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'DeepSpaceNebulaDome';
  return mesh;
}

function createWarpStreaks(count = 200) {
  const positions = new Float32Array(count * 6);
  const velocities = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 3.5 + Math.random() * 18;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.7;
    const z = -45 + Math.random() * 65;

    positions[i * 6] = x;
    positions[i * 6 + 1] = y;
    positions[i * 6 + 2] = z;
    positions[i * 6 + 3] = x;
    positions[i * 6 + 4] = y;
    positions[i * 6 + 5] = z - 1.8;
    velocities[i] = 18 + Math.random() * 24;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.LineBasicMaterial({
    color: '#7dd3fc',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geometry, material);
  lines.userData.velocities = velocities;
  lines.userData.count = count;
  return lines;
}

export function createStarfieldAndNebula(scene) {
  const blackColor = new THREE.Color('#000000');
  const spaceColor = new THREE.Color('#03060e');
  scene.background = blackColor.clone();
  scene.fog = new THREE.FogExp2('#000000', 0.0040);

  const root = new THREE.Group();
  root.name = 'GalaxyEnvironment';

  const nebulaDome = createNebulaSkyDome();
  root.add(nebulaDome);

  // Multi-depth sharp white & faint blue stars + sparse standout distant stars
  const galacticStars = createStarLayer({
    count: 720,
    minRadius: 84,
    maxRadius: 132,
    minSize: 0.78,
    maxSize: 1.32,
    minBright: 0.22,
    maxBright: 0.54,
    flankBias: 0.58,
    twinkleAmp: 0.08,
  });
  const deepStars = createStarLayer({
    count: 340,
    minRadius: 54,
    maxRadius: 86,
    minSize: 0.95,
    maxSize: 1.52,
    minBright: 0.34,
    maxBright: 0.70,
    flankBias: 0.32,
    twinkleAmp: 0.10,
  });
  const anchorStars = createStarLayer({
    count: 85,
    minRadius: 34,
    maxRadius: 68,
    minSize: 1.25,
    maxSize: 1.92,
    minBright: 0.58,
    maxBright: 0.96,
    flankBias: 0.22,
    twinkleAmp: 0.14,
    paletteHex: ['#f8fafc', '#e0f2fe', '#bfdbfe', '#93c5fd'],
  });
  const highlightStars = createStarLayer({
    count: 26,
    minRadius: 42,
    maxRadius: 78,
    minSize: 1.7,
    maxSize: 2.25,
    minBright: 0.85,
    maxBright: 1.08,
    flankBias: 0.25,
    twinkleAmp: 0.16,
    paletteHex: ['#f8fafc', '#dbeafe', '#bae6fd'],
  });
  const nearMotes = createStarLayer({
    count: 64,
    minRadius: 12,
    maxRadius: 27,
    minSize: 0.8,
    maxSize: 1.25,
    minBright: 0.15,
    maxBright: 0.32,
    flankBias: 0,
    twinkleAmp: 0.10,
  });
  root.add(galacticStars, deepStars, anchorStars, highlightStars, nearMotes);

  // Flanking volumetric cosmic dust layers at staggered depths for 3D parallax
  const dustSpecs = [
    { pos: [-34, 13, -64], scale: [64, 42, 1], rotZ: -0.25, opacity: 0.14, seed: 103, a: [38, 22, 68], b: [14, 46, 68] },
    { pos: [-26, -12, -56], scale: [56, 36, 1], rotZ: 0.32, opacity: 0.13, seed: 157, a: [14, 48, 66], b: [28, 30, 74] },
    { pos: [36, 12, -70], scale: [68, 42, 1], rotZ: 0.42, opacity: 0.15, seed: 241, a: [16, 48, 72], b: [36, 22, 68] },
    { pos: [28, -14, -60], scale: [60, 38, 1], rotZ: -0.22, opacity: 0.12, seed: 307, a: [34, 20, 66], b: [16, 36, 76] },
  ];
  const dustMeshes = dustSpecs.map((spec) => {
    const tex = createVolumetricDustTexture(spec.seed, spec.a, spec.b);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...spec.pos);
    mesh.scale.set(...spec.scale);
    mesh.rotation.z = spec.rotZ;
    mesh.userData.baseX = spec.pos[0];
    mesh.userData.baseOpacity = spec.opacity;
    root.add(mesh);
    return mesh;
  });

  const setReveal = (nebulaReveal = 1, starsReveal = 1) => {
    const neb = clamp01(nebulaReveal);
    const stars = clamp01(starsReveal);
    scene.background.copy(blackColor).lerp(spaceColor, neb);
    scene.fog.color.copy(scene.background);
    nebulaDome.material.uniforms.uNebulaReveal.value = neb;
    dustMeshes.forEach((mesh) => {
      mesh.material.opacity = mesh.userData.baseOpacity * neb;
    });
    [galacticStars, deepStars, anchorStars, highlightStars, nearMotes].forEach((layer) => {
      layer.material.uniforms.uStarsReveal.value = stars;
    });
  };

  const warpStreaks = createWarpStreaks();
  const warpForward = new THREE.Vector3(0, 0, -1);
  const NEG_Z = new THREE.Vector3(0, 0, -1);
  const UP_AXIS = new THREE.Vector3(0, 1, 0);
  root.add(warpStreaks);
  scene.add(root);

  const update = (elapsed, delta, warpIntensity = 0, travelDirection = null, travelOrigin = null) => {
    galacticStars.material.uniforms.uTime.value = elapsed * 0.8;
    deepStars.material.uniforms.uTime.value = elapsed;
    anchorStars.material.uniforms.uTime.value = elapsed * 1.15;
    highlightStars.material.uniforms.uTime.value = elapsed * 0.95;
    nearMotes.material.uniforms.uTime.value = elapsed * 1.3;

    nebulaDome.rotation.y = elapsed * 0.0010;
    galacticStars.rotation.y = elapsed * 0.0020;
    deepStars.rotation.y = elapsed * 0.0038;
    anchorStars.rotation.y = elapsed * 0.0062;
    highlightStars.rotation.y = elapsed * 0.0050;
    nearMotes.rotation.y = elapsed * 0.0130;

    dustMeshes.forEach((mesh, idx) => {
      const phase = idx * 1.4;
      mesh.position.x = mesh.userData.baseX + Math.sin(elapsed * 0.032 + phase) * 1.1;
    });

    const clampedWarp = Math.max(0, Math.min(1, warpIntensity));
    warpStreaks.material.opacity = clampedWarp * 0.68;
    if (clampedWarp > 0.01) {
      if (travelOrigin) {
        warpStreaks.position.copy(travelOrigin);
      }
      if (travelDirection && travelDirection.lengthSq() > 1e-6) {
        warpForward.copy(travelDirection).normalize();
        const dot = NEG_Z.dot(warpForward);
        if (dot > 0.99999) {
          warpStreaks.quaternion.identity();
        } else if (dot < -0.99999) {
          warpStreaks.quaternion.setFromAxisAngle(UP_AXIS, Math.PI);
        } else {
          warpStreaks.quaternion.setFromUnitVectors(NEG_Z, warpForward);
        }
      }

      const posAttr = warpStreaks.geometry.getAttribute('position');
      const vels = warpStreaks.userData.velocities;
      const count = warpStreaks.userData.count;
      const streakLen = 1.6 + clampedWarp * 8.5;

      for (let i = 0; i < count; i += 1) {
        let z = posAttr.getZ(i * 2) + vels[i] * (0.4 + clampedWarp * 2.4) * delta;
        if (z > 20) {
          z = -50 - Math.random() * 15;
        }
        posAttr.setZ(i * 2, z);
        posAttr.setZ(i * 2 + 1, z - streakLen);
      }
      posAttr.needsUpdate = true;
    }
  };

  const dispose = () => {
    [galacticStars, deepStars, anchorStars, highlightStars, nearMotes, warpStreaks, nebulaDome].forEach((obj) => {
      obj.geometry.dispose();
      obj.material.dispose();
    });
    dustMeshes.forEach((mesh) => {
      mesh.geometry.dispose();
      mesh.material.map?.dispose();
      mesh.material.dispose();
    });
    scene.remove(root);
  };

  return { root, setReveal, update, dispose };
}
