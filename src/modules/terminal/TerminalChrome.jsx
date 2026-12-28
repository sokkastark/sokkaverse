import React, { useEffect, useRef, useState } from 'react';

export const BOOT_LINES = [
  'INITIALIZING SOKKAVERSE OS...',
  'Establishing multiverse connection...',
  'Preparing planetary navigation systems...',
];

export const WELCOME_LINES = [
  'SOKKAVERSE OS INITIALIZED.',
  'Welcome, traveller.',
  'Five worlds are waiting to be explored.',
  'What would you like to discover?',
];

export const TypingLine = ({
  prefix = '>',
  text,
  speed = 18,
  withCursor = false,
  accentPrefix = true,
  className = '',
  instant = false,
  onDone,
}) => {
  const [displayed, setDisplayed] = useState(instant ? text : '');
  const [done, setDone] = useState(instant);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (instant) {
      setDisplayed(text);
      setDone(true);
      return undefined;
    }
    let index = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, index));
      index += 1;
      if (index > text.length) {
        clearInterval(interval);
        setDone(true);
        doneRef.current?.();
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed, instant]);

  return (
    <div className={`st-line ${className}`}>
      {prefix && <span className={`st-line-prefix ${accentPrefix ? 'is-cyan' : ''}`}>{prefix}</span>}
      <span className="st-line-text">
        {displayed}
        {withCursor && <span className="st-cursor" aria-hidden="true" />}
      </span>
    </div>
  );
};

export const TerminalLoader = ({ progress = 0, stageLabel = 'Synchronizing telemetry' }) => {
  const safeProgress = Math.max(0, Math.min(100, Math.round(progress)));
  const filled = Math.floor(safeProgress / 10);

  return (
    <div className="st-line st-line--loader">
      <span className="st-line-prefix is-cyan">&gt;</span>
      <span className="st-line-text">
        [Loading progress{' '}
        <span className="st-blocks">
          {'■'.repeat(filled)}
          <span className="st-blocks-dim">{'■'.repeat(10 - filled)}</span>
        </span>
        ] <span className="st-pct">{safeProgress}%</span>
        {safeProgress < 100 && stageLabel ? ` — ${stageLabel}` : ''}
      </span>
    </div>
  );
};

export const TERMINAL_NAV_ITEMS = [
  { id: 'comms', code: '01', label: 'Communication', title: '01 // Neural Comms Stream' },
  { id: 'planets', code: '02', label: 'Planets', title: '02 // Planetary Nav Matrix' },
  { id: 'projects', code: '03', label: 'Modules', title: '03 // Lab & Artifacts' },
  { id: 'gallery', code: '04', label: 'Gallery', title: '04 // Visual & Film Reel' },
  { id: 'docs', code: '05', label: 'Documentation', title: '05 // Telemetry Specs' },
  { id: 'settings', code: '06', label: 'Settings', title: '06 // Core Matrix' },
];

export const NeuralReactorOrb = ({ active = false }) => (
  <span className={`st-reactor-orb ${active ? 'is-active' : ''}`} aria-hidden="true">
    <svg className="st-reactor-svg" viewBox="0 0 72 72" fill="none">
      <circle cx="36" cy="36" r="33" stroke="rgba(0, 229, 255, 0.22)" strokeWidth="1" strokeDasharray="2 4" />
      <g className="st-gyro-ring st-gyro-ring--outer">
        <circle cx="36" cy="36" r="27" stroke="#00e5ff" strokeWidth="1.6" strokeDasharray="26 10 6 10" opacity="0.92" />
      </g>
      <g className="st-gyro-ring st-gyro-ring--inner">
        <circle cx="36" cy="36" r="19" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="16 7 4 7" opacity="0.88" />
      </g>
      <polygon points="36,22 48,43 24,43" stroke="#e0faff" strokeWidth="1.6" fill="rgba(0, 229, 255, 0.16)" strokeLinejoin="round" />
      <circle cx="36" cy="36" r="3.4" fill="#00e5ff" />
    </svg>
  </span>
);

export const HoloVisorOutline = () => (
  <svg className="st-visor-svg" viewBox="0 0 940 500" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="stVisorCyan" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.92" />
        <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.92" />
      </linearGradient>
    </defs>
    {/* Asymmetric sculpted visor perimeter */}
    <polyline
      points="48,4 270,4 294,20 650,20 672,4 904,4 934,34 934,195 920,212 920,315 934,332 934,462 902,494 640,494"
      fill="none"
      stroke="url(#stVisorCyan)"
      strokeWidth="1.8"
      vectorEffect="non-scaling-stroke"
    />
    <polyline
      points="300,494 44,494 14,462 14,328 28,312 28,205 14,188 14,40 48,4"
      fill="none"
      stroke="url(#stVisorCyan)"
      strokeWidth="1.8"
      vectorEffect="non-scaling-stroke"
    />
    {/* Optical reticle ticks on visor flanks */}
    <path d="M926 120H934M926 136H934M926 390H934M14 120H22M14 390H22" stroke="#00e5ff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
  </svg>
);

export const SpectrumWaveform = ({ active = false }) => (
  <span className={`st-spectrum ${active ? 'is-pulsing' : ''}`} aria-hidden="true">
    <i /><i /><i /><i /><i /><i /><i />
  </span>
);

export const SendPlaneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
    <path
      d="M21 3L10 14M21 3L14 21L10 14L3 10L21 3Z"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="rgba(0, 229, 255, 0.25)"
    />
  </svg>
);

export const MinimizeIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M3.5 8.5H12.5" strokeLinecap="round" />
  </svg>
);

export const MaximizeIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M6 3H3V6M10 3H13V6M6 13H3V10M10 13H13V10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const RestoreIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
    <rect x="2.8" y="5" width="8" height="8" rx="1.4" />
    <path d="M5.5 5V3.6A1.1 1.1 0 0 1 6.6 2.5H12.4A1.1 1.1 0 0 1 13.5 3.6V9.4A1.1 1.1 0 0 1 12.4 10.5H11" strokeLinecap="round" />
  </svg>
);

export const CloseIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M4 4L12 12M12 4L4 12" strokeLinecap="round" />
  </svg>
);

export function renderRailIcon(id) {
  switch (id) {
    case 'comms':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H17.5A2.5 2.5 0 0 1 20 6.5V14.5A2.5 2.5 0 0 1 17.5 17H9L4.5 20.5V17" strokeLinejoin="round" />
          <circle cx="8.8" cy="10.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="10.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="15.2" cy="10.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'planets':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="4.8" />
          <ellipse cx="12" cy="12" rx="10.2" ry="3.3" transform="rotate(-24 12 12)" />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 3.5L16.5 6V11L12 13.5L7.5 11V6L12 3.5Z" strokeLinejoin="round" />
          <path d="M7.5 12.2L12 14.7V19.7L7.5 17.2V12.2Z" strokeLinejoin="round" />
          <path d="M16.5 12.2L12 14.7V19.7L16.5 17.2V12.2Z" strokeLinejoin="round" />
        </svg>
      );
    case 'gallery':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.4" />
          <circle cx="9" cy="9.5" r="1.4" />
          <path d="M5 17.5L10.2 12.5L13.8 15.8L16.5 13.2L19.5 17.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'docs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M12 6.2C9.8 4.8 6.8 4.6 4 5.5V18.5C6.8 17.6 9.8 17.8 12 19.2C14.2 17.8 17.2 17.6 20 18.5V5.5C17.2 4.6 14.2 4.8 12 6.2Z" strokeLinejoin="round" />
          <path d="M12 6.2V19.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3.2V5.4M12 18.6V20.8M4.6 7.6L6.5 8.7M17.5 15.3L19.4 16.4M4.6 16.4L6.5 15.3M17.5 8.7L19.4 7.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export const RailDirectoryOverlay = ({ activeNav, onRunQuickCommand, onBackToComms }) => {
  if (activeNav === 'comms') return null;

  const presets = {
    planets: [
      { label: 'Design Studio', cmd: 'open design' },
      { label: 'Cinematic Mind', cmd: 'open film' },
      { label: 'Soul & Logic', cmd: 'open soul' },
      { label: 'Learner Terminal', cmd: 'open code' },
      { label: 'Sokka Lab', cmd: 'open lab' },
    ],
    projects: [
      { label: 'About Sokka Stark', cmd: 'Who is Sokka Stark?' },
      { label: 'Core Creative Work', cmd: 'Tell me about Sokka projects' },
      { label: 'Launch Sokka Lab', cmd: 'open lab' },
    ],
    gallery: [
      { label: 'Open Cinematic Mind', cmd: 'open film' },
      { label: 'Open Design Studio', cmd: 'open design' },
    ],
    docs: [
      { label: 'Explore Goals & Vision', cmd: 'What is Sokka vision and goals?' },
      { label: 'Explore Skills Matrix', cmd: 'What are Sokka skills?' },
    ],
    settings: [{ label: 'Restore Live Comms', cmd: null }],
  };

  const items = presets[activeNav] || [];
  const headingMap = {
    planets: 'NAV MATRIX // PLANETARY DESTINATIONS',
    projects: 'CORE SYSTEMS // PROJECTS & LAB',
    gallery: 'HOLO ARCHIVE // VISUAL & FILM',
    docs: 'TELEMETRY DOCS // SOKKAVERSE',
    settings: 'VISOR BRIDGE // PREFERENCES',
  };

  return (
    <div className="st-rail-view">
      <div className="st-line st-line--initialized">
        <span className="st-line-prefix is-cyan">&gt;</span>
        <span className="st-line-text">{headingMap[activeNav]}</span>
      </div>
      <div className="st-rail-actions">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            className="st-rail-chip"
            onClick={() => (item.cmd ? onRunQuickCommand(item.cmd) : onBackToComms())}
          >
            <span>&gt; {item.label}</span>
          </button>
        ))}
        <button type="button" className="st-rail-chip is-return" onClick={onBackToComms}>
          <span>&gt;_ Return to Live Comms</span>
        </button>
      </div>
    </div>
  );
};
