import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

import { isWebGLAvailable } from '../../../universe/scene/createSceneStage';
import { createStarfieldAndNebula } from '../../../universe/scene/createStarfieldAndNebula';

const DEFAULT_FRAMING = {
  security: { x: 4.1, y: -5.38, z: -6.95, camX: 0.006, camY: -0.004 },
  arrival: { x: 4.15, y: -5.45, z: -7.1, camX: 0.0, camY: 0.0 },
  transmission: { x: 4.3, y: -5.55, z: -7.4, camX: -0.008, camY: 0.004 },
  intro: { x: 4.45, y: -5.68, z: -7.8, camX: -0.01, camY: 0.006 },
  dimensions: { x: 4.6, y: -5.85, z: -8.3, camX: -0.012, camY: 0.008 },
  decision: { x: 4.3, y: -5.55, z: -7.5, camX: 0.0, camY: 0.0 },
};

function createCosmicAccentCloud({ primary = 'rgba(139, 92, 246, 0.36)', secondary = 'rgba(56, 189, 248, 0.18)' } = {}) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g1 = ctx.createRadialGradient(110, 108, 12, 110, 108, 128);
  g1.addColorStop(0, primary);
  g1.addColorStop(0.45, secondary);
  g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(42, 28), mat);
  mesh.position.set(-10, 5.2, -38);
  mesh.rotation.z = -0.28;
  return { mesh, tex, mat };
}

const OrbitalSpaceStage = ({
  activeSceneId = 'security',
  planetMeta,
  createPlanet,
  planetPose = { bodyY: -0.35, groupX: 0.22, rotSpeedScale: 0.22 },
  nebulaPalette,
}) => {
  const containerRef = useRef(null);
  const sceneIdRef = useRef(activeSceneId);
  const glitchImpulseRef = useRef(0);
  const setupRef = useRef({ planetMeta, createPlanet, planetPose, nebulaPalette });
  setupRef.current = { planetMeta, createPlanet, planetPose, nebulaPalette };

  useEffect(() => {
    const prev = sceneIdRef.current;
    sceneIdRef.current = activeSceneId;
    if (activeSceneId === 'security' && prev !== 'security') {
      glitchImpulseRef.current = 0.85;
    }
  }, [activeSceneId]);

  useEffect(() => {
    const container = containerRef.current;
    const { planetMeta: meta, createPlanet: buildPlanet, planetPose: pose, nebulaPalette: nebColors } = setupRef.current;
    if (!container || !isWebGLAvailable() || typeof buildPlanet !== 'function') return undefined;

    let disposed = false;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.05, 220);
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, -10);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight('#82b4f0', '#070f24', 0.45);
    const keyLight = new THREE.DirectionalLight('#fff7ed', 2.05);
    keyLight.position.set(-18, 14, 16);
    const rimLight = new THREE.DirectionalLight('#55b8f8', 1.38);
    rimLight.position.set(16, -6, -24);
    scene.add(hemiLight, keyLight, rimLight);

    const environment = createStarfieldAndNebula(scene);
    environment.setReveal(1, 1);
    const accentNebula = createCosmicAccentCloud(nebColors);
    scene.add(accentNebula.mesh);

    const disposables = [];
    const planetGroup = new THREE.Group();
    const planetObj = buildPlanet(
      planetGroup,
      { id: meta.id, radius: 6.2, orbitSpeed: meta.orbitSpeed || 0.14 },
      disposables
    );
    if (planetObj?.bodyMesh) {
      planetObj.bodyMesh.rotation.y = pose.bodyY ?? -0.35;
    }
    planetGroup.rotation.x = pose.groupX ?? 0.22;
    const initialFrame = DEFAULT_FRAMING[sceneIdRef.current] || DEFAULT_FRAMING.security;
    planetGroup.position.set(initialFrame.x, initialFrame.y, initialFrame.z);
    scene.add(planetGroup);

    let lookTargetX = 0;
    let lookTargetY = 0;
    const handlePointerMove = (event) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      lookTargetX = ((event.clientX / w) - 0.5) * 0.055;
      lookTargetY = -((event.clientY / h) - 0.5) * 0.038;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let curLookX = 0;
    let curLookY = 0;

    const animate = () => {
      if (disposed) return;
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const smooth = 1 - Math.exp(-3.6 * delta);

      const target = DEFAULT_FRAMING[sceneIdRef.current] || DEFAULT_FRAMING.security;
      const isNarrow = camera.aspect < 1.05;
      const aspectScale = isNarrow ? 0.30 : camera.aspect < 1.35 ? 0.75 : 1.0;

      planetGroup.position.x += (target.x * aspectScale - planetGroup.position.x) * smooth;
      planetGroup.position.y +=
        ((isNarrow ? target.y - 0.65 : target.y) + Math.sin(elapsed * 0.4) * 0.045 - planetGroup.position.y) * smooth;
      planetGroup.position.z += ((isNarrow ? target.z - 2.4 : target.z) - planetGroup.position.z) * smooth;

      if (planetObj?.bodyMesh) {
        planetObj.bodyMesh.rotation.y += (meta.orbitSpeed || 0.14) * (pose.rotSpeedScale ?? 0.22) * delta;
      }
      planetObj?.animate?.(elapsed, delta);
      environment.update(elapsed * 0.55, delta);

      if (glitchImpulseRef.current > 0.005) {
        glitchImpulseRef.current *= Math.exp(-5.4 * delta);
      } else {
        glitchImpulseRef.current = 0;
      }
      const shakeX = glitchImpulseRef.current * Math.sin(elapsed * 56) * 0.016;
      const shakeY = glitchImpulseRef.current * Math.cos(elapsed * 44) * 0.011;

      curLookX += (lookTargetX - curLookX) * smooth;
      curLookY += (lookTargetY - curLookY) * smooth;

      camera.position.x = target.camX + Math.sin(elapsed * 0.45) * 0.002 + shakeX;
      camera.position.y = target.camY + Math.cos(elapsed * 0.38) * 0.0015 + shakeY;
      camera.lookAt(curLookX * 2.2, curLookY * 2.0, -4.0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      environment.dispose();
      accentNebula.mesh.geometry.dispose();
      accentNebula.mat.dispose();
      accentNebula.tex.dispose();
      disposables.forEach((item) => item?.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={containerRef} className="ds-space-canvas" aria-hidden="true" />;
};

export default OrbitalSpaceStage;
