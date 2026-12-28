import * as THREE from 'three';

import { planets as defaultPlanets } from '../../../data/planets';
import { createPlanetSystem } from './createPlanetSystem';
import { createSceneStage, isWebGLAvailable, waitNextFrame } from './createSceneStage';
import { createStarfieldAndNebula } from './createStarfieldAndNebula';
import { createFlightController } from './flightController';
import { createScenePointerControls } from './scenePointerControls';
import { createShipController } from './shipController';
import { loadSpaceshipAsset } from './spaceshipLoader';

export { isWebGLAvailable };

export async function createGalaxyScene({
  container,
  planetConfigs = defaultPlanets,
  shouldAbort,
  shouldStartReveal,
  onLoadProgress,
  onRevealComplete,
  onSelectPlanet,
  onHoverPlanet,
  onCameraPresetChange,
  onMarkersUpdate,
  onTargetUpdate,
  onTelemetryUpdate,
  onAssetReady,
  onContextLost,
  onEnvironmentDragStart,
}) {
  let disposed = false;
  const isAborted = () => disposed || Boolean(shouldAbort?.());

  // Yield 1 animation frame before creating a WebGL context so React StrictMode aborts cleanly
  await waitNextFrame();
  if (isAborted()) return null;

  const stage = createSceneStage(container);
  const { scene, camera, renderer, composer } = stage;

  let environment = null;
  let planetSystem = null;
  let shipController = null;
  let flightController = null;
  let pointerControls = null;

  // Synchronized loading, pause/resume & progressive reveal state
  let nebulaReveal = 0;
  let starsReveal = 0;
  let planetsReveal = 0;
  let shipReveal = 0;
  let nebulaTarget = 0;
  let starsTarget = 0;
  let planetsTarget = 0;
  let shipTarget = 0;
  let assetWeight = 0;
  let sceneCompiled = false;
  let revealDoneFired = false;
  let simElapsed = 0;
  let skipNextDelta = false;
  let isPaused = false;
  let pendingResize = false;
  let viewTransitionDir = 0;
  let viewTransitionStartMs = 0;
  let viewTransitionDone = null;
  let activeStage = 'renderer';
  let activeLabel = 'Initializing WebGL pipeline';
  let lastEmittedPct = -1;
  let lastEmittedLabel = '';

  const applyAllReveals = () => {
    environment?.setReveal(nebulaReveal, starsReveal);
    planetSystem?.setReveal(planetsReveal);
    shipController?.setReveal(shipReveal);
    stage.applyLightReveal(planetsReveal, shipReveal);
  };

  const emitSyncedProgress = () => {
    const canReveal = Boolean(shouldStartReveal?.());
    if (!canReveal) {
      if (lastEmittedPct !== 0) {
        lastEmittedPct = 0;
        lastEmittedLabel = 'Awaiting telemetry sync';
        onLoadProgress?.({ progress: 0, stage: 'waiting', label: lastEmittedLabel });
      }
      return;
    }

    const revealWeight =
      nebulaReveal * 0.26 + starsReveal * 0.22 + planetsReveal * 0.28 + shipReveal * 0.24;
    const asyncBonus = !sceneCompiled && assetWeight > 0.24 ? (assetWeight - 0.24) * 14 : 0;
    const rawPct = Math.round(revealWeight * 100 + asyncBonus);
    const boundedPct = revealDoneFired ? 100 : Math.min(99, rawPct);
    const nextPct = Math.max(lastEmittedPct < 0 ? 0 : lastEmittedPct, boundedPct);

    if (nextPct !== lastEmittedPct || activeLabel !== lastEmittedLabel) {
      lastEmittedPct = nextPct;
      lastEmittedLabel = activeLabel;
      onLoadProgress?.({ progress: nextPct, stage: activeStage, label: activeLabel });
    }
  };

  const handleContextLost = (event) => {
    event.preventDefault();
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  const syncViewportSize = () => {
    const nextW = container.clientWidth || window.innerWidth;
    const nextH = container.clientHeight || window.innerHeight;
    stage.resize(nextW, nextH);
    pendingResize = false;
  };

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.contentRect.width <= 0 || entry.contentRect.height <= 0) continue;
      if (isPaused) {
        pendingResize = true;
      } else {
        syncViewportSize();
      }
    }
  });
  resizeObserver.observe(container);

  const clock = new THREE.Clock();
  let frameId = 0;
  let lastHudSync = 0;

  const finishTransitionCallback = () => {
    const cb = viewTransitionDone;
    viewTransitionDone = null;
    cb?.();
  };

  const animate = () => {
    if (disposed || isPaused) {
      frameId = 0;
      return;
    }
    frameId = window.requestAnimationFrame(animate);

    const rawDelta = clock.getDelta();
    const delta = skipNextDelta ? 0 : Math.min(rawDelta, 0.05);
    const revealDelta = skipNextDelta ? 0 : Math.min(rawDelta, 0.14);
    skipNextDelta = false;
    simElapsed += delta;

    const currentW = container.clientWidth || window.innerWidth;
    const isMobile = currentW < 768;

    if (viewTransitionDir === -1) {
      const t = Math.min(1, (performance.now() - viewTransitionStartMs) / 700);
      shipReveal = 1 - THREE.MathUtils.smoothstep(t, 0, 0.45);
      planetsReveal = 1 - THREE.MathUtils.smoothstep(t, 0.15, 0.68);
      starsReveal = 1 - THREE.MathUtils.smoothstep(t, 0.35, 0.88);
      nebulaReveal = 1 - THREE.MathUtils.smoothstep(t, 0.5, 1.0);
      applyAllReveals();

      if (t >= 1) {
        shipReveal = 0;
        planetsReveal = 0;
        starsReveal = 0;
        nebulaReveal = 0;
        applyAllReveals();
        composer.render();
        isPaused = true;
        viewTransitionDir = 0;
        window.cancelAnimationFrame(frameId);
        frameId = 0;
        pointerControls?.clearHover();
        finishTransitionCallback();
        return;
      }
    } else if (viewTransitionDir === 1) {
      const t = Math.min(1, (performance.now() - viewTransitionStartMs) / 850);
      nebulaReveal = THREE.MathUtils.smoothstep(t, 0, 0.52);
      starsReveal = THREE.MathUtils.smoothstep(t, 0.16, 0.68);
      planetsReveal = THREE.MathUtils.smoothstep(t, 0.32, 0.86);
      shipReveal = THREE.MathUtils.smoothstep(t, 0.48, 1.0);
      applyAllReveals();

      if (t >= 1) {
        nebulaReveal = 1;
        starsReveal = 1;
        planetsReveal = 1;
        shipReveal = 1;
        revealDoneFired = true;
        applyAllReveals();
        viewTransitionDir = 0;
        finishTransitionCallback();
      }
    } else {
      const canReveal = Boolean(shouldStartReveal?.());

      if (canReveal && environment) {
        if (nebulaTarget > nebulaReveal) {
          nebulaReveal = Math.min(1, nebulaReveal + revealDelta * 0.52);
        }
        if (starsTarget > starsReveal && nebulaReveal > 0.26) {
          starsReveal = Math.min(1, starsReveal + revealDelta * 0.56);
        }
      }

      if (canReveal && sceneCompiled && planetSystem && planetsTarget > planetsReveal && starsReveal > 0.28) {
        planetsReveal = Math.min(1, planetsReveal + revealDelta * 0.56);
      }

      if (canReveal && sceneCompiled && shipController && shipTarget > shipReveal && planetsReveal > 0.36) {
        shipReveal = Math.min(1, shipReveal + revealDelta * 0.62);
      }

      applyAllReveals();

      if (canReveal && !revealDoneFired) {
        if (nebulaReveal < 0.32) {
          activeStage = 'reveal-nebula';
          activeLabel = 'Emerging cosmic nebula';
        } else if (starsReveal < 0.35) {
          activeStage = 'reveal-stars';
          activeLabel = 'Calibrating starfield';
        } else if (sceneCompiled && planetsReveal < 0.45) {
          activeStage = 'reveal-planets';
          activeLabel = 'Materializing five planetary worlds';
        } else if (sceneCompiled && shipReveal < 0.94) {
          activeStage = 'reveal-ship';
          activeLabel = 'Igniting SV-01 Explorer telemetry';
        }
      }

      if (
        !revealDoneFired &&
        sceneCompiled &&
        nebulaReveal >= 0.99 &&
        starsReveal >= 0.99 &&
        planetsReveal >= 0.99 &&
        shipReveal >= 0.99
      ) {
        revealDoneFired = true;
        activeStage = 'ready';
        activeLabel = 'Sokkaverse universe connected';
        emitSyncedProgress();
        onRevealComplete?.();
      } else {
        emitSyncedProgress();
      }
    }

    const isVisibleStage =
      viewTransitionDir !== 0 ||
      nebulaReveal > 0.001 ||
      starsReveal > 0.001 ||
      planetsReveal > 0.001 ||
      shipReveal > 0.001;

    if (isVisibleStage) {
      let flightState = null;
      if (flightController && shipController) {
        flightState = flightController.update(simElapsed, delta, isMobile);
        shipController.update(simElapsed, delta);
      }

      if (planetSystem) {
        planetSystem.update(simElapsed, delta, flightState);
      }
      if (environment) {
        environment.update(
          simElapsed,
          delta,
          flightState?.warpIntensity ?? 0,
          flightState?.travelDirection || null,
          flightState?.shipPosition || null
        );
      }

      composer.render();

      if (planetSystem && onMarkersUpdate) {
        const currentH = container.clientHeight || window.innerHeight;
        onMarkersUpdate(planetSystem.getProjectedMarkers(camera, currentW, currentH));
      }

      if (planetSystem && onTargetUpdate) {
        const currentH = container.clientHeight || window.innerHeight;
        onTargetUpdate(planetSystem.getSelectedTargetProjection(camera, currentW, currentH));
      }

      const shipPosition = flightState?.shipPosition || null;
      if (shipPosition && shipController && onTelemetryUpdate && simElapsed - lastHudSync > 0.12) {
        lastHudSync = simElapsed;
        onTelemetryUpdate({
          x: shipPosition.x.toFixed(1),
          y: shipPosition.y.toFixed(1),
          z: shipPosition.z.toFixed(1),
          shipMode: shipController.mode,
        });
      }
    }
  };

  animate();

  const cleanupPartial = () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
    shipController?.dispose();
    planetSystem?.dispose();
    environment?.dispose();
    stage.dispose();
  };

  assetWeight = 0.1;
  activeStage = 'renderer';
  activeLabel = 'WebGL pipeline ready';
  emitSyncedProgress();
  await waitNextFrame();
  if (isAborted()) { cleanupPartial(); return null; }

  environment = createStarfieldAndNebula(scene);
  nebulaTarget = 1;
  starsTarget = 1;
  assetWeight = 0.24;
  activeStage = 'environment';
  activeLabel = 'Emerging nebula & starfield';
  emitSyncedProgress();
  await waitNextFrame();
  if (isAborted()) { cleanupPartial(); return null; }

  planetSystem = await createPlanetSystem(scene, planetConfigs, {
    shouldAbort: isAborted,
    onPlanetBuilt: (built, total, cfg) => {
      assetWeight = 0.24 + (built / total) * 0.36;
      activeStage = 'planets';
      activeLabel = `Synchronizing sector ${cfg.sectorCode}`;
      emitSyncedProgress();
    },
  });
  if (isAborted()) { cleanupPartial(); return null; }
  planetsTarget = 1;
  assetWeight = 0.6;
  activeStage = 'planets';
  activeLabel = 'Planetary systems staged';
  emitSyncedProgress();

  const shipAsset = await loadSpaceshipAsset(undefined, {
    onProgress: (ratio) => {
      if (!isAborted()) {
        assetWeight = 0.6 + ratio * 0.25;
        activeStage = 'spaceship';
        activeLabel = 'Linking SV-01 Explorer telemetry';
        emitSyncedProgress();
      }
    },
  });
  if (isAborted()) {
    shipAsset.dispose();
    cleanupPartial();
    return null;
  }

  shipController = createShipController(shipAsset);
  scene.add(shipController.wrapper);
  flightController = createFlightController(camera, shipController, {
    onPresetMatchChange: onCameraPresetChange,
  });
  shipTarget = 1;
  assetWeight = 0.9;
  activeStage = 'lighting';
  activeLabel = 'Calibrating hull lighting & shaders';
  onAssetReady?.({ isPrototype: shipAsset.isPrototype });
  emitSyncedProgress();
  renderer.setClearColor('#000000', 1);
  renderer.clear();
  await waitNextFrame();
  if (isAborted()) { cleanupPartial(); return null; }

  renderer.compile(scene, camera);
  if (isAborted()) { cleanupPartial(); return null; }
  assetWeight = 1.0;
  sceneCompiled = true;
  emitSyncedProgress();

  pointerControls = createScenePointerControls({
    rendererDom: renderer.domElement, camera, container,
    getPlanetSystem: () => planetSystem,
    getFlightController: () => flightController,
    isInteractionEnabled: () => revealDoneFired && !isPaused && viewTransitionDir === 0,
    onHoverPlanet, onSelectPlanet, onTargetUpdate,
    onOrbitDragStart: onEnvironmentDragStart,
  });

  const selectPlanet = (planetId) => {
    planetSystem.setSelectedPlanet(planetId);
    if (onTargetUpdate) {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      onTargetUpdate(planetId ? planetSystem.getSelectedTargetProjection(camera, cw, ch) : null);
    }
    if (!flightController.isFlying()) {
      if (planetId) {
        const pos = planetSystem.getPlanetWorldPosition(planetId);
        shipController.setMode('selected');
        shipController.setAimTarget(pos);
      } else {
        shipController.setMode('idle');
        shipController.setAimTarget(null);
      }
    }
  };

  const launchToPlanet = (planetId, { onPhaseChange, onArrival }) => {
    const config = planetConfigs.find((p) => p.id === planetId);
    const targetPos = planetSystem.getPlanetWorldPosition(planetId);
    if (!config || !targetPos) return false;
    flightController.startFlight({
      planetId,
      destinationPos: targetPos,
      planetRadius: config.radius,
      destinationType: config.kind === 'external-portal' ? 'portal' : 'planet',
      onPhaseChange,
      onArrival,
    });
    return true;
  };

  const abortFlight = () => {
    flightController.cancelFlight();
    planetSystem.setSelectedPlanet(null);
  };

  const setCameraPreset = (preset, opts) => {
    flightController.setCameraPreset(preset, opts);
  };

  const setSuspended = (paused) => {
    if (disposed) return;
    if (paused) {
      isPaused = true;
      if (frameId) { window.cancelAnimationFrame(frameId); frameId = 0; }
      pointerControls?.clearHover();
      return;
    }
    isPaused = false;
    skipNextDelta = true;
    clock.getDelta();
    if (pendingResize) syncViewportSize();
    if (!frameId) animate();
  };

  const transitionOutToDark = (onComplete) => {
    if (disposed) { onComplete?.(); return; }
    if (isPaused) {
      nebulaReveal = 0; starsReveal = 0; planetsReveal = 0; shipReveal = 0;
      applyAllReveals();
      onComplete?.();
      return;
    }
    viewTransitionDone = onComplete || null;
    viewTransitionStartMs = performance.now();
    viewTransitionDir = -1;
    pointerControls?.clearHover();
  };

  const resumeFromDark = (onComplete) => {
    if (disposed) { onComplete?.(); return; }
    nebulaReveal = 0; starsReveal = 0; planetsReveal = 0; shipReveal = 0;
    nebulaTarget = 1; starsTarget = 1; planetsTarget = 1; shipTarget = 1;
    applyAllReveals();
    viewTransitionDone = onComplete || null;
    viewTransitionStartMs = performance.now();
    viewTransitionDir = 1;
    setSuspended(false);
  };

  const dispose = () => {
    viewTransitionDone = null;
    pointerControls?.dispose();
    cleanupPartial();
  };

  return {
    selectPlanet,
    launchToPlanet,
    abortFlight,
    setCameraPreset,
    transitionOutToDark,
    resumeFromDark,
    setSuspended,
    dispose,
  };
}
