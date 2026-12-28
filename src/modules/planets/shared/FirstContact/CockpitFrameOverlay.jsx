import React, { useEffect, useRef } from 'react';

import {
  getCockpitAssetUrl,
  markCockpitAssetReady,
} from '../../../../core/navigation/preloadFirstContact';

const CockpitFrameOverlay = ({
  activeSceneId = 'security',
  visaRequested = false,
  isPixel2D = false,
  onFrameReady,
  onReturnToSokkaverse,
  onApplyForVisa,
  onHoverChange,
}) => {
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const isDecisionArmed = activeSceneId === 'decision' && !visaRequested;
  const isAlert = activeSceneId === 'security';
  const cockpitUrl = getCockpitAssetUrl(isPixel2D);
  const fallbackPngUrl = `${import.meta.env.BASE_URL}images/${
    isPixel2D ? 'sv01-cockpit-pixel-frame.png' : 'sv01-cockpit-frame.png'
  }`;

  const notifyFrameDecoded = () => {
    const img = imgRef.current;
    if (!img) {
      markCockpitAssetReady(cockpitUrl);
      onFrameReady?.();
      return;
    }
    const done = () => {
      markCockpitAssetReady(cockpitUrl);
      onFrameReady?.();
    };
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {}).finally(done);
    } else {
      done();
    }
  };

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      notifyFrameDecoded();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cockpitUrl]);

  useEffect(() => {
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(calc(-50% + ${curX.toFixed(2)}px), calc(-50% + ${curY.toFixed(
          2
        )}px), 0) scale(1.015)`;
      }
      if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const handleMove = (event) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetX = -((event.clientX / w) - 0.5) * 9;
      targetY = -((event.clientY / h) - 0.5) * 6;
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={`fc-cockpit-layer ${isPixel2D ? 'is-pixel-2d' : ''}`.trim()}>
      <div ref={stageRef} className={`fc-cockpit-stage-frame ${isAlert ? 'is-alert' : ''}`}>
        <img
          ref={imgRef}
          src={cockpitUrl}
          alt="SV-01 Sokka Explorer interior cockpit"
          className="fc-cockpit-frame-img"
          decoding="async"
          onLoad={notifyFrameDecoded}
          onError={(event) => {
            const el = event.currentTarget;
            if (!el.dataset.pngFallback) {
              el.dataset.pngFallback = '1';
              el.src = fallbackPngUrl;
            } else {
              onFrameReady?.();
            }
          }}
          draggable={false}
        />

        {isAlert && <div className="fc-cockpit-alert-wash" aria-hidden="true" />}

        <button
          type="button"
          className="fc-monitor-slot fc-monitor-slot--return is-armed"
          onClick={onReturnToSokkaverse}
          onMouseEnter={() => onHoverChange?.('return')}
          onMouseLeave={() => onHoverChange?.(null)}
          aria-label="Return to Sokkaverse"
          title="Return to Sokkaverse"
        >
          <span className="fc-monitor-armed-glow fc-monitor-armed-glow--cyan" />
          <span className="fc-monitor-armed-tag">CLICK TO DEPART ORBIT</span>
        </button>

        {isDecisionArmed ? (
          <button
            type="button"
            className="fc-monitor-slot fc-monitor-slot--apply is-armed"
            onClick={onApplyForVisa}
            onMouseEnter={() => onHoverChange?.('apply')}
            onMouseLeave={() => onHoverChange?.(null)}
            aria-label="Apply for Visa"
            title="Apply for Visa"
          >
            <span className="fc-monitor-armed-glow fc-monitor-armed-glow--amber" />
            <span className="fc-monitor-armed-tag fc-monitor-armed-tag--amber">CLICK TO REQUEST VISA</span>
          </button>
        ) : (
          <div
            className={`fc-monitor-slot fc-monitor-slot--apply is-standby ${isAlert ? 'is-alert-standby' : ''}`}
            aria-hidden="true"
          >
            <span className="fc-mon-hdr">{isAlert ? 'PROTOCOL // ERR-403' : 'CLEARANCE // STANDBY'}</span>
            <strong className="fc-mon-main">{isAlert ? 'ENTRY RESTRICTED' : 'VISA GATE'}</strong>
            <span className="fc-mon-ftr">{isAlert ? 'CLEARANCE ABSENT' : 'ACTIVE IN SCENE 05'}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CockpitFrameOverlay;
