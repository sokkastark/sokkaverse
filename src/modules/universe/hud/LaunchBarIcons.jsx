import React from 'react';

const DIAL_TICKS = Array.from({ length: 48 }, (_, i) => i * 7.5);

export const LeftShipDialSvg = ({ speedRatio = 0.15 }) => {
  const activeDash = `${40 + Math.round(speedRatio * 140)} 280`;

  return (
    <svg className="lb-dial-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="lbDialCoreLeft" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(6, 32, 62, 0.92)" />
          <stop offset="72%" stopColor="rgba(5, 19, 40, 0.94)" />
          <stop offset="100%" stopColor="rgba(0, 217, 255, 0.22)" />
        </radialGradient>
        <filter id="lbCyanGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Dark recessed circular core */}
      <circle cx="100" cy="100" r="78" fill="url(#lbDialCoreLeft)" />

      {/* Outer measurement ring */}
      <circle cx="100" cy="100" r="88" stroke="rgba(92, 225, 255, 0.34)" strokeWidth="1" />
      <circle cx="100" cy="100" r="81" stroke="rgba(22, 139, 255, 0.38)" strokeWidth="0.9" strokeDasharray="3 5" />

      {/* Radial markings (0-100 scale) */}
      <g stroke="rgba(120, 225, 255, 0.45)">
        {DIAL_TICKS.map((deg) => (
          <line
            key={deg}
            x1="100"
            y1={deg % 30 === 0 ? '20' : '23'}
            x2="100"
            y2="27"
            strokeWidth={deg % 30 === 0 ? '1.3' : '0.8'}
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </g>

      {/* Scale numbers matching reference */}
      <g fill="#a5e8ff" fontFamily="Courier New, monospace" fontSize="9.5" fontWeight="700" textAnchor="middle">
        <text x="100" y="13">0</text>
        <text x="48" y="29" transform="rotate(-32 48 29)">20</text>
        <text x="20" y="62" transform="rotate(-62 20 62)">40</text>
        <text x="20" y="144" transform="rotate(-118 20 144)">80</text>
        <text x="48" y="180" transform="rotate(34 48 180)">100</text>
      </g>

      {/* Concentric glowing cyan rings */}
      <circle cx="100" cy="100" r="68" stroke="rgba(0, 217, 255, 0.52)" strokeWidth="1.8" />
      <g className="lb-spin-slow" filter="url(#lbCyanGlow)">
        <circle
          cx="100"
          cy="100"
          r="64"
          stroke="#00d9ff"
          strokeWidth="4"
          strokeDasharray="68 128 54 140"
          strokeLinecap="round"
        />
      </g>
      <circle
        cx="100"
        cy="100"
        r="56"
        stroke="rgba(56, 216, 255, 0.6)"
        strokeWidth="1.2"
        strokeDasharray={activeDash}
      />
      <circle cx="100" cy="100" r="46" stroke="rgba(0, 217, 255, 0.3)" strokeWidth="1" strokeDasharray="4 4" />

      {/* Top-down wireframe spaceship icon */}
      <g stroke="#5ceeff" strokeWidth="1.5" strokeLinejoin="round" filter="url(#lbCyanGlow)">
        <path
          d="M100 66 L108 84 L112 96 L128 111 L126 119 L111 114 L108 126 L104 123 L100 132 L96 123 L92 126 L89 114 L74 119 L72 111 L88 96 L92 84 Z"
          fill="rgba(0, 217, 255, 0.14)"
        />
        <path d="M100 76 L104 92 L100 104 L96 92 Z" fill="rgba(165, 243, 252, 0.32)" />
        <line x1="91" y1="103" x2="91" y2="117" strokeOpacity="0.7" />
        <line x1="109" y1="103" x2="109" y2="117" strokeOpacity="0.7" />
      </g>
    </svg>
  );
};

export const RightPlanetDialSvg = ({ accentColor = '#00d9ff', locked = false }) => (
  <svg className="lb-dial-svg" viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="lbDialCoreRight" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(6, 32, 62, 0.92)" />
        <stop offset="72%" stopColor="rgba(5, 19, 40, 0.94)" />
        <stop offset="100%" stopColor="rgba(0, 217, 255, 0.22)" />
      </radialGradient>
    </defs>

    <circle cx="100" cy="100" r="78" fill="url(#lbDialCoreRight)" />
    <circle cx="100" cy="100" r="88" stroke="rgba(92, 225, 255, 0.34)" strokeWidth="1" />
    <circle cx="100" cy="100" r="81" stroke="rgba(22, 139, 255, 0.38)" strokeWidth="0.9" strokeDasharray="3 5" />

    <g stroke="rgba(120, 225, 255, 0.45)">
      {DIAL_TICKS.map((deg) => (
        <line
          key={deg}
          x1="100"
          y1={deg % 30 === 0 ? '20' : '23'}
          x2="100"
          y2="27"
          strokeWidth={deg % 30 === 0 ? '1.3' : '0.8'}
          transform={`rotate(${deg} 100 100)`}
        />
      ))}
    </g>

    <g fill="#a5e8ff" fontFamily="Courier New, monospace" fontSize="9.5" fontWeight="700" textAnchor="middle">
      <text x="100" y="13">0</text>
      <text x="152" y="29" transform="rotate(32 152 29)">20</text>
      <text x="180" y="62" transform="rotate(62 180 62)">40</text>
      <text x="180" y="144" transform="rotate(118 180 144)">80</text>
      <text x="152" y="180" transform="rotate(-34 152 180)">100</text>
    </g>

    <circle cx="100" cy="100" r="68" stroke="rgba(0, 217, 255, 0.52)" strokeWidth="1.8" />
    <g className="lb-spin-rev" filter="url(#lbCyanGlow)">
      <circle
        cx="100"
        cy="100"
        r="64"
        stroke={locked ? accentColor : '#00d9ff'}
        strokeWidth="4"
        strokeDasharray="58 134 62 138"
        strokeLinecap="round"
      />
    </g>
    <circle cx="100" cy="100" r="56" stroke="rgba(56, 216, 255, 0.52)" strokeWidth="1.1" strokeDasharray="16 8" />

    {/* Square corner reticle inside dial */}
    <path
      d="M66 76V66H76M124 66H134V76M66 124V134H76M124 134H134V124"
      stroke="rgba(165, 243, 252, 0.72)"
      strokeWidth="1.2"
    />

    {/* Wireframe planet + tilted orbital rings */}
    <g stroke={locked ? accentColor : '#5ceeff'} filter="url(#lbCyanGlow)">
      <circle cx="100" cy="100" r="22" strokeWidth="1.4" fill="rgba(0, 217, 255, 0.1)" />
      <ellipse cx="100" cy="100" rx="22" ry="9" strokeWidth="0.9" opacity="0.6" />
      <ellipse cx="100" cy="100" rx="10" ry="22" strokeWidth="0.9" opacity="0.6" />
      <ellipse
        cx="100"
        cy="100"
        rx="38"
        ry="11"
        strokeWidth="1.45"
        transform="rotate(-24 100 100)"
      />
      <ellipse
        cx="100"
        cy="100"
        rx="32"
        ry="8.5"
        strokeWidth="0.9"
        strokeDasharray="6 4"
        opacity="0.7"
        transform="rotate(-24 100 100)"
      />
    </g>
  </svg>
);

export const TargetReticleSvg = ({ accent = '#00d9ff', active = false }) => (
  <svg
    className={`lb-center-reticle ${active ? 'is-active' : ''}`}
    style={{ color: accent }}
    viewBox="0 0 42 42"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="21" cy="21" r="16" stroke="currentColor" strokeWidth="1.4" strokeDasharray="10 4 4 4" />
    <circle cx="21" cy="21" r="9.5" stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" opacity="0.75" />
    <circle cx="21" cy="21" r="2.8" fill="currentColor" />
    <path d="M21 1V7M21 35V41M1 21H7M35 21H41" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const SpeedGaugeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M4.5 16.5a8.5 8.5 0 1 1 15 0" strokeLinecap="round" />
    <path d="M12 13l4-4" strokeLinecap="round" />
    <circle cx="12" cy="14" r="1.4" fill="currentColor" />
  </svg>
);

export const DistancePinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M12 21s6-5.6 6-10.5a6 6 0 1 0-12 0C6 15.4 12 21 12 21Z" />
    <circle cx="12" cy="10.5" r="2.2" fill="currentColor" />
  </svg>
);

export const FuelPumpIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="5" y="4" width="9" height="16" rx="1.5" />
    <rect x="7" y="6.5" width="5" height="4" rx="0.5" />
    <path d="M14 9h2.2a1.8 1.8 0 0 1 1.8 1.8V16a1.5 1.5 0 0 0 3 0v-6l-2-2" strokeLinecap="round" />
  </svg>
);

export const RadarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" opacity="0.7" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <path d="M12 3.5V12l5.5 3.5" strokeLinecap="round" />
  </svg>
);

export const SignalIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="4" y="15" width="3" height="5" rx="0.8" />
    <rect x="9" y="11" width="3" height="9" rx="0.8" />
    <rect x="14" y="7" width="3" height="13" rx="0.8" />
    <rect x="19" y="4" width="2.5" height="16" rx="0.8" opacity="0.45" />
  </svg>
);

export const CubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3L12 3Z" />
    <path d="M4.5 7.3L12 11.6l7.5-4.3M12 11.6V21" />
  </svg>
);

export const RocketIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14.5 3.2c3.2 0 5.8.7 6.3 1.2.5.5 1.2 3.1 1.2 6.3-2.1 2.1-4.8 4.2-7.3 5.7l-4.2-4.2c1.5-2.5 3.6-5.2 5.7-7.3-.5-.9-1.1-1.3-1.7-1.7zm-5.2 10l4.5 4.5-2.5 2.5-1.2-2.6-2.7-1.2 1.9-3.2zm-4.8 4.4c1.2-.5 2.6-.1 3.4.7.8.8 1.2 2.2.7 3.4-1.5.5-3.4.2-4.1-.5-.7-.7-1-2.6 0-3.6z" />
  </svg>
);

export const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.5a6.8 6.8 0 0 0-6.8 6.8c0 4.8 6.8 12.2 6.8 12.2s6.8-7.4 6.8-12.2A6.8 6.8 0 0 0 12 2.5Zm0 9.4a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z" />
  </svg>
);

export const ScanIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
    <rect x="8.5" y="8.5" width="7" height="7" rx="1" />
  </svg>
);

export const SettingsGearIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19.4 13a7.8 7.8 0 0 0 .1-1 7.8 7.8 0 0 0-.1-1l2.1-1.6a.5.5 0 0 0 .1-.6l-2-3.4a.5.5 0 0 0-.6-.2l-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.4h-4a.5.5 0 0 0-.5.4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.4a.5.5 0 0 0 .1.6L4.6 11a7.8 7.8 0 0 0-.1 1c0 .3 0 .7.1 1l-2.1 1.6a.5.5 0 0 0-.1.6l2 3.4a.5.5 0 0 0 .6.2l2.5-1c.5.4 1.1.7 1.7 1l.4 2.6a.5.5 0 0 0 .5.4h4a.5.5 0 0 0 .5-.4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1a.5.5 0 0 0 .6-.2l2-3.4a.5.5 0 0 0-.1-.6L19.4 13ZM12 15.2A3.2 3.2 0 1 1 12 8.8a3.2 3.2 0 0 1 0 6.4Z" />
  </svg>
);
