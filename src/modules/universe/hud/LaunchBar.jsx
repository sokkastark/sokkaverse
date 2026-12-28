import React from 'react';

import {
  CubeIcon,
  DistancePinIcon,
  FuelPumpIcon,
  LeftShipDialSvg,
  PinIcon,
  RadarIcon,
  RightPlanetDialSvg,
  RocketIcon,
  ScanIcon,
  SettingsGearIcon,
  SignalIcon,
  SpeedGaugeIcon,
  TargetReticleSvg,
} from './LaunchBarIcons';
import {
  PixelChevron,
  PixelCrosshairIcon,
  PixelLaunchArmorHull,
  PixelLeftShipDialSvg,
  PixelRightPlanetDialSvg,
  PixelSmallIcon,
} from './LaunchBarPixelHull';
import './LaunchBar.css';
import './LaunchBarPixel2D.css';

const SPEED_BY_MODE = {
  idle: '0.00',
  selected: '2.40',
  ignition: '18.50',
  cruise: '94.20',
  landing: '6.80',
};

const LaunchBar = ({
  planets,
  activePlanet,
  navStatus,
  telemetry,
  isFlying,
  isTerminalOpen,
  is2DFallback,
  onSelectPlanet,
  onEngageFlight,
  onReturnToGalaxy,
  onCycleCameraPreset,
  onToggleTerminal,
  onToggleFallback,
}) => {
  const activeAccent = activePlanet?.atmosphereColor || activePlanet?.color || '#00d9ff';
  const shipMode = telemetry?.shipMode || 'idle';
  const speedText = SPEED_BY_MODE[shipMode] || '0.00';
  const speedRatio = Math.min(1, parseFloat(speedText) / 100);

  let distanceText = '---';
  if (activePlanet && telemetry) {
    const dx = activePlanet.coords3D[0] - parseFloat(telemetry.x || 0);
    const dy = activePlanet.coords3D[1] - parseFloat(telemetry.y || 0);
    const dz = activePlanet.coords3D[2] - parseFloat(telemetry.z || 0);
    distanceText = (Math.hypot(dx, dy, dz) * 0.48).toFixed(1);
  } else if (activePlanet) {
    distanceText = (Math.abs(activePlanet.coords3D[2]) * 0.52).toFixed(1);
  }

  const sectorPlanets = (planets || []).filter((p) => p.kind !== 'external-portal');

  const cycleNextPlanet = () => {
    if (isFlying || !sectorPlanets.length) return;
    if (!activePlanet || activePlanet.kind === 'external-portal') {
      onSelectPlanet?.(sectorPlanets[0].id);
      return;
    }
    const idx = sectorPlanets.findIndex((p) => p.id === activePlanet.id);
    const next = sectorPlanets[(idx + 1) % sectorPlanets.length];
    onSelectPlanet?.(next.id);
  };

  const handleLaunchClick = () => {
    if (isFlying) return;
    if (activePlanet) {
      onEngageFlight?.();
    } else if (sectorPlanets.length) {
      onSelectPlanet?.(sectorPlanets[0].id);
    }
  };

  return (
    <section
      className={`lb-console ${is2DFallback ? 'is-pixel-2d' : ''} ${activePlanet ? 'is-locked' : ''} ${
        isFlying ? 'is-flying' : ''
      }`.trim()}
      style={{ '--lb-accent': activeAccent }}
      aria-label="Sokkaverse Launch Console"
    >
      {is2DFallback && <PixelLaunchArmorHull />}

      {/* Left Circular Navigation Meter */}
      <div className="lb-meter-pod lb-meter-pod--left">
        <span className="lb-side-flare lb-side-flare--left" aria-hidden="true" />
        <span className="lb-side-ticks lb-side-ticks--left" aria-hidden="true" />
        {is2DFallback ? <PixelLeftShipDialSvg /> : <LeftShipDialSvg speedRatio={speedRatio} />}
      </div>

      {/* Central Rectangular Mission Telemetry & Launch Deck */}
      <div className="lb-center-deck">
        {/* Top Header Strip */}
        <div className="lb-header">
          <span className="lb-header-title">
            {activePlanet ? `${navStatus} // ${activePlanet.sectorCode}` : 'NAV // MISSION TELEMETRY'}
          </span>
          <div className="lb-header-right">
            <span className="lb-autopilot-text">
              AUTOPILOT: {isFlying ? navStatus : activePlanet ? 'ARMED' : 'STANDBY'}
            </span>
            <span className="lb-slant-bars" aria-hidden="true" />
            <span className="lb-header-signal" aria-hidden="true">
              <i className="is-on" />
              <i className="is-on" />
              <i className={activePlanet || isFlying ? 'is-on' : ''} />
              <i className={isFlying ? 'is-on' : ''} />
            </span>
          </div>
        </div>

        {/* Main Information Row */}
        <div className="lb-main-row">
          {is2DFallback ? (
            <PixelCrosshairIcon />
          ) : (
            <TargetReticleSvg accent={activeAccent} active={Boolean(activePlanet)} />
          )}
          <div className="lb-main-copy">
            <div className="lb-heading-line">
              <h2 className="lb-main-heading">
                {activePlanet ? activePlanet.label : 'NAVIGATION STANDBY'}
              </h2>
              {is2DFallback && <span className="lb-heading-slashes" aria-hidden="true" />}
            </div>
            <p className="lb-main-desc">
              {activePlanet
                ? activePlanet.description
                : 'Select any planetary sector in space to inspect telemetry and engage transit.'}
            </p>
          </div>
        </div>

        {/* Telemetry Metric Row */}
        <div className="lb-telemetry-row">
          <div className="lb-metric">
            <span className="lb-metric-badge">
              {is2DFallback ? <PixelSmallIcon kind="speed" /> : <SpeedGaugeIcon />}
            </span>
            <div className="lb-metric-text">
              <span className="lb-metric-label">SPEED</span>
              <span className="lb-metric-val">
                <strong>{speedText}</strong> <small>km/s</small>
              </span>
            </div>
          </div>

          <span className="lb-metric-sep" aria-hidden="true" />

          <div className="lb-metric">
            <span className="lb-metric-badge">
              {is2DFallback ? <PixelSmallIcon kind="distance" /> : <DistancePinIcon />}
            </span>
            <div className="lb-metric-text">
              <span className="lb-metric-label">DISTANCE</span>
              <span className="lb-metric-val">
                <strong>{distanceText}</strong> <small>AU</small>
              </span>
            </div>
          </div>

          <span className="lb-metric-sep" aria-hidden="true" />

          <div className="lb-metric lb-metric--fuel">
            <span className="lb-metric-badge">
              {is2DFallback ? <PixelSmallIcon kind="fuel" /> : <FuelPumpIcon />}
            </span>
            <div className="lb-metric-text">
              <span className="lb-metric-label">FUEL</span>
              <span className="lb-metric-val lb-fuel-val">
                <strong>100%</strong>
                <span className="lb-fuel-bars" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="lb-controls-row">
          <button
            type="button"
            className={`lb-icon-btn ${activePlanet ? 'is-lit' : ''}`}
            onClick={cycleNextPlanet}
            disabled={isFlying}
            title="Scan Next Sector"
            aria-label="Scan next planetary sector"
          >
            {is2DFallback ? <PixelSmallIcon kind="radar" /> : <RadarIcon />}
          </button>

          <button
            type="button"
            className={`lb-icon-btn ${isTerminalOpen ? 'is-lit' : ''}`}
            onClick={onToggleTerminal}
            title="Toggle AI Terminal Comms"
            aria-label="Toggle AI Terminal"
          >
            {is2DFallback ? <PixelSmallIcon kind="signal" /> : <SignalIcon />}
          </button>

          <button
            type="button"
            className="lb-icon-btn"
            onClick={onCycleCameraPreset}
            disabled={isFlying || is2DFallback}
            title="Cycle Camera Angle"
            aria-label="Cycle camera angle"
          >
            {is2DFallback ? <PixelSmallIcon kind="cube" /> : <CubeIcon />}
          </button>

          {is2DFallback ? <PixelChevron dir="left" /> : <span className="lb-chevron lb-chevron--left" aria-hidden="true" />}
          <button
            type="button"
            className={`lb-launch-btn ${activePlanet ? 'is-armed' : ''}`}
            disabled={isFlying}
            onClick={handleLaunchClick}
            title={activePlanet ? `Launch to ${activePlanet.label}` : 'Select target sector'}
          >
            {is2DFallback ? (
              <PixelSmallIcon kind={activePlanet ? 'rocket' : 'radar'} />
            ) : activePlanet ? (
              <RocketIcon />
            ) : (
              <RadarIcon />
            )}
            <span>
              {isFlying
                ? navStatus
                : activePlanet
                ? activePlanet.kind === 'external-portal'
                  ? 'INITIATE'
                  : 'LAUNCH'
                : 'SET TARGET'}
            </span>
          </button>
          {is2DFallback ? <PixelChevron dir="right" /> : <span className="lb-chevron lb-chevron--right" aria-hidden="true" />}

          <button
            type="button"
            className={`lb-icon-btn ${activePlanet ? 'is-lit' : ''}`}
            onClick={cycleNextPlanet}
            disabled={isFlying}
            title="Select Destination Sector"
            aria-label="Cycle destination sector"
          >
            {is2DFallback ? <PixelSmallIcon kind="pin" /> : <PinIcon />}
          </button>

          <button
            type="button"
            className="lb-icon-btn"
            onClick={onReturnToGalaxy}
            title={isFlying ? 'Abort & Return to Galaxy' : 'Return to Galaxy Standby'}
            aria-label="Return to galaxy standby"
          >
            {is2DFallback ? <PixelSmallIcon kind="scan" /> : <ScanIcon />}
          </button>

          <button
            type="button"
            className={`lb-icon-btn ${is2DFallback ? 'is-lit' : ''}`}
            onClick={onToggleFallback}
            title={is2DFallback ? 'Switch to 3D View' : 'Switch to 2D View'}
            aria-label="Toggle 2D or 3D view"
          >
            {is2DFallback ? <PixelSmallIcon kind="settings" /> : <SettingsGearIcon />}
          </button>
        </div>

        <span className="lb-bottom-flare" aria-hidden="true" />
      </div>

      {/* Right Circular Planetary Meter */}
      <div className="lb-meter-pod lb-meter-pod--right">
        {is2DFallback ? (
          <PixelRightPlanetDialSvg accentColor={activeAccent} locked={Boolean(activePlanet)} />
        ) : (
          <RightPlanetDialSvg accentColor={activeAccent} locked={Boolean(activePlanet)} />
        )}
        <span className="lb-side-ticks lb-side-ticks--right" aria-hidden="true" />
        <span className="lb-side-flare lb-side-flare--right" aria-hidden="true" />
      </div>
    </section>
  );
};

export default LaunchBar;
