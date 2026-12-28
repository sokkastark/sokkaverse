import * as THREE from 'three';

import { evaluateCodeGeology, generateCodeMaps } from './codeTerrainGen.js';

const SUN_DIRECTION = new THREE.Vector3(-18, 14, 16).normalize();

function applyGlacialAerialShader(material, hasIceAttr = true) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = { value: SUN_DIRECTION };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        ${hasIceAttr ? 'attribute float aIceFactor;\nvarying float vIceFactor;' : ''}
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
        ${hasIceAttr ? 'vIceFactor = aIceFactor;' : ''}
        vPlanetViewDir = normalize(-mvPosition.xyz);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSunDir;
        ${hasIceAttr ? 'varying float vIceFactor;' : ''}
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`
      )
      .replace(
        '#include <dithering_fragment>',
        `float sunAlign = dot(normalize(vPlanetWorldNorm), normalize(uSunDir));
        float dayFactor = smoothstep(-0.32, 0.65, sunAlign);
        float nightBounce = smoothstep(0.20, -0.70, sunAlign);

        ${
          hasIceAttr
            ? `
        // Translucent glacial subsurface scatter inside seafoam-mint ice sheets
        float subsurface = smoothstep(-0.08, 0.72, sunAlign) * vIceFactor;
        gl_FragColor.rgb += vec3(0.055, 0.175, 0.165) * subsurface;
        `
            : ''
        }

        // Cool midnight-indigo ambient starlight fill on shadow hemisphere
        gl_FragColor.rgb += vec3(0.016, 0.032, 0.085) * nightBounce;

        // Pale cyan-blue Rayleigh grazing aerial scattering near planetary limb
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.20 + 0.80 * dayFactor) * 0.34;
        vec3 skyHue = mix(vec3(0.08, 0.22, 0.46), vec3(0.36, 0.82, 0.94), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.50));
        #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () => `code_glacial_v1_${hasIceAttr ? 't' : 'c'}`;
}

function createCodeLimbMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#7CE6FA') },
      uIntensity: { value: 0.85 },
      uBaseOpacity: { value: 0.54 },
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

function createCodeOuterHazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#2B90C8') },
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
        float glow = edgeFade * dayScatter * 0.34;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
  });
}

export function createLearnerTerminalPlanet(group, config, disposables) {
  const { radius } = config;

  // 1. Displaced 3D glacial cordillera & midnight-indigo trench sphere (240x160)
  const terrainGeo = new THREE.SphereGeometry(radius, 240, 160);
  const posAttr = terrainGeo.getAttribute('position');
  const iceValues = new Float32Array(posAttr.count);
  const dir = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    dir.fromBufferAttribute(posAttr, i).normalize();
    const { heightNorm, iceFactor } = evaluateCodeGeology(dir.x, dir.y, dir.z, false);
    const displacedRadius = radius * (1.0 + heightNorm);
    posAttr.setXYZ(i, dir.x * displacedRadius, dir.y * displacedRadius, dir.z * displacedRadius);
    iceValues[i] = iceFactor;
  }
  posAttr.needsUpdate = true;
  terrainGeo.setAttribute('aIceFactor', new THREE.BufferAttribute(iceValues, 1));
  terrainGeo.computeVertexNormals();

  const { map, roughnessMap, normalMap, cloudMap } = generateCodeMaps();
  const terrainMat = new THREE.MeshPhysicalMaterial({
    map,
    roughnessMap,
    normalMap,
    normalScale: new THREE.Vector2(0.90, 0.90),
    roughness: 0.86,
    metalness: 0.03,
    clearcoat: 0.18,
    clearcoatRoughness: 0.38,
  });
  applyGlacialAerialShader(terrainMat, true);

  const bodyMesh = new THREE.Mesh(terrainGeo, terrainMat);
  bodyMesh.userData.planetId = config.id;
  bodyMesh.rotation.y = 0.08;
  group.add(bodyMesh);

  // 2. Polar & valley mist cloud shell clearing all ~1.041*R highest mountain peaks
  const cloudGeo = new THREE.SphereGeometry(radius * 1.050, 72, 54);
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.62,
    roughness: 0.92,
  });
  applyGlacialAerialShader(cloudMat, false);
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  group.add(cloudMesh);

  // 3. Thin pale-cyan atmospheric Rayleigh scattering rim + soft space fade
  const atmoGeo = new THREE.SphereGeometry(radius * 1.058, 64, 48);
  const atmoMat = createCodeLimbMaterial();
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  group.add(atmoMesh);

  const outerHazeGeo = new THREE.SphereGeometry(radius * 1.090, 48, 36);
  const outerHazeMat = createCodeOuterHazeMaterial();
  const outerHazeMesh = new THREE.Mesh(outerHazeGeo, outerHazeMat);
  group.add(outerHazeMesh);

  disposables.push(
    terrainGeo,
    terrainMat,
    map,
    roughnessMap,
    normalMap,
    cloudGeo,
    cloudMat,
    cloudMap,
    atmoGeo,
    atmoMat,
    outerHazeGeo,
    outerHazeMat
  );

  const animate = (elapsed, delta) => {
    cloudMesh.rotation.y += config.orbitSpeed * 1.28 * delta;
    cloudMap.offset.x = (elapsed * 0.005) % 1;
  };

  return {
    bodyMesh,
    atmoMesh,
    animate,
  };
}
