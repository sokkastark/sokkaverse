import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';

import { AppStateProvider } from './core/state/appState';
import MobileLandscapeGate from './core/viewport/MobileLandscapeGate';
import GalaxyHome from './modules/universe/GalaxyHome';

import './App.css';
import './core/viewport/LandscapeCompact.css';

const CinematicPlanetPage = lazy(() => import('./modules/planets/cinematic-mind/PlanetPage'));
const DesignPlanetPage = lazy(() => import('./modules/planets/design-studio/PlanetPage'));
const LabPlanetPage = lazy(() => import('./modules/planets/sokka-lab/PlanetPage'));
const SoulPlanetPage = lazy(() => import('./modules/planets/soul-and-logic/PlanetPage'));
const LearnerPlanetPage = lazy(() => import('./modules/planets/learner-terminal/PlanetPage'));
const SpaceStationPage = lazy(() => import('./modules/station/SpaceStationPage'));
const VisaChallenge = lazy(() => import('./modules/visa/VisaChallenge'));

function AppRoutes() {
  const { pathname } = useLocation();
  const isHomeRoute = pathname === '/' || pathname === '';
  const [hasVisitedHome, setHasVisitedHome] = React.useState(isHomeRoute);

  React.useEffect(() => {
    if (isHomeRoute) setHasVisitedHome(true);
  }, [isHomeRoute]);

  return (
    <>
      {hasVisitedHome && <GalaxyHome />}
      <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#020510' }} />}>
        <Routes>
          <Route path="/" element={null} />
          <Route path="/visa/:planet" element={<VisaChallenge />} />
          <Route path="/design" element={<DesignPlanetPage />} />
          <Route path="/film" element={<CinematicPlanetPage />} />
          <Route path="/soul" element={<SoulPlanetPage />} />
          <Route path="/code" element={<LearnerPlanetPage />} />
          <Route path="/lab" element={<LabPlanetPage />} />
          <Route path="/station" element={<SpaceStationPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppStateProvider>
        <MobileLandscapeGate>
          <AppRoutes />
        </MobileLandscapeGate>
      </AppStateProvider>
    </BrowserRouter>
  );
}

export default App;
