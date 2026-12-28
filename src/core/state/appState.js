import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const SESSION_STATE_KEY = 'sokkaverse.session.state.v1';

function readPersistedSessionState() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(SESSION_STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePersistedSessionState(state, persistViewMode) {
  if (typeof window === 'undefined') return;
  try {
    const prev = readPersistedSessionState();
    window.sessionStorage.setItem(
      SESSION_STATE_KEY,
      JSON.stringify({
        viewMode: persistViewMode ? (state.viewMode === '2d' ? '2d' : '3d') : prev.viewMode || '3d',
        cameraPreset: state.cameraPreset || 'chase',
        lastVisitedPlanet: state.lastVisitedPlanet || null,
      })
    );
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

const persisted = readPersistedSessionState();

const initialState = {
  currentPlanet: null,
  lastVisitedPlanet: persisted.lastVisitedPlanet || null,
  selectedPlanet: null,
  systemMode: 'idle',
  flightPhase: 'idle',
  cameraPreset: persisted.cameraPreset || 'chase',
  viewMode: persisted.viewMode === '2d' ? '2d' : '3d',
  visaStatus: 'unknown',
};

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, setState] = useState(initialState);

  const updateState = useCallback((updates, { persistViewMode = false } = {}) => {
    setState((currentState) => {
      const next = {
        ...currentState,
        ...updates,
      };
      if (persistViewMode || 'cameraPreset' in updates || 'lastVisitedPlanet' in updates) {
        writePersistedSessionState(next, persistViewMode);
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      state,
      setState,
      updateState,
    }),
    [state, updateState]
  );

  return React.createElement(AppStateContext.Provider, { value }, children);
}

export function useAppState() {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }

  return context;
}
