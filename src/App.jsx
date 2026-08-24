import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AppStateProvider } from './core/state/appState';
import CinematicPlanetPage from './modules/planets/cinematic/PlanetPage';
import DesignPlanetPage from './modules/planets/design/PlanetPage';
import LabPlanetPage from './modules/planets/lab/PlanetPage';
import SoulPlanetPage from './modules/planets/soul/PlanetPage';
import LearnerPlanetPage from './modules/planets/learner/PlanetPage';
import GalaxyHome from './modules/universe/GalaxyHome';
import Terminal from './modules/terminal/Terminal';
import VisaChallenge from './modules/visa/VisaChallenge';

import './App.css';

function HomeRoute() {
  return (
    <>
      <GalaxyHome />
      <Terminal />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/visa/:planet" element={<VisaChallenge />} />
      <Route path="/design" element={<DesignPlanetPage />} />
      <Route path="/film" element={<CinematicPlanetPage />} />
      <Route path="/soul" element={<SoulPlanetPage />} />
      <Route path="/code" element={<LearnerPlanetPage />} />
      <Route path="/lab" element={<LabPlanetPage />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppStateProvider>
        <AppRoutes />
      </AppStateProvider>
    </BrowserRouter>
  );
}

export default App;
