import { composeConversationalResponse } from './conversationalReplies';
import { INTENTS } from './intentRouter';
import { getKnowledgeRegistry, getPlanetProfile, getPortalProfile } from './knowledgeRegistry';

function cleanDimensionTitle(title = '') {
  return title.replace(/\s*\([^)]+\)\s*$/, '').trim();
}

function joinNatural(items) {
  if (!items || items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function stripLeadingSentence(text = '') {
  return text.trim().replace(/\s+/g, ' ');
}

function formatPlanetCoreSummary(planet, { dropPeriod = false } = {}) {
  const rawDesc = (planet.description || '').trim();
  const dashIdx = rawDesc.indexOf('—');
  const tail = dashIdx >= 0 ? rawDesc.slice(dashIdx + 1).trim() : rawDesc;
  const detailTail = dropPeriod ? tail.replace(/\.$/, '') : tail;
  const theme = (planet.tagline || '').toLowerCase();
  return `${planet.label} focuses on ${theme} — ${detailTail}`;
}

function composeOutOfScopeResponse(rawQuery, reason) {
  const { portals } = getKnowledgeRegistry();
  const asksContact = /\b(email|phone|number|hire|contact|whatsapp|dm|address|salary)\b/i.test(rawQuery);
  if (asksContact) {
    const gatewayList = portals.map((p) => `${p.label} (${p.destinationHost})`).join(' or ');
    return `Private contact details aren't published inside Sokkaverse, so I can't share a direct email or phone number. If you'd like to connect externally, ask me to open ${gatewayList}.`;
  }
  if (reason === 'explicit-out-of-scope-phrase') {
    return "I specialize strictly in Sokkaverse — Sokka's worlds, work, and creative journey — so I don't draw from external web sources or general knowledge outside this universe.";
  }
  return "I specialize in Sokkaverse — Sokka Stark's worlds, projects, and creative journey — so I can't answer external general-knowledge questions like that. Ask me about any of the planets, Sokka Lab's experiments, or where you'd like to explore next.";
}

function composeAmbiguousResponse(turnResult) {
  const { resolution, retrieval } = turnResult;
  const reason = resolution?.resolutionType || retrieval?.reason;

  if (reason === 'out-of-scope-followup-blocked') {
    return 'Since our last exchange stepped outside Sokkaverse, let me know which world, project, or gateway you would like to focus on next.';
  }
  if (reason === 'missing-context') {
    return 'We haven’t locked onto a world or topic yet. Ask me about Sokkaverse, any of the five worlds, or Sokka Lab’s experiments to get started.';
  }

  const hits = retrieval?.results || [];
  if (hits.length > 0) {
    const planets = [...new Set(hits.map((h) => h.record.entityLabel).filter(Boolean))].slice(0, 3);
    return `That spans a few places here — ${joinNatural(planets)}. Tell me which direction you want to explore, or say "Open <planet>" to initiate flight.`;
  }
  return 'Could you share a little more about what you want to explore—a world, a project, or an external gateway?';
}

function composeAllPlanetsOverview() {
  const { planets } = getKnowledgeRegistry();
  const summaries = planets.map((p) => formatPlanetCoreSummary(p));
  return `Five worlds orbit Sokkaverse aboard the SV-01 Sokka Explorer:\n• ${summaries.join('\n• ')}\nAsk about any world's themes, projects, or connections—or tell me which one you want to fly to.`;
}

function composeDirectoryGuideResponse(turnResult) {
  const { rawQuery, retrieval } = turnResult;
  const entities = retrieval?.entities || {};
  const hasPortfolioAmbiguity =
    entities.portalEntities?.includes('portal-website') &&
    entities.planetEntities?.includes('design') &&
    /portfolio/i.test(rawQuery);

  if (hasPortfolioAmbiguity) {
    const website = getPortalProfile('portal-website');
    const design = getPlanetProfile('design');
    return `You can explore Sokka's portfolio in two ways: ${design.label} inside the galaxy showcases design systems and case studies, while ${website.label} (${website.destinationHost}) opens his external flagship site. Say "Open Starks Website" or "Open Design Studio" when you're ready to launch.`;
  }

  return composeAllPlanetsOverview();
}

function composeNavigationResponse(turnResult) {
  const { resolvedNavigationTarget, retrieval } = turnResult;
  const navTargets = retrieval?.navTargets || [];

  if (navTargets.length > 1) {
    const choices = navTargets.map((t) => t.label || t.id);
    return `I found more than one destination matching that request: ${joinNatural(choices)}. Which one should we set course for?`;
  }

  const target = resolvedNavigationTarget || navTargets[0];
  if (!target) {
    return 'Tell me which world or external gateway you want to visit and I will lock SV-01 coordinates.';
  }

  if (target.kind === 'portal') {
    const portal = getPortalProfile(target.id);
    return `Plot set for ${portal.label}. Locking SV-01 onto External Gateway ${portal.sectorCode} — ${portal.destinationHost} will open in a new tab as we arrive.`;
  }

  const planet = getPlanetProfile(target.id);
  return `Preparing your journey to ${planet.label}. Locking SV-01 coordinates for ${planet.tagline.toLowerCase()} and initiating launch sequence.`;
}

function composeComparisonResponse(turnResult) {
  const { retrieval } = turnResult;
  const groups = retrieval?.comparisonGroups;
  const { records } = getKnowledgeRegistry();

  if (!groups || groups.length < 2) {
    return 'Let me know which two Sokkaverse worlds you want to contrast — for instance, Soul & Logic and Learner Terminal.';
  }

  const [firstPlanet, secondPlanet] = groups.slice(0, 2).map((g) => getPlanetProfile(g.entityId));
  if (!firstPlanet || !secondPlanet) {
    return 'Those two sectors bring distinct perspectives inside Sokkaverse. Ask about either one individually for full details.';
  }

  const dimsA = joinNatural(firstPlanet.dimensions.map((d) => d.title).slice(0, 4));
  const dimsB = joinNatural(secondPlanet.dimensions.map((d) => d.title).slice(0, 4));
  const workB = secondPlanet.namedWork.filter((w) => w.workKind !== 'supporting-asset').map((w) => w.title);
  const workNote = workB.length > 0 ? ` It also documents ${joinNatural(workB)}.` : '';

  const ids = [firstPlanet.id, secondPlanet.id];
  const sharedConn = records.find(
    (r) => r.kind === 'connection' && ids.every((id) => r.entityId === id || r.relatedEntities?.includes(id))
  );
  const bridgeNote = sharedConn
    ? `\nInferred connection across worlds: ${sharedConn.summary}`
    : '';

  return `While ${formatPlanetCoreSummary(firstPlanet, { dropPeriod: true })} (exploring ${dimsA}), ${formatPlanetCoreSummary(secondPlanet, { dropPeriod: true })} (spanning ${dimsB}).${workNote}${bridgeNote}`;
}

function composeRelationshipResponse(turnResult) {
  const { retrieval } = turnResult;
  const results = retrieval?.results || [];
  const connHits = results.filter((r) => r.record.kind === 'connection');
  const verifiedHits = results.filter((r) => r.record.kind !== 'connection' && r.record.factType === 'verified');

  const lines = [];
  if (connHits.length > 0) {
    const primaryConn = connHits[0].record;
    lines.push(
      `Here is how those threads connect (inferred across modules — ${primaryConn.title}): ${primaryConn.summary} ${primaryConn.details || ''}`.trim()
    );
    if (connHits[1]) {
      lines.push(`Another bridge: ${connHits[1].record.title} — ${connHits[1].record.summary}`);
    }
  }

  if (verifiedHits.length > 0) {
    const anchor = verifiedHits[0].record;
    lines.push(`Verified module anchor (${anchor.entityLabel}): ${stripLeadingSentence(anchor.summary)}`);
  }

  if (lines.length === 0) {
    return 'I couldn’t trace a strong connection there yet. Try naming two worlds or themes such as anthropology and UX research.';
  }
  return lines.join('\n');
}

function composeProjectDiscoveryResponse(turnResult) {
  const { rawQuery, resolvedQuery, retrieval } = turnResult;
  const planetId = retrieval?.entities?.planetEntities?.[0] || retrieval?.results?.[0]?.record?.entityId;
  const planet = planetId ? getPlanetProfile(planetId) : null;
  const results = retrieval?.results || [];

  const projects = results.filter((r) => r.record.workKind === 'project').map((r) => r.record);
  const caseStudies = results.filter((r) => r.record.workKind === 'case-study').map((r) => r.record);
  const tracks = results.filter((r) => r.record.workKind === 'learning-track').map((r) => r.record);
  const academic = results.filter((r) => r.record.workKind === 'academic-work').map((r) => r.record);
  const assets = results.filter((r) => r.record.workKind === 'supporting-asset').map((r) => r.record);

  if (planet?.id === 'lab' || projects.length > 0) {
    const lab = planet || getPlanetProfile('lab');
    const labProjects = lab.namedWork.filter((w) => w.workKind === 'project').map((w) => w.title);
    const divisions = lab.dimensions.map((d) => d.title);
    return `In Sokka Lab's Digital Innovations division, five product experiments are documented: ${joinNatural(labProjects)}. Work there moves across ${joinNatural(divisions)} following a five-stage lifecycle (Concept -> Experiment -> Prototype -> Development -> Released), with hands-on prototypes sealed behind First Contact Visa clearance.`;
  }

  if (planet?.id === 'design' || caseStudies.length > 0) {
    const design = planet || getPlanetProfile('design');
    const listedStudies = design.namedWork.filter((w) => w.workKind === 'case-study').map((w) => w.title);
    const includeAssets = /\b(asset|assets|supporting|graphic|visual|files)\b/i.test(`${rawQuery} ${resolvedQuery}`);
    const assetTitles = design.namedWork.filter((w) => w.workKind === 'supporting-asset').map((w) => w.title);
    const assetLine = includeAssets && assetTitles.length > 0 ? ` Supporting workspace assets there include ${joinNatural(assetTitles)}.` : '';
    return `Inside Design Studio, the documented case-study files are ${joinNatural(listedStudies)}, complemented by work across The Gallery, The Workshop, and The Observatory.${assetLine} Full workshop builds remain gated behind Planetary Visa clearance.`;
  }

  if (planet?.id === 'code' || academic.length > 0 || tracks.length > 0) {
    const code = planet || getPlanetProfile('code');
    const acList = code.namedWork.filter((w) => w.workKind === 'academic-work').map((w) => w.title);
    const trackList = code.namedWork.filter((w) => w.workKind === 'learning-track').map((w) => w.title);
    return `Learner Terminal tracks study and engineering foundations rather than product prototypes — pairing academic research (${joinNatural(acList)}) with technical and UX tracks (${joinNatural(trackList)}).`;
  }

  if (planet) {
    const dimNames = planet.dimensions.map((d) => d.title);
    return `${planet.label} introduces its spaces (${joinNatural(dimNames)}) without listing public individual project names yet. ${planet.accessRestriction}`;
  }

  if (assets.length > 0) {
    return `Matching workspace files: ${joinNatural(assets.map((a) => a.title))}.`;
  }

  return 'Documented work spans Sokka Lab product experiments (Rwive, Fluxa, Zhero, SkyCafe, ZenRide) and Design Studio case studies (Kreedo and Practico). Which world would you like to inspect?';
}

function composeExpansionResponse(turnResult) {
  const { freshResults, context, retrieval } = turnResult;
  const activePlanet = context?.activePlanet ? getPlanetProfile(context.activePlanet.id) : null;
  const activePortal = context?.activePortal ? getPortalProfile(context.activePortal.id) : null;
  const unseen = freshResults || [];

  if (activePortal && unseen.length === 0) {
    return `${activePortal.label} (${activePortal.sectorCode}) links externally to ${activePortal.externalUrl} as "${activePortal.tagline}". Say "Open ${activePortal.label}" whenever you are ready for SV-01 transit.`;
  }

  if (unseen.length > 0) {
    const scopedUnseen = activePlanet
      ? unseen.filter((u) => u.record.entityId === activePlanet.id || u.record.relatedEntities?.includes(activePlanet.id))
      : unseen;
    const pool = scopedUnseen.length > 0 ? scopedUnseen : unseen;
    const highlights = pool.slice(0, 2).map((item) => {
      const r = item.record;
      const prefix = r.factType === 'inferred' ? `[Inferred Connection — ${r.title}]` : cleanDimensionTitle(r.title);
      return `${prefix}: ${stripLeadingSentence(r.summary)}`;
    });
    const scopeName = activePlanet?.label || activePortal?.label || context?.lastTopicLabel || 'this sector';
    const tail = activePlanet
      ? ` You can also ask about ${activePlanet.label}'s connections or tell me "Take me there."`
      : '';
    return `Going deeper into ${scopeName}:\n• ${highlights.join('\n• ')}${tail}`;
  }

  if (activePlanet) {
    return `You have already covered the primary First Contact briefing for ${activePlanet.label}. ${activePlanet.accessRestriction}`;
  }

  const fallbackTop = retrieval?.results?.[0]?.record;
  return fallbackTop
    ? `${fallbackTop.title}: ${fallbackTop.summary}`
    : 'That covers what is unlocked for this topic in the First Contact archive.';
}

function composePlanetOrWorkInfoResponse(turnResult) {
  const { resolution, retrieval } = turnResult;
  if (resolution?.isExpansion) {
    return composeExpansionResponse(turnResult);
  }

  if (retrieval?.comparisonGroups && retrieval.comparisonGroups.length >= 2) {
    const snippets = retrieval.comparisonGroups.map((group) => {
      const planet = getPlanetProfile(group.entityId);
      const topHit = group.hits?.[0]?.record;
      if (topHit?.kind === 'dimension') {
        return `${planet?.label || group.label} — ${cleanDimensionTitle(topHit.title)}: ${stripLeadingSentence(topHit.summary)}`;
      }
      return `${planet?.label || group.label} (${planet?.sectorCode || ''}): ${planet?.description || topHit?.summary || ''}`.trim();
    });
    return `Here is how those sectors relate to your query:\n• ${snippets.join('\n• ')}`;
  }

  const top = retrieval?.results?.[0]?.record;
  if (!top) {
    return 'Ask about any Sokkaverse planet, dimension, or project and I will brief you.';
  }

  // Focused response when user specifically asked about a project, case study, learning track, academic work, or single dimension
  if (['project', 'case-study', 'learning-track', 'academic-work'].includes(top.kind)) {
    const parent = getPlanetProfile(top.entityId);
    const parentName = parent?.label || top.entityLabel;
    const kindLabel =
      top.workKind === 'case-study'
        ? 'case study'
        : top.workKind === 'learning-track'
          ? 'learning track'
          : top.workKind === 'academic-work'
            ? 'academic research record'
            : 'experimental project';
    return `${top.title} is a documented ${kindLabel} in ${parentName}. ${top.summary} Further internal prototype specs and full breakdowns remain unlocked after Planetary Visa clearance.`;
  }

  if (top.kind === 'dimension') {
    const parent = getPlanetProfile(top.entityId);
    return `${top.summary} It is part of ${parent?.label || top.entityLabel} (${top.sectorCode}). Ask me how it connects across Sokkaverse or say "Take me there" to launch SV-01.`;
  }

  if (top.kind === 'portal') {
    const portal = getPortalProfile(top.entityId);
    return `${portal.label} (${portal.sectorCode}) is an External Dimensional Gateway: ${portal.description} Destination host: ${portal.destinationHost}. Say "Open ${portal.label}" to initiate transit.`;
  }

  // Full verified planet overview
  const planet = getPlanetProfile(top.entityId);
  if (planet) {
    const dimNames = planet.dimensions.map((d) => d.title);
    const narrative = planet.transmission?.[0] || '';
    const opener = formatPlanetCoreSummary(planet);
    const narrativeLine = narrative ? `\n${narrative}` : '';
    return `${opener}${narrativeLine}\nIts core spaces include ${joinNatural(dimNames)}.`;
  }

  return `${top.title}: ${top.summary}`;
}

function composeGeneralInfoResponse(turnResult) {
  const { rawQuery, retrieval } = turnResult;
  if (retrieval?.isPortalsOverview) {
    const { portals } = getKnowledgeRegistry();
    const website = portals.find((p) => p.id === 'portal-website');
    const linkedin = portals.find((p) => p.id === 'portal-linkedin');
    return `Those two circular gateways behind the SV-01 are External Portals — dimensional links that take you outside Sokkaverse:\n• ${website.label} (emerald ring) — opens ${website.destinationHost}, Sokka's personal website and digital presence.\n• ${linkedin.label} (cyan-blue ring) — opens ${linkedin.destinationHost}, Sokka's professional identity and network.\nSelect either circle directly in space to lock onto it and open its information card.`;
  }

  if (retrieval?.isPortalsInteraction) {
    return 'Rotate the camera to bring either portal into view and click it to lock on and open its information card. From there, click "INITIATE TRANSIT" to fly SV-01 into the gateway—the destination website opens in a new tab while Sokkaverse stays open here. You can also just tell me "Open Starks Website" or "Open LinkedIn."';
  }

  if (/\b(all (?:five |5 )?planets|five worlds|all worlds|what planets|which planets|find here|there to explore|show me around|what can you show|what else can you show|where should i start)\b/i.test(rawQuery)) {
    return composeAllPlanetsOverview();
  }

  const hits = retrieval?.results || [];
  const primary = hits[0]?.record;
  if (!primary) {
    return composeOutOfScopeResponse(rawQuery);
  }

  if (primary.kind === 'unavailable-boundary') {
    return `${primary.summary} ${primary.details}`;
  }

  if (primary.kind === 'universe-overview') {
    return (
      'Sokkaverse is an interactive creative universe where design, filmmaking, anthropology, technology, and experimentation come together.\n' +
      "You'll find five worlds here — Design Studio, Cinematic Mind, Soul & Logic, Learner Terminal, and Sokka Lab — alongside two external gateways (Starks Website and LinkedIn Network). You can explore them in pixel-art 2D or immersive 3D, with me guiding the journey aboard the SV-01 Sokka Explorer."
    );
  }

  if (primary.kind === 'creator-identity') {
    return (
      'Sokka Stark is the creative identity of Sokkanathan — a multidisciplinary designer, builder, researcher, and filmmaker exploring the intersection of people, technology, and storytelling.\n' +
      'His journey spans visual design systems, digital products, anthropology, filmmaking, and experimental AI and hardware, with each interest anchored inside its own Sokkaverse world.'
    );
  }

  return `${primary.summary}${primary.details ? ` ${primary.details}` : ''}`;
}

export function composeResponse(turnResult) {
  try {
    const { rawQuery, resolvedNavigationTarget, retrieval } = turnResult || {};
    const intent = retrieval?.intent;

    if (intent === INTENTS.CONVERSATIONAL) {
      return {
        message: composeConversationalResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (!retrieval?.isSupported || intent === INTENTS.OUT_OF_SCOPE) {
      return {
        message: composeOutOfScopeResponse(rawQuery, retrieval?.reason),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (intent === INTENTS.AMBIGUOUS || retrieval.needsClarification) {
      return {
        message: composeAmbiguousResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (intent === INTENTS.NAVIGATION) {
      const msg = composeNavigationResponse(turnResult);
      const navTarget = resolvedNavigationTarget || (retrieval.navTargets?.length === 1 ? retrieval.navTargets[0] : null);
      if (navTarget && (retrieval.navTargets?.length || 1) === 1) {
        const dest =
          navTarget.kind === 'portal'
            ? getPortalProfile(navTarget.id)
            : getPlanetProfile(navTarget.id);
        return {
          message: msg,
          action: 'navigate',
          target: dest?.route || dest?.externalUrl || null,
          navTarget: dest
            ? {
                id: dest.id,
                kind: navTarget.kind,
                label: dest.label,
                sectorCode: dest.sectorCode,
                route: dest.route || null,
                externalUrl: dest.externalUrl || null,
              }
            : null,
        };
      }
      return { message: msg, action: 'none', target: null, navTarget: null };
    }

    if (intent === INTENTS.DIRECTORY_GUIDE) {
      return {
        message: composeDirectoryGuideResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (intent === INTENTS.COMPARISON) {
      return {
        message: composeComparisonResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (intent === INTENTS.RELATIONSHIP) {
      return {
        message: composeRelationshipResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (intent === INTENTS.PROJECT_DISCOVERY) {
      return {
        message: composeProjectDiscoveryResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    if (intent === INTENTS.PLANET_INFO) {
      return {
        message: composePlanetOrWorkInfoResponse(turnResult),
        action: 'none',
        target: null,
        navTarget: null,
      };
    }

    return {
      message: composeGeneralInfoResponse(turnResult),
      action: 'none',
      target: null,
      navTarget: null,
    };
  } catch {
    return {
      message:
        'Telemetry response formatting encountered a temporary issue. Ask about any Sokkaverse planet, project, or destination to retry.',
      action: 'none',
      target: null,
      navTarget: null,
    };
  }
}
