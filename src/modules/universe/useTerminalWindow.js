import { useCallback, useEffect, useRef, useState } from 'react';

export function useTerminalWindow({
  initialOpen = true,
  revealStarted,
  setRevealStarted,
  bootPhase,
  setBootPhase,
  setHasCompletedWelcome,
}) {
  const [isTerminalOpen, setIsTerminalOpen] = useState(Boolean(initialOpen));
  const [isTerminalClosing, setIsTerminalClosing] = useState(false);
  const [terminalWindowMode, setTerminalWindowMode] = useState('normal');
  const lastExpandedModeRef = useRef('normal');
  const closeTimerRef = useRef(0);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    []
  );

  const handleToggleTerminal = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = 0;
    }
    setIsTerminalClosing(false);
    if (isTerminalOpen && terminalWindowMode === 'minimized') {
      setTerminalWindowMode(lastExpandedModeRef.current || 'normal');
      return;
    }
    setIsTerminalOpen((prev) => {
      if (prev && !revealStarted) setRevealStarted(true);
      if (prev) setTerminalWindowMode('normal');
      return !prev;
    });
  }, [isTerminalOpen, revealStarted, setRevealStarted, terminalWindowMode]);

  const handleMinimizeTerminal = useCallback(() => setTerminalWindowMode('minimized'), []);
  const handleRestoreTerminal = useCallback(() => setTerminalWindowMode(lastExpandedModeRef.current || 'normal'), []);

  const handleToggleMaximizeTerminal = useCallback(() => {
    setTerminalWindowMode((prev) => {
      const next = prev === 'maximized' ? 'normal' : 'maximized';
      lastExpandedModeRef.current = next;
      return next;
    });
  }, []);

  const closeTerminalGently = useCallback(() => {
    if (!isTerminalOpen || isTerminalClosing) return;
    if (bootPhase !== 'ready') {
      setHasCompletedWelcome(true);
      setBootPhase('ready');
    }
    if (terminalWindowMode === 'minimized') {
      setIsTerminalOpen(false);
      setIsTerminalClosing(false);
      setTerminalWindowMode('normal');
      return;
    }
    setIsTerminalClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = 0;
      setIsTerminalOpen(false);
      setIsTerminalClosing(false);
      setTerminalWindowMode('normal');
    }, 320);
  }, [bootPhase, isTerminalClosing, isTerminalOpen, setBootPhase, setHasCompletedWelcome, terminalWindowMode]);

  const openTerminalCentered = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = 0;
    }
    setIsTerminalClosing(false);
    setTerminalWindowMode('normal');
    setIsTerminalOpen(true);
  }, []);

  return {
    isTerminalOpen,
    isTerminalClosing,
    terminalWindowMode,
    openTerminalCentered,
    handleToggleTerminal,
    handleMinimizeTerminal,
    handleRestoreTerminal,
    handleToggleMaximizeTerminal,
    closeTerminalGently,
  };
}
