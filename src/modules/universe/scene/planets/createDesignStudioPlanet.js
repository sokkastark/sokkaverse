import * as THREE from 'three';

import { evaluateDesignGeology, generateDesignMaps, generateLightCloudTexture } from './designTerrainGen.js';
import { equirectangularToNormal, fbm3D } from './sphericalNoise.js';

const SUN_DIRECTION = new THREE.Vector3(-18, 14, 16).normalize();

function applyPlanetaryAerialShader(material, isWater = false) {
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

        // Subtle cool deep-space environmental illumination on the shadow hemisphere
        gl_FragColor.rgb += vec3(0.032, 0.058, 0.115) * nightBounce;

        // Rayleigh surface aerial haze near the outer limb connecting surface into atmosphere
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.22 + 0.78 * dayFactor) * uAerialStrength;
        vec3 skyHue = mix(vec3(0.16, 0.36, 0.64), vec3(0.42, 0.78, 0.96), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.55));
        #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () => `design_aerial_${isWater ? 'w' : 't'}`;
}

function createDesignLimbMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#6BC6F2') },
      uIntensity: { value: 0.85 },
      uBaseOpacity: { value: 0.50 },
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

function createDesignOuterHazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#3B8FD8') },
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
        float glow = edgeFade * dayScatter * 0.32;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
  });
}

function generateWaterRippleNormalMap() {
  const size = 256;
  const heightBuf = new Float32Array(size * size);

  for (let y = 0; y < size; y += 1) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const { nx, ny, nz } = equirectangularToNormal(u, v);
      heightBuf[y * size + x] = fbm3D(nx * 24.0, ny * 24.0, nz * 24.0, 2, 823);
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
      const dX = (heightBuf[y * size + xR] - heightBuf[y * size + xL]) * 2.2;
      const dY = (heightBuf[yDn * size + x] - heightBuf[yUp * size + x]) * 2.2;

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

export function createDesignStudioPlanet(group, config, disposables) {
  const { radius } = config;

  // 1. High-resolution displaced 3D canyon & mesa terrain sphere (240x160)
  const terrainGeo = new THREE.SphereGeometry(radius, 240, 160);
  const posAttr = terrainGeo.getAttribute('position');
  const dir = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    dir.fromBufferAttribute(posAttr, i).normalize();
    const { heightNorm } = evaluateDesignGeology(dir.x, dir.y, dir.z, false);
    const displacedRadius = radius * (1.0 + heightNorm);
    posAttr.setXYZ(i, dir.x * displacedRadius, dir.y * displacedRadius, dir.z * displacedRadius);
  }
  posAttr.needsUpdate = true;
  terrainGeo.computeVertexNormals();

  const { map, roughnessMap, normalMap, waterMap } = generateDesignMaps();
  const terrainMat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughness: 0.90,
    metalness: 0.02,
  });
  applyPlanetaryAerialShader(terrainMat, false);
  const bodyMesh = new THREE.Mesh(terrainGeo, terrainMat);
  bodyMesh.userData.planetId = config.id;
  bodyMesh.rotation.z = 0.14;
  group.add(bodyMesh);

  // 2. Bathymetric Specular Water Shell seated cleanly at sea level (radius * 1.000)
  const waterGeo = new THREE.SphereGeometry(radius * 1.000, 112, 72);
  const waterRippleNormal = generateWaterRippleNormalMap();
  const waterMat = new THREE.MeshPhysicalMaterial({
    map: waterMap,
    normalMap: waterRippleNormal,
    normalScale: new THREE.Vector2(0.24, 0.24),
    roughness: 0.15,
    metalness: 0.10,
    clearcoat: 0.85,
    clearcoatRoughness: 0.10,
    emissive: new THREE.Color('#0a3b5c'),
    emissiveIntensity: 0.18,
  });
  applyPlanetaryAerialShader(waterMat, true);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.userData.planetId = config.id;
  bodyMesh.add(waterMesh);

  // 3. Sparse Translucent Wispy Cloud Layer (above ~1.05*R highest peaks)
  const cloudGeo = new THREE.SphereGeometry(radius * 1.068, 64, 48);
  const cloudTex = generateLightCloudTexture();
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.64,
    roughness: 0.92,
  });
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  group.add(cloudMesh);

  // 4. Delicate Rayleigh Atmospheric Scattering Rim (thin surface limb + soft space fade)
  const atmoGeo = new THREE.SphereGeometry(radius * 1.056, 64, 48);
  const atmoMat = createDesignLimbMaterial();
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  group.add(atmoMesh);

  const outerHazeGeo = new THREE.SphereGeometry(radius * 1.092, 48, 36);
  const outerHazeMat = createDesignOuterHazeMaterial();
  const outerHazeMesh = new THREE.Mesh(outerHazeGeo, outerHazeMat);
  group.add(outerHazeMesh);

  disposables.push(
    terrainGeo,
    terrainMat,
    map,
    roughnessMap,
    normalMap,
    waterGeo,
    waterMat,
    waterMap,
    waterRippleNormal,
    cloudGeo,
    cloudMat,
    cloudTex,
    atmoGeo,
    atmoMat,
    outerHazeGeo,
    outerHazeMat
  );

  const animate = (elapsed, delta) => {
    cloudMesh.rotation.y += config.orbitSpeed * 1.3 * delta;
    waterRippleNormal.offset.x = (elapsed * 0.015) % 1;
  };

  return {
    bodyMesh,
    atmoMesh,
    animate,
  };
}
