import React from 'react';

export const HudCornerBrackets = ({ color }) => (
  <div className="hud-corner-brackets" style={color ? { '--bracket-color': color } : undefined} aria-hidden="true">
    <span className="hud-bracket hud-bracket--tl" />
    <span className="hud-bracket hud-bracket--tr" />
    <span className="hud-bracket hud-bracket--bl" />
    <span className="hud-bracket hud-bracket--br" />
  </div>
);

export const HudFrame = ({ children, className = '', innerClassName = '', accentColor, accented = false }) => (
  <div
    className={`hud-tech-frame ${accented ? 'is-accented' : ''} ${className}`.trim()}
    style={accentColor ? { '--panel-accent': accentColor } : undefined}
  >
    <div className={`hud-tech-frame-inner ${innerClassName}`.trim()}>{children}</div>
  </div>
);

export const HudSignalBars = ({ level = 1, max = 4, accent }) => {
  const heights = [4, 6, 8, 10];
  return (
    <span className="hud-signal-bars" style={accent ? { '--bar-accent': accent } : undefined} aria-hidden="true">
      {Array.from({ length: max }).map((_, idx) => (
        <span
          key={idx}
          className={`hud-signal-bar ${idx < level ? 'is-lit' : ''}`}
          style={{ height: `${heights[idx % heights.length]}px` }}
        />
      ))}
    </span>
  );
};

export const HudReticle = ({ active = false, accentColor }) => (
  <svg
    className={`hud-reticle ${active ? 'is-locked' : ''}`}
    style={accentColor ? { '--reticle-accent': accentColor } : undefined}
    width="38"
    height="38"
    viewBox="0 0 40 40"
    fill="none"
    aria-hidden="true"
  >
    <circle
      className="hud-reticle-ring-outer"
      cx="20"
      cy="20"
      r="17"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="8 4 2 4"
      opacity="0.85"
    />
    <circle
      className="hud-reticle-ring-inner"
      cx="20"
      cy="20"
      r="11.5"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="5 3"
      opacity="0.7"
    />
    <circle cx="20" cy="20" r="3.2" fill="currentColor" opacity={active ? '0.95' : '0.45'} />
    <path d="M20 1V6M20 34V39M1 20H6M34 20H39" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
  </svg>
);
