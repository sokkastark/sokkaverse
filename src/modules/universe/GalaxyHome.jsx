import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AsciiBackground from '../../components/AsciiBackground';
import ParticleEffect from '../../components/ParticleEffect';
import { navigateToPlanetRoute } from '../../core/navigation/navigationEngine';
import { preloadFirstContactForTarget } from '../../core/navigation/preloadFirstContact';
import { useAppState } from '../../core/state/appState';
import { detectMobileViewport } from '../../core/viewport/MobileLandscapeGate';
import { externalPortals, openExternalPortalUrl } from '../../data/externalPortals';
import { planets } from '../../data/planets';

import HolographicCursor from './hud/HolographicCursor';
import MissionHud from './hud/MissionHud';
import TargetInfoHud from './hud/TargetInfoHud';
import Planets from './Planets';
import { checkWebGLAvailable, shouldStartIn2DMode } from './scene/fallbackDetect';
import { useViewLifecycle } from './useViewLifecycle';
import Spaceship from './Spaceship';
import { useAiNavigation } from './useAiNavigation';
import { useTerminalWindow } from './useTerminalWindow';

const LazyGalaxyCanvas3D = lazy(() => import('./scene/GalaxyCanvas3D'));
const ENABLE_DESIGN_VISA_CHALLENGE = false;

const SPACE_STATION_2D_TARGET = {
  id: 'space-station',
  kind: 'space-station',
  label: 'Space Station',
  tagline: 'Orbital Activity Hub & Arcade Dock',
  description:
    'Central activity hub featuring the Arcade, crew lounge, observation deck, and station bay.',
  classification: 'ACTIVITY HUB',
  sectorCode: 'STN-01',
  color: '#38bdf8',
  atmosphereColor: '#0ea5e9',
  initialX: 900,
  initialY: 660,
  coords3D: [0, 0, 0],
  image: 'space-station-2d.png',
};

const GalaxyHome = () => {
  const navigate = useNavigate();
  const { state, updateState } = useAppState();
  const prefersReducedMotion = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
  const prefersFinePointer = useMemo(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: fine)').matches), []);

  const isMobileViewport = useMemo(() => detectMobileViewport(), []);

  const [webglUnavailable, setWebglUnavailable] = useState(() => !checkWebGLAvailable() || prefersReducedMotion);
  const startIn2D = shouldStartIn2DMode(state.viewMode, prefersReducedMotion);
  const [use2DFallback, setUse2DFallback] = useState(startIn2D);
  const [hasLoaded3DOnce, setHasLoaded3DOnce] = useState(() => !startIn2D);
  const [isPrototypeShip, setIsPrototypeShip] = useState(true);
  const [revealStarted, setRevealStarted] = useState(() => startIn2D || isMobileViewport);
  const [viewTransition, setViewTransition] = useState('idle');
  const [viewCommand, setViewCommand] = useState(null);
  const [cameraPresetRequest, setCameraPresetRequest] = useState(null);
  const transitionTimerRef = useRef(0);
  const loadProgressRef = useRef(startIn2D ? 100 : 0);
  const [loadState, setLoadState] = useState(() => ({
    progress: startIn2D ? 100 : 0,
    label: startIn2D ? 'Sokkaverse universe connected' : 'Awaiting telemetry sync',
  }));
  const [envRevealed, setEnvRevealed] = useState(startIn2D);
  const [bootPhase, setBootPhase] = useState(startIn2D ? 'ready' : 'booting');
  const [hasCompletedWelcome, setHasCompletedWelcome] = useState(startIn2D);
  const {
    isTerminalOpen,
    isTerminalClosing,
    terminalWindowMode,
    openTerminalCentered,
    handleToggleTerminal,
    handleMinimizeTerminal,
    handleRestoreTerminal,
    handleToggleMaximizeTerminal,
    closeTerminalGently,
  } = useTerminalWindow({
    initialOpen: !isMobileViewport,
    revealStarted,
    setRevealStarted,
    bootPhase,
    setBootPhase,
    setHasCompletedWelcome,
  });
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [targetProjection, setTargetProjection] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [flightRequest, setFlightRequest] = useState(null);
  const [fallbackDestination, setFallbackDestination] = useState(null);
  const [isTargetClosingForFlight, setIsTargetClosingForFlight] = useState(false);
  const [targetDismissedForFlight, setTargetDismissedForFlight] = useState(false);
  const [isArrivalFading, setIsArrivalFading] = useState(false);
  const [arrivalVeilType, setArrivalVeilType] = useState('planet');
  const [blockedPortalTarget, setBlockedPortalTarget] = useState(null);
  const pendingFlightTargetRef = useRef(null);
  const arrivalTargetRef = useRef(null);
  const arrivalNavDoneRef = useRef(false);

  const allTargets = useMemo(
    () => (use2DFallback ? [...planets, ...externalPortals, SPACE_STATION_2D_TARGET] : [...planets, ...externalPortals]),
    [use2DFallback]
  );
  const isSceneReady = bootPhase === 'ready';
  const isTransitioning = viewTransition !== 'idle';
  const isFlightActive = ['launching', 'hyperspace', 'landing', 'arrived'].includes(state.flightPhase);
  const isInteractionBlocked = !isSceneReady || isTransitioning || isTargetClosingForFlight || isArrivalFading;

  useEffect(() => () => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
  }, []);

  const lockedPlanet = useMemo(() => allTargets.find((p) => p.id === state.selectedPlanet) || null, [allTargets, state.selectedPlanet]);
  const visibleTargetPlanet = targetDismissedForFlight || isFlightActive ? null : lockedPlanet;

  // Ensure galaxy flight state resets cleanly when returning to `/`
  useEffect(() => {
    updateState({ systemMode: 'idle', flightPhase: 'idle', selectedPlanet: null });
  }, [updateState]);

  const hasCompiled3DRef = useRef(false);

  const { isRouteSuspended } = useViewLifecycle({
    use2DFallback, hasCompletedWelcome,
    setUse2DFallback, updateState, setViewTransition,
    setRevealStarted, setLoadState, setEnvRevealed, setHasCompletedWelcome, setBootPhase,
    stateViewMode: state.viewMode,
    returnControlRefs: {
      transitionTimerRef, arrivalTargetRef, arrivalNavDoneRef,
      setIsArrivalFading, setBlockedPortalTarget, setFallbackDestination,
      setTargetDismissedForFlight, setIsTargetClosingForFlight, setFlightRequest, setViewCommand,
    },
  });

  useEffect(() => {
    if (loadState.progress < 100 || !envRevealed) return;
    if (!isTerminalOpen && bootPhase !== 'ready') {
      setHasCompletedWelcome(true);
      setBootPhase('ready');
    } else if (bootPhase === 'booting') {
      setBootPhase('welcome');
    }
  }, [loadState.progress, envRevealed, isTerminalOpen, bootPhase]);

  const handleLoadProgress = useCallback(({ progress, label }) => {
    setLoadState((prev) => {
      const nextPct = Math.max(prev.progress, Math.max(0, Math.min(100, Math.round(progress ?? prev.progress))));
      loadProgressRef.current = nextPct;
      return { progress: nextPct, label: label || prev.label };
    });
  }, []);

  const handleRevealStart = useCallback(() => setRevealStarted(true), []);
  const handleRevealComplete = useCallback(() => setEnvRevealed(true), []);

  const handleEnvironmentDragStart = useCallback(() => {
    if (bootPhase === 'booting' || terminalWindowMode === 'minimized') return;
    closeTerminalGently();
  }, [bootPhase, closeTerminalGently, terminalWindowMode]);

  const handleWelcomeComplete = useCallback(() => {
    setHasCompletedWelcome(true);
    setBootPhase('ready');
  }, []);

  const { handleEngageFlight, handleTargetExitComplete, handleAiNavigate, cancelAiLaunch } = useAiNavigation({
    allTargets,
    selectedPlanet: state.selectedPlanet,
    visibleTargetPlanet,
    isInteractionBlocked,
    isFlightActive,
    use2DFallback,
    updateState,
    closeTerminalGently,
    setFallbackDestination,
    setFlightRequest,
    pendingFlightTargetRef,
    setBlockedPortalTarget,
    setIsTargetClosingForFlight,
    setTargetDismissedForFlight,
  });

  const handleSelectPlanet = useCallback((planetId) => {
    if (isInteractionBlocked || isFlightActive) return;
    cancelAiLaunch();
    pendingFlightTargetRef.current = null;
    setIsTargetClosingForFlight(false);
    setTargetDismissedForFlight(false);
    if (!planetId) {
      updateState({ selectedPlanet: null, currentPlanet: null, systemMode: 'idle', flightPhase: 'idle' });
      return;
    }
    closeTerminalGently();
    preloadFirstContactForTarget(planetId, use2DFallback);
    updateState({ selectedPlanet: planetId, currentPlanet: planetId, flightPhase: 'selected' });
  }, [cancelAiLaunch, closeTerminalGently, isFlightActive, isInteractionBlocked, updateState, use2DFallback]);

  const handleHoverPlanet = useCallback((planetId) => {
    setHoveredPlanet(isInteractionBlocked || isFlightActive ? null : planetId);
  }, [isFlightActive, isInteractionBlocked]);

  const completeArrivalNavigation = useCallback(() => {
    if (arrivalNavDoneRef.current) return;
    arrivalNavDoneRef.current = true;
    const targetId = arrivalTargetRef.current;
    arrivalTargetRef.current = null;
    const target = allTargets.find((item) => item.id === targetId);

    if (target?.kind === 'external-portal') {
      const opened = openExternalPortalUrl(target.externalUrl);
      setBlockedPortalTarget(opened ? null : target);
      setTargetDismissedForFlight(false);
      setFallbackDestination(null);
      setFlightRequest({ type: 'abort', nonce: Date.now() });
      updateState({ selectedPlanet: null, currentPlanet: null, systemMode: 'idle', flightPhase: 'idle' });
      transitionTimerRef.current = window.setTimeout(() => setIsArrivalFading(false), 180);
      return;
    }

    if (target?.kind === 'space-station') {
      navigate('/station');
      setFallbackDestination(null);
      setFlightRequest(null);
      return;
    }

    if (ENABLE_DESIGN_VISA_CHALLENGE && targetId === 'design') {
      updateState({ systemMode: 'visa' });
      navigate('/visa/design');
    } else if (targetId) {
      navigateToPlanetRoute(navigate, targetId, updateState);
    }
    setFallbackDestination(null);
    setFlightRequest(null);
  }, [allTargets, navigate, updateState]);

  const handleArrival = useCallback(
    (planetId) => {
      const targetId = planetId || state.selectedPlanet || state.currentPlanet;
      const target = allTargets.find((item) => item.id === targetId);
      const isPortal = target?.kind === 'external-portal';
      arrivalTargetRef.current = targetId;
      arrivalNavDoneRef.current = false;
      setArrivalVeilType(isPortal ? (target.portalTheme === 'cyan' ? 'portal-cyan' : 'portal') : 'planet');
      updateState({ flightPhase: 'arrived' });
      setIsArrivalFading(true);

      if (prefersReducedMotion) {
        completeArrivalNavigation();
        return;
      }

      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = window.setTimeout(completeArrivalNavigation, isPortal ? 380 : 680);
    },
    [allTargets, completeArrivalNavigation, prefersReducedMotion, state.currentPlanet, state.selectedPlanet, updateState]
  );

  const handleReturnToGalaxy = useCallback(() => {
    if (isInteractionBlocked) return;
    cancelAiLaunch();
    pendingFlightTargetRef.current = null;
    setIsTargetClosingForFlight(false);
    setTargetDismissedForFlight(false);
    setFallbackDestination(null);
    setFlightRequest({ type: 'abort', nonce: Date.now() });
    updateState({
      selectedPlanet: null,
      currentPlanet: null,
      systemMode: 'idle',
      flightPhase: 'idle',
    });
  }, [isInteractionBlocked, updateState]);

  const handleChangeCameraPreset = useCallback(
    (preset) => {
      if (isInteractionBlocked) return;
      updateState({ cameraPreset: preset });
      setCameraPresetRequest({ preset, nonce: Date.now() });
    },
    [isInteractionBlocked, updateState]
  );

  const handleCameraPresetSync = useCallback(
    (matchedPreset) => {
      updateState({ cameraPreset: matchedPreset });
    },
    [updateState]
  );

  const handleAssetReady = useCallback(({ isPrototype }) => {
    setIsPrototypeShip(Boolean(isPrototype));
  }, []);

  const handleFallbackRequired = useCallback(() => {
    hasCompiled3DRef.current = false;
    setWebglUnavailable(true);
    setUse2DFallback(true);
    updateState({ viewMode: '2d' });
    setViewTransition('idle');
  }, [updateState]);

  const handleSceneFadeOutDone = useCallback(() => {
    if (arrivalTargetRef.current || arrivalNavDoneRef.current) return;
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    setUse2DFallback(true);
    updateState({ viewMode: '2d' }, { persistViewMode: true });
    setViewTransition('to-2d-reveal');
    transitionTimerRef.current = window.setTimeout(() => setViewTransition('idle'), 640);
  }, [updateState]);

  const handleSceneFadeInDone = useCallback(() => {
    setViewTransition('idle');
  }, []);

  const handleSceneRevealDone = useCallback(() => {
    hasCompiled3DRef.current = true;
    setViewTransition((prev) => (prev === 'to-3d-reveal' ? 'idle' : prev));
    handleRevealComplete();
  }, [handleRevealComplete]);

  const handleToggleViewMode = useCallback(() => {
    if (!isSceneReady || isTransitioning || isTargetClosingForFlight || isArrivalFading) return;
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    cancelAiLaunch();

    if (!use2DFallback) {
      setHoveredPlanet(null);
      setViewTransition('to-2d-fadeout');
      setViewCommand({ type: 'fade-out-park', nonce: Date.now() });
    } else {
      if (webglUnavailable && !checkWebGLAvailable()) return;
      setWebglUnavailable(false);
      setHoveredPlanet(null);
      const needsInitial3DBoot = !hasCompiled3DRef.current;
      setViewTransition('to-3d-fadeout');
      transitionTimerRef.current = window.setTimeout(() => {
        setHasLoaded3DOnce(true);
        setUse2DFallback(false);
        updateState({ viewMode: '3d', selectedPlanet: null, flightPhase: 'idle' }, { persistViewMode: true });
        if (needsInitial3DBoot) {
          loadProgressRef.current = 0;
          setLoadState({ progress: 0, label: 'Synchronizing 3D environment' });
          setEnvRevealed(false);
          setHasCompletedWelcome(false);
          setBootPhase('booting');
          setRevealStarted(true);
          if (!isMobileViewport) openTerminalCentered();
          setViewTransition('idle');
        } else {
          setViewTransition('to-3d-reveal');
          setViewCommand({ type: 'resume-fade-in', nonce: Date.now() });
        }
      }, 420);
    }
  }, [isArrivalFading, isMobileViewport, isSceneReady, isTargetClosingForFlight, isTransitioning, openTerminalCentered, updateState, use2DFallback, webglUnavailable]);

  const handleFallbackBackgroundClick = useCallback(
    (event) => {
      if (state.flightPhase === 'launching' || state.flightPhase === 'hyperspace' || state.flightPhase === 'landing') {
        return;
      }
      if (!event.target.closest('.planet') && !event.target.closest('.mission-hud') && !event.target.closest('.tar-info-card')) {
        handleSelectPlanet(null);
      }
    },
    [handleSelectPlanet, state.flightPhase]
  );

  const twoDStageClass = viewTransition === 'to-2d-reveal' ? 'is-entering' : viewTransition === 'to-3d-fadeout' ? 'is-leaving' : '';
  const twoDSubStage = viewTransition === 'to-3d-fadeout' ? 'leaving' : viewTransition === 'to-2d-reveal' ? 'entering' : 'visible';

  return (
    <div
      className={`galaxy-shell ${isRouteSuspended ? 'is-route-suspended' : ''} ${!revealStarted || isTransitioning ? 'is-booting' : ''} ${prefersFinePointer && !isInteractionBlocked ? 'has-holo-cursor' : ''}`}
      aria-hidden={isRouteSuspended}
    >
      {!webglUnavailable && (!use2DFallback || hasLoaded3DOnce) && (
        <Suspense fallback={null}>
          <LazyGalaxyCanvas3D
            planets={allTargets}
            selectedPlanet={state.selectedPlanet}
            cameraPreset={state.cameraPreset}
            cameraPresetRequest={cameraPresetRequest}
            flightRequest={flightRequest}
            viewCommand={viewCommand}
            isParked={use2DFallback || isRouteSuspended}
            revealActive={revealStarted}
            onSelectPlanet={handleSelectPlanet}
            onHoverPlanet={handleHoverPlanet}
            onCameraPresetChange={handleCameraPresetSync}
            onTargetUpdate={setTargetProjection}
            onFlightPhaseChange={(phase) => updateState({ flightPhase: phase })}
            onArrival={handleArrival}
            onTelemetryUpdate={setTelemetry}
            onAssetReady={handleAssetReady}
            onLoadProgress={handleLoadProgress}
            onRevealComplete={handleSceneRevealDone}
            onSceneFadeOutDone={handleSceneFadeOutDone}
            onSceneFadeInDone={handleSceneFadeInDone}
            onFallbackRequired={handleFallbackRequired}
            onEnvironmentDragStart={handleEnvironmentDragStart}
          />
        </Suspense>
      )}

      {use2DFallback && (
        <div
          className={`galaxy-2d-stage ${twoDStageClass}`.trim()}
          onClick={handleFallbackBackgroundClick}
        >
          <AsciiBackground />
          <ParticleEffect />
          <Planets
            onPlanetClick={(planetId) => handleSelectPlanet(planetId)}
            onPlanetHover={(planetId) => handleHoverPlanet(planetId)}
            disabled={isInteractionBlocked}
            transitionStage={twoDSubStage}
          />
          <Spaceship
            destination={fallbackDestination}
            onPhaseChange={(phase) => updateState({ flightPhase: phase })}
            onArrival={() => handleArrival(state.selectedPlanet)}
            transitionStage={twoDSubStage}
          />
        </div>
      )}

      <TargetInfoHud
        planet={visibleTargetPlanet}
        targetProjection={visibleTargetPlanet ? targetProjection : null}
        flightPhase={state.flightPhase}
        is2DFallback={use2DFallback}
        isExiting={isTargetClosingForFlight}
        onExitComplete={handleTargetExitComplete}
        onEngageFlight={handleEngageFlight}
        onUnlockTarget={handleReturnToGalaxy}
      />

      <MissionHud
        planets={allTargets}
        selectedPlanet={state.selectedPlanet}
        flightPhase={state.flightPhase}
        telemetry={telemetry}
        cameraPreset={state.cameraPreset}
        is2DFallback={use2DFallback}
        isPrototypeShip={isPrototypeShip}
        isTerminalOpen={isTerminalOpen}
        isTerminalClosing={isTerminalClosing}
        terminalWindowMode={terminalWindowMode}
        isTransitioning={isTransitioning || isTargetClosingForFlight}
        hudRevealed={isSceneReady}
        loadProgress={loadState.progress}
        loadStageLabel={loadState.label}
        envRevealed={envRevealed}
        skipTerminalBoot={hasCompletedWelcome}
        onRevealStart={handleRevealStart}
        onTerminalWelcomeComplete={handleWelcomeComplete}
        onSelectPlanet={handleSelectPlanet}
        onEngageFlight={handleEngageFlight}
        onReturnToGalaxy={handleReturnToGalaxy}
        onAiNavigate={handleAiNavigate}
        onChangeCameraPreset={handleChangeCameraPreset}
        onToggleTerminal={handleToggleTerminal}
        onMinimizeTerminal={handleMinimizeTerminal}
        onToggleMaximizeTerminal={handleToggleMaximizeTerminal}
        onRestoreTerminal={handleRestoreTerminal}
        onToggleFallback={handleToggleViewMode}
      />

      <HolographicCursor
        hoveredPlanet={hoveredPlanet}
        selectedPlanet={state.selectedPlanet}
        isPixel2D={use2DFallback}
        disabled={isInteractionBlocked || isArrivalFading}
      />

      {blockedPortalTarget && (
        <div className="portal-popup-fallback" role="status">
          <span>{blockedPortalTarget.sectorCode} READY:</span>
          <a href={blockedPortalTarget.externalUrl} target="_blank" rel="noopener noreferrer" onClick={() => setBlockedPortalTarget(null)}>
            OPEN {blockedPortalTarget.label}
          </a>
          <button type="button" onClick={() => setBlockedPortalTarget(null)} aria-label="Dismiss portal link">✕</button>
        </div>
      )}

      <div
        className={`galaxy-arrival-veil ${arrivalVeilType === 'portal-cyan' ? 'is-portal is-portal-cyan' : arrivalVeilType === 'portal' ? 'is-portal' : ''} ${isArrivalFading ? 'is-active' : ''}`}
        onTransitionEnd={(e) => {
          if (isArrivalFading && e.propertyName === 'opacity') completeArrivalNavigation();
        }}
        aria-hidden="true"
      />
    </div>
  );
};

export default GalaxyHome;
