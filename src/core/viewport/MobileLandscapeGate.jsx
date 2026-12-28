import React, { useCallback, useEffect, useState } from 'react';

import './MobileLandscapeGate.css';

const ACCEPTED_SESSION_KEY = 'sokkaverse.mobile.landscape.accepted';

export function detectMobileViewport() {
  if (typeof window === 'undefined') return false;
  const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
  const coarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  const hasTouch = (navigator.maxTouchPoints || 0) > 0;
  const shortSide = Math.min(window.innerWidth, window.innerHeight);
  const longSide = Math.max(window.innerWidth, window.innerHeight);

  if (uaMobile) return true;
  if ((coarsePointer || hasTouch) && shortSide <= 920 && longSide <= 1280) return true;
  return false;
}

function readIsPortrait() {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
}

function readAcceptedSession() {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(ACCEPTED_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function persistAcceptedSession() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ACCEPTED_SESSION_KEY, '1');
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

const DesktopNoticeCard = ({ onAccept }) => (
  <div className="mlg-backdrop" role="dialog" aria-modal="true" aria-labelledby="mlg-title">
    <div className="mlg-grid-bg" aria-hidden="true" />
    <section className="mlg-card">
      <span className="mlg-bracket mlg-bracket--tl" aria-hidden="true" />
      <span className="mlg-bracket mlg-bracket--tr" aria-hidden="true" />
      <span className="mlg-bracket mlg-bracket--bl" aria-hidden="true" />
      <span className="mlg-bracket mlg-bracket--br" aria-hidden="true" />

      <div className="mlg-kicker">
        <span className="mlg-dot" aria-hidden="true" />
        <span>SV-01 SOKKA EXPLORER // VIEWPORT ADVISORY</span>
      </div>

      <h1 id="mlg-title" className="mlg-title">
        DESKTOP WEB EXPERIENCE
      </h1>

      <p className="mlg-copy">
        Sokkaverse is built exclusively for desktop web displays — featuring interactive 3D spaceflight,
        planetary systems, and full widescreen spacecraft controls.
      </p>

      <p className="mlg-question">
        Still wish to explore from this device in <strong>Landscape Mode</strong>?
      </p>

      <div className="mlg-actions">
        <button type="button" className="mlg-btn-primary" onClick={onAccept}>
          <span>YES, OPEN IN LANDSCAPE</span>
          <span className="mlg-btn-arrow" aria-hidden="true">&rarr;</span>
        </button>
      </div>

      <div className="mlg-footnote">
        WIDESCREEN ORIENTATION REQUIRED // PORTRAIT MODE LOCKED OFF
      </div>
    </section>
  </div>
);

const RotatePromptOverlay = ({ onRetryFullscreen }) => (
  <div className="mlg-backdrop mlg-backdrop--rotate" role="dialog" aria-modal="true" aria-labelledby="mlg-rotate-title">
    <div className="mlg-grid-bg" aria-hidden="true" />
    <section className="mlg-card mlg-card--compact">
      <span className="mlg-bracket mlg-bracket--tl" aria-hidden="true" />
      <span className="mlg-bracket mlg-bracket--tr" aria-hidden="true" />
      <span className="mlg-bracket mlg-bracket--bl" aria-hidden="true" />
      <span className="mlg-bracket mlg-bracket--br" aria-hidden="true" />

      <div className="mlg-rotate-icon" aria-hidden="true">
        <div className="mlg-phone-outline">
          <span className="mlg-phone-screen" />
        </div>
      </div>

      <div className="mlg-kicker">
        <span className="mlg-dot" aria-hidden="true" />
        <span>ORIENTATION SYNC REQUIRED</span>
      </div>

      <h2 id="mlg-rotate-title" className="mlg-title mlg-title--sm">
        ROTATE DEVICE TO LANDSCAPE
      </h2>

      <p className="mlg-copy">
        Turn your phone sideways to launch and explore Sokkaverse in horizontal mode.
      </p>

      <button type="button" className="mlg-btn-secondary" onClick={onRetryFullscreen}>
        LOCK LANDSCAPE FULLSCREEN
      </button>
    </section>
  </div>
);

const MobileLandscapeGate = ({ children }) => {
  const [isMobile, setIsMobile] = useState(detectMobileViewport);
  const [isPortrait, setIsPortrait] = useState(readIsPortrait);
  const [accepted, setAccepted] = useState(readAcceptedSession);

  useEffect(() => {
    const updateViewport = () => {
      setIsMobile(detectMobileViewport());
      setIsPortrait(readIsPortrait());
    };

    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  const isPausedByPortrait = isMobile && isPortrait && accepted;
  const shouldGateContent = isMobile && !accepted && isPortrait;
  const canRenderApp = !shouldGateContent;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.sokkaMobileLandscape = isMobile && !isPortrait ? '1' : '0';
    document.documentElement.dataset.sokkaHomeSuspended = isPausedByPortrait ? '1' : '0';
    window.dispatchEvent(new CustomEvent('sokka:visibility-change', { detail: { suspended: isPausedByPortrait } }));
  }, [isMobile, isPortrait, isPausedByPortrait]);

  const requestLandscapeLock = useCallback(async () => {
    try {
      const rootEl = document.documentElement;
      if (!document.fullscreenElement && rootEl.requestFullscreen) {
        await rootEl.requestFullscreen({ navigationUI: 'hide' });
      }
      if (window.screen?.orientation?.lock) {
        await window.screen.orientation.lock('landscape');
      }
    } catch {
      // iOS Safari and desktop/webview environments ignore programmatic lock; RotatePromptOverlay handles tilt
    } finally {
      setIsPortrait(readIsPortrait());
    }
  }, []);

  const handleAcceptLandscape = useCallback(async () => {
    setAccepted(true);
    persistAcceptedSession();
    await requestLandscapeLock();
  }, [requestLandscapeLock]);

  return (
    <>
      {canRenderApp && children}
      {shouldGateContent && <DesktopNoticeCard onAccept={handleAcceptLandscape} />}
      {isPausedByPortrait && <RotatePromptOverlay onRetryFullscreen={requestLandscapeLock} />}
    </>
  );
};

export default MobileLandscapeGate;
