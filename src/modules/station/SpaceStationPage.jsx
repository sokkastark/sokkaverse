import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAppState } from '../../core/state/appState';
import './SpaceStationPage.css';

const ARCADE_URL = 'https://arcade.aura360studio.com';

function PixelFacilityIcon({ id }) {
  switch (id) {
    case 'refuel':
      return (
        <svg viewBox="0 0 16 16" width="26" height="26" shapeRendering="crispEdges" fill="none" aria-hidden="true">
          <rect x="3" y="2" width="7" height="12" fill="#38bdf8" />
          <rect x="4" y="3" width="5" height="4" fill="#0c4a6e" />
          <rect x="5" y="4" width="3" height="2" fill="#a5f3fc" />
          <rect x="2" y="13" width="9" height="2" fill="#7dd3fc" />
          <rect x="10" y="5" width="2" height="1" fill="#38bdf8" />
          <rect x="12" y="5" width="1" height="6" fill="#38bdf8" />
          <rect x="11" y="10" width="2" height="2" fill="#38bdf8" />
        </svg>
      );
    case 'maintenance':
      return (
        <svg viewBox="0 0 16 16" width="26" height="26" shapeRendering="crispEdges" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="4" height="2" fill="#7dd3fc" />
          <rect x="2" y="4" width="2" height="2" fill="#7dd3fc" />
          <rect x="4" y="4" width="2" height="2" fill="#38bdf8" />
          <rect x="6" y="6" width="2" height="2" fill="#38bdf8" />
          <rect x="8" y="8" width="2" height="2" fill="#38bdf8" />
          <rect x="10" y="10" width="2" height="2" fill="#7dd3fc" />
          <rect x="11" y="11" width="3" height="3" fill="#a5f3fc" />
        </svg>
      );
    case 'arcade':
      return (
        <svg viewBox="0 0 16 16" width="28" height="28" shapeRendering="crispEdges" fill="none" aria-hidden="true">
          <rect x="4" y="2" width="2" height="2" fill="#facc15" />
          <rect x="10" y="2" width="2" height="2" fill="#facc15" />
          <rect x="3" y="4" width="10" height="6" fill="#facc15" />
          <rect x="5" y="6" width="2" height="2" fill="#3b0764" />
          <rect x="9" y="6" width="2" height="2" fill="#3b0764" />
          <rect x="2" y="6" width="1" height="4" fill="#fde047" />
          <rect x="13" y="6" width="1" height="4" fill="#fde047" />
          <rect x="4" y="10" width="2" height="2" fill="#facc15" />
          <rect x="10" y="10" width="2" height="2" fill="#facc15" />
        </svg>
      );
    case 'lounge':
      return (
        <svg viewBox="0 0 16 16" width="26" height="26" shapeRendering="crispEdges" fill="none" aria-hidden="true">
          <rect x="5" y="2" width="1" height="2" fill="#a5f3fc" />
          <rect x="8" y="1" width="1" height="3" fill="#a5f3fc" />
          <rect x="3" y="5" width="8" height="6" fill="#38bdf8" />
          <rect x="4" y="6" width="6" height="2" fill="#e0f2fe" />
          <rect x="11" y="6" width="2" height="3" fill="#7dd3fc" />
          <rect x="2" y="11" width="10" height="2" fill="#7dd3fc" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 16 16" width="26" height="26" shapeRendering="crispEdges" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="4" height="2" fill="#38bdf8" />
          <rect x="6" y="4" width="4" height="2" fill="#7dd3fc" />
          <rect x="9" y="3" width="4" height="2" fill="#a5f3fc" />
          <rect x="7" y="6" width="2" height="5" fill="#38bdf8" />
          <rect x="5" y="11" width="2" height="3" fill="#7dd3fc" />
          <rect x="9" y="11" width="2" height="3" fill="#7dd3fc" />
        </svg>
      );
  }
}

const FACILITIES = [
  {
    id: 'refuel',
    label: 'REFUEL',
    status: 'COMING SOON',
    description:
      'Orbital fuel cells and plasma reserves for the SV-01 Sokka Explorer. Automated refueling logs will dock here in a future update.',
  },
  {
    id: 'maintenance',
    label: 'MAINTENANCE',
    status: 'COMING SOON',
    description:
      'Hull diagnostics, thruster tuning, and ship calibration bays. Interactive ship upgrades will arrive in a future release.',
  },
  {
    id: 'arcade',
    label: 'ARCADE',
    status: 'ONLINE',
    highlighted: true,
    externalUrl: ARCADE_URL,
  },
  {
    id: 'lounge',
    label: 'CREW LOUNGE',
    status: 'COMING SOON',
    description:
      'A quiet corner of the station for notes, mission journals, and explorer logs. Coming soon.',
  },
  {
    id: 'observation',
    label: 'OBSERVATION',
    status: 'COMING SOON',
    description:
      'Deep-space telescope deck overlooking all five Sokkaverse worlds. Interactive viewing charts are planned.',
  },
];

export default function SpaceStationPage() {
  const navigate = useNavigate();
  const { updateState } = useAppState();
  const [activeFacility, setActiveFacility] = useState(null);

  const handleBackTo2D = () => {
    updateState(
      { viewMode: '2d', systemMode: 'idle', flightPhase: 'idle', selectedPlanet: null },
      { persistViewMode: true }
    );
    navigate('/');
  };

  const handleFacilityClick = (facility) => {
    if (facility.externalUrl) {
      // Same-tab navigation so browser Back returns directly to /station
      window.location.assign(facility.externalUrl);
      return;
    }
    setActiveFacility(facility);
  };

  return (
    <main
      className="station-hub"
      style={{ backgroundImage: `url(${import.meta.env.BASE_URL}space-station-hub-bg.jpg)` }}
      aria-label="Sokkaverse Space Station Activity Hub"
    >
      <div className="station-hub-scrim" aria-hidden="true" />

      {/* Header matching Sokkaverse 2D pixel aesthetic */}
      <header className="station-header">
        <div className="station-header-left">
          <div className="station-brand-pill">
            <span className="station-brand-dot" aria-hidden="true" />
            <span>SOKKAVERSE // 1.0</span>
          </div>
        </div>

        <div className="station-header-right">
          <button type="button" className="station-btn station-btn--back" onClick={handleBackTo2D}>
            &lt; BACK TO SOKKAVERSE
          </button>
        </div>
      </header>

      {/* Main Title & Facility Cards */}
      <section className="station-center">
        <div className="station-title-sign">
          <h1>SPACE STATION</h1>
          <div className="station-title-stripes" aria-hidden="true" />
        </div>

        {/* Five Facility Cards */}
        <nav className="station-facilities" aria-label="Space Station Facilities">
          {FACILITIES.map((facility) => (
            <button
              key={facility.id}
              type="button"
              className={`station-facility-card ${facility.highlighted ? 'is-highlighted' : ''}`}
              onClick={() => handleFacilityClick(facility)}
            >
              <span className="station-facility-icon"><PixelFacilityIcon id={facility.id} /></span>
              <span className="station-facility-label">{facility.label}</span>
              <span className="station-facility-status">{facility.status}</span>
            </button>
          ))}
        </nav>
      </section>

      <div className="station-side-monitors" aria-hidden="true">
        <div className="station-status-badge">
          <span className="station-status-dot" />
          <span>DOCKED // SV-01</span>
        </div>
      </div>

      {/* Coming-Soon Facility Modal */}
      {activeFacility && (
        <div
          className="station-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeFacility.label}
          onClick={() => setActiveFacility(null)}
        >
          <div className="station-modal" onClick={(e) => e.stopPropagation()}>
            <div className="station-modal-head">
              <span>{activeFacility.label}</span>
              <span className="station-modal-badge">{activeFacility.status}</span>
            </div>
            <p className="station-modal-copy">{activeFacility.description}</p>
            <button
              type="button"
              className="station-btn station-btn--back"
              onClick={() => setActiveFacility(null)}
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
