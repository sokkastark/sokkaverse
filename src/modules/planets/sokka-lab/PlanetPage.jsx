import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAppState } from '../../../core/state/appState';
import LabFirstContact from './components/LabFirstContact';
import './PlanetPage.css';

const PlanetPage = () => {
  const navigate = useNavigate();
  const { updateState } = useAppState();

  const handleReturnToSokkaverse = useCallback(() => {
    updateState({
      currentPlanet: null,
      selectedPlanet: null,
      systemMode: 'idle',
      flightPhase: 'idle',
    });
    navigate('/');
  }, [navigate, updateState]);

  return (
    <div className="lab-planet-root">
      <LabFirstContact onReturnToSokkaverse={handleReturnToSokkaverse} />
    </div>
  );
};

export default PlanetPage;
