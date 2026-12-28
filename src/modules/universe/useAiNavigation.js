import { useCallback, useEffect, useRef } from 'react';
import { preloadFirstContactForTarget } from '../../core/navigation/preloadFirstContact';

export function useAiNavigation({
  allTargets,
  selectedPlanet,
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
}) {
  const aiLaunchTimerRef = useRef(0);

  const cancelAiLaunch = useCallback(() => {
    if (aiLaunchTimerRef.current) {
      window.clearTimeout(aiLaunchTimerRef.current);
      aiLaunchTimerRef.current = 0;
    }
  }, []);

  useEffect(() => () => cancelAiLaunch(), [cancelAiLaunch]);

  const launchToTarget = useCallback(
    (targetId) => {
      if (!targetId) return;
      const target = allTargets.find((p) => p.id === targetId);
      if (!target) return;

      closeTerminalGently();
      preloadFirstContactForTarget(targetId, use2DFallback);
      updateState({ currentPlanet: targetId, systemMode: 'navigating', flightPhase: 'launching' });

      if (use2DFallback) {
        setFallbackDestination({ id: targetId, x: target.initialX ?? 220, y: target.initialY ?? 180, nonce: Date.now() });
      } else {
        setFlightRequest({ type: 'launch', planetId: targetId, nonce: Date.now() });
      }
    },
    [allTargets, closeTerminalGently, setFallbackDestination, setFlightRequest, updateState, use2DFallback]
  );

  const handleEngageFlight = useCallback(() => {
    if (isInteractionBlocked || isFlightActive || !selectedPlanet) return;
    if (!allTargets.some((p) => p.id === selectedPlanet)) return;

    setBlockedPortalTarget(null);
    closeTerminalGently();

    if (visibleTargetPlanet) {
      pendingFlightTargetRef.current = selectedPlanet;
      setIsTargetClosingForFlight(true);
      return;
    }

    launchToTarget(selectedPlanet);
  }, [
    allTargets,
    closeTerminalGently,
    isFlightActive,
    isInteractionBlocked,
    launchToTarget,
    pendingFlightTargetRef,
    selectedPlanet,
    setBlockedPortalTarget,
    setIsTargetClosingForFlight,
    visibleTargetPlanet,
  ]);

  const handleTargetExitComplete = useCallback(() => {
    const targetId = pendingFlightTargetRef.current;
    pendingFlightTargetRef.current = null;
    setIsTargetClosingForFlight(false);
    setTargetDismissedForFlight(true);
    if (targetId) launchToTarget(targetId);
  }, [launchToTarget, pendingFlightTargetRef, setIsTargetClosingForFlight, setTargetDismissedForFlight]);

  const handleAiNavigate = useCallback(
    (targetId) => {
      const target = allTargets.find((p) => p.id === targetId);
      if (!target) {
        return { ok: false, reason: 'Destination coordinates were not found in Sokkaverse charts.' };
      }
      if (isInteractionBlocked || isFlightActive) {
        return { ok: false, reason: 'SV-01 navigation lock unavailable while transit or scene transition is active.' };
      }

      cancelAiLaunch();
      pendingFlightTargetRef.current = null;
      setBlockedPortalTarget(null);
      setIsTargetClosingForFlight(false);
      setTargetDismissedForFlight(true);
      preloadFirstContactForTarget(targetId, use2DFallback);
      updateState({ selectedPlanet: targetId, currentPlanet: targetId, flightPhase: 'selected' });

      aiLaunchTimerRef.current = window.setTimeout(() => {
        aiLaunchTimerRef.current = 0;
        launchToTarget(targetId);
      }, 560);

      return { ok: true, target };
    },
    [
      allTargets,
      cancelAiLaunch,
      isFlightActive,
      isInteractionBlocked,
      launchToTarget,
      pendingFlightTargetRef,
      setBlockedPortalTarget,
      setIsTargetClosingForFlight,
      setTargetDismissedForFlight,
      updateState,
      use2DFallback,
    ]
  );

  return { handleEngageFlight, handleTargetExitComplete, handleAiNavigate, cancelAiLaunch };
}
