import * as THREE from 'three';

import {
  createBrushedGunmetalMaps,
  createPortalHaloMaterial,
  createPortalVortexMaterial,
} from './portalShaders';

function addCardinalClampHousing(parent, angle, R, gunmetalMat, darkTrimMat, greenGlowMat, accentLedMat, disposables) {
  const pivot = new THREE.Group();
  pivot.rotation.z = angle;

  const isHorizontal = Math.abs(Math.cos(angle)) > 0.7;
  const housingW = isHorizontal ? 0.62 : 0.48;
  const housingH = isHorizontal ? 0.46 : 0.56;
  const housingD = isHorizontal ? 0.68 : 0.58;

  const blockGeo = new THREE.BoxGeometry(housingW, housingH, housingD);
  const block = new THREE.Mesh(blockGeo, gunmetalMat);
  block.position.set(R * 1.03, 0, 0);
  pivot.add(block);
  disposables.push(blockGeo);

  const shoulderGeo = new THREE.BoxGeometry(housingW * 0.68, housingH * 1.24, housingD * 0.74);
  const shoulder = new THREE.Mesh(shoulderGeo, darkTrimMat);
  shoulder.position.set(R * 1.08, 0, 0);
  pivot.add(shoulder);
  disposables.push(shoulderGeo);

  if (isHorizontal) {
    // Extended power docking wing (Left & Right manifolds matching reference)
    const wingGeo = new THREE.BoxGeometry(0.42, 0.24, 0.46);
    const wing = new THREE.Mesh(wingGeo, gunmetalMat);
    wing.position.set(R * 1.22, 0, 0);
    pivot.add(wing);
    disposables.push(wingGeo);

    // Three micro telemetry pips on clamp face
    const pipGeo = new THREE.BoxGeometry(0.05, 0.045, 0.06);
    disposables.push(pipGeo);
    [-0.1, 0, 0.1].forEach((zOff) => {
      const pipA = new THREE.Mesh(pipGeo, accentLedMat);
      pipA.position.set(R * 1.18, housingH * 0.3, zOff);
      const pipB = new THREE.Mesh(pipGeo, accentLedMat);
      pipB.position.set(R * 1.18, -housingH * 0.3, zOff);
      pivot.add(pipA, pipB);
    });
  } else {
    // Top & Bottom twin vertical emerald vents (matching top/bottom clamps in reference)
    const slitGeo = new THREE.BoxGeometry(0.14, 0.055, 0.04);
    disposables.push(slitGeo);
    [-0.08, 0.08].forEach((xOff) => {
      const slitFront = new THREE.Mesh(slitGeo, greenGlowMat);
      slitFront.position.set(R * 1.04 + xOff, 0, housingD * 0.505);
      const slitBack = new THREE.Mesh(slitGeo, greenGlowMat);
      slitBack.position.set(R * 1.04 + xOff, 0, -housingD * 0.505);
      pivot.add(slitFront, slitBack);
    });
  }

  parent.add(pivot);
}

const DEFAULT_PORTAL_THEME = {
  gunmetal: '#2c394a',
  stripColor: '#22c55e',
  stripEmissive: '#22ff66',
  ledColor: '#bef264',
  ledEmissive: '#84cc16',
  particleColor: '#6ee7b7',
  lightColor: '#22c55e',
  shaderPalette: undefined,
};

export function createWebsitePortal(group, config, disposables, theme = DEFAULT_PORTAL_THEME) {
  const t = { ...DEFAULT_PORTAL_THEME, ...theme };
  const R = config.radius || 2.35;
  const { map: metalMap, roughnessMap: metalRough } = createBrushedGunmetalMaps();
  disposables.push(metalMap, metalRough);

  // Face the portal gateway cleanly toward SV-01's home position
  group.lookAt(0, -1.95, 7.2);

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: t.gunmetal,
    map: metalMap,
    roughnessMap: metalRough,
    metalness: 0.84,
    roughness: 0.36,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: '#121822',
    metalness: 0.88,
    roughness: 0.42,
  });
  const steelAccentMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    metalness: 0.9,
    roughness: 0.28,
  });
  const greenStripMat = new THREE.MeshStandardMaterial({
    color: t.stripColor,
    emissive: new THREE.Color(t.stripEmissive),
    emissiveIntensity: 1.65,
    roughness: 0.2,
    metalness: 0.1,
  });
  const accentLedMat = new THREE.MeshStandardMaterial({
    color: t.ledColor,
    emissive: new THREE.Color(t.ledEmissive),
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  disposables.push(gunmetalMat, darkTrimMat, steelAccentMat, greenStripMat, accentLedMat);

  // Primary chassis group (bodyMesh keeps selection targeting compatible)
  const chassisGeo = new THREE.TorusGeometry(R, R * 0.16, 20, 72);
  const bodyMesh = new THREE.Mesh(chassisGeo, darkTrimMat);
  bodyMesh.userData.planetId = config.id;
  group.add(bodyMesh);
  disposables.push(chassisGeo);

  // Stepped inner bevel & front/rear armor trim collars
  const innerRimGeo = new THREE.TorusGeometry(R * 0.835, 0.042, 14, 72);
  const innerRim = new THREE.Mesh(innerRimGeo, greenStripMat);
  group.add(innerRim);
  disposables.push(innerRimGeo);

  const innerTrimGeo = new THREE.TorusGeometry(R * 0.87, 0.065, 12, 64);
  const innerTrim = new THREE.Mesh(innerTrimGeo, steelAccentMat);
  group.add(innerTrim);
  disposables.push(innerTrimGeo);

  // 24 segmented mechanical outer armor plates rotating slowly inside housing
  const segmentRing = new THREE.Group();
  const segCount = 24;
  const segGeo = new THREE.BoxGeometry(R * 0.18, R * 0.22, R * 0.31);
  disposables.push(segGeo);
  for (let i = 0; i < segCount; i += 1) {
    const a = (i / segCount) * Math.PI * 2;
    const plate = new THREE.Mesh(segGeo, i % 3 === 0 ? steelAccentMat : gunmetalMat);
    plate.position.set(Math.cos(a) * R * 0.99, Math.sin(a) * R * 0.99, 0);
    plate.rotation.z = a;
    plate.userData.planetId = config.id;
    segmentRing.add(plate);
  }
  group.add(segmentRing);

  // Counter-rotating inner aperture shutter fins
  const shutterRing = new THREE.Group();
  const finGeo = new THREE.BoxGeometry(R * 0.08, R * 0.045, 0.12);
  disposables.push(finGeo);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, steelAccentMat);
    fin.position.set(Math.cos(a) * R * 0.815, Math.sin(a) * R * 0.815, 0);
    fin.rotation.z = a + 0.32;
    shutterRing.add(fin);
  }
  group.add(shutterRing);

  // 4 cardinal clamp housings
  [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach((angle) => {
    addCardinalClampHousing(group, angle, R, gunmetalMat, darkTrimMat, greenStripMat, accentLedMat, disposables);
  });

  // 4 curved outer green energy arc strips in diagonal quadrants
  const arcGeo = new THREE.TorusGeometry(R * 1.11, 0.036, 10, 28, Math.PI * 0.24);
  disposables.push(arcGeo);
  [0.13, 0.63, 1.13, 1.63].forEach((turn) => {
    const arcMesh = new THREE.Mesh(arcGeo, greenStripMat);
    arcMesh.rotation.z = Math.PI * turn;
    group.add(arcMesh);
  });

  // Central swirling dimensional vortex (pure energy core, no icon or branding)
  const vortexMat = createPortalVortexMaterial(t.shaderPalette);
  const vortexGeo = new THREE.CircleGeometry(R * 0.83, 64);
  const vortexFront = new THREE.Mesh(vortexGeo, vortexMat);
  vortexFront.position.z = 0.03;
  vortexFront.userData.planetId = config.id;
  const vortexBack = new THREE.Mesh(vortexGeo, vortexMat);
  vortexBack.position.z = -0.03;
  vortexBack.userData.planetId = config.id;
  group.add(vortexFront, vortexBack);
  disposables.push(vortexGeo, vortexMat);

  // Subtle exterior atmospheric arc halo (also acts as uniform-controlled atmoMesh)
  const haloMat = createPortalHaloMaterial(t.shaderPalette);
  const haloGeo = new THREE.PlaneGeometry(R * 2.95, R * 2.95);
  const atmoMesh = new THREE.Mesh(haloGeo, haloMat);
  atmoMesh.position.z = 0.02;
  group.add(atmoMesh);
  disposables.push(haloGeo, haloMat);

  // Floating inward-drifting energy particles
  const particleCount = 88;
  const pPos = new Float32Array(particleCount * 3);
  const pSeeds = new Float32Array(particleCount * 2);
  for (let i = 0; i < particleCount; i += 1) {
    const theta = (i / particleCount) * Math.PI * 2 + (i % 5) * 0.31;
    const rad = R * (0.28 + ((i * 37) % 100) * 0.0068);
    pPos[i * 3] = Math.cos(theta) * rad;
    pPos[i * 3 + 1] = Math.sin(theta) * rad;
    pPos[i * 3 + 2] = (((i * 19) % 100) / 100 - 0.5) * 0.42;
    pSeeds[i * 2] = theta;
    pSeeds[i * 2 + 1] = rad;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: t.particleColor,
    size: 0.085,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  group.add(particles);
  disposables.push(particleGeo, particleMat);

  // Four subtle peripheral space rock shards matching the reference framing
  const rockGeo = new THREE.DodecahedronGeometry(0.14, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9, metalness: 0.12 });
  disposables.push(rockGeo, rockMat);
  const rocks = [
    [-R * 1.68, -R * 0.92, 0.4, 1.15],
    [-R * 1.52, -R * 1.32, -0.35, 0.75],
    [R * 1.58, R * 0.25, 0.28, 0.95],
    [R * 1.48, -R * 0.62, -0.42, 0.8],
  ].map(([rx, ry, rz, scale], idx) => {
    const m = new THREE.Mesh(rockGeo, rockMat);
    m.position.set(rx, ry, rz);
    m.scale.setScalar(scale);
    m.rotation.set(idx * 1.1, idx * 0.7, idx * 0.4);
    group.add(m);
    return m;
  });

  // Controlled portal glow illuminating nearby ring bevels & ship during entry
  const portalLight = new THREE.PointLight(t.lightColor, 1.15, 16, 2);
  portalLight.position.set(0, 0, 1.1);
  group.add(portalLight);
  disposables.push(portalLight);

  const animate = (elapsed, _delta, entryBoost = 0) => {
    const boost = THREE.MathUtils.clamp(entryBoost, 0, 1);
    const pulse = 0.88 + Math.sin(elapsed * 2.4) * 0.12;

    segmentRing.rotation.z = elapsed * (0.08 + boost * 0.35);
    shutterRing.rotation.z = -elapsed * (0.22 + boost * 0.75);
    particles.rotation.z = elapsed * (0.26 + boost * 0.9);

    vortexMat.uniforms.uTime.value = elapsed;
    vortexMat.uniforms.uBoost.value = boost;
    haloMat.uniforms.uTime.value = elapsed;
    haloMat.uniforms.uBoost.value = boost;

    greenStripMat.emissiveIntensity = (1.55 + boost * 1.3) * pulse;
    accentLedMat.emissiveIntensity = 1.1 + 0.35 * Math.sin(elapsed * 3.8);
    portalLight.intensity = (1.15 + boost * 2.1) * pulse * (atmoMesh.material.uniforms.uIntensity.value / 0.85);
    particleMat.opacity = Math.min(1, (0.65 + boost * 0.3) * (atmoMesh.material.uniforms.uIntensity.value / 0.85));

    rocks.forEach((rock, idx) => {
      rock.rotation.x += 0.002 * (idx % 2 === 0 ? 1 : -1);
      rock.rotation.y += 0.0026;
    });
  };

  return { bodyMesh, atmoMesh, animate };
}
