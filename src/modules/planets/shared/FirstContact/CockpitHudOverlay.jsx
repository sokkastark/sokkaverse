import React from 'react';

import { HoloGyroReactor } from './HoloDeckFrame';

const CockpitHudOverlay = ({
  meta,
  scenes,
  currentIndex,
  onSelectScene,
  activeScene,
  theme = 'cyan',
  isPixel2D = false,
}) => {
  const isAlert = Boolean(activeScene?.isAlert);

  return (
    <div className="fc-hud-top-cluster">
      <header className={`fc-holo-header ${isAlert ? 'is-alert' : ''}`}>
        <div className="fc-cockpit-id">
          <HoloGyroReactor isAlert={isAlert} isPixel2D={isPixel2D} theme={theme} />
          <div className="fc-brand-copy">
            <strong>SOKKAVERSE</strong>
            <span>{meta.vessel}</span>
          </div>
          <div className="fc-header-slashes" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </div>
        </div>

        <div className="fc-cockpit-center">
          <span className="fc-center-kicker">CHANNEL ACTIVE</span>
          <span>{meta.destination} — FIRST CONTACT</span>
        </div>

        <div className="fc-cockpit-meta">
          <div className="fc-spectrum" aria-hidden="true">
            <i /><i /><i /><i /><i /><i />
          </div>
          <span className="fc-sector-tag">SECTOR {meta.sectorCode}</span>
          <span className={`fc-status-pill ${isAlert ? 'is-alert' : ''}`}>
            <i aria-hidden="true" />
            {activeScene.status}
          </span>
        </div>
      </header>

      <nav className="fc-top-progress" aria-label="Scene Progress">
        {scenes.map((scene, idx) => {
          const isCurrent = idx === currentIndex;
          const isVisited = idx < currentIndex;
          return (
            <React.Fragment key={scene.id}>
              <button
                type="button"
                className={`fc-step-node ${isCurrent ? 'is-active' : ''} ${isVisited ? 'is-visited' : ''} ${
                  scene.isAlert ? 'is-alert' : ''
                }`.trim()}
                onClick={() => onSelectScene(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                title={`${scene.number} ${scene.fullTitle}`}
              >
                <span className="fc-step-circle">{scene.number}</span>
                <span className="fc-step-label">{scene.navTitle}</span>
              </button>
              {idx < scenes.length - 1 && (
                <span className={`fc-step-line ${idx < currentIndex ? 'is-lit' : ''}`} aria-hidden="true" />
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
};

export default CockpitHudOverlay;
