import * as THREE from 'three';

import { createAtmosphereMaterial, createPlanetMaps } from './planetTextures';
import { createCinematicMindPlanet } from './planets/createCinematicMindPlanet';
import { createDesignStudioPlanet } from './planets/createDesignStudioPlanet';
import { createLearnerTerminalPlanet } from './planets/createLearnerTerminalPlanet';
import { createSokkaLabPlanet } from './planets/createSokkaLabPlanet';
import { createSoulAndLogicPlanet } from './planets/createSoulAndLogicPlanet';
import { createLinkedInPortal } from './portals/createLinkedInPortal';
import { createWebsitePortal } from './portals/createWebsitePortal';

function addThemeAccessories(group, planetConfig, disposables) {
  const { radius, theme, atmosphereColor } = planetConfig;
  const accent = new THREE.Color(atmosphereColor);
  const animatedAccessories = [];

  if (theme === 'architect') {
    const ringGeo = new THREE.TorusGeometry(radius * 1.48, 0.045, 16, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#d8b4fe',
      emissive: '#9333ea',
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(Math.PI * 0.36, 0.2, 0.3);
    group.add(ring);

    const outerGeo = new THREE.RingGeometry(radius * 1.66, radius * 1.72, 64);
    const outerMat = new THREE.MeshBasicMaterial({
      color: '#c084fc',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(outerGeo, outerMat);
    outerRing.rotation.set(-Math.PI * 0.32, 0.4, 0);
    group.add(outerRing);

    disposables.push(ringGeo, ringMat, outerGeo, outerMat);
    animatedAccessories.push((t) => {
      ring.rotation.z = t * 0.25;
      outerRing.rotation.z = -t * 0.16;
    });
  } else if (theme === 'cinema') {
    const diskGeo = new THREE.RingGeometry(radius * 1.32, radius * 1.78, 72);
    const diskMat = new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const disk = new THREE.Mesh(diskGeo, diskMat);
    disk.rotation.set(Math.PI * 0.42, -0.25, 0.15);
    group.add(disk);

    const moonGeo = new THREE.SphereGeometry(radius * 0.18, 20, 20);
    const moonMat = new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.6, metalness: 0.2 });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    group.add(moon);

    disposables.push(diskGeo, diskMat, moonGeo, moonMat);
    animatedAccessories.push((t) => {
      moon.position.set(Math.cos(t * 0.55) * radius * 1.9, Math.sin(t * 0.55) * 0.45, Math.sin(t * 0.55) * radius * 1.9);
    });
  } else if (theme === 'bioluminescent') {
    const shellGeo = new THREE.SphereGeometry(radius * 1.07, 32, 32);
    const shellMat = new THREE.MeshBasicMaterial({
      color: accent,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    const moonGeo = new THREE.SphereGeometry(radius * 0.14, 18, 18);
    const moonMat = new THREE.MeshStandardMaterial({
      color: '#a5f3fc',
      emissive: '#06b6d4',
      emissiveIntensity: 0.5,
      roughness: 0.4,
    });
    const moonA = new THREE.Mesh(moonGeo, moonMat);
    const moonB = new THREE.Mesh(moonGeo, moonMat);
    group.add(moonA, moonB);

    disposables.push(shellGeo, shellMat, moonGeo, moonMat);
    animatedAccessories.push((t) => {
      shell.rotation.y = -t * 0.12;
      moonA.position.set(Math.cos(t * 0.42) * radius * 1.7, 0.6, Math.sin(t * 0.42) * radius * 1.7);
      moonB.position.set(Math.cos(-t * 0.35 + 2) * radius * 2.05, -0.7, Math.sin(-t * 0.35 + 2) * radius * 2.05);
    });
  } else if (theme === 'cyber') {
    const latticeGeo = new THREE.IcosahedronGeometry(radius * 1.24, 1);
    const latticeMat = new THREE.MeshBasicMaterial({
      color: '#34d399',
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const lattice = new THREE.Mesh(latticeGeo, latticeMat);
    group.add(lattice);

    const ringGeo = new THREE.TorusGeometry(radius * 1.52, 0.03, 12, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.65 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(Math.PI * 0.45, 0.3, 0);
    group.add(ring);

    disposables.push(latticeGeo, latticeMat, ringGeo, ringMat);
    animatedAccessories.push((t) => {
      lattice.rotation.y = t * 0.22;
      lattice.rotation.x = t * 0.09;
      ring.rotation.z = -t * 0.3;
    });
  } else {
    const ionRingGeo = new THREE.TorusGeometry(radius * 1.44, 0.035, 16, 72);
    const ionRingMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.72 });
    const ionRing = new THREE.Mesh(ionRingGeo, ionRingMat);
    ionRing.rotation.set(Math.PI * 0.38, -0.35, 0);
    group.add(ionRing);

    const probeGeo = new THREE.OctahedronGeometry(radius * 0.14, 0);
    const probeMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.2,
      metalness: 0.9,
      roughness: 0.15,
    });
    const probes = [0, 1, 2].map(() => {
      const probe = new THREE.Mesh(probeGeo, probeMat);
      group.add(probe);
      return probe;
    });

    disposables.push(ionRingGeo, ionRingMat, probeGeo, probeMat);
    animatedAccessories.push((t) => {
      ionRing.rotation.z = t * 0.35;
      probes.forEach((probe, idx) => {
        const angle = t * 0.7 + (idx * Math.PI * 2) / 3;
        probe.position.set(
          Math.cos(angle) * radius * 1.65,
          Math.sin(angle * 1.5) * 0.55,
          Math.sin(angle) * radius * 1.65
        );
        probe.rotation.y = t * 1.4;
      });
    });
  }

  return animatedAccessories;
}

function collectPlanetRevealTargets(group) {
  const targets = [];
  group.traverse((node) => {
    if (!node.material || !node.material.visible) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    mats.forEach((mat) => {
      if (!targets.some((t) => t.mat === mat)) {
        targets.push({
          mat,
          origTransparent: Boolean(mat.transparent),
          origOpacity: mat.opacity ?? 1,
          origEnv: mat.envMapIntensity ?? 1,
          origEmissive: mat.emissiveIntensity ?? 0,
          hasUIntensity: Boolean(mat.uniforms?.uIntensity),
          hasUBaseOpacity: Boolean(mat.uniforms?.uBaseOpacity),
          origUBaseOpacity: mat.uniforms?.uBaseOpacity?.value ?? 1,
        });
      }
    });
  });
  return targets;
}

function applyEntryReveal(entry, amount) {
  const clamped = THREE.MathUtils.clamp(amount, 0, 1);
  entry.reveal = clamped;
  entry.group.visible = clamped > 0.005;

  if (clamped >= 0.995) {
    if (!entry.restored) {
      entry.restored = true;
      entry.revealTargets.forEach((t) => {
        // Keep origTransparent state without forcing shader recompile unless originally opaque & now settling
        t.mat.opacity = t.origOpacity;
        t.mat.envMapIntensity = t.origEnv;
        if ('emissiveIntensity' in t.mat) t.mat.emissiveIntensity = t.origEmissive;
        if (t.hasUBaseOpacity) t.mat.uniforms.uBaseOpacity.value = t.origUBaseOpacity;
        if (!t.origTransparent && t.mat.transparent) {
          t.mat.transparent = false;
        }
      });
    }
    return;
  }

  entry.restored = false;
  entry.revealTargets.forEach((t) => {
    if (!t.hasUIntensity && !t.mat.transparent) {
      t.mat.transparent = true;
    }
    t.mat.opacity = t.origOpacity * clamped;
    t.mat.envMapIntensity = t.origEnv * clamped;
    if ('emissiveIntensity' in t.mat) t.mat.emissiveIntensity = t.origEmissive * clamped;
    if (t.hasUBaseOpacity) t.mat.uniforms.uBaseOpacity.value = t.origUBaseOpacity * clamped;
  });
}

export async function createPlanetSystem(scene, planetConfigs, { onPlanetBuilt, shouldAbort } = {}) {
  const root = new THREE.Group();
  root.name = 'PlanetsSystem';

  const disposables = [];
  const entries = new Map();
  const interactiveMeshes = [];
  let hoveredId = null;
  let selectedId = null;
  let globalReveal = 0;

  for (let index = 0; index < planetConfigs.length; index += 1) {
    if (shouldAbort?.()) break;
    const config = planetConfigs[index];
    const group = new THREE.Group();
    group.name = `Planet_${config.id}`;
    group.position.set(...config.coords3D);

    let bodyMesh;
    let atmoMesh;
    let accessoryAnimators = [];

    if (config.id === 'design') {
      const designWorld = createDesignStudioPlanet(group, config, disposables);
      bodyMesh = designWorld.bodyMesh;
      atmoMesh = designWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta) => designWorld.animate(elapsed, delta)];
    } else if (config.id === 'film') {
      const filmWorld = createCinematicMindPlanet(group, config, disposables);
      bodyMesh = filmWorld.bodyMesh;
      atmoMesh = filmWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta) => filmWorld.animate(elapsed, delta)];
    } else if (config.id === 'soul') {
      const soulWorld = createSoulAndLogicPlanet(group, config, disposables);
      bodyMesh = soulWorld.bodyMesh;
      atmoMesh = soulWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta) => soulWorld.animate(elapsed, delta)];
    } else if (config.id === 'code') {
      const codeWorld = createLearnerTerminalPlanet(group, config, disposables);
      bodyMesh = codeWorld.bodyMesh;
      atmoMesh = codeWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta) => codeWorld.animate(elapsed, delta)];
    } else if (config.id === 'lab') {
      const labWorld = createSokkaLabPlanet(group, config, disposables);
      bodyMesh = labWorld.bodyMesh;
      atmoMesh = labWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta) => labWorld.animate(elapsed, delta)];
    } else if (config.id === 'portal-website') {
      const portalWorld = createWebsitePortal(group, config, disposables);
      bodyMesh = portalWorld.bodyMesh;
      atmoMesh = portalWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta, entryBoost) => portalWorld.animate(elapsed, delta, entryBoost)];
    } else if (config.id === 'portal-linkedin') {
      const portalWorld = createLinkedInPortal(group, config, disposables);
      bodyMesh = portalWorld.bodyMesh;
      atmoMesh = portalWorld.atmoMesh;
      accessoryAnimators = [(elapsed, delta, entryBoost) => portalWorld.animate(elapsed, delta, entryBoost)];
    } else {
      const { map, bumpMap, emissiveMap } = createPlanetMaps(config.theme);
      const sphereGeo = new THREE.SphereGeometry(config.radius, 48, 48);
      const sphereMat = new THREE.MeshStandardMaterial({
        map,
        bumpMap,
        bumpScale: 0.06,
        emissiveMap,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.65,
        roughness: 0.68,
        metalness: 0.18,
      });
      bodyMesh = new THREE.Mesh(sphereGeo, sphereMat);
      bodyMesh.userData.planetId = config.id;
      group.add(bodyMesh);

      const atmoGeo = new THREE.SphereGeometry(config.radius * 1.15, 36, 36);
      const atmoMat = createAtmosphereMaterial(config.atmosphereColor, 0.9, 3.0);
      atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      group.add(atmoMesh);

      disposables.push(map, bumpMap, emissiveMap, sphereGeo, sphereMat, atmoGeo, atmoMat);
      accessoryAnimators = addThemeAccessories(group, config, disposables);
    }

    const hitGeo = new THREE.SphereGeometry(config.radius * 1.45, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.userData.planetId = config.id;
    group.add(hitMesh);
    interactiveMeshes.push(hitMesh, bodyMesh);

    disposables.push(hitGeo, hitMat);

    root.add(group);
    const entry = {
      config,
      group,
      bodyMesh,
      atmoMesh,
      baseY: config.coords3D[1],
      phaseOffset: index * 1.3,
      accessoryAnimators,
      revealTargets: collectPlanetRevealTargets(group),
      reveal: 0,
      restored: false,
    };
    applyEntryReveal(entry, 0);
    entries.set(config.id, entry);

    onPlanetBuilt?.(index + 1, planetConfigs.length, config);
    // Yield a macrotask + frame so Terminal typing timers and browser input never starve
    await new Promise((resolve) => window.setTimeout(resolve, 16));
  }

  scene.add(root);

  const setReveal = (amount) => {
    globalReveal = THREE.MathUtils.clamp(amount, 0, 1);
    let idx = 0;
    entries.forEach((entry) => {
      const stagger = idx * 0.08;
      const local = THREE.MathUtils.clamp((globalReveal - stagger) / Math.max(0.25, 1 - stagger), 0, 1);
      applyEntryReveal(entry, local);
      idx += 1;
    });
  };

  const update = (elapsed, delta, flightState) => {
    const portalTargetId = flightState?.portalTargetId || null;
    const portalEntryProgress = flightState?.portalEntryProgress || 0;

    entries.forEach((entry, id) => {
      const { config, group, bodyMesh, atmoMesh, baseY, phaseOffset, accessoryAnimators, reveal } = entry;
      if (config.kind !== 'external-portal') {
        bodyMesh.rotation.y += config.orbitSpeed * delta;
      }
      group.position.y = baseY + Math.sin(elapsed * 0.55 + phaseOffset) * 0.22;

      const entryBoost = portalTargetId === id ? portalEntryProgress : 0;
      accessoryAnimators.forEach((fn) => fn(elapsed + phaseOffset, delta, entryBoost));

      const isSelected = selectedId === id;
      const isHovered = hoveredId === id;
      const targetScale = isSelected ? 1.07 : isHovered ? 1.04 : 1.0;
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, Math.min(1, delta * 7));
      group.scale.setScalar(nextScale);

      const baseAtmo = (isSelected ? 1.25 : isHovered ? 1.05 : 0.85) + entryBoost * 0.9;
      atmoMesh.material.uniforms.uIntensity.value = baseAtmo * reveal;
    });
  };

  const getInteractiveMeshes = () => interactiveMeshes;

  const getPlanetWorldPosition = (id, target = new THREE.Vector3()) => {
    const entry = entries.get(id);
    if (!entry) return null;
    return entry.group.getWorldPosition(target);
  };

  const getProjectedMarkers = (camera, width, height) => {
    const vec = new THREE.Vector3();
    const result = [];
    entries.forEach(({ config, group }) => {
      group.getWorldPosition(vec);
      vec.y += config.radius * 1.45;
      vec.project(camera);
      const visible = vec.z < 1;
      result.push({
        id: config.id,
        label: config.label,
        tagline: config.tagline,
        sectorCode: config.sectorCode,
        color: config.atmosphereColor,
        x: (vec.x * 0.5 + 0.5) * width,
        y: (-vec.y * 0.5 + 0.5) * height,
        visible,
      });
    });
    return result;
  };

  const getSelectedTargetProjection = (camera, width, height) => {
    if (!selectedId || !camera) return null;
    const entry = entries.get(selectedId);
    if (!entry) return null;

    const worldPos = entry.group.getWorldPosition(new THREE.Vector3());
    const dist = worldPos.distanceTo(camera.position);
    const proj = worldPos.clone().project(camera);
    const visible = dist > 0.5 && proj.z < 1 && proj.z > -1;
    const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const worldRadius = entry.config.radius * entry.group.scale.x;
    const radius = visible ? (worldRadius * height) / (2 * Math.tan(halfFovRad) * dist) : 0;

    return {
      id: entry.config.id,
      x: (proj.x * 0.5 + 0.5) * width,
      y: (-proj.y * 0.5 + 0.5) * height,
      radius,
      visible,
    };
  };

  const dispose = () => {
    disposables.forEach((item) => item.dispose?.());
    scene.remove(root);
  };

  return {
    root,
    getInteractiveMeshes,
    getPlanetWorldPosition,
    getProjectedMarkers,
    getSelectedTargetProjection,
    setReveal,
    setHoveredPlanet: (id) => {
      hoveredId = id;
    },
    setSelectedPlanet: (id) => {
      selectedId = id;
    },
    update,
    dispose,
  };
}
