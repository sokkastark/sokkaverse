import React, { createContext, useContext, useMemo, useState } from 'react';

const initialState = {
  currentPlanet: null,
  lastVisitedPlanet: null,
  systemMode: 'idle',
  visaStatus: 'unknown',
};

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, setState] = useState(initialState);

  const updateState = (updates) => {
    setState((currentState) => ({
      ...currentState,
      ...updates,
    }));
  };

  const value = useMemo(
    () => ({
      state,
      setState,
      updateState,
    }),
    [state]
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
