import React, { useEffect, useRef } from 'react';

import { createGalaxyScene } from './createGalaxyScene';

function glContextStillLost(canvas) {
  try {
    const gl = canvas?.getContext?.('webgl2') || canvas?.getContext?.('webgl');
    return Boolean(gl && typeof gl.isContextLost === 'function' && gl.isContextLost());
  } catch {
    return false;
  }
}

const GalaxyCanvas3D = ({
  planets,
  selectedPlanet,
  cameraPreset,
  cameraPresetRequest,
  flightRequest,
  viewCommand,
  isParked = false,
  revealActive = true,
  onSelectPlanet,
  onHoverPlanet,
  onCameraPresetChange,
  onTargetUpdate,
  onLoadProgress,
  onRevealComplete,
  onSceneFadeOutDone,
  onSceneFadeInDone,
  onFlightPhaseChange,
  onArrival,
  onTelemetryUpdate,
  onAssetReady,
  onFallbackRequired,
  onEnvironmentDragStart,
}) => {
  const containerRef = useRef(null);
  const sceneApiRef = useRef(null);
  const prevTargetRef = useRef(null);
  const latestStateRef = useRef({ selectedPlanet, cameraPreset });

  useEffect(() => {
    latestStateRef.current = { selectedPlanet, cameraPreset };
  }, [selectedPlanet, cameraPreset]);

  const callbacksRef = useRef({
    revealActive,
    onSelectPlanet,
    onHoverPlanet,
    onCameraPresetChange,
    onTargetUpdate,
    onLoadProgress,
    onRevealComplete,
    onSceneFadeOutDone,
    onSceneFadeInDone,
    onFlightPhaseChange,
    onArrival,
    onTelemetryUpdate,
    onAssetReady,
    onFallbackRequired,
    onEnvironmentDragStart,
  });

  useEffect(() => {
    callbacksRef.current = {
      revealActive,
      onSelectPlanet,
      onHoverPlanet,
      onCameraPresetChange,
      onTargetUpdate,
      onLoadProgress,
      onRevealComplete,
      onSceneFadeOutDone,
      onSceneFadeInDone,
      onFlightPhaseChange,
      onArrival,
      onTelemetryUpdate,
      onAssetReady,
      onFallbackRequired,
      onEnvironmentDragStart,
    };
  }, [
    revealActive,
    onSelectPlanet,
    onHoverPlanet,
    onCameraPresetChange,
    onTargetUpdate,
    onLoadProgress,
    onRevealComplete,
    onSceneFadeOutDone,
    onSceneFadeInDone,
    onFlightPhaseChange,
    onArrival,
    onTelemetryUpdate,
    onAssetReady,
    onFallbackRequired,
    onEnvironmentDragStart,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let active = true;
    let instance = null;
    prevTargetRef.current = null;

    createGalaxyScene({
      container,
      planetConfigs: planets,
      shouldAbort: () => !active,
      shouldStartReveal: () => Boolean(callbacksRef.current.revealActive),
      onLoadProgress: (info) => callbacksRef.current.onLoadProgress?.(info),
      onRevealComplete: () => callbacksRef.current.onRevealComplete?.(),
      onSelectPlanet: (planetId) => callbacksRef.current.onSelectPlanet?.(planetId),
      onHoverPlanet: (planetId) => callbacksRef.current.onHoverPlanet?.(planetId),
      onCameraPresetChange: (preset) => callbacksRef.current.onCameraPresetChange?.(preset),
      onTargetUpdate: (proj) => {
        const prev = prevTargetRef.current;
        if (!prev && !proj) return;
        if (
          prev &&
          proj &&
          prev.id === proj.id &&
          prev.visible === proj.visible &&
          Math.abs(prev.x - proj.x) < 0.7 &&
          Math.abs(prev.y - proj.y) < 0.7 &&
          Math.abs(prev.radius - proj.radius) < 0.5
        ) {
          return;
        }
        prevTargetRef.current = proj;
        callbacksRef.current.onTargetUpdate?.(proj);
      },
      onTelemetryUpdate: (data) => callbacksRef.current.onTelemetryUpdate?.(data),
      onAssetReady: (meta) => callbacksRef.current.onAssetReady?.(meta),
      onContextLost: () => {
        const canvas = containerRef.current?.querySelector('canvas');
        if (!canvas) {
          callbacksRef.current.onFallbackRequired?.();
          return;
        }
        let restored = false;
        const restoreTimer = window.setTimeout(() => {
          canvas.removeEventListener('webglcontextrestored', onRestored);
          // Only fall back to 2D if WebGL stays permanently lost and cannot recover
          if (!restored && sceneApiRef.current && glContextStillLost(canvas)) {
            callbacksRef.current.onFallbackRequired?.();
          }
        }, 4500);
        const onRestored = () => {
          restored = true;
          window.clearTimeout(restoreTimer);
          canvas.removeEventListener('webglcontextrestored', onRestored);
          sceneApiRef.current?.setSuspended?.(document.hidden || isParkedRef.current);
        };
        canvas.addEventListener('webglcontextrestored', onRestored, { once: true });
      },
      onEnvironmentDragStart: () => callbacksRef.current.onEnvironmentDragStart?.(),
    })
      .then((api) => {
        if (!active) {
          api?.dispose();
          return;
        }
        instance = api;
        sceneApiRef.current = api;
        api.setCameraPreset(latestStateRef.current.cameraPreset || 'chase', { force: true });
        api.selectPlanet(latestStateRef.current.selectedPlanet);
        if (isParkedRef.current || document.hidden) {
          api.setSuspended?.(true);
        }
      })
      .catch(() => {
        callbacksRef.current.onFallbackRequired?.();
      });

    return () => {
      active = false;
      prevTargetRef.current = null;
      sceneApiRef.current = null;
      instance?.dispose();
    };
  }, [planets]);

  useEffect(() => {
    prevTargetRef.current = null;
    sceneApiRef.current?.selectPlanet(selectedPlanet);
  }, [selectedPlanet]);

  useEffect(() => {
    if (!cameraPresetRequest?.preset) return;
    sceneApiRef.current?.setCameraPreset(cameraPresetRequest.preset, { force: true });
  }, [cameraPresetRequest]);

  useEffect(() => {
    if (!flightRequest || !sceneApiRef.current) return;

    if (flightRequest.type === 'launch' && flightRequest.planetId) {
      sceneApiRef.current.launchToPlanet(flightRequest.planetId, {
        onPhaseChange: (phase) => callbacksRef.current.onFlightPhaseChange?.(phase),
        onArrival: (planetId) => callbacksRef.current.onArrival?.(planetId),
      });
    } else if (flightRequest.type === 'abort') {
      sceneApiRef.current.abortFlight();
    }
  }, [flightRequest]);

  useEffect(() => {
    if (!viewCommand) return;
    if (viewCommand.type === 'fade-out-park') {
      if (!sceneApiRef.current) {
        callbacksRef.current.onSceneFadeOutDone?.();
      } else {
        sceneApiRef.current.transitionOutToDark(() => callbacksRef.current.onSceneFadeOutDone?.());
      }
    } else if (viewCommand.type === 'resume-fade-in') {
      if (sceneApiRef.current) {
        sceneApiRef.current.resumeFromDark(() => callbacksRef.current.onSceneFadeInDone?.());
      }
    } else if (viewCommand.type === 'suspend-route') {
      sceneApiRef.current?.setSuspended?.(true);
    }
  }, [viewCommand]);

  const isParkedRef = React.useRef(isParked);
  isParkedRef.current = isParked;

  useEffect(() => {
    const onVisChange = () => {
      const domSuspended = document.documentElement?.dataset?.sokkaHomeSuspended === '1';
      sceneApiRef.current?.setSuspended?.(document.hidden || isParkedRef.current || domSuspended);
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('sokka:visibility-change', onVisChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('sokka:visibility-change', onVisChange);
    };
  }, []);

  useEffect(() => {
    if (isParked) {
      sceneApiRef.current?.setSuspended?.(true);
    }
  }, [isParked]);

  return (
    <div
      className={`galaxy-3d-stage ${isParked ? 'is-parked' : ''}`}
      aria-hidden={isParked}
      aria-label="Sokkaverse 3D Galaxy"
    >
      <div ref={containerRef} className="galaxy-3d-canvas-host" />
    </div>
  );
};

export default GalaxyCanvas3D;
