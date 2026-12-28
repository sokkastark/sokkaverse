import {
  adaptCrossPlanetConnections,
  adaptExternalPortalModules,
  adaptPlanetModules,
} from './knowledgeAdapters';
import { expandQueryTokens, tokenizeNormalized } from './knowledgeAliases';

let cachedRegistry = null;

function buildSearchCorpus(parts) {
  const joined = parts.filter(Boolean).join(' ');
  const tokens = tokenizeNormalized(joined);
  return {
    tokenSet: new Set(tokens),
    normalizedText: joined.toLowerCase(),
  };
}

function buildCoreSystemRecords(planets, portals) {
  const planetList = planets.map((p) => `${p.label} (${p.sectorCode})`).join(', ');
  const portalList = portals.map((p) => `${p.label} (${p.sectorCode})`).join(', ');

  return [
    {
      id: 'universe-overview',
      kind: 'universe-overview',
      entityId: 'universe',
      entityLabel: 'Sokkaverse',
      route: '/',
      sectorCode: 'CORE // SV-01',
      factType: 'verified',
      sourceModule: 'src/data/planets.js + src/data/externalPortals.js',
      title: 'What is Sokkaverse?',
      summary: `Sokkaverse is an interactive spacecraft portfolio universe piloted aboard the SV-01 Sokka Explorer across five worlds (${planetList}) and two external gateways (${portalList}).`,
      details:
        'Visitors can explore in real-time 3D Mode (v2.0) or pixel-art 2D Mode (v1.0), target destinations for SV-01 orbital transit, inspect First Contact briefings, or navigate directly using Sokka-AI.',
      aliases: ['sokkaverse', 'universe', 'galaxy', 'sv-01', 'sokka explorer', '2d', '3d', 'navigation', 'guide', 'planets', 'explore'],
      relatedEntities: planets.map((p) => p.id),
    },
    {
      id: 'creator-identity',
      kind: 'creator-identity',
      entityId: 'creator',
      entityLabel: 'Sokkanathan (Sokka Stark)',
      route: '/',
      sectorCode: 'CREATOR // STARK',
      factType: 'verified',
      sourceModule: 'src/core/ai/aiEngine.js + planet modules + externalPortals.js',
      title: 'About Sokkanathan (Sokka Stark)',
      summary:
        'Sokkanathan, known as Sokka Stark, is a multidisciplinary designer, builder, researcher, and filmmaker combining visual design, frontend & AI engineering, anthropology, and cinema.',
      details:
        'His documented work spans Design Studio (design & product systems), Cinematic Mind (film & storytelling), Soul & Logic (philosophy & human nature), Learner Terminal (IGNOU BSc Anthropology, React/Next.js, HL7/Mirth Connect, HCI), and Sokka Lab (Rwive, Fluxa, Zhero, SkyCafe, ZenRide, AI & hardware experiments).',
      aliases: ['sokka', 'sokkanathan', 'sokka stark', 'stark', 'creator', 'skills', 'background', 'career', 'vision', 'goals', 'about', 'founder', 'who'],
      relatedEntities: ['design', 'film', 'soul', 'code', 'lab', 'portal-website', 'portal-linkedin'],
    },
    {
      id: 'unavailable-private-contact',
      kind: 'unavailable-boundary',
      entityId: 'universe',
      entityLabel: 'Private / Unavailable Information',
      route: '/',
      sectorCode: 'ACCESS // NOTICE',
      factType: 'unavailable',
      sourceModule: 'src/data/externalPortals.js + FirstContact content boundaries',
      title: 'Unavailable Personal Contacts & Sealed Planetary Content',
      summary:
        'Direct private email addresses, phone numbers, unreleased film scripts/story ideas, and post-visa internal planet rooms are not published inside Sokkaverse.',
      details:
        'To connect externally, Sokkaverse provides Starks Website (sokka.aura360studio.com) and LinkedIn Network (linkedin.com/in/sokkastark/). Deeper planet interiors remain gated behind First Contact Planetary Visa clearance.',
      aliases: ['email', 'phone', 'contact', 'hire', 'salary', 'private', 'script', 'scripts', 'pitch', 'story idea'],
      relatedEntities: ['portal-website', 'portal-linkedin'],
    },
  ];
}

function buildKnowledgeRecords() {
  const planets = adaptPlanetModules();
  const portals = adaptExternalPortalModules();
  const connections = adaptCrossPlanetConnections();
  const records = [...buildCoreSystemRecords(planets, portals)];

  for (const planet of planets) {
    records.push({
      id: `planet-${planet.id}`,
      kind: 'planet-overview',
      entityId: planet.id,
      entityLabel: planet.label,
      route: planet.route,
      sectorCode: planet.sectorCode,
      factType: 'verified',
      sourceModule: planet.sourceModule,
      title: `${planet.label} — ${planet.tagline}`,
      summary: `${planet.label} (${planet.sectorCode}): ${planet.description}`,
      details: [...planet.transmission, ...planet.intro].join(' '),
      restrictionNote: planet.accessRestriction,
      aliases: planet.aliases,
      relatedEntities: [planet.id],
    });

    for (const dim of planet.dimensions) {
      records.push({
        id: `dim-${planet.id}-${dim.id}`,
        kind: 'dimension',
        entityId: planet.id,
        entityLabel: planet.label,
        dimensionId: dim.id,
        route: planet.route,
        sectorCode: planet.sectorCode,
        factType: 'verified',
        sourceModule: planet.sourceModule,
        title: `${dim.title} (${planet.label})`,
        summary: `${dim.title} — ${dim.subtitle}: ${dim.description}`,
        details: `${planet.label} dimension ${dim.code}: ${dim.description}`,
        aliases: [...planet.aliases, dim.title.toLowerCase(), dim.subtitle.toLowerCase()],
        relatedEntities: [planet.id],
      });
    }

    for (const work of planet.namedWork) {
      const workKind = work.workKind || 'project';
      const workTypeLabel =
        workKind === 'academic-work'
          ? 'Academic Work'
          : workKind === 'learning-track'
          ? 'Learning Track'
          : workKind === 'case-study'
          ? 'Design Case Study & UI Work'
          : workKind === 'supporting-asset'
          ? 'Supporting Design / Leadership Asset'
          : 'Experimental Project';
      records.push({
        id: `work-${planet.id}-${work.id}`,
        kind: workKind,
        workKind,
        entityId: planet.id,
        entityLabel: planet.label,
        route: planet.route,
        sectorCode: planet.sectorCode,
        factType: 'verified',
        sourceModule: planet.sourceModule,
        title: work.title,
        summary: `${workTypeLabel} in ${planet.label} (${work.category}): ${work.title}.`,
        details: `Cataloged in ${planet.label} (${planet.sectorCode}) as ${workTypeLabel}.`,
        aliases: [...planet.aliases, work.title.toLowerCase(), work.category, workKind.replace('-', ' ')],
        relatedEntities: [planet.id],
      });
    }

    if (planet.lifecycle.length > 0) {
      records.push({
        id: `lifecycle-${planet.id}`,
        kind: 'lifecycle',
        entityId: planet.id,
        entityLabel: planet.label,
        route: planet.route,
        sectorCode: planet.sectorCode,
        factType: 'verified',
        sourceModule: planet.sourceModule,
        title: `${planet.label} Experiment Lifecycle`,
        summary: planet.lifecycle.map((s) => `${s.stage} (${s.description})`).join(' -> '),
        details: `Standard progression followed in ${planet.label}.`,
        aliases: [...planet.aliases, 'lifecycle', 'stages', 'process', 'concept', 'prototype', 'released'],
        relatedEntities: [planet.id],
      });
    }
  }

  for (const portal of portals) {
    records.push({
      id: `portal-${portal.id}`,
      kind: 'portal',
      entityId: portal.id,
      entityLabel: portal.label,
      externalUrl: portal.externalUrl,
      destinationHost: portal.destinationHost,
      sectorCode: portal.sectorCode,
      factType: 'verified',
      sourceModule: portal.sourceModule,
      title: `${portal.label} — External Gateway`,
      summary: `${portal.label} (${portal.sectorCode}) connects outside Sokkaverse to ${portal.destinationHost}: ${portal.tagline}.`,
      details: portal.description,
      aliases: portal.aliases,
      relatedEntities: [portal.id],
    });
  }

  for (const conn of connections) {
    records.push({ ...conn, kind: 'connection', entityId: conn.relatedEntities[0], entityLabel: 'Cross-Planet Link' });
  }

  return records.map((rec) => {
    const corpus = buildSearchCorpus([
      rec.title,
      rec.entityLabel,
      rec.summary,
      rec.details,
      ...(rec.aliases || []),
    ]);
    return { ...rec, ...corpus };
  });
}

export function getKnowledgeRegistry() {
  if (cachedRegistry) return cachedRegistry;

  const planets = adaptPlanetModules();
  const portals = adaptExternalPortalModules();
  const records = buildKnowledgeRecords();
  const recordsById = new Map(records.map((r) => [r.id, r]));
  const planetsById = new Map(planets.map((p) => [p.id, p]));
  const portalsById = new Map(portals.map((p) => [p.id, p]));

  const allWorks = planets.flatMap((p) => p.namedWork);
  cachedRegistry = {
    planets,
    portals,
    records,
    recordsById,
    planetsById,
    portalsById,
    stats: {
      planetCount: planets.length,
      dimensionCount: planets.reduce((sum, p) => sum + p.dimensions.length, 0),
      projectCount: allWorks.filter((w) => w.workKind === 'project').length,
      caseStudyCount: allWorks.filter((w) => w.workKind === 'case-study').length,
      learningTrackCount: allWorks.filter((w) => w.workKind === 'learning-track').length,
      academicWorkCount: allWorks.filter((w) => w.workKind === 'academic-work').length,
      supportingAssetCount: allWorks.filter((w) => w.workKind === 'supporting-asset').length,
      portalCount: portals.length,
      connectionCount: records.filter((r) => r.kind === 'connection').length,
      totalRecords: records.length,
    },
  };
  return cachedRegistry;
}

export function getPlanetProfile(planetId) {
  const { planetsById, records } = getKnowledgeRegistry();
  const planet = planetsById.get(planetId);
  if (!planet) return null;
  return {
    ...planet,
    records: records.filter((r) => r.entityId === planetId || r.relatedEntities?.includes(planetId)),
  };
}

export function getPortalProfile(portalId) {
  return getKnowledgeRegistry().portalsById.get(portalId) || null;
}

export function findCandidateRecords(query, { limit = 5, entityId = null, kinds = null } = {}) {
  const { records } = getKnowledgeRegistry();
  const rawTokens = tokenizeNormalized(query);
  if (rawTokens.length === 0) return [];
  const expanded = expandQueryTokens(rawTokens);

  const scored = [];
  for (const record of records) {
    if (entityId && record.entityId !== entityId && !record.relatedEntities?.includes(entityId)) continue;
    if (kinds && !kinds.includes(record.kind)) continue;

    let score = 0;
    const aliasText = (record.aliases || []).join(' ');
    const titleLower = record.title.toLowerCase();

    for (const tok of rawTokens) {
      if (record.aliases?.includes(tok)) score += 6.0;
      else if (aliasText.includes(tok)) score += 3.2;
      if (titleLower.includes(tok)) score += 4.0;
      if (record.tokenSet.has(tok)) score += 2.0;
    }

    for (const tok of expanded) {
      if (rawTokens.includes(tok)) continue;
      if (record.aliases?.includes(tok)) score += 2.2;
      else if (record.tokenSet.has(tok)) score += 0.9;
    }

    if (score > 0) {
      scored.push({ record, score: Number(score.toFixed(2)) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

export function resetKnowledgeRegistryCache() {
  cachedRegistry = null;
}
