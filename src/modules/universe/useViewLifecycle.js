import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const BOOT_DONE_SESSION_KEY = 'sokkaverse.boot.done';

export function wasDiscardedResumeSession() {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(document.wasDiscarded && window.sessionStorage.getItem(BOOT_DONE_SESSION_KEY) === '1');
  } catch {
    return false;
  }
}

export function markBootSessionDone() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(BOOT_DONE_SESSION_KEY, '1');
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

/**
 * Coordinates persistent GalaxyHome lifecycle across planet route visits,
 * smooth return transitions (no reboot), and safe initial 3D stall fallback.
 */
export function useViewLifecycle({
  use2DFallback,
  hasCompletedWelcome,
  setUse2DFallback,
  updateState,
  setViewTransition,
  setRevealStarted,
  setLoadState,
  setEnvRevealed,
  setHasCompletedWelcome,
  setBootPhase,
  stateViewMode,
  returnControlRefs,
}) {
  const { pathname } = useLocation();
  const isRouteSuspended = pathname !== '/' && pathname !== '';
  const wasSuspendedRef = useRef(isRouteSuspended);

  const liveRef = useRef({
    use2DFallback,
    setUse2DFallback,
    updateState,
    setViewTransition,
    returnControlRefs,
  });
  liveRef.current = {
    use2DFallback,
    setUse2DFallback,
    updateState,
    setViewTransition,
    returnControlRefs,
  };

  useEffect(() => {
    if (wasDiscardedResumeSession()) {
      setRevealStarted(true);
      setEnvRevealed(true);
      setHasCompletedWelcome(true);
      setBootPhase('ready');
    }
  }, [setBootPhase, setEnvRevealed, setHasCompletedWelcome, setRevealStarted]);

  useEffect(() => {
    if (!use2DFallback) return;
    setRevealStarted(true);
    setLoadState({ progress: 100, label: 'Sokkaverse universe connected' });
    setEnvRevealed(true);
    setHasCompletedWelcome(true);
    setBootPhase('ready');
    if (stateViewMode !== '2d') updateState({ viewMode: '2d' });
  }, [setBootPhase, setEnvRevealed, setHasCompletedWelcome, setLoadState, setRevealStarted, stateViewMode, updateState, use2DFallback]);

  useEffect(() => {
    if (hasCompletedWelcome) {
      markBootSessionDone();
    }
  }, [hasCompletedWelcome]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.sokkaHomeSuspended = isRouteSuspended ? '1' : '0';
      window.dispatchEvent(new CustomEvent('sokka:visibility-change', { detail: { suspended: isRouteSuspended } }));
    }

    const { use2DFallback: in2D, updateState: patchState, setViewTransition: setTrans, returnControlRefs: ctrl } =
      liveRef.current;

    if (isRouteSuspended && !wasSuspendedRef.current) {
      wasSuspendedRef.current = true;
      ctrl.setIsArrivalFading(false);
      ctrl.setBlockedPortalTarget(null);
      if (!in2D) ctrl.setViewCommand({ type: 'suspend-route', nonce: Date.now() });
    } else if (!isRouteSuspended && wasSuspendedRef.current) {
      wasSuspendedRef.current = false;
      if (ctrl.transitionTimerRef.current) window.clearTimeout(ctrl.transitionTimerRef.current);
      ctrl.arrivalTargetRef.current = null;
      ctrl.arrivalNavDoneRef.current = false;
      ctrl.setIsArrivalFading(false);
      ctrl.setBlockedPortalTarget(null);
      ctrl.setFallbackDestination(null);
      ctrl.setTargetDismissedForFlight(false);
      ctrl.setIsTargetClosingForFlight(false);
      ctrl.setFlightRequest({ type: 'abort', nonce: Date.now() });
      patchState({ selectedPlanet: null, currentPlanet: null, systemMode: 'idle', flightPhase: 'idle' });
      if (!in2D) {
        setTrans('to-3d-reveal');
        ctrl.setViewCommand({ type: 'resume-fade-in', nonce: Date.now() });
      } else {
        setTrans('to-2d-reveal');
        ctrl.transitionTimerRef.current = window.setTimeout(() => setTrans('idle'), 520);
      }
    }
  }, [isRouteSuspended]);

  return { isRouteSuspended };
}
