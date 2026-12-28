import React from 'react';

export const HoloGyroReactor = ({ isAlert = false, isPixel2D = false, theme = 'cyan' }) => {
  const outerStroke = isAlert
    ? '#fb7185'
    : theme === 'emerald'
    ? '#10d898'
    : theme === 'indigo'
    ? '#818cf8'
    : theme === 'research'
    ? '#38bdf8'
    : theme === 'lab'
    ? '#22d3ee'
    : '#00e5ff';
  const innerStroke = isAlert
    ? '#f43f5e'
    : theme === 'emerald'
    ? '#2dd4bf'
    : theme === 'indigo'
    ? '#c084fc'
    : theme === 'research'
    ? '#a78bfa'
    : theme === 'lab'
    ? '#f59e0b'
    : '#38bdf8';
  const ringBg = isAlert
    ? 'rgba(251, 113, 133, 0.28)'
    : theme === 'emerald'
    ? 'rgba(16, 216, 152, 0.25)'
    : theme === 'indigo'
    ? 'rgba(129, 140, 248, 0.26)'
    : theme === 'research'
    ? 'rgba(56, 189, 248, 0.26)'
    : theme === 'lab'
    ? 'rgba(34, 211, 238, 0.26)'
    : 'rgba(0, 229, 255, 0.24)';
  const triFill = isAlert
    ? 'rgba(244, 63, 94, 0.2)'
    : theme === 'emerald'
    ? 'rgba(16, 216, 152, 0.16)'
    : theme === 'indigo'
    ? 'rgba(129, 140, 248, 0.18)'
    : theme === 'research'
    ? 'rgba(56, 189, 248, 0.18)'
    : theme === 'lab'
    ? 'rgba(245, 158, 11, 0.18)'
    : 'rgba(0, 229, 255, 0.16)';

  if (isPixel2D) {
    return (
      <svg
        className="fc-px-gyro"
        viewBox="0 0 16 16"
        fill="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="5" y="1" width="6" height="2" fill={outerStroke} />
        <rect x="3" y="3" width="2" height="2" fill={outerStroke} />
        <rect x="11" y="3" width="2" height="2" fill={outerStroke} />
        <rect x="1" y="5" width="2" height="6" fill={outerStroke} />
        <rect x="13" y="5" width="2" height="6" fill={outerStroke} />
        <rect x="3" y="11" width="2" height="2" fill={outerStroke} />
        <rect x="11" y="11" width="2" height="2" fill={outerStroke} />
        <rect x="5" y="13" width="6" height="2" fill={outerStroke} />
        <rect x="7" y="4" width="2" height="2" fill="#ffffff" />
        <rect x="6" y="6" width="4" height="2" fill={innerStroke} />
        <rect x="5" y="8" width="6" height="2" fill={outerStroke} />
        <rect x="4" y="10" width="8" height="2" fill={outerStroke} />
      </svg>
    );
  }

  return (
    <span className={`fc-gyro-core ${isAlert ? 'is-alert' : ''}`} aria-hidden="true">
      <svg className="fc-gyro-svg" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="29" stroke={ringBg} strokeWidth="1" strokeDasharray="2 4" />
        <g className="fc-gyro-ring fc-gyro-ring--outer">
          <circle cx="32" cy="32" r="23" stroke={outerStroke} strokeWidth="1.6" strokeDasharray="22 8 5 8" opacity="0.92" />
        </g>
        <g className="fc-gyro-ring fc-gyro-ring--inner">
          <circle cx="32" cy="32" r="16" stroke={innerStroke} strokeWidth="1.4" strokeDasharray="13 6 4 6" opacity="0.88" />
        </g>
        <polygon
          points="32,19 42,38 22,38"
          stroke={isAlert ? '#ffe4e6' : '#e0faff'}
          strokeWidth="1.5"
          fill={triFill}
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="3" fill={outerStroke} />
      </svg>
    </span>
  );
};

export const HoloDeckFrame = ({ isAlert = false, isPixel2D = false, theme = 'cyan' }) => {
  const gradId = isAlert ? `fcVisorAlert_${theme}` : `fcVisorMain_${theme}`;
  const c1 = isAlert
    ? '#fb7185'
    : theme === 'emerald'
    ? '#10d898'
    : theme === 'indigo'
    ? '#818cf8'
    : theme === 'research'
    ? '#38bdf8'
    : theme === 'lab'
    ? '#22d3ee'
    : '#00e5ff';
  const c2 = isAlert
    ? '#f43f5e'
    : theme === 'emerald'
    ? '#5eead4'
    : theme === 'indigo'
    ? '#a78bfa'
    : theme === 'research'
    ? '#a78bfa'
    : theme === 'lab'
    ? '#f59e0b'
    : '#7dd3fc';

  if (isPixel2D) {
    return (
      <svg
        className="fc-px-visor-frame"
        viewBox="0 0 220 96"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <g fill={c1}>
          <rect x="2" y="1" width="24" height="2" />
          <rect x="2" y="3" width="2" height="8" />
          <rect x="194" y="1" width="24" height="2" />
          <rect x="216" y="3" width="2" height="8" />
          <rect x="2" y="93" width="24" height="2" />
          <rect x="2" y="85" width="2" height="8" />
          <rect x="194" y="93" width="24" height="2" />
          <rect x="216" y="85" width="2" height="8" />
          <rect x="86" y="1" width="48" height="2" fill={c2} />
          <rect x="86" y="93" width="48" height="2" fill={c2} />
          <rect x="1" y="34" width="2" height="28" fill={c2} />
          <rect x="217" y="34" width="2" height="28" fill={c2} />
        </g>
      </svg>
    );
  }

  return (
    <>
      <svg className="fc-visor-svg" viewBox="0 0 960 400" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={c1} stopOpacity="0.95" />
            <stop offset="50%" stopColor={c2} stopOpacity="0.58" />
            <stop offset="100%" stopColor={c1} stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <polyline
          points="38,4 290,4 310,16 650,16 670,4 924,4 954,28 954,150 942,164 942,248 954,262 954,372 924,395 660,395 642,385 318,385 300,395 36,395 6,372 6,260 18,246 18,162 6,148 6,28 38,4"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.75"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M946 96H954M946 108H954M946 310H954M946 322H954M6 96H14M6 108H14M6 310H14M6 322H14"
          stroke={c1}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <polyline points="42,12 108,12" stroke={c1} strokeWidth="1.3" opacity="0.55" vectorEffect="non-scaling-stroke" />
        <polyline points="852,12 918,12" stroke={c1} strokeWidth="1.3" opacity="0.55" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="fc-border-shimmer" aria-hidden="true" />
      <span className={`fc-side-flare fc-side-flare--left ${isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
      <span className={`fc-side-flare fc-side-flare--right ${isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
      <span className={`fc-edge-flare fc-edge-flare--top ${isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
      <span className={`fc-edge-flare fc-edge-flare--bottom ${isAlert ? 'is-alert' : ''}`} aria-hidden="true" />
    </>
  );
};
