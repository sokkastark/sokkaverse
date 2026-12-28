/**
 * Session-scoped conversation context store for Sokkaverse AI v2.
 * Independent of intentRouter.js and knowledgeRetriever.js; safely handles
 * browser sessionStorage persistence as well as headless/Node isolated instances.
 */

const DEFAULT_STORAGE_KEY = 'sokkaverse_ai_v2_context';
const DEFAULT_MAX_HISTORY = 16;

function createEmptyState() {
  return {
    sessionId: `sv-${Date.now().toString(36)}`,
    turnCount: 0,
    history: [],
    activePlanet: null,
    activeDimension: null,
    activeWork: null,
    activePortal: null,
    activeSystemEntity: null,
    comparisonPair: null,
    lastFocusedSide: null,
    recentEntities: [],
    lastIntent: null,
    lastResolvedQuery: '',
    lastSupported: false,
    lastTurnOutOfScope: false,
    lastTopicLabel: null,
    lastRecordIds: [],
  };
}

function canUseSessionStorage() {
  try {
    return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function createContextManager({
  storageKey = DEFAULT_STORAGE_KEY,
  maxHistory = DEFAULT_MAX_HISTORY,
  persist = true,
} = {}) {
  let state = createEmptyState();

  function load() {
    if (!persist || !canUseSessionStorage()) return state;
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (!raw) return state;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.history)) {
        state = { ...createEmptyState(), ...parsed };
      }
    } catch {
      // Ignore malformed storage entries and keep fresh session state
    }
    return state;
  }

  function save() {
    if (!persist || !canUseSessionStorage()) return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota or restricted-mode errors
    }
  }

  load();

  function pushRecentEntity(entity) {
    if (!entity?.id) return;
    const filtered = state.recentEntities.filter((e) => e.id !== entity.id);
    state.recentEntities = [entity, ...filtered].slice(0, 4);
  }

  function getSnapshot() {
    return {
      ...state,
      history: [...state.history],
      recentEntities: [...state.recentEntities],
      comparisonPair: state.comparisonPair ? [...state.comparisonPair] : null,
      lastRecordIds: [...state.lastRecordIds],
    };
  }

  function getActiveAnchor() {
    if (state.lastTurnOutOfScope) return null;
    if (state.activeWork) {
      return { kind: 'work', ...state.activeWork };
    }
    if (state.activeDimension) {
      return { kind: 'dimension', ...state.activeDimension };
    }
    if (state.activePlanet) {
      return { kind: 'planet', ...state.activePlanet };
    }
    if (state.activePortal) {
      return { kind: 'portal', ...state.activePortal };
    }
    if (state.activeSystemEntity) {
      return { kind: 'system', ...state.activeSystemEntity };
    }
    return null;
  }

  function getActiveNavigationAnchor() {
    if (state.lastTurnOutOfScope) return null;
    if (state.activePlanet) return { kind: 'planet', ...state.activePlanet };
    if (state.activePortal) return { kind: 'portal', ...state.activePortal };
    return null;
  }

  function getComparisonCandidates() {
    if (state.lastTurnOutOfScope) return null;
    if (state.comparisonPair && state.comparisonPair.length >= 2) {
      return [...state.comparisonPair];
    }
    const navEntities = state.recentEntities.filter((e) => e.kind === 'planet' || e.kind === 'portal');
    if (navEntities.length >= 2) {
      return [navEntities[1], navEntities[0]];
    }
    return null;
  }

  function recordTurn(payload) {
    const {
      rawQuery,
      resolvedQuery,
      intent,
      isSupported,
      needsClarification = false,
      resolutionType = 'direct',
      planet = null,
      dimension = null,
      work = null,
      portal = null,
      systemEntity = null,
      comparisonPair = null,
      focusedSide = null,
      topRecordIds = [],
      topicLabel = null,
    } = payload;

    state.turnCount += 1;
    state.lastIntent = intent;
    state.lastResolvedQuery = resolvedQuery || rawQuery || '';
    state.lastSupported = Boolean(isSupported);

    if (intent === 'CONVERSATIONAL') {
      // Preserve all active planet/project/comparison anchors and prior out-of-scope guards untouched
    } else if (!isSupported && intent === 'OUT_OF_SCOPE') {
      // Topic broke out of Sokkaverse: prevent immediate follow-up pronouns from hijacking older planets
      state.lastTurnOutOfScope = true;
    } else if (isSupported && !needsClarification) {
      state.lastTurnOutOfScope = false;

      if (planet) {
        const planetChanged = !state.activePlanet || state.activePlanet.id !== planet.id;
        state.activePlanet = planet;
        state.activePortal = null;
        state.activeSystemEntity = null;
        if (planetChanged) {
          state.activeDimension = dimension || null;
          state.activeWork = work || null;
        } else {
          state.activeDimension = dimension !== undefined ? dimension : state.activeDimension;
          state.activeWork = work !== undefined ? work : state.activeWork;
        }
        pushRecentEntity({ id: planet.id, label: planet.label, kind: 'planet' });
      } else if (portal) {
        state.activePortal = portal;
        state.activePlanet = null;
        state.activeDimension = null;
        state.activeWork = null;
        state.activeSystemEntity = null;
        pushRecentEntity({ id: portal.id, label: portal.label, kind: 'portal' });
      } else if (systemEntity) {
        state.activeSystemEntity = systemEntity;
        state.activePlanet = null;
        state.activePortal = null;
        state.activeDimension = null;
        state.activeWork = null;
      }

      if (comparisonPair && comparisonPair.length >= 2) {
        state.comparisonPair = comparisonPair;
        state.lastFocusedSide = focusedSide;
      } else if (focusedSide && state.comparisonPair) {
        state.lastFocusedSide = focusedSide;
      } else if (state.recentEntities.length >= 2 && intent !== 'DIRECTORY_GUIDE') {
        state.comparisonPair = [state.recentEntities[1], state.recentEntities[0]];
      }

      if (topicLabel) {
        state.lastTopicLabel = topicLabel;
      } else if (work?.title || dimension?.title || planet?.label || portal?.label || systemEntity?.label) {
        state.lastTopicLabel = work?.title || dimension?.title || planet?.label || portal?.label || systemEntity?.label;
      }

      state.lastRecordIds = Array.isArray(topRecordIds) ? topRecordIds : [];
    }

    const entry = {
      turnIndex: state.turnCount,
      rawQuery,
      resolvedQuery: state.lastResolvedQuery,
      intent,
      isSupported: Boolean(isSupported),
      needsClarification: Boolean(needsClarification),
      resolutionType,
      activePlanetId: state.activePlanet?.id || null,
      activePortalId: state.activePortal?.id || null,
      activeDimensionId: state.activeDimension?.id || null,
      activeWorkId: state.activeWork?.id || null,
      lastRecordIds: [...state.lastRecordIds],
      timestamp: Date.now(),
    };

    state.history = [...state.history, entry].slice(-maxHistory);
    save();
    return getSnapshot();
  }

  function clear() {
    state = createEmptyState();
    if (persist && canUseSessionStorage()) {
      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors
      }
    }
    return getSnapshot();
  }

  function getRecentTurns(count = 5) {
    return state.history.slice(-count);
  }

  return {
    getSnapshot,
    getActiveAnchor,
    getActiveNavigationAnchor,
    getComparisonCandidates,
    getRecentTurns,
    recordTurn,
    clear,
  };
}

let defaultManager = null;

export function getDefaultContextManager() {
  if (!defaultManager) {
    defaultManager = createContextManager();
  }
  return defaultManager;
}

export function resetDefaultContextManager() {
  if (defaultManager) {
    return defaultManager.clear();
  }
  defaultManager = createContextManager();
  return defaultManager.getSnapshot();
}
