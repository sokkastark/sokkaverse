import * as THREE from 'three';

import { evaluateLabGeology, generateLabMaps } from './labTerrainGen.js';
import { equirectangularToNormal, fbm3D } from './sphericalNoise.js';

const SUN_DIRECTION = new THREE.Vector3(-18, 14, 16).normalize();

function generateMineralRippleNormalMap() {
  const size = 256;
  const heightBuf = new Float32Array(size * size);

  for (let y = 0; y < size; y += 1) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const { nx, ny, nz } = equirectangularToNormal(u, v);
      heightBuf[y * size + x] = fbm3D(nx * 24.0, ny * 24.0, nz * 24.0, 2, 709);
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    const yUp = (y - 1 + size) % size;
    const yDn = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xL = (x - 1 + size) % size;
      const xR = (x + 1) % size;
      const dX = (heightBuf[y * size + xR] - heightBuf[y * size + xL]) * 2.0;
      const dY = (heightBuf[yDn * size + x] - heightBuf[yUp * size + x]) * 2.0;

      let nx = -dX;
      let ny = dY;
      let nz = 1.0;
      const inv = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= inv;
      ny *= inv;
      nz *= inv;

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function applyVioletAerialShader(material, isWater = false) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = { value: SUN_DIRECTION };
    shader.uniforms.uAerialStrength = { value: isWater ? 0.22 : 0.34 };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        vPlanetWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
        vPlanetViewNorm = normalize(normalMatrix * objectNormal);`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vPlanetViewDir = normalize(-mvPosition.xyz);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSunDir;
        uniform float uAerialStrength;
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`
      )
      .replace(
        '#include <dithering_fragment>',
        `float sunAlign = dot(normalize(vPlanetWorldNorm), normalize(uSunDir));
        float dayFactor = smoothstep(-0.32, 0.65, sunAlign);
        float nightBounce = smoothstep(0.20, -0.70, sunAlign);

        // Deep violet-indigo environmental starlight fill on shadow hemisphere
        gl_FragColor.rgb += vec3(0.022, 0.015, 0.055) * nightBounce;

        // Subtle lavender-cyan Rayleigh grazing haze connecting crystalline peaks to rim
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.20 + 0.80 * dayFactor) * uAerialStrength;
        vec3 skyHue = mix(vec3(0.18, 0.12, 0.36), vec3(0.56, 0.52, 0.92), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.50));
        #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () => `lab_violet_aerial_v1_${isWater ? 'w' : 'l'}`;
}

function createLabLimbMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#A47EF2') },
      uIntensity: { value: 0.85 },
      uBaseOpacity: { value: 0.48 },
      uSunDir: { value: SUN_DIRECTION },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uBaseOpacity;
      uniform vec3 uSunDir;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
        float limb = pow(clamp(1.0 - ndotv, 0.0, 1.0), 4.6) * smoothstep(0.0, 0.16, ndotv);
        float sunDot = dot(normalize(vWorldNormal), normalize(uSunDir));
        float dayScatter = smoothstep(-0.35, 0.65, sunDot) * 0.88 + 0.12;
        float glow = limb * dayScatter * uBaseOpacity * uIntensity;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
  });
}

function createLabOuterHazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#4DA6E4') },
      uSunDir: { value: SUN_DIRECTION },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uSunDir;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        float depth = clamp(-dot(normalize(vNormal), normalize(vViewDir)) * 2.75, 0.0, 1.0);
        float edgeFade = pow(depth, 3.2);
        float sunDot = dot(normalize(vWorldNormal), normalize(uSunDir));
        float dayScatter = smoothstep(-0.38, 0.62, sunDot) * 0.88 + 0.12;
        float glow = edgeFade * dayScatter * 0.30;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
  });
}

export function createSokkaLabPlanet(group, config, disposables) {
  const { radius } = config;

  // 1. Displaced 3D amethyst mountain & emerald rift canyon sphere (240x160)
  const terrainGeo = new THREE.SphereGeometry(radius, 240, 160);
  const posAttr = terrainGeo.getAttribute('position');
  const dir = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    dir.fromBufferAttribute(posAttr, i).normalize();
    const { heightNorm } = evaluateLabGeology(dir.x, dir.y, dir.z, false);
    const displacedRadius = radius * (1.0 + heightNorm);
    posAttr.setXYZ(i, dir.x * displacedRadius, dir.y * displacedRadius, dir.z * displacedRadius);
  }
  posAttr.needsUpdate = true;
  terrainGeo.computeVertexNormals();

  const { map, roughnessMap, normalMap, waterMap, emissiveMap, cloudMap } = generateLabMaps();
  const terrainMat = new THREE.MeshPhysicalMaterial({
    map,
    roughnessMap,
    normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    emissiveMap,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.42,
    roughness: 0.86,
    metalness: 0.04,
    clearcoat: 0.16,
    clearcoatRoughness: 0.40,
  });
  applyVioletAerialShader(terrainMat, false);

  const bodyMesh = new THREE.Mesh(terrainGeo, terrainMat);
  bodyMesh.userData.planetId = config.id;
  bodyMesh.rotation.y = 0.0; // Face diagonal rift + glowing cyan channel toward primary view
  group.add(bodyMesh);

  // 2. Reflective Cobalt Basin Lakes & Branching Emissive Cyan Channels (radius * 1.000)
  const waterGeo = new THREE.SphereGeometry(radius * 1.000, 112, 72);
  const waterRippleNormal = generateMineralRippleNormalMap();
  const waterMat = new THREE.MeshPhysicalMaterial({
    map: waterMap,
    emissiveMap,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.42,
    normalMap: waterRippleNormal,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.12,
    metalness: 0.10,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
  });
  applyVioletAerialShader(waterMat, true);

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.userData.planetId = config.id;
  bodyMesh.add(waterMesh);

  // 3. Wispy Lavender-White Atmospheric Cloud Plumes clearing all ~1.044*R peaks
  const cloudGeo = new THREE.SphereGeometry(radius * 1.054, 72, 54);
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
    roughness: 0.92,
  });
  applyVioletAerialShader(cloudMat, false);
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  group.add(cloudMesh);

  // 4. Thin Cyan-Violet Rayleigh Atmospheric Scattering Rim + Soft Space Fade
  const atmoGeo = new THREE.SphereGeometry(radius * 1.060, 64, 48);
  const atmoMat = createLabLimbMaterial();
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  group.add(atmoMesh);

  const outerHazeGeo = new THREE.SphereGeometry(radius * 1.092, 48, 36);
  const outerHazeMat = createLabOuterHazeMaterial();
  const outerHazeMesh = new THREE.Mesh(outerHazeGeo, outerHazeMat);
  group.add(outerHazeMesh);

  disposables.push(
    terrainGeo,
    terrainMat,
    map,
    roughnessMap,
    normalMap,
    emissiveMap,
    waterGeo,
    waterMat,
    waterMap,
    waterRippleNormal,
    cloudGeo,
    cloudMat,
    cloudMap,
    atmoGeo,
    atmoMat,
    outerHazeGeo,
    outerHazeMat
  );

  const animate = (elapsed, delta) => {
    cloudMesh.rotation.y += config.orbitSpeed * 1.30 * delta;
    cloudMap.offset.x = (elapsed * 0.005) % 1;
    waterRippleNormal.offset.x = (elapsed * 0.014) % 1;
  };

  return {
    bodyMesh,
    atmoMesh,
    animate,
  };
}
