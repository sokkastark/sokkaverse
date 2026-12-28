import React from 'react';

import './CameraDial.css';

const DIAL_NUMBERS = {
  rear3q: '02',
  side: '03',
  front3q: '04',
};

const CameraLensIcon = () => (
  <svg className="hud-dial-cam-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="3" y="7" width="12.5" height="10" rx="2.4" />
    <path d="M16.5 10.2l4.2-2.4a1 1 0 0 1 1.5.87v6.66a1 1 0 0 1-1.5.87l-4.2-2.4v-3.6z" />
  </svg>
);

const renderIndicatorSvg = (presetId, active) => {
  const glowId = `dialGlow-${presetId}`;
  switch (presetId) {
    case 'chase':
      return (
        <svg className="hud-dial-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <defs>
            <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation={active ? '2.2' : '1.2'} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="1" opacity="0.55" />
          <g className="hud-dial-spin">
            <circle cx="50" cy="50" r="41" stroke="currentColor" strokeWidth="1.5" strokeDasharray="34 18 22 14" opacity="0.88" />
          </g>
          <g className="hud-dial-spin-rev" filter={`url(#${glowId})`}>
            <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="7.5" strokeDasharray="5.8 4.25" opacity={active ? '0.96' : '0.78'} />
          </g>
          <circle cx="50" cy="50" r="24" stroke="currentColor" strokeWidth="1.4" opacity="0.85" />
          <circle cx="50" cy="50" r="18" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
        </svg>
      );

    case 'rear3q':
      return (
        <svg className="hud-dial-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
          <g className="hud-dial-spin">
            <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="2.4" strokeDasharray="3 5.2" opacity="0.82" />
          </g>
          <g className="hud-dial-spin-rev">
            <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="4.8" strokeDasharray="7 5.55" opacity="0.85" />
          </g>
          <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2 3.5" opacity="0.78" />
          <circle cx="50" cy="50" r="16" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
        </svg>
      );

    case 'side':
      return (
        <svg className="hud-dial-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="1.4" opacity="0.76" />
          <g className="hud-dial-spin-rev">
            <circle cx="50" cy="50" r="36" stroke="currentColor" strokeWidth="5.2" strokeDasharray="34 22.5" opacity="0.9" />
          </g>
          <g className="hud-dial-spin">
            <circle cx="50" cy="50" r="26" stroke="currentColor" strokeWidth="4.2" strokeDasharray="22 18.8" opacity="0.82" />
          </g>
          <circle cx="50" cy="50" r="17" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
          <path d="M50 6V24M50 76V94M6 50H24M76 50H94" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
        </svg>
      );

    case 'front3q':
    default:
      return (
        <svg className="hud-dial-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="1.4" opacity="0.74" />
          <g className="hud-dial-spin">
            <circle cx="50" cy="50" r="34" stroke="currentColor" strokeWidth="5.8" strokeDasharray="46 60.8" opacity="0.9" />
          </g>
          <circle cx="50" cy="50" r="25" stroke="currentColor" strokeWidth="1.2" opacity="0.72" />
          <circle cx="50" cy="50" r="17" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
          <path
            d="M23 23L38 38M62 62L77 77M77 23L62 38M38 62L23 77"
            stroke="currentColor"
            strokeWidth="1.15"
            opacity="0.68"
          />
        </svg>
      );
  }
};

const CameraDial = ({ preset, active, disabled, onSelect }) => {
  const isChase = preset.id === 'chase';
  const dialNumber = DIAL_NUMBERS[preset.id];

  return (
    <button
      type="button"
      disabled={disabled}
      className={`hud-camera-dial ${active ? 'is-active' : ''}`}
      onClick={() => onSelect(preset.id)}
      aria-pressed={active}
      title={`${preset.label} Camera`}
    >
      <span className="hud-dial-orb">
        <span className="hud-dial-glint" aria-hidden="true" />
        {renderIndicatorSvg(preset.id, active)}
        <span className="hud-dial-center">
          {isChase ? <CameraLensIcon /> : <span className="hud-dial-code">{dialNumber}</span>}
        </span>
      </span>

      <span className="hud-dial-pill">
        <span className="hud-dial-label">{preset.label}</span>
        <span className="hud-dial-slants" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </span>
    </button>
  );
};

export default CameraDial;
