import * as THREE from 'three';

import { evaluateAtmosphericField, generateCinematicAtmosphereMaps, HERO_STORMS } from './filmAtmosphereGen.js';

const SUN_DIRECTION = new THREE.Vector3(-18, 14, 16).normalize();

function applyEmeraldAerialShader(material, hasCloudHeight = false) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = { value: SUN_DIRECTION };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        ${hasCloudHeight ? 'attribute float aCloudHeight;\nvarying float vCloudHeight;' : ''}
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
        ${hasCloudHeight ? 'vCloudHeight = aCloudHeight;' : ''}
        vPlanetViewDir = normalize(-mvPosition.xyz);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSunDir;
        ${hasCloudHeight ? 'varying float vCloudHeight;' : ''}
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
          hasCloudHeight
            ? `
        // Depth-based self-shadowing inside recessed storm eyes & lower troughs
        float depthOcc = 0.56 + 0.44 * smoothstep(0.06, 0.52, vCloudHeight);
        gl_FragColor.rgb *= mix(1.0, depthOcc, 0.72);

        // Warm-emerald subsurface glow where upper cloud ridges catch sunlight
        float crestScatter = smoothstep(0.56, 0.94, vCloudHeight) * dayFactor;
        gl_FragColor.rgb += vec3(0.045, 0.105, 0.035) * crestScatter;
        `
            : ''
        }

        // Subtle emerald-teal environmental fill on shadow hemisphere
        gl_FragColor.rgb += vec3(0.012, 0.048, 0.048) * nightBounce;

        // Soft cyan-green Rayleigh grazing aerial haze connecting cloud deck to limb
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.7) * (0.18 + 0.82 * dayFactor) * 0.28;
        vec3 skyHue = mix(vec3(0.06, 0.28, 0.34), vec3(0.22, 0.78, 0.70), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.45));
        #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () => `film_emerald_aerial_v3_${hasCloudHeight ? 'h' : 'c'}`;
}

function createStormEvolutionMaterial() {
  const dirs = HERO_STORMS.map((s) => new THREE.Vector3(s.dir[0], s.dir[1], s.dir[2]));
  const radii = new THREE.Vector3(HERO_STORMS[0].radius, HERO_STORMS[1].radius, HERO_STORMS[2].radius);

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: SUN_DIRECTION },
      uStorm0: { value: dirs[0] },
      uStorm1: { value: dirs[1] },
      uStorm2: { value: dirs[2] },
      uRadii: { value: radii },
    },
    vertexShader: `
      varying vec3 vObjDir;
      varying vec3 vWorldNorm;
      void main() {
        vObjDir = normalize(position);
        vWorldNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uStorm0;
      uniform vec3 uStorm1;
      uniform vec3 uStorm2;
      uniform vec3 uRadii;
      varying vec3 vObjDir;
      varying vec3 vWorldNorm;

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

      float turbulentFilament(vec3 p, vec3 center, float rad, float speed) {
        float d = distance(p, center);
        if (d > rad) return 0.0;
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), center));
        vec3 up = normalize(cross(center, right));
        vec3 delta = p - center;
        float lx = dot(delta, right) / 1.48;
        float ly = dot(delta, up);
        float normR = length(vec2(lx, ly)) / rad;
        float twist = uTime * speed + 1.4 * smoothstep(1.0, 0.0, normR);
        float c = cos(twist);
        float s = sin(twist);
        vec3 advected = vec3(lx * c - ly * s, lx * s + ly * c, normR) * 6.5;
        float n1 = noise3(advected);
        float n2 = noise3(advected * 2.15 + n1 * 1.4);
        float ringMask = smoothstep(0.20, 0.48, normR) * (1.0 - smoothstep(0.55, 0.96, normR));
        return smoothstep(0.45, 0.85, n1 * 0.55 + n2 * 0.55) * ringMask;
      }

      void main() {
        vec3 p = normalize(vObjDir);
        float w0 = turbulentFilament(p, uStorm0, uRadii.x, 0.16);
        float w1 = turbulentFilament(p, uStorm1, uRadii.y, 0.11);
        float w2 = turbulentFilament(p, uStorm2, uRadii.z, 0.21);
        float wisp = max(w0, max(w1, w2));
        float sunLit = smoothstep(-0.35, 0.65, dot(normalize(vWorldNorm), normalize(uSunDir))) * 0.86 + 0.14;
        float alpha = wisp * sunLit * 0.15;
        gl_FragColor = vec4(vec3(0.54, 0.92, 0.48) * alpha, alpha);
      }
    `,
  });
}

function createFilmLimbMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#4ADDB8') },
      uIntensity: { value: 0.85 },
      uBaseOpacity: { value: 0.44 },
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

function createFilmOuterHazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#1B9B8E') },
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

export function createCinematicMindPlanet(group, config, disposables) {
  const { radius } = config;

  // 1. Displaced 3D atmospheric cloud deck (raised billowing fronts + recessed vortex funnels)
  const deckGeo = new THREE.SphereGeometry(radius, 224, 150);
  const posAttr = deckGeo.getAttribute('position');
  const heightValues = new Float32Array(posAttr.count);
  const dir = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    dir.fromBufferAttribute(posAttr, i).normalize();
    const { heightNorm, heightUnit } = evaluateAtmosphericField(dir.x, dir.y, dir.z, false);
    const displaced = radius * (1.0 + heightNorm);
    posAttr.setXYZ(i, dir.x * displaced, dir.y * displaced, dir.z * displaced);
    heightValues[i] = heightUnit;
  }
  posAttr.needsUpdate = true;
  deckGeo.setAttribute('aCloudHeight', new THREE.BufferAttribute(heightValues, 1));
  deckGeo.computeVertexNormals();

  const { map, roughnessMap, normalMap, cloudDensityMap } = generateCinematicAtmosphereMaps();
  const deckMat = new THREE.MeshPhysicalMaterial({
    map,
    roughnessMap,
    normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughness: 0.90,
    metalness: 0.02,
    clearcoat: 0.12,
    clearcoatRoughness: 0.48,
    sheen: 0.28,
    sheenColor: new THREE.Color('#8CE89E'),
    sheenRoughness: 0.68,
  });
  applyEmeraldAerialShader(deckMat, true);

  const bodyMesh = new THREE.Mesh(deckGeo, deckMat);
  bodyMesh.userData.planetId = config.id;
  bodyMesh.rotation.y = -0.18;
  group.add(bodyMesh);

  // 2. Sub-deck abyssal haze safety shell beneath deepest vortex funnels
  const deepGeo = new THREE.SphereGeometry(radius * 0.976, 96, 64);
  const deepMat = new THREE.MeshStandardMaterial({
    color: '#063329',
    emissive: '#073B2E',
    emissiveIntensity: 0.22,
    roughness: 0.96,
    metalness: 0.0,
  });
  const deepMesh = new THREE.Mesh(deepGeo, deepMat);
  deepMesh.userData.planetId = config.id;
  bodyMesh.add(deepMesh);

  // 3. Per-storm evolving turbulent lime filaments locked above raised storm eyewalls
  const evolutionGeo = new THREE.SphereGeometry(radius * 1.029, 72, 54);
  const evolutionMat = createStormEvolutionMaterial();
  const evolutionMesh = new THREE.Mesh(evolutionGeo, evolutionMat);
  bodyMesh.add(evolutionMesh);

  // 4. Mid-altitude & high-altitude multi-radius parallax cloud decks clearing all 1.027*R crests
  const midCloudGeo = new THREE.SphereGeometry(radius * 1.035, 72, 54);
  const midCloudMat = new THREE.MeshStandardMaterial({
    map: cloudDensityMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
    roughness: 0.90,
  });
  applyEmeraldAerialShader(midCloudMat, false);
  const midCloudMesh = new THREE.Mesh(midCloudGeo, midCloudMat);
  midCloudMesh.rotation.z = 0.18;
  group.add(midCloudMesh);

  const highCloudMap = cloudDensityMap.clone();
  highCloudMap.needsUpdate = true;
  const highCloudGeo = new THREE.SphereGeometry(radius * 1.045, 64, 48);
  const highCloudMat = new THREE.MeshStandardMaterial({
    map: highCloudMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.36,
    roughness: 0.94,
  });
  applyEmeraldAerialShader(highCloudMat, false);
  const highCloudMesh = new THREE.Mesh(highCloudGeo, highCloudMat);
  highCloudMesh.rotation.z = -0.16;
  highCloudMesh.rotation.y = 1.4;
  group.add(highCloudMesh);

  // 5. Thin cyan-emerald Rayleigh atmospheric rim + soft outer space fade
  const atmoGeo = new THREE.SphereGeometry(radius * 1.064, 64, 48);
  const atmoMat = createFilmLimbMaterial();
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  group.add(atmoMesh);

  const outerHazeGeo = new THREE.SphereGeometry(radius * 1.096, 48, 36);
  const outerHazeMat = createFilmOuterHazeMaterial();
  const outerHazeMesh = new THREE.Mesh(outerHazeGeo, outerHazeMat);
  group.add(outerHazeMesh);

  disposables.push(
    deckGeo,
    deckMat,
    map,
    roughnessMap,
    normalMap,
    deepGeo,
    deepMat,
    evolutionGeo,
    evolutionMat,
    midCloudGeo,
    midCloudMat,
    cloudDensityMap,
    highCloudGeo,
    highCloudMat,
    highCloudMap,
    atmoGeo,
    atmoMat,
    outerHazeGeo,
    outerHazeMat
  );

  const animate = (elapsed, delta) => {
    evolutionMat.uniforms.uTime.value = elapsed;
    midCloudMesh.rotation.y += config.orbitSpeed * 1.24 * delta;
    highCloudMesh.rotation.y += config.orbitSpeed * 1.62 * delta;
    highCloudMap.offset.x = (elapsed * 0.008) % 1;
  };

  return {
    bodyMesh,
    atmoMesh,
    animate,
  };
}
