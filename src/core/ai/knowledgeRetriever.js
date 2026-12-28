import { classifyIntent, INTENTS } from './intentRouter';
import { getKnowledgeRegistry } from './knowledgeRegistry';

export const CONFIDENCE_THRESHOLD = 4.5;

const GENERIC_QUERY_TOKENS = new Set(['sokkaverse', 'know', 'something', 'anything', 'covered', 'tell', 'show', 'explain', 'world', 'planet']);

let cachedIdfMap = null;
function getIdfMap() {
  if (cachedIdfMap) return cachedIdfMap;
  const { records } = getKnowledgeRegistry();
  const totalDocs = Math.max(1, records.length);
  const df = new Map();

  for (const record of records) {
    for (const tok of record.tokenSet) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
  }

  cachedIdfMap = new Map();
  for (const [tok, freq] of df.entries()) {
    const idf = Math.log(1 + (totalDocs - freq + 0.5) / (freq + 0.5));
    cachedIdfMap.set(tok, Math.max(0.6, idf));
  }
  return cachedIdfMap;
}

function scoreRecord(record, queryInfo, entities, intent) {
  const idfMap = getIdfMap();
  const { correctedTokens, expandedTokens } = queryInfo;
  const aliasSet = new Set(record.aliases || []);
  const titleLower = record.title.toLowerCase();

  let score = 0;
  let exactTokenHits = 0;
  let nonGenericHits = 0;

  for (const tok of correctedTokens) {
    const idf = idfMap.get(tok) || 1.2;
    let tokenMatched = false;

    if (aliasSet.has(tok)) {
      score += 4.2 * idf;
      tokenMatched = true;
    } else if ((record.aliases || []).some((a) => a.split(/[^a-z0-9-]+/).includes(tok))) {
      score += 2.6 * idf;
      tokenMatched = true;
    }

    if (new RegExp(`\\b${tok}\\b`, 'i').test(titleLower)) {
      score += 3.5 * idf;
      tokenMatched = true;
    }

    if (record.tokenSet.has(tok)) {
      score += 1.8 * idf;
      tokenMatched = true;
    }

    if (tokenMatched) {
      exactTokenHits += 1;
      if (!GENERIC_QUERY_TOKENS.has(tok)) nonGenericHits += 1;
    }
  }

  for (const tok of expandedTokens) {
    if (correctedTokens.includes(tok)) continue;
    const idf = Math.min(2.2, idfMap.get(tok) || 1.0);
    if (aliasSet.has(tok)) score += 1.4 * idf;
    else if (record.tokenSet.has(tok)) score += 0.65 * idf;
  }

  // Entity match alignment
  const entityIds = new Set([...entities.planetEntities, ...entities.portalEntities, ...entities.systemEntities]);
  if (entityIds.has(record.entityId)) {
    score += 6.5;
  } else if (record.relatedEntities?.some((rel) => entityIds.has(rel))) {
    score += 2.4;
  }

  // Intent-sensitive kind weighting
  if (intent === INTENTS.PROJECT_DISCOVERY) {
    if (record.kind === 'project') score += 14.0;
    else if (record.kind === 'case-study') score += 13.0;
    else if (record.kind === 'dimension' && /innovation|workshop|experiment|production/i.test(record.title)) score += 1.5;
    else if (record.kind === 'planet-overview' && record.entityId === 'lab') score += 1.0;
  } else if (intent === INTENTS.PLANET_INFO && record.kind === 'planet-overview') {
    score += 4.5;
  } else if (intent === INTENTS.DIRECTORY_GUIDE) {
    if (record.kind === 'universe-overview' || record.kind === 'planet-overview' || record.kind === 'portal') score += 7.5;
    else if (record.kind === 'supporting-asset' || record.kind === 'connection') score *= 0.25;
  } else if (intent === INTENTS.RELATIONSHIP && record.kind === 'connection') {
    score += 9.5;
  } else if (intent === INTENTS.NAVIGATION && (record.kind === 'planet-overview' || record.kind === 'portal')) {
    score += 8.0;
  } else if (intent === INTENTS.GENERAL_INFO && (record.kind === 'universe-overview' || record.kind === 'creator-identity')) {
    if (entities.systemEntities.length > 0 && entities.planetEntities.length === 0) score += 3.5;
  }

  // Penalize unavailable notice unless unavailability/contact privacy was specifically asked
  if (record.kind === 'unavailable-boundary' && !correctedTokens.some((t) => ['email', 'phone', 'contact', 'private', 'script', 'scripts'].includes(t))) {
    score *= 0.25;
  }

  return {
    record,
    score: Number(score.toFixed(2)),
    exactTokenHits,
    nonGenericHits,
  };
}

export function retrieveKnowledge(rawInput, { limit = 5 } = {}) {
  const classification = classifyIntent(rawInput);
  const { intent, entities, queryInfo } = classification;
  const { records, planetsById, portalsById } = getKnowledgeRegistry();

  if (intent === INTENTS.CONVERSATIONAL) {
    return {
      intent,
      conversationalKind: classification.conversationalKind || 'greeting',
      entities,
      queryInfo,
      isSupported: true,
      confidence: 1,
      results: [],
      comparisonGroups: null,
    };
  }

  if (classification.isPortalsOverview) {
    const portalRecords = records.filter((r) => r.kind === 'portal').map((record) => ({
      record,
      score: 40,
      exactTokenHits: 2,
      nonGenericHits: 2,
    }));
    return {
      intent: INTENTS.GENERAL_INFO,
      isPortalsOverview: true,
      entities,
      queryInfo,
      isSupported: true,
      confidence: 1,
      results: portalRecords,
      comparisonGroups: null,
    };
  }

  if (intent === INTENTS.OUT_OF_SCOPE) {
    return {
      intent,
      entities,
      queryInfo,
      isSupported: false,
      confidence: 0,
      results: [],
      comparisonGroups: null,
      reason: classification.reason || 'out-of-scope',
    };
  }

  // Multi-planet / comparison / ambiguous queries get structured balanced retrieval
  if (intent === INTENTS.AMBIGUOUS) {
    const scored = records
      .map((r) => scoreRecord(r, queryInfo, entities, intent))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    return {
      intent: INTENTS.AMBIGUOUS,
      entities,
      queryInfo,
      isSupported: true,
      confidence: 0.4,
      needsClarification: true,
      results: scored,
      comparisonGroups: null,
      reason: classification.reason || 'ambiguous',
    };
  }

  // Balanced dual-entity retrieval for comparisons & multi-planet briefings across worlds
  if ((intent === INTENTS.COMPARISON || intent === INTENTS.PLANET_INFO) && entities.planetEntities.length >= 2) {
    const groups = entities.planetEntities.map((pid) => {
      const planet = planetsById.get(pid);
      const scoped = records
        .filter((r) => r.entityId === pid)
        .map((r) => scoreRecord(r, queryInfo, { ...entities, planetEntities: [pid] }, INTENTS.PLANET_INFO))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      return { entityId: pid, label: planet?.label || pid, hits: scoped };
    });

    return {
      intent,
      entities,
      queryInfo,
      isSupported: true,
      confidence: 0.92,
      results: groups.flatMap((g) => g.hits).slice(0, limit),
      comparisonGroups: groups,
    };
  }

  const scored = records
    .map((r) => scoreRecord(r, queryInfo, entities, intent))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const top = scored[0] || null;
  const hasExplicitEntity = entities.planetEntities.length > 0 || entities.portalEntities.length > 0 || entities.systemEntities.length > 0;
  const contentTokCount = queryInfo.correctedTokens.length;
  const queryCoverage = contentTokCount > 0 && top ? top.exactTokenHits / contentTokCount : 0;
  const hasRealSubstanceMatch = Boolean(top && (hasExplicitEntity || top.nonGenericHits >= 1));

  // General discovery requests ("What can I find here?", "Show me around.") always resolve to universe overview
  if (intent === INTENTS.DIRECTORY_GUIDE && (!top || top.score < CONFIDENCE_THRESHOLD || (!hasExplicitEntity && top.exactTokenHits === 0))) {
    const overviewRecords = records
      .filter((r) => r.kind === 'universe-overview' || r.kind === 'planet-overview')
      .slice(0, limit)
      .map((record) => ({ record, score: 12, exactTokenHits: 1, nonGenericHits: 1 }));
    return {
      intent: INTENTS.DIRECTORY_GUIDE,
      entities,
      navTargets: [],
      queryInfo,
      isSupported: true,
      confidence: 0.9,
      results: overviewRecords,
      comparisonGroups: null,
    };
  }

  // Strict confidence & coverage gate rejects unrelated / non-Sokkaverse queries
  if (
    !top ||
    top.score < CONFIDENCE_THRESHOLD ||
    (!hasExplicitEntity && top.exactTokenHits === 0) ||
    (!hasExplicitEntity && intent !== INTENTS.DIRECTORY_GUIDE && contentTokCount >= 3 && queryCoverage < 0.4) ||
    !hasRealSubstanceMatch
  ) {
    return {
      intent: INTENTS.OUT_OF_SCOPE,
      entities,
      queryInfo,
      isSupported: false,
      confidence: Number(((top?.score || 0) / 15).toFixed(2)),
      results: [],
      comparisonGroups: null,
      reason: 'below-confidence-threshold',
    };
  }

  // Flag multi-destination ambiguity (e.g. "portfolio" matches Design Studio + Starks Website)
  let resolvedIntent = intent;
  if (entities.portalEntities.includes('portal-website') && entities.planetEntities.includes('design') && /portfolio/i.test(rawInput)) {
    resolvedIntent = INTENTS.DIRECTORY_GUIDE;
  }

  // For multi-planet / relationship queries, ensure diversity across entities in top results
  const finalResults = [];
  const perEntityCount = new Map();
  for (const item of scored) {
    const count = perEntityCount.get(item.record.entityId) || 0;
    if (resolvedIntent === INTENTS.RELATIONSHIP && count >= 2) continue;
    if (resolvedIntent === INTENTS.PROJECT_DISCOVERY && item.record.kind === 'supporting-asset' && entities.planetEntities.length === 0) {
      continue;
    }
    finalResults.push(item);
    perEntityCount.set(item.record.entityId, count + 1);
    if (finalResults.length >= limit) break;
  }

  const normalizedConfidence = Number(Math.min(1, top.score / 22).toFixed(2));
  const navTargets = [
    ...entities.planetEntities.map((id) => ({ id, kind: 'planet', label: planetsById.get(id)?.label })),
    ...entities.portalEntities.map((id) => ({ id, kind: 'portal', label: portalsById.get(id)?.label })),
  ];

  return {
    intent: resolvedIntent,
    entities,
    navTargets,
    queryInfo,
    isSupported: true,
    confidence: normalizedConfidence,
    results: finalResults,
    comparisonGroups: null,
  };
}
