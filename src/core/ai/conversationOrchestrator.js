import { getDefaultContextManager } from './contextManager';
import { classifyIntent, INTENTS } from './intentRouter';
import { getKnowledgeRegistry } from './knowledgeRegistry';
import { retrieveKnowledge } from './knowledgeRetriever';

const PRONOUN_REF_RE = /\b(it|its|that|this|there|them|those|both|he|him|his)\b/i;
const CREATOR_PRONOUN_RE = /\b(he|him|his)\b/i;
const PORTAL_INTERACT_RE = /\b(interact|use|click|open|select|work|access)\b.*\b(them|those|both|circles|portals|gateways)\b/i;
const EXPANSION_FOLLOWUP_RE = /^(tell me more( about (that|it|this))?|more( details| info)?|go deeper|elaborate|explain (it|that|this)|what else\??|tell me about (it|that|this)|why\??)\.?$/i;
const OTHER_ENTITY_FOLLOWUP_RE = /\b(the other one|other planet|other world|second one|first one|former|latter|what about the other)\b/i;
const NAV_FOLLOWUP_RE = /^(take me there|go there|open (it|that|this)|fly( me)? (there|to (it|that))|launch (it|that|this)|visit (it|that)|bring me there)\.?$/i;
const COMPARE_PAIR_FOLLOWUP_RE = /\b(compare (them|both|those two)|difference between (them|both|those two)|how do they compare|vs each other)\b/i;
const SCOPED_PROJECT_RE = /\b(projects?|case stud(?:y|ies)|experiments?|prototypes?|innovations?|works?|assets?)\b/i;
const SCOPED_TRACK_RE = /\b(learning tracks?|tracks?|academic|dissertation|ignou|skills?|tech stack|studies)\b/i;
const SCOPED_DIMENSION_RE = /\b(dimensions?|sections?|divisions?|rooms?|areas?|spaces?|inside)\b/i;
const RELATION_WORDS_RE = /\b(connect|connects|connected|connection|relate|relates|relationship|link|links|tie into)\b/i;
const COMPARE_WORDS_RE = /\b(compare|difference|differences|versus|vs|contrast)\b/i;

function resolveAnchorLabel(anchor) {
  if (!anchor) return null;
  if (anchor.kind === 'planet' || anchor.kind === 'portal' || anchor.kind === 'system') return anchor.label;
  if (anchor.kind === 'dimension') {
    const cleanTitle = anchor.title.replace(/\s*\([^)]+\)\s*$/, '');
    return `${cleanTitle} in ${anchor.planetLabel || anchor.planetId}`;
  }
  if (anchor.kind === 'work') {
    return `${anchor.title} in ${anchor.planetLabel || anchor.planetId}`;
  }
  return anchor.label || anchor.title || null;
}

function resolveWithContext(rawInput, contextManager) {
  const trimmed = (rawInput || '').trim();
  const baseClassification = classifyIntent(trimmed);
  if (baseClassification.intent === INTENTS.CONVERSATIONAL) {
    return {
      resolvedQuery: trimmed,
      resolutionType: 'conversational',
      usedContext: false,
    };
  }
  const snapshot = contextManager.getSnapshot();
  const activeAnchor = contextManager.getActiveAnchor();
  const navAnchor = contextManager.getActiveNavigationAnchor();
  const comparisonPair = contextManager.getComparisonCandidates();
  const explicitPlanets = baseClassification.entities.planetEntities;
  const explicitPortals = baseClassification.entities.portalEntities;
  const hasExplicitNavEntity = explicitPlanets.length > 0 || explicitPortals.length > 0;

  // 1. Protect against dangling pronouns right after an unrelated / out-of-scope query
  const looksLikeFollowup =
    EXPANSION_FOLLOWUP_RE.test(trimmed) ||
    OTHER_ENTITY_FOLLOWUP_RE.test(trimmed) ||
    NAV_FOLLOWUP_RE.test(trimmed) ||
    COMPARE_PAIR_FOLLOWUP_RE.test(trimmed) ||
    (!hasExplicitNavEntity && PRONOUN_REF_RE.test(trimmed));

  if (snapshot.lastTurnOutOfScope && looksLikeFollowup) {
    return {
      resolvedQuery: trimmed,
      resolutionType: 'out-of-scope-followup-blocked',
      usedContext: false,
      blockedDanglingFollowup: true,
      contextHint: 'Previous query was outside Sokkaverse.',
    };
  }

  // 2a. External Portals visual context follow-up ("How do I interact with them?")
  if (!hasExplicitNavEntity && activeAnchor?.id === 'portals' && (PORTAL_INTERACT_RE.test(trimmed) || PRONOUN_REF_RE.test(trimmed))) {
    return {
      resolvedQuery: 'How do I interact with the two external portals?',
      resolutionType: 'portals-interaction-followup',
      usedContext: true,
      isPortalsInteraction: true,
    };
  }

  // 2b. Creator pronoun follow-ups ("What does he do?", "Where can I see his work?", "What are his projects?", "Tell me more about him.")
  if (!hasExplicitNavEntity && CREATOR_PRONOUN_RE.test(trimmed)) {
    if (/\b(where|see|find|link|website|portfolio)\b/i.test(trimmed)) {
      return { resolvedQuery: "Can I see Sokka's portfolio?", resolutionType: 'creator-work-location-followup', usedContext: true };
    }
    if (SCOPED_PROJECT_RE.test(trimmed) || /\bcreated|built|made\b/i.test(trimmed)) {
      return { resolvedQuery: 'What projects and work has Sokka Stark created?', resolutionType: 'creator-projects-followup', usedContext: true };
    }
    return { resolvedQuery: 'Who is Sokka Stark and what does he do?', resolutionType: 'creator-bio-followup', usedContext: true };
  }

  // 2. Plural comparison follow-up: "Compare them" / "Difference between them"
  if (!hasExplicitNavEntity && COMPARE_PAIR_FOLLOWUP_RE.test(trimmed)) {
    if (comparisonPair && comparisonPair.length >= 2) {
      return {
        resolvedQuery: `Compare ${comparisonPair[0].label} vs ${comparisonPair[1].label}`,
        resolutionType: 'comparison-pair',
        usedContext: true,
        comparisonPair,
      };
    }
    return { resolvedQuery: trimmed, resolutionType: 'missing-context', usedContext: false };
  }

  // 3. Alternating entity: "What about the other one?" / "What about the first one?"
  if (!hasExplicitNavEntity && OTHER_ENTITY_FOLLOWUP_RE.test(trimmed)) {
    if (comparisonPair && comparisonPair.length >= 2) {
      let targetIdx = 1;
      if (/\bfirst\b|\bformer\b/i.test(trimmed)) targetIdx = 0;
      else if (/\bsecond\b|\blatter\b/i.test(trimmed)) targetIdx = 1;
      else if (snapshot.lastFocusedSide === 'right' || snapshot.activePlanet?.id === comparisonPair[1].id) targetIdx = 0;
      else targetIdx = 1;

      const target = comparisonPair[targetIdx];
      return {
        resolvedQuery: `Tell me about ${target.label}`,
        resolutionType: 'comparison-other',
        usedContext: true,
        focusedSide: targetIdx === 0 ? 'left' : 'right',
        comparisonPair,
      };
    }
    return { resolvedQuery: trimmed, resolutionType: 'missing-context', usedContext: false };
  }

  // 4. Pronoun + new explicit planet comparison or relationship ("Compare it with Learner Terminal", "How does it connect to Design Studio?")
  if (hasExplicitNavEntity && PRONOUN_REF_RE.test(trimmed) && activeAnchor) {
    const anchorName = navAnchor?.label || resolveAnchorLabel(activeAnchor);
    if (anchorName && COMPARE_WORDS_RE.test(trimmed) && explicitPlanets.length === 1) {
      return {
        resolvedQuery: trimmed.replace(PRONOUN_REF_RE, anchorName),
        resolutionType: 'comparison-with-active',
        usedContext: true,
      };
    }
    if (anchorName && RELATION_WORDS_RE.test(trimmed)) {
      return {
        resolvedQuery: trimmed.replace(PRONOUN_REF_RE, anchorName),
        resolutionType: 'connection-with-active',
        usedContext: true,
      };
    }
  }

  // 5. Explicit new entity present without comparative/relational pronoun -> clean topic switch
  if (hasExplicitNavEntity) {
    return {
      resolvedQuery: trimmed,
      resolutionType: 'direct-topic',
      usedContext: false,
    };
  }

  // 6. Follow-up navigation ("Take me there", "Open it")
  if (NAV_FOLLOWUP_RE.test(trimmed) || (/\b(open|launch|fly|take me|go|visit)\b/i.test(trimmed) && PRONOUN_REF_RE.test(trimmed))) {
    if (navAnchor) {
      return {
        resolvedQuery: `Open ${navAnchor.label}`,
        resolutionType: 'pronoun-navigation',
        usedContext: true,
      };
    }
    return { resolvedQuery: trimmed, resolutionType: 'missing-context', usedContext: false };
  }

  // 7. Follow-up relationship ("How is it connected?", "How does that connect?")
  if (RELATION_WORDS_RE.test(trimmed) && PRONOUN_REF_RE.test(trimmed)) {
    const label = resolveAnchorLabel(activeAnchor);
    if (label) {
      return {
        resolvedQuery: `How does ${label} connect and relate?`,
        resolutionType: 'connection-followup',
        usedContext: true,
      };
    }
    return { resolvedQuery: trimmed, resolutionType: 'missing-context', usedContext: false };
  }

  // 8. Scoped aspect follow-ups on active planet ("Show me its projects", "What dimensions does it have?", "Its learning tracks")
  if (PRONOUN_REF_RE.test(trimmed)) {
    const targetLabel = navAnchor?.label || resolveAnchorLabel(activeAnchor);
    if (targetLabel) {
      if (SCOPED_PROJECT_RE.test(trimmed)) {
        return {
          resolvedQuery: `What projects and case studies are in ${targetLabel}?`,
          resolutionType: 'scoped-projects-followup',
          usedContext: true,
        };
      }
      if (SCOPED_TRACK_RE.test(trimmed)) {
        return {
          resolvedQuery: `What learning tracks and academic work are in ${targetLabel}?`,
          resolutionType: 'scoped-tracks-followup',
          usedContext: true,
        };
      }
      if (SCOPED_DIMENSION_RE.test(trimmed)) {
        return {
          resolvedQuery: `What dimensions are in ${targetLabel}?`,
          resolutionType: 'scoped-dimensions-followup',
          usedContext: true,
        };
      }
    }
  }

  // 9. Expansion follow-ups ("Tell me more about that.", "Tell me more", "What else?")
  if (EXPANSION_FOLLOWUP_RE.test(trimmed) || (PRONOUN_REF_RE.test(trimmed) && baseClassification.intent === INTENTS.AMBIGUOUS)) {
    const label = resolveAnchorLabel(activeAnchor);
    if (label) {
      return {
        resolvedQuery: `Tell me more about ${label}`,
        resolutionType: 'pronoun-expansion',
        usedContext: true,
        isExpansion: true,
      };
    }
    return { resolvedQuery: trimmed, resolutionType: 'missing-context', usedContext: false };
  }

  // 10. Standalone substantive query (universe, creator, topic keyword, or unrelated)
  return {
    resolvedQuery: trimmed,
    resolutionType: 'direct',
    usedContext: false,
  };
}

function extractContextUpdatesFromRetrieval(retrieval, resolution, rawInput) {
  const { planetsById, portalsById } = getKnowledgeRegistry();
  const { intent, entities, results, comparisonGroups, isSupported, needsClarification } = retrieval;

  if (!isSupported || needsClarification) {
    return {
      isSupported,
      needsClarification: Boolean(needsClarification),
      intent,
    };
  }

  let planet = null;
  let portal = null;
  let dimension = null;
  let work = null;
  let systemEntity = null;
  let pair = resolution.comparisonPair || null;
  let focusedSide = resolution.focusedSide || null;

  if (comparisonGroups && comparisonGroups.length >= 2) {
    pair = comparisonGroups.slice(0, 2).map((g) => {
      const p = planetsById.get(g.entityId);
      return { id: g.entityId, label: p?.label || g.label || g.entityId, kind: 'planet' };
    });
    // Default left planet active unless side was specified
    const sideIdx = focusedSide === 'right' ? 1 : 0;
    const chosen = planetsById.get(pair[sideIdx].id);
    if (chosen) {
      planet = { id: chosen.id, label: chosen.label, sectorCode: chosen.sectorCode, kind: 'planet' };
    }
  } else if (entities.planetEntities.length === 1) {
    const p = planetsById.get(entities.planetEntities[0]);
    if (p) {
      planet = { id: p.id, label: p.label, sectorCode: p.sectorCode, kind: 'planet' };
    }
  } else if (entities.portalEntities.length === 1 && entities.planetEntities.length === 0) {
    const po = portalsById.get(entities.portalEntities[0]);
    if (po) {
      portal = { id: po.id, label: po.label, sectorCode: po.sectorCode, externalUrl: po.externalUrl, kind: 'portal' };
    }
  } else if (retrieval.isPortalsOverview) {
    systemEntity = { id: 'portals', label: 'External Portals', kind: 'system' };
  } else if (entities.systemEntities.includes('creator')) {
    systemEntity = { id: 'creator', label: 'Sokkanathan (Sokka Stark)', kind: 'system' };
  } else if (entities.systemEntities.includes('universe')) {
    systemEntity = { id: 'universe', label: 'Sokkaverse', kind: 'system' };
  } else if (results[0]) {
    if (results[0].record.kind === 'unavailable-boundary') {
      systemEntity = { id: 'universe', label: 'Sokkaverse', kind: 'system' };
    } else {
      const topEntityId = results[0].record.entityId;
      if (planetsById.has(topEntityId)) {
        const p = planetsById.get(topEntityId);
        planet = { id: p.id, label: p.label, sectorCode: p.sectorCode, kind: 'planet' };
      } else if (portalsById.has(topEntityId)) {
        const po = portalsById.get(topEntityId);
        portal = { id: po.id, label: po.label, sectorCode: po.sectorCode, externalUrl: po.externalUrl, kind: 'portal' };
      }
    }
  }

  // Inspect top hit for dimension or specific work drill-down (avoid locking list queries to 1 sibling)
  const topRec = results[0]?.record;
  if (topRec?.kind === 'dimension' && intent !== INTENTS.PROJECT_DISCOVERY) {
    const p = planetsById.get(topRec.entityId);
    dimension = {
      id: topRec.id,
      dimensionId: topRec.dimensionId,
      title: topRec.title,
      planetId: topRec.entityId,
      planetLabel: p?.label || topRec.entityId,
    };
  } else if (topRec && ['project', 'case-study', 'learning-track', 'academic-work'].includes(topRec.kind)) {
    const secondRec = results[1]?.record;
    const isPluralList =
      /\b(projects?|tracks?|case studies|assets?)\b/i.test(rawInput) &&
      secondRec &&
      secondRec.kind === topRec.kind &&
      secondRec.entityId === topRec.entityId;

    if (!isPluralList) {
      const p = planetsById.get(topRec.entityId);
      work = {
        id: topRec.id,
        title: topRec.title,
        workKind: topRec.workKind || topRec.kind,
        planetId: topRec.entityId,
        planetLabel: p?.label || topRec.entityId,
      };
    }
  }

  if (pair && !focusedSide && planet) {
    if (pair[0]?.id === planet.id) focusedSide = 'left';
    else if (pair[1]?.id === planet.id) focusedSide = 'right';
  }

  return {
    isSupported: true,
    needsClarification: false,
    intent,
    planet,
    portal,
    dimension,
    work,
    systemEntity,
    comparisonPair: pair,
    focusedSide,
    topRecordIds: results.map((r) => r.record.id),
  };
}

function attachEntityConnections(retrieval, activeAnchor, limit) {
  if (!activeAnchor || retrieval.intent !== INTENTS.RELATIONSHIP || !retrieval.isSupported) {
    return retrieval;
  }
  const targetId = activeAnchor.planetId || activeAnchor.id;
  if (!targetId) return retrieval;

  const { records } = getKnowledgeRegistry();
  const matchedConnections = records
    .filter((r) => r.kind === 'connection' && (r.entityId === targetId || r.relatedEntities?.includes(targetId)))
    .sort((a, b) => Number(b.entityId === targetId) - Number(a.entityId === targetId))
    .map((record) => ({
      record,
      score: record.entityId === targetId ? 38.5 : 32.0,
      exactTokenHits: 1,
      nonGenericHits: 1,
      fromContextConnection: true,
    }));

  if (matchedConnections.length === 0) return retrieval;

  const seen = new Set(matchedConnections.map((m) => m.record.id));
  const merged = [...matchedConnections, ...(retrieval.results || []).filter((r) => !seen.has(r.record.id))].slice(0, limit);
  return { ...retrieval, results: merged };
}

export function handleConversationTurn(rawInput, { contextManager = getDefaultContextManager(), limit = 5 } = {}) {
  const previousAnchor = contextManager.getActiveAnchor();
  const resolution = resolveWithContext(rawInput, contextManager);
  const previousSnapshot = contextManager.getSnapshot();

  // Handle social & conversational exchanges directly without altering active context
  if (resolution.resolutionType === 'conversational') {
    const retrieval = retrieveKnowledge(rawInput, { limit });
    const nextContext = contextManager.recordTurn({
      rawQuery: rawInput,
      resolvedQuery: rawInput,
      intent: INTENTS.CONVERSATIONAL,
      isSupported: true,
      needsClarification: false,
      resolutionType: 'conversational',
    });
    return {
      rawQuery: rawInput,
      resolvedQuery: rawInput,
      resolution,
      retrieval,
      resolvedNavigationTarget: null,
      freshResults: [],
      context: nextContext,
    };
  }

  if (resolution.isPortalsInteraction) {
    const portalRecs = getKnowledgeRegistry().records.filter((r) => r.kind === 'portal').map((record) => ({ record, score: 40 }));
    const retrieval = { intent: INTENTS.GENERAL_INFO, isPortalsInteraction: true, entities: classifyIntent(rawInput).entities, navTargets: [], isSupported: true, confidence: 1, results: portalRecs, comparisonGroups: null };
    const nextContext = contextManager.recordTurn({ rawQuery: rawInput, resolvedQuery: resolution.resolvedQuery, intent: retrieval.intent, isSupported: true, needsClarification: false, resolutionType: resolution.resolutionType, systemEntity: { id: 'portals', label: 'External Portals', kind: 'system' } });
    return { rawQuery: rawInput, resolvedQuery: resolution.resolvedQuery, resolution, retrieval, resolvedNavigationTarget: null, freshResults: portalRecs, context: nextContext };
  }

  // Handle missing or blocked context explicitly without touching Phase 2 state rules
  if (resolution.resolutionType === 'out-of-scope-followup-blocked' || resolution.resolutionType === 'missing-context') {
    const retrieval = {
      intent: INTENTS.AMBIGUOUS,
      entities: classifyIntent(rawInput).entities,
      navTargets: [],
      isSupported: true,
      needsClarification: true,
      confidence: 0.35,
      results: [],
      comparisonGroups: null,
      reason: resolution.resolutionType,
    };

    const nextContext = contextManager.recordTurn({
      rawQuery: rawInput,
      resolvedQuery: rawInput,
      intent: retrieval.intent,
      isSupported: false,
      needsClarification: true,
      resolutionType: resolution.resolutionType,
    });

    return {
      rawQuery: rawInput,
      resolvedQuery: rawInput,
      resolution,
      retrieval,
      resolvedNavigationTarget: null,
      freshResults: [],
      context: nextContext,
    };
  }

  const retrievalLimit = resolution.isExpansion ? Math.max(limit * 3, 12) : limit;
  const rawRetrieval = retrieveKnowledge(resolution.resolvedQuery, { limit: retrievalLimit });
  const retrieval = attachEntityConnections(rawRetrieval, previousAnchor, limit);

  // Identify unseen records on expansion follow-ups so Phase 4 can vary follow-up responses
  const seenIds = new Set(previousSnapshot.lastRecordIds || []);
  const freshResults = resolution.isExpansion
    ? retrieval.results.filter((item) => !seenIds.has(item.record.id)).slice(0, limit)
    : retrieval.results;
  if (resolution.isExpansion) {
    retrieval.results = retrieval.results.slice(0, limit);
  }

  const updates = extractContextUpdatesFromRetrieval(retrieval, resolution, rawInput);
  const nextContext = contextManager.recordTurn({
    rawQuery: rawInput,
    resolvedQuery: resolution.resolvedQuery,
    resolutionType: resolution.resolutionType,
    ...updates,
  });

  // In Phase 3, compute resolvedNavigationTarget metadata only (no flight/routing execution)
  const resolvedNavigationTarget =
    retrieval.intent === INTENTS.NAVIGATION && retrieval.navTargets?.length === 1
      ? retrieval.navTargets[0]
      : null;

  return {
    rawQuery: rawInput,
    resolvedQuery: resolution.resolvedQuery,
    resolution,
    retrieval,
    resolvedNavigationTarget,
    freshResults,
    context: nextContext,
  };
}

export function resetConversationSession(contextManager = getDefaultContextManager()) {
  return contextManager.clear();
}
