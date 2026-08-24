import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AsciiBackground from '../../components/AsciiBackground';
import ParticleEffect from '../../components/ParticleEffect';
import { navigateToPlanetRoute } from '../../core/navigation/navigationEngine';
import { useAppState } from '../../core/state/appState';

import Planets from './Planets';
import Spaceship from './Spaceship';

const GalaxyHome = () => {
  const navigate = useNavigate();
  const { state, updateState } = useAppState();
  const [spaceshipDestination, setSpaceshipDestination] = useState(null);
  const [destinationId, setDestinationId] = useState(null);

  const handlePlanetClick = (planetId, planetPosition) => {
    setSpaceshipDestination(planetPosition);
    setDestinationId(planetId);
    updateState({
      currentPlanet: planetId,
      systemMode: 'navigating',
    });
    console.log('Planet clicked:', planetId, 'at position:', planetPosition);
  };

  const handleArrival = () => {
    setTimeout(() => {
      if (state.systemMode === 'visa') {
        return;
      }

      if (destinationId === 'design') {
        updateState({ systemMode: 'visa' });
        navigate('/visa/design');
      } else if (destinationId) {
        navigateToPlanetRoute(navigate, destinationId, updateState);
      }

      setSpaceshipDestination(null);
      setDestinationId(null);
    }, 100);
  };

  return (
    <>
      <AsciiBackground />
      <ParticleEffect />
      <Planets onPlanetClick={handlePlanetClick} />
      <Spaceship destination={spaceshipDestination} onArrival={handleArrival} />
    </>
  );
};

export default GalaxyHome;
