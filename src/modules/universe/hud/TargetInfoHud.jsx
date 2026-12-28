import React, { useEffect, useRef, useState } from 'react';

import './TargetInfoHud.css';
import './TargetInfoHudPixel2D.css';

const TOP_TICKS = Array.from({ length: 15 }, (_, i) => -42 + i * 6);
const ARC_SEGMENTS = [0, 1, 2, 3, 4, 5, 6];

const THEME_CLASSIFICATION = {
  architect: 'TERRA-CONSTRUCT',
  cinema: 'ATMO-GIANT',
  bioluminescent: 'HYDRO-BIOSPHERE',
  cyber: 'CRYO-GLACIAL',
  ion: 'CRYSTAL-MINERAL',
};

const FLIGHT_STATUS = {
  selected: 'LOCKED // READY',
  launching: 'TRANSIT // IGNITION',
  hyperspace: 'TRANSIT // HYPERSPACE',
  landing: 'APPROACH // BRAKE',
  arrived: 'ORBIT // ARRIVED',
};

const TargetLockReticle = ({ x, y, size, label, accent }) => (
  <div
    className="tar-lock-ring"
    style={{
      left: `${x}px`,
      top: `${y}px`,
      width: `${size}px`,
      height: `${size}px`,
      '--tar-accent': accent,
    }}
    aria-hidden="true"
  >
    <span className="tar-lock-banner">
      <i />
      {label}
    </span>

    <svg className="tar-lock-svg" viewBox="0 0 200 200" fill="none">
      {/* Top radial degree ticks */}
      <g stroke="rgba(232, 245, 255, 0.72)">
        {TOP_TICKS.map((deg) => (
          <line
            key={deg}
            x1="100"
            y1={deg % 18 === 0 ? '20' : '23'}
            x2="100"
            y2="27"
            strokeWidth={deg % 18 === 0 ? '1.4' : '0.9'}
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </g>

      {/* Left & Right segmented arc telemetry */}
      <g className="tar-arc-pulse">
        {ARC_SEGMENTS.map((idx) => {
          const rotLeft = 148 + idx * 10.5;
          const rotRight = -32 + idx * 10.5;
          const activeSeg = idx >= 2 && idx <= 5;
          return (
            <React.Fragment key={idx}>
              <line
                x1="100"
                y1="26"
                x2="100"
                y2="34"
                stroke={activeSeg ? accent : 'rgba(56, 216, 255, 0.28)'}
                strokeWidth="5.5"
                transform={`rotate(${rotLeft} 100 100)`}
              />
              <line
                x1="100"
                y1="26"
                x2="100"
                y2="34"
                stroke={activeSeg ? accent : 'rgba(56, 216, 255, 0.28)'}
                strokeWidth="5.5"
                transform={`rotate(${rotRight} 100 100)`}
              />
            </React.Fragment>
          );
        })}
      </g>

      {/* Four closing corner brackets */}
      <path
        d="M36 50V36H50M150 36H164V50M36 150V164H50M150 164H164V150"
        stroke="rgba(232, 245, 255, 0.85)"
        strokeWidth="1.6"
      />

      {/* Angled reticle crosshair lines */}
      <g stroke="rgba(165, 243, 252, 0.72)" strokeWidth="1.2">
        <line x1="56" y1="56" x2="72" y2="72" />
        <line x1="144" y1="56" x2="128" y2="72" />
        <line x1="56" y1="144" x2="72" y2="128" />
        <line x1="144" y1="144" x2="128" y2="128" />
      </g>

      <circle cx="100" cy="100" r="34" stroke="rgba(0, 217, 255, 0.36)" strokeWidth="1" strokeDasharray="6 4" />
    </svg>
  </div>
);

const TargetLockPixelReticle = ({ x, y, size, label, accent }) => (
  <div
    className="tar-lock-ring"
    style={{
      left: `${x}px`,
      top: `${y}px`,
      width: `${size}px`,
      height: `${size}px`,
      '--tar-accent': accent,
    }}
    aria-hidden="true"
  >
    <span className="tar-lock-banner">
      <i />
      {label}
    </span>
    <svg className="tar-lock-svg" viewBox="0 0 120 120" fill="none" shapeRendering="crispEdges">
      <g fill="#00e5ff">
        <rect x="6" y="6" width="22" height="4" />
        <rect x="6" y="10" width="4" height="18" />
        <rect x="92" y="6" width="22" height="4" />
        <rect x="110" y="10" width="4" height="18" />
        <rect x="6" y="110" width="22" height="4" />
        <rect x="6" y="92" width="4" height="18" />
        <rect x="92" y="110" width="22" height="4" />
        <rect x="110" y="92" width="4" height="18" />
      </g>
      <g fill="#67e8f9" opacity="0.85">
        <rect x="58" y="4" width="4" height="8" />
        <rect x="58" y="108" width="4" height="8" />
        <rect x="4" y="58" width="8" height="4" />
        <rect x="108" y="58" width="8" height="4" />
      </g>
    </svg>
  </div>
);

const TargetInfoHud = ({
  planet,
  targetProjection,
  flightPhase,
  is2DFallback,
  isExiting = false,
  onExitComplete,
  onEngageFlight,
  onUnlockTarget,
}) => {
  const layerRef = useRef(null);
  const exitFiredRef = useRef(false);
  const [anchor2D, setAnchor2D] = useState(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!is2DFallback || !planet) {
      setAnchor2D(null);
      return undefined;
    }

    const measure = () => {
      const img = document.querySelector(`.planet[data-planet-id="${planet.id}"] .planet-image`);
      if (img) {
        const r = img.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setAnchor2D({
            x: r.left + r.width * 0.5,
            y: r.top + r.height * 0.5,
            radius: Math.max(r.width, r.height) * 0.5,
          });
          return;
        }
      }
      if (typeof planet.initialX === 'number' && typeof planet.initialY === 'number') {
        setAnchor2D({ x: planet.initialX + 48, y: planet.initialY + 48, radius: 48 });
      }
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    return () => window.cancelAnimationFrame(rafId);
  }, [is2DFallback, planet, viewport.w, viewport.h]);

  useEffect(() => {
    if (!isExiting || !planet) {
      exitFiredRef.current = false;
      return undefined;
    }

    const completeExit = () => {
      if (exitFiredRef.current) return;
      exitFiredRef.current = true;
      onExitComplete?.();
    };

    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      completeExit();
      return undefined;
    }

    const node = layerRef.current;
    const handleTransitionEnd = (event) => {
      if (event.target === node && event.propertyName === 'opacity') {
        completeExit();
      }
    };
    node?.addEventListener('transitionend', handleTransitionEnd);

    // Fallback guard in case CSS transitions are disabled or skipped by background tab throttling
    const guardTimer = window.setTimeout(completeExit, 340);

    return () => {
      node?.removeEventListener('transitionend', handleTransitionEnd);
      window.clearTimeout(guardTimer);
    };
  }, [isExiting, planet, onExitComplete]);

  if (!planet) return null;

  const isFlying = ['launching', 'hyperspace', 'landing'].includes(flightPhase);
  const isPortal = planet.kind === 'external-portal';
  const accent = planet.atmosphereColor || planet.color || '#00d9ff';
  const classification = planet.classification || THEME_CLASSIFICATION[planet.theme] || 'SECTOR-WORLD';
  const opStatus = isPortal && !isFlying ? 'READY' : FLIGHT_STATUS[flightPhase] || 'LOCKED // READY';
  const coordsStr = Array.isArray(planet.coords3D)
    ? `${planet.coords3D[0].toFixed(1)}, ${planet.coords3D[1].toFixed(1)}, ${planet.coords3D[2].toFixed(1)}`
    : 'ORBIT // 2D';
  const lockBannerText = isFlying ? 'TRANSIT LOCKED' : 'TARGET LOCKED';

  const has3DAnchor =
    !is2DFallback &&
    targetProjection?.visible &&
    targetProjection.id === planet.id &&
    targetProjection.x >= 20 &&
    targetProjection.x <= viewport.w - 20 &&
    targetProjection.y >= 20 &&
    targetProjection.y <= viewport.h - 20 &&
    viewport.w >= 768;

  const has2DAnchor = Boolean(is2DFallback && anchor2D && viewport.w >= 640);
  const activeAnchor = has2DAnchor ? anchor2D : has3DAnchor ? targetProjection : null;

  const lockSize = activeAnchor
    ? is2DFallback
      ? Math.round(Math.max(114, activeAnchor.radius * 2.5))
      : Math.round(Math.min(210, Math.max(108, activeAnchor.radius * 2.65)))
    : 0;
  const cardWidth = is2DFallback ? 248 : 278;
  const cardHeightEstimate = is2DFallback ? 104 : 188;

  let cardStyle;
  let connector = null;

  if (activeAnchor) {
    const rawRightX = activeAnchor.x + lockSize * 0.5 + (is2DFallback ? 24 : 30);
    const anchorRight = is2DFallback
      ? rawRightX + cardWidth <= viewport.w - 16
      : activeAnchor.x <= viewport.w * 0.52;
    const rawX = anchorRight ? rawRightX : activeAnchor.x - lockSize * 0.5 - (is2DFallback ? 24 : 30) - cardWidth;
    const cardX = Math.max(18, Math.min(viewport.w - cardWidth - 18, rawX));
    const cardY = Math.max(
      is2DFallback ? 74 : 92,
      Math.min(viewport.h - cardHeightEstimate - (is2DFallback ? 185 : 125), activeAnchor.y - cardHeightEstimate * 0.45)
    );

    const startX = anchorRight ? activeAnchor.x + lockSize * 0.48 : activeAnchor.x - lockSize * 0.48;
    const startY = activeAnchor.y;
    const endX = anchorRight ? cardX : cardX + cardWidth;
    const endY = cardY + (is2DFallback ? 24 : 34);
    const elbowX = anchorRight ? startX + 16 : startX - 16;

    cardStyle = { left: `${cardX}px`, top: `${cardY}px` };
    connector = {
      points: `${startX},${startY} ${elbowX},${endY} ${endX},${endY}`,
      startX,
      startY,
      endX,
      endY,
    };
  }

  return (
    <div
      ref={layerRef}
      className={`tar-layer ${is2DFallback ? 'is-pixel-2d' : ''} ${isExiting ? 'is-exiting' : ''}`.trim()}
      style={{ '--tar-accent': accent }}
    >
      {activeAnchor && (
        <>
          {is2DFallback ? (
            <TargetLockPixelReticle
              x={activeAnchor.x}
              y={activeAnchor.y}
              size={lockSize}
              label={lockBannerText}
              accent={accent}
            />
          ) : (
            <TargetLockReticle
              x={activeAnchor.x}
              y={activeAnchor.y}
              size={lockSize}
              label={lockBannerText}
              accent={accent}
            />
          )}
          {connector && (
            <svg
              className="tar-connector-svg"
              viewBox={`0 0 ${viewport.w} ${viewport.h}`}
              shapeRendering={is2DFallback ? 'crispEdges' : 'auto'}
              aria-hidden="true"
            >
              <polyline
                points={connector.points}
                fill="none"
                stroke={is2DFallback ? '#00e5ff' : accent}
                strokeWidth={is2DFallback ? '2' : '1.2'}
                strokeOpacity={is2DFallback ? '0.92' : '0.82'}
              />
              {is2DFallback ? (
                <>
                  <rect x={connector.startX - 3} y={connector.startY - 3} width="6" height="6" fill="#00e5ff" />
                  <rect x={connector.endX - 3} y={connector.endY - 3} width="6" height="6" fill="#e0faff" />
                </>
              ) : (
                <>
                  <circle cx={connector.startX} cy={connector.startY} r="2.6" fill={accent} />
                  <circle cx={connector.endX} cy={connector.endY} r="2.6" fill="#e8f5ff" />
                </>
              )}
            </svg>
          )}
        </>
      )}

      <section
        className={`tar-info-card ${is2DFallback ? 'is-pixel-2d' : ''} ${activeAnchor ? 'is-anchored' : 'is-docked'}`.trim()}
        style={cardStyle}
        role="dialog"
        aria-label={`Target Information: ${planet.label}`}
      >
        <span className="tar-card-pip" aria-hidden="true" />
        <div className="tar-card-header">
          <span className="tar-lock-chip">
            <i />
            {lockBannerText}
          </span>
          <span className="tar-sector-id">{planet.sectorCode}</span>
        </div>

        <h3 className="tar-planet-name">{planet.label}</h3>
        {!is2DFallback && (
          <>
            <div className="tar-planet-sub">{planet.tagline}</div>

            <div className="tar-data-grid">
              {isPortal ? (
                <>
                  <div className="tar-data-row">
                    <span className="tar-data-key">DESTINATION</span>
                    <strong className="tar-data-val tar-data-val--mono">{planet.destinationHost}</strong>
                  </div>
                  <div className="tar-data-row">
                    <span className="tar-data-key">CLASSIFICATION</span>
                    <strong className="tar-data-val">{classification}</strong>
                  </div>
                  <div className="tar-data-row">
                    <span className="tar-data-key">STATUS</span>
                    <strong className="tar-data-val tar-data-val--cyan">{opStatus}</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="tar-data-row">
                    <span className="tar-data-key">CLASS</span>
                    <strong className="tar-data-val">{classification}</strong>
                  </div>
                  <div className="tar-data-row">
                    <span className="tar-data-key">STATUS</span>
                    <strong className="tar-data-val tar-data-val--cyan">{opStatus}</strong>
                  </div>
                  <div className="tar-data-row">
                    <span className="tar-data-key">COORDS</span>
                    <strong className="tar-data-val tar-data-val--mono">{coordsStr}</strong>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        <div className="tar-actions">
          <button
            type="button"
            className="tar-btn tar-btn--engage"
            disabled={isFlying || isExiting}
            onClick={onEngageFlight}
          >
            {isFlying ? 'TRANSIT ACTIVE' : isPortal ? 'INITIATE TRANSIT' : 'ENGAGE FLIGHT'}
          </button>
          <button
            type="button"
            className="tar-btn tar-btn--unlock"
            disabled={isExiting}
            onClick={onUnlockTarget}
          >
            {isFlying ? 'ABORT LOCK' : 'UNLOCK TARGET'}
          </button>
        </div>
      </section>
    </div>
  );
};

export default TargetInfoHud;
