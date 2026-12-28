import React from 'react';

import Terminal from '../../terminal/Terminal';
import CameraDial from './CameraDial';
import LaunchBar from './LaunchBar';
import SystemHeader from './SystemHeader';
import TopActionControls from './TopActionControls';
import './hudTokens.css';
import './MissionHud.css';
import './TerminalConsole.css';

const CAMERA_PRESETS = [
  { id: 'chase', label: 'Top-Rear' },
  { id: 'rear3q', label: 'Rear 3/4' },
  { id: 'side', label: 'Side' },
  { id: 'front3q', label: 'Front 3/4' },
];

const LEFT_CAMERA_PRESETS = CAMERA_PRESETS.slice(0, 2);
const RIGHT_CAMERA_PRESETS = CAMERA_PRESETS.slice(2, 4);

const FLIGHT_LABELS = {
  idle: 'STANDBY',
  selected: 'TARGET LOCKED',
  launching: 'IGNITION',
  hyperspace: 'HYPERSPACE',
  landing: 'APPROACH',
  arrived: 'ARRIVED',
};

const MissionHud = ({
  planets,
  selectedPlanet,
  flightPhase,
  telemetry,
  cameraPreset,
  is2DFallback,
  isPrototypeShip,
  isTerminalOpen,
  isTerminalClosing = false,
  terminalWindowMode = 'normal',
  isTransitioning = false,
  hudRevealed = true,
  loadProgress = 100,
  loadStageLabel = 'Sokkaverse universe connected',
  envRevealed = true,
  skipTerminalBoot = false,
  onRevealStart,
  onTerminalWelcomeComplete,
  onSelectPlanet,
  onEngageFlight,
  onReturnToGalaxy,
  onAiNavigate,
  onChangeCameraPreset,
  onToggleTerminal,
  onMinimizeTerminal,
  onToggleMaximizeTerminal,
  onRestoreTerminal,
  onToggleFallback,
}) => {
  const activePlanet = planets.find((p) => p.id === selectedPlanet) || null;
  const isFlying = ['launching', 'hyperspace', 'landing'].includes(flightPhase);
  const navStatus = FLIGHT_LABELS[flightPhase] || 'STANDBY';

  const handleCycleCameraPreset = () => {
    if (isFlying || is2DFallback) return;
    const idx = CAMERA_PRESETS.findIndex((p) => p.id === cameraPreset);
    const next = CAMERA_PRESETS[(idx + 1) % CAMERA_PRESETS.length];
    onChangeCameraPreset(next.id);
  };

  return (
    <div
      className="mission-hud"
      data-hud-revealed={hudRevealed ? 'true' : 'false'}
      data-terminal-maximized={isTerminalOpen && terminalWindowMode === 'maximized' ? 'true' : 'false'}
      role="region"
      aria-label="Sokkaverse Mission Control HUD"
    >
      {/* Top Bar */}
      <header className="hud-top-bar" aria-hidden={!hudRevealed}>
        <SystemHeader
          telemetry={telemetry}
          navStatus={navStatus}
          selectedPlanet={selectedPlanet}
          isFlying={isFlying}
          is2DFallback={is2DFallback}
          isPrototypeShip={isPrototypeShip}
        />

        <TopActionControls
          isTerminalOpen={isTerminalOpen && terminalWindowMode !== 'minimized'}
          is2DFallback={is2DFallback}
          isTransitioning={isTransitioning}
          onToggleTerminal={onToggleTerminal}
          onToggleFallback={onToggleFallback}
        />
      </header>

      {/* Holographic AI Terminal Console (Preserves State Across Normal / Maximized / Minimized) */}
      {isTerminalOpen && (
        <aside
          className={`hud-terminal-drawer ${is2DFallback ? 'is-pixel-2d' : ''} ${
            isTerminalClosing ? 'is-closing' : ''
          } ${
            terminalWindowMode === 'maximized' ? 'is-maximized' : terminalWindowMode === 'minimized' ? 'is-minimized' : ''
          }`.trim()}
          aria-label="Sokka AI Terminal"
        >
          <Terminal
            isPixel2D={is2DFallback}
            onClose={onToggleTerminal}
            onMinimize={onMinimizeTerminal}
            onToggleMaximize={onToggleMaximizeTerminal}
            isMaximized={terminalWindowMode === 'maximized'}
            isMinimized={terminalWindowMode === 'minimized'}
            loadProgress={loadProgress}
            loadStageLabel={loadStageLabel}
            envRevealed={envRevealed}
            skipBoot={skipTerminalBoot}
            onRevealStart={onRevealStart}
            onWelcomeComplete={onTerminalWelcomeComplete}
            onNavigateTarget={onAiNavigate}
          />
        </aside>
      )}

      {isTerminalOpen && terminalWindowMode === 'minimized' && hudRevealed && (
        <button
          type="button"
          className={`st-minimized-launcher ${is2DFallback ? 'is-pixel-2d' : ''}`.trim()}
          onClick={onRestoreTerminal}
          aria-label="Restore Sokka-AI Console"
          title="Restore Sokka-AI Console"
        >
          <span className="st-launcher-dot" aria-hidden="true" />
          <span>SOKKA-AI CONSOLE</span>
          <span className="st-launcher-badge">RESTORE</span>
        </button>
      )}

      {/* Bottom Spacecraft Mission-Status Display & Flanking Circular Camera Dials */}
      <footer className="hud-bottom-deck" aria-hidden={!hudRevealed}>
        {!is2DFallback && (
          <div className="hud-dial-cluster hud-dial-cluster--left" role="group" aria-label="Rear Camera Perspectives">
            {LEFT_CAMERA_PRESETS.map((preset) => (
              <CameraDial
                key={preset.id}
                preset={preset}
                active={cameraPreset === preset.id}
                disabled={isFlying || isTransitioning}
                onSelect={onChangeCameraPreset}
              />
            ))}
          </div>
        )}

        <LaunchBar
          planets={planets}
          activePlanet={activePlanet}
          navStatus={navStatus}
          telemetry={telemetry}
          isFlying={isFlying || isTransitioning}
          isTerminalOpen={isTerminalOpen}
          is2DFallback={is2DFallback}
          onSelectPlanet={onSelectPlanet}
          onEngageFlight={onEngageFlight}
          onReturnToGalaxy={onReturnToGalaxy}
          onCycleCameraPreset={handleCycleCameraPreset}
          onToggleTerminal={onToggleTerminal}
          onToggleFallback={onToggleFallback}
        />

        {!is2DFallback && (
          <div className="hud-dial-cluster hud-dial-cluster--right" role="group" aria-label="Profile Camera Perspectives">
            {RIGHT_CAMERA_PRESETS.map((preset) => (
              <CameraDial
                key={preset.id}
                preset={preset}
                active={cameraPreset === preset.id}
                disabled={isFlying || isTransitioning}
                onSelect={onChangeCameraPreset}
              />
            ))}
          </div>
        )}
      </footer>
    </div>
  );
};

export default MissionHud;
