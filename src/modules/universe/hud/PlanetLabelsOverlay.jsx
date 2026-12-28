import React from 'react';

import './PlanetLabelsOverlay.css';

const PlanetLabelsOverlay = ({ markers, selectedPlanet, hoveredPlanet, hidden, onSelect }) => {
  if (hidden || !markers || markers.length === 0) {
    return null;
  }

  return (
    <div className="planet-markers-layer">
      {markers.map((marker) => {
        if (!marker.visible) return null;

        const isSelected = selectedPlanet === marker.id;
        const isHovered = hoveredPlanet === marker.id;
        const statusTag = isSelected ? 'LOCKED' : isHovered ? 'ACTIVE' : 'AVAIL';

        return (
          <button
            key={marker.id}
            type="button"
            className={`planet-marker ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
            style={{
              transform: `translate3d(${marker.x}px, ${marker.y}px, 0) translate(-50%, -100%)`,
              '--marker-accent': marker.color,
            }}
            onClick={() => onSelect(marker.id)}
          >
            <span className="planet-marker-frame">
              <span className="planet-marker-inner">
                <span className="planet-marker-head">
                  <span className="planet-marker-dot" />
                  <span className="planet-marker-sector">{marker.sectorCode}</span>
                  <span className="planet-marker-state">{statusTag}</span>
                </span>
                <span className="planet-marker-title">{marker.label}</span>
              </span>
            </span>
            <span className="planet-marker-stem" aria-hidden="true">
              <span className="planet-marker-anchor" />
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default PlanetLabelsOverlay;
