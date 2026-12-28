import React from 'react';

import './TopActionControls.css';

const AiProcessorIcon = () => (
  <svg className="tac-icon" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <rect x="6.5" y="6.5" width="15" height="15" rx="2.4" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M10 3.2V6.5M14 3.2V6.5M18 3.2V6.5M10 21.5V24.8M14 21.5V24.8M18 21.5V24.8M3.2 10H6.5M3.2 14H6.5M3.2 18H6.5M21.5 10H24.8M21.5 14H24.8M21.5 18H24.8"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <text
      x="14"
      y="16.5"
      textAnchor="middle"
      fill="currentColor"
      fontFamily="Segoe UI, system-ui, sans-serif"
      fontSize="7.4"
      fontWeight="800"
      letterSpacing="0.4"
    >
      AI
    </text>
  </svg>
);

const LayersViewIcon = () => (
  <svg className="tac-icon" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path
      d="M14 5.2L23.2 10.6L14 16L4.8 10.6L14 5.2Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      fill="rgba(0, 217, 255, 0.14)"
    />
    <path
      d="M5.6 15.2L14 20.1L22.4 15.2"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.6 18.9L14 22.6L20.4 18.9"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.72"
    />
  </svg>
);

const PixelAiChipIcon = () => (
  <svg className="tac-icon tac-icon--pixel" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="1" width="2" height="2" fill="currentColor" />
    <rect x="7" y="1" width="2" height="2" fill="currentColor" />
    <rect x="10" y="1" width="2" height="2" fill="currentColor" />
    <rect x="4" y="13" width="2" height="2" fill="currentColor" />
    <rect x="7" y="13" width="2" height="2" fill="currentColor" />
    <rect x="10" y="13" width="2" height="2" fill="currentColor" />
    <rect x="1" y="4" width="2" height="2" fill="currentColor" />
    <rect x="1" y="7" width="2" height="2" fill="currentColor" />
    <rect x="1" y="10" width="2" height="2" fill="currentColor" />
    <rect x="13" y="4" width="2" height="2" fill="currentColor" />
    <rect x="13" y="7" width="2" height="2" fill="currentColor" />
    <rect x="13" y="10" width="2" height="2" fill="currentColor" />
    <rect x="3" y="3" width="10" height="10" fill="#0d2248" />
    <rect x="3" y="3" width="10" height="1" fill="currentColor" />
    <rect x="3" y="12" width="10" height="1" fill="currentColor" />
    <rect x="3" y="3" width="1" height="10" fill="currentColor" />
    <rect x="12" y="3" width="1" height="10" fill="currentColor" />
    <rect x="5" y="6" width="2" height="4" fill="#e0faff" />
    <rect x="5" y="5" width="2" height="1" fill="#e0faff" />
    <rect x="6" y="7" width="1" height="1" fill="#0d2248" />
    <rect x="9" y="5" width="2" height="5" fill="#e0faff" />
  </svg>
);

const PixelLayersIcon = () => (
  <svg className="tac-icon tac-icon--pixel" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="6" y="2" width="4" height="1" fill="#67e8f9" />
    <rect x="4" y="3" width="8" height="2" fill="#22d3ee" />
    <rect x="2" y="5" width="12" height="2" fill="#67e8f9" />
    <rect x="4" y="7" width="8" height="2" fill="#0891b2" />
    <rect x="6" y="9" width="4" height="1" fill="#0891b2" />
    <rect x="3" y="10" width="10" height="1" fill="#22d3ee" />
    <rect x="5" y="11" width="6" height="1" fill="#67e8f9" />
    <rect x="3" y="13" width="10" height="1" fill="#0e7490" />
    <rect x="5" y="14" width="6" height="1" fill="#22d3ee" />
  </svg>
);

const OctagonButton = ({ className = '', active, disabled = false, onClick, label, title, children }) => (
  <button
    type="button"
    className={`tac-btn ${active ? 'is-active' : ''} ${className}`.trim()}
    onClick={onClick}
    disabled={disabled}
    aria-pressed={active}
    aria-label={label}
    title={title}
  >
    <span className="tac-edge-flare tac-edge-flare--top" aria-hidden="true" />
    <span className="tac-edge-flare tac-edge-flare--bottom" aria-hidden="true" />
    <span className="tac-shell">
      <span className="tac-shimmer" aria-hidden="true" />
      <svg className="tac-inner-outline" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">
        <polygon
          points="12,3 188,3 197,12 197,32 188,41 12,41 3,32 3,12"
          fill="none"
          stroke="rgba(103, 232, 249, 0.44)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="tac-content">{children}</span>
      <span className="tac-slants" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  </button>
);

const TopActionControls = ({
  isTerminalOpen,
  is2DFallback,
  isTransitioning = false,
  onToggleTerminal,
  onToggleFallback,
}) => (
  <div className={`tac-group ${is2DFallback ? 'is-pixel-2d' : ''}`}>
    <OctagonButton
      className="tac-btn--terminal"
      active={isTerminalOpen}
      disabled={isTransitioning}
      onClick={onToggleTerminal}
      label={isTerminalOpen ? 'Close AI Terminal' : 'Open AI Terminal'}
      title={isTerminalOpen ? 'Close Sokka-AI Terminal' : 'Open Sokka-AI Terminal'}
    >
      <span className="tac-status-dot" aria-hidden="true" />
      {is2DFallback ? <PixelAiChipIcon /> : <AiProcessorIcon />}
      <span className="tac-sep" aria-hidden="true" />
      <span className="tac-label">AI TERMINAL</span>
    </OctagonButton>

    <OctagonButton
      className="tac-btn--view"
      active={is2DFallback}
      disabled={isTransitioning}
      onClick={onToggleFallback}
      label={is2DFallback ? 'Switch to 3D View' : 'Switch to 2D View'}
      title={is2DFallback ? 'Switch to 3D Galaxy View' : 'Switch to 2D View'}
    >
      {is2DFallback ? <PixelLayersIcon /> : <LayersViewIcon />}
      <span className="tac-sep" aria-hidden="true" />
      <span className="tac-label">{is2DFallback ? '3D VIEW' : '2D VIEW'}</span>
    </OctagonButton>
  </div>
);

export default TopActionControls;
