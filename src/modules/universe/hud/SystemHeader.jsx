import React from 'react';

import './SystemHeader.css';

const ENGINE_META = {
  idle: { state: 'IDLE', sub: 'LOW', level: 2 },
  selected: { state: 'ARMED', sub: 'RDY', level: 3 },
  ignition: { state: 'IGNITION', sub: 'MAX', level: 4 },
  cruise: { state: 'CRUISE', sub: 'OVR', level: 4 },
  landing: { state: 'RETRO', sub: 'BRK', level: 2 },
};

const SLANT_BARS = [0, 1, 2, 3, 4, 5];

const PixelDiamondIcon = () => (
  <svg className="sh-pixel-diamond" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="1" width="2" height="10" fill="#22d3ee" />
    <rect x="3" y="3" width="6" height="6" fill="#22d3ee" />
    <rect x="1" y="5" width="10" height="2" fill="#22d3ee" />
    <rect x="5" y="3" width="2" height="6" fill="#a5f3fc" />
    <rect x="3" y="5" width="6" height="2" fill="#a5f3fc" />
    <rect x="5" y="5" width="2" height="2" fill="#ffffff" />
  </svg>
);

const SystemHeader = ({
  telemetry,
  navStatus,
  selectedPlanet,
  isFlying,
  is2DFallback,
  isPrototypeShip,
}) => {
  const engineInfo = ENGINE_META[telemetry?.shipMode] || ENGINE_META.idle;
  const isActive = isFlying || Boolean(selectedPlanet);
  const versionLabel = is2DFallback ? '1.0' : '2.0';
  const rigLabel = is2DFallback ? null : isPrototypeShip ? 'PROTOTYPE RIG' : 'GLB RIG';
  const coordsLabel = telemetry ? `${telemetry.x}, ${telemetry.y}, ${telemetry.z}` : '0.0, -1.9, 7.2';
  const topBarsLit = isFlying ? 3 : isActive ? 2 : 1;

  return (
    <div
      className={`sh-panel ${is2DFallback ? 'is-pixel-2d' : ''} ${isActive ? 'is-active' : ''} ${
        isFlying ? 'is-flying' : ''
      }`.trim()}
      role="status"
      aria-label="Sokkaverse System Telemetry"
    >
      {/* Top & bottom center illuminated flange tabs */}
      <span className="sh-flange sh-flange--top" aria-hidden="true" />
      <span className="sh-flange sh-flange--bottom" aria-hidden="true" />

      {/* Left & right vertical cyan light bars */}
      <span className="sh-side-flare sh-side-flare--left" aria-hidden="true" />
      <span className="sh-side-flare sh-side-flare--right" aria-hidden="true" />

      {/* Outer frosted glass shell + slow animated border shimmer */}
      <div className="sh-glass-shell">
        <span className="sh-border-shimmer" aria-hidden="true" />

        {/* Inner beveled linework + stepped top-right corner line */}
        <svg className="sh-linework" viewBox="0 0 600 104" preserveAspectRatio="none" aria-hidden="true">
          <polygon
            points="22,6 578,6 593,21 593,83 578,98 22,98 7,83 7,21"
            fill="none"
            stroke="rgba(56, 220, 255, 0.55)"
            strokeWidth="1.2"
          />
          <polyline
            points="324,52 444,52 470,22 574,22"
            fill="none"
            stroke="rgba(56, 220, 255, 0.48)"
            strokeWidth="1.15"
          />
        </svg>

        {/* Top Row: Diamond + Brand // Version | Rig Capsule | 6 Slants + Signal */}
        <div className="sh-row sh-row--top">
          <div className="sh-brand-group">
            {is2DFallback ? (
              <PixelDiamondIcon />
            ) : (
              <span className="sh-diamond" aria-hidden="true">
                <span className="sh-diamond-core" />
              </span>
            )}
            <span className="sh-brand-text">
              SOKKAVERSE <span className="sh-slashes">//</span> {versionLabel}
            </span>
          </div>

          {rigLabel && <span className="sh-rig-capsule">{rigLabel}</span>}

          <div className="sh-top-meters" aria-hidden="true">
            <span className="sh-slant-group">
              {SLANT_BARS.map((idx) => (
                <i key={idx} className={isActive || idx < 6 ? 'is-on' : ''} />
              ))}
            </span>
            <span className="sh-signal sh-signal--subtle">
              {[0, 1, 2].map((bar) => (
                <i key={bar} className={bar < topBarsLit ? 'is-on' : ''} />
              ))}
            </span>
          </div>
        </div>

        <span className="sh-row-divider" aria-hidden="true" />

        {/* Bottom Row: COORDS | NAV | ENG | // STATUS + Live Signal Bars */}
        <div className="sh-row sh-row--bottom">
          <div className="sh-cell">
            <span className="sh-label">COORDS</span>
            <strong className="sh-value sh-value--mono">{coordsLabel}</strong>
          </div>

          <span className="sh-sep" aria-hidden="true" />

          <div className="sh-cell">
            <span className="sh-label">NAV</span>
            <strong className="sh-value">{navStatus}</strong>
          </div>

          <span className="sh-sep" aria-hidden="true" />

          <div className="sh-cell">
            <span className="sh-label">ENG</span>
            <strong className="sh-value">{engineInfo.state}</strong>
          </div>

          <span className="sh-sep" aria-hidden="true" />

          <div className="sh-cell sh-cell--end">
            <span className="sh-slashes sh-slashes--sub">//</span>
            <strong className="sh-value">{engineInfo.sub}</strong>
            <span className="sh-signal sh-signal--live" aria-hidden="true">
              {[0, 1, 2, 3].map((bar) => (
                <i key={bar} className={bar < engineInfo.level ? 'is-on' : ''} />
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemHeader;
