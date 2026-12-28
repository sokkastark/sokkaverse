import React, { useEffect, useRef, useState } from 'react';

import './HolographicCursor.css';

const RADIAL_TICKS = Array.from({ length: 48 }, (_, i) => i * 7.5);

const HolographicCursor = ({ hoveredPlanet, selectedPlanet, disabled = false, isPixel2D = false }) => {
  const cursorRef = useRef(null);
  const posRef = useRef({ tx: -200, ty: -200, x: -200, y: -200, active: false });
  const prevSelectedRef = useRef(selectedPlanet);

  const [enabled, setEnabled] = useState(false);
  const [overHud, setOverHud] = useState(false);
  const [justLocked, setJustLocked] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Trigger bracket snap animation when locking onto a planet
  useEffect(() => {
    if (selectedPlanet && selectedPlanet !== prevSelectedRef.current) {
      setJustLocked(true);
      const t = window.setTimeout(() => setJustLocked(false), 420);
      prevSelectedRef.current = selectedPlanet;
      return () => window.clearTimeout(t);
    }
    prevSelectedRef.current = selectedPlanet;
    return undefined;
  }, [selectedPlanet]);

  useEffect(() => {
    if (!enabled || disabled) return undefined;

    const handleMove = (event) => {
      posRef.current.tx = event.clientX;
      posRef.current.ty = event.clientY;
      if (!posRef.current.active) {
        posRef.current.x = event.clientX;
        posRef.current.y = event.clientY;
        posRef.current.active = true;
      }
      const el = event.target;
      const inUi = Boolean(
        el?.closest?.('.sh-panel, .tac-group, .hud-dial-cluster, .lb-console, .hud-terminal-drawer, .tar-info-card, button, input')
      );
      setOverHud(inUi);
    };

    const handleLeave = () => {
      posRef.current.active = false;
      setOverHud(true);
    };

    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const p = posRef.current;
      p.x += (p.tx - p.x) * 0.28;
      p.y += (p.ty - p.y) * 0.28;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, disabled]);

  if (!enabled || disabled) return null;

  const isHoveringPlanet = Boolean(hoveredPlanet);
  const isLocked = Boolean(selectedPlanet);
  const stateClass = [
    isPixel2D ? 'is-pixel-2d' : '',
    overHud || !posRef.current.active ? 'is-hidden' : '',
    isHoveringPlanet ? 'is-hover' : '',
    isLocked ? 'is-locked' : '',
    justLocked ? 'is-locking' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (isPixel2D) {
    return (
      <div ref={cursorRef} className={`holo-cursor ${stateClass}`} aria-hidden="true">
        <svg className="holo-cursor-svg" viewBox="0 0 24 24" fill="none" shapeRendering="crispEdges">
          {/* Pixelated corner brackets */}
          <g className="holo-cursor-brackets" fill="#e8f5ff">
            <rect x="2" y="2" width="5" height="2" />
            <rect x="2" y="2" width="2" height="5" />
            <rect x="17" y="2" width="5" height="2" />
            <rect x="20" y="2" width="2" height="5" />
            <rect x="2" y="20" width="5" height="2" />
            <rect x="2" y="17" width="2" height="5" />
            <rect x="17" y="20" width="5" height="2" />
            <rect x="20" y="17" width="2" height="5" />
          </g>
          {/* Stepped pixel cyan reticle ring */}
          <g className="holo-cursor-ring" fill="#00d9ff">
            <rect x="9" y="5" width="6" height="1" />
            <rect x="9" y="18" width="6" height="1" />
            <rect x="5" y="9" width="1" height="6" />
            <rect x="18" y="9" width="1" height="6" />
            <rect x="7" y="6" width="2" height="1" />
            <rect x="15" y="6" width="2" height="1" />
            <rect x="6" y="7" width="1" height="2" />
            <rect x="17" y="7" width="1" height="2" />
            <rect x="7" y="17" width="2" height="1" />
            <rect x="15" y="17" width="2" height="1" />
            <rect x="6" y="15" width="1" height="2" />
            <rect x="17" y="15" width="1" height="2" />
          </g>
          {/* Pixel crosshair ticks + center dot */}
          <rect x="11" y="2" width="2" height="2" fill="#67e8f9" />
          <rect x="11" y="20" width="2" height="2" fill="#67e8f9" />
          <rect x="2" y="11" width="2" height="2" fill="#67e8f9" />
          <rect x="20" y="11" width="2" height="2" fill="#67e8f9" />
          <rect x="11" y="11" width="2" height="2" fill="#ffffff" />
        </svg>
      </div>
    );
  }

  return (
    <div ref={cursorRef} className={`holo-cursor ${stateClass}`} aria-hidden="true">
      <svg className="holo-cursor-svg" viewBox="0 0 100 100" fill="none">
        <defs>
          <filter id="holoCursorGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Four closing geometric corner brackets */}
        <g className="holo-cursor-brackets" stroke="#e8f5ff" strokeWidth="1.7" strokeLinecap="square">
          <path d="M12 29V12H29" />
          <path d="M71 12H88V29" />
          <path d="M12 71V88H29" />
          <path d="M71 88H88V71" />
        </g>

        {/* Electric-cyan scanning ring + segmented radial markings */}
        <g className="holo-cursor-ring" filter="url(#holoCursorGlow)">
          <circle cx="50" cy="50" r="32" stroke="#00d9ff" strokeWidth="1.8" />
          <g stroke="rgba(103, 232, 249, 0.78)">
            {RADIAL_TICKS.map((deg) => (
              <line
                key={deg}
                x1="50"
                y1={deg % 30 === 0 ? '21' : '23'}
                x2="50"
                y2="25.5"
                strokeWidth={deg % 30 === 0 ? '1.3' : '0.8'}
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
        </g>

        {/* Fine white crosshair */}
        <g stroke="#e8f5ff" strokeWidth="1.15" opacity="0.9">
          <line x1="50" y1="8" x2="50" y2="39" />
          <line x1="50" y1="61" x2="50" y2="92" />
          <line x1="8" y1="50" x2="39" y2="50" />
          <line x1="61" y1="50" x2="92" y2="50" />
          <circle cx="50" cy="50" r="9" strokeOpacity="0.8" strokeWidth="1" />
          <line x1="50" y1="45" x2="50" y2="55" />
          <line x1="45" y1="50" x2="55" y2="50" />
        </g>
      </svg>

      {isLocked && (
        <span className="holo-cursor-tag">
          <i />
          LOCK
        </span>
      )}
    </div>
  );
};

export default HolographicCursor;
