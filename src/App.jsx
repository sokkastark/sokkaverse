import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AppStateProvider } from './core/state/appState';
import CinematicPage from './modules/planets/cinematic/CinematicPage';
import DesignPage from './modules/planets/design/DesignPage';
import LabPage from './modules/planets/lab/LabPage';
import SoulPage from './modules/planets/soul/SoulPage';
import LearnerPage from './modules/planets/terminal/LearnerPage';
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
      <Route path="/design" element={<DesignPage />} />
      <Route path="/film" element={<CinematicPage />} />
      <Route path="/soul" element={<SoulPage />} />
      <Route path="/code" element={<LearnerPage />} />
      <Route path="/lab" element={<LabPage />} />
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
