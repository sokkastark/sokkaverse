import { expandQueryTokens, tokenizeNormalized } from './knowledgeAliases';
import { getKnowledgeRegistry } from './knowledgeRegistry';

export const INTENTS = Object.freeze({
  CONVERSATIONAL: 'CONVERSATIONAL',
  OUT_OF_SCOPE: 'OUT_OF_SCOPE',
  COMPARISON: 'COMPARISON',
  RELATIONSHIP: 'RELATIONSHIP',
  NAVIGATION: 'NAVIGATION',
  DIRECTORY_GUIDE: 'DIRECTORY_GUIDE',
  PROJECT_DISCOVERY: 'PROJECT_DISCOVERY',
  PLANET_INFO: 'PLANET_INFO',
  GENERAL_INFO: 'GENERAL_INFO',
  AMBIGUOUS: 'AMBIGUOUS',
});

const ENTITY_PHRASES = [
  { id: 'design', type: 'planet', phrases: ['design studio', 'sec-01', 'sec 01', 'creative world', 'visual studio', 'world 1', 'planet 1', 'the gallery', 'the workshop', 'the observatory', 'kreedo', 'practico', 'portfolio', 'design'] },
  { id: 'film', type: 'planet', phrases: ['cinematic mind', 'sec-02', 'sec 02', 'film world', 'cinema world', 'world 2', 'planet 2', 'story vault', 'music video', 'collaboration dock', 'cinematic', 'filmmaking', 'film', 'cinema', 'movies'] },
  { id: 'soul', type: 'planet', phrases: ['soul & logic', 'soul and logic', 'sec-03', 'sec 03', 'philosophy world', 'mind world', 'world 3', 'planet 3', 'library of thought', 'consciousness observatory', 'forest of ideas', 'human nature', 'question room', 'soul', 'logic', 'philosophy', 'consciousness'] },
  { id: 'code', type: 'planet', phrases: ['learner terminal', 'sec-04', 'sec 04', 'learning world', 'education world', 'world 4', 'planet 4', 'academic journey', 'knowledge observatory', 'gandhi bazaar', 'mirth connect', 'ignou', 'anthropology', 'ethnography', 'learner', 'hci', 'ux research', 'hl7', 'react', 'nextjs', 'code'] },
  { id: 'lab', type: 'planet', phrases: ['sokka lab', 'sec-05', 'sec 05', 'experiment world', 'innovation lab', 'world 5', 'planet 5', 'digital innovations', 'ai experiments', 'hardware prototypes', 'creative technology', 'experimental concepts', 'rwive', 'fluxa', 'zhero', 'skycafe', 'zenride', 'robotics', 'voice ai', 'prototypes', 'prototype', 'inventions', 'lab'] },
  { id: 'portal-website', type: 'portal', phrases: ['starks website', 'personal website', 'my website', 'sokka website', 'portfolio website', 'portfolio', 'ext-01', 'aura360', 'website'] },
  { id: 'portal-linkedin', type: 'portal', phrases: ['linkedin network', 'ext-02', 'linkedin', 'social profile'] },
  { id: 'universe', type: 'system', phrases: ['sokkaverse', 'sv-01', 'sokka explorer', '2d view', '3d view', 'spaceship', 'galaxy', 'universe'] },
  { id: 'creator', type: 'system', phrases: ['sokkanathan', 'sokka stark', 'sokka', 'stark', 'creator', 'founder'] },
];

const OUT_OF_SCOPE_META_RE = /\b(outside|beyond|not covered|unrelated to|other than|anything else outside)\b[\w\s]{0,18}\b(sokkaverse|this site|this website|this universe|sokka)\b/i;
const COMPARE_RE = /\b(difference|differences|compare|comparison|versus|vs|contrast)\b/i;
const RELATION_RE = /\b(connect|connects|connected|connection|relate|relates|relationship|link|links|bridge|overlap|tie into)\b/i;
const NAV_VERB_RE = /\b(open|launch|visit|enter|teleport|navigate|fly|head|go|take me|bring me|show me)\b/i;
const GUIDE_RE = /\b(guide|tour|recommend|suggest|where should i start|which planet|what planets|explore|overview|menu|help|what can i find here|what is there to explore|show me around|what can you show me|what else can you show me|where do i start)\b/i;
const PORTALS_VISUAL_RE = /\b(two\s+(circles|portals|gateways|rings)|those\s+(two\s+)?(circles|portals|gateways|rings)|the\s+(two\s+)?(circles|portals|gateways|rings)|green\s+and\s+blue\s+(circles|portals)|external\s+portals?|external\s+gateways?)\b/i;
const WHO_IS_RE = /^who\s+(is|was)\s+(.+?)\??$/i;
const KNOWN_WHO_RE = /\b(sokka|sokkanathan|stark|you|creator|founder|owner|maker|author|designer)\b/i;
const PROJECT_RE = /\b(project|projects|built|building|developing|developed|apps|innovations|prototypes|case study|case studies|experiments|portfolio)\b/i;
const ACADEMIC_TRACK_RE = /\b(academic|education|degree|dissertation|ethnography|learning track|tracks|studying|skills|stack|tech)\b/i;
const AMBIGUOUS_QUERY_RE = /^(tell me more( about (that|it|this))?|more( details| info)?|what else\??|take me (there|to (it|that))|go there|open (it|that)|tell me about (it|that|this)|it|that|there|this|ai|portfolio)\.?$/i;

const NON_TYPO_COMMON_WORDS = new Set([
  'start', 'startup', 'startups', 'handle', 'frame', 'frameworks', 'world', 'three', 'space',
  'stage', 'track', 'story', 'guide', 'works', 'first', 'other', 'place', 'point', 'smart',
  'voice', 'model', 'build', 'tools', 'ideas', 'craft', 'style', 'color', 'study', 'human',
  'media', 'video', 'plant', 'light', 'right', 'think', 'learn', 'music', 'sound', 'photo',
  'paper', 'short', 'local', 'agent', 'robot', 'chart', 'water', 'earth', 'state', 'glass',
]);

function isEditDistanceAtMostOne(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      // Check adjacent transposition
      if (i + 1 < a.length && j + 1 < b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
        i += 2;
        j += 2;
      } else if (a.length > b.length) {
        i += 1;
      } else if (b.length > a.length) {
        j += 1;
      } else {
        i += 1;
        j += 1;
      }
    }
  }
  if (i < a.length || j < b.length) edits += 1;
  return edits <= 1;
}

let cachedVocab = null;
function getFuzzyVocabulary() {
  if (cachedVocab) return cachedVocab;
  const reg = getKnowledgeRegistry();
  const vocab = new Set();
  for (const r of reg.records) {
    for (const tok of r.tokenSet) {
      if (tok.length >= 5) vocab.add(tok);
    }
  }
  cachedVocab = Array.from(vocab);
  return cachedVocab;
}

export function normalizeQueryWithFuzzy(rawInput) {
  const rawTokens = tokenizeNormalized(rawInput, { dropStopWords: true });
  const vocab = getFuzzyVocabulary();
  const vocabSet = new Set(vocab);
  const correctedTokens = [];
  const fuzzyNotes = [];

  for (const tok of rawTokens) {
    if (vocabSet.has(tok) || tok.length < 5 || NON_TYPO_COMMON_WORDS.has(tok)) {
      correctedTokens.push(tok);
      continue;
    }
    let bestMatch = tok;
    for (const candidate of vocab) {
      if (isEditDistanceAtMostOne(tok, candidate)) {
        bestMatch = candidate;
        fuzzyNotes.push({ from: tok, to: candidate });
        break;
      }
    }
    correctedTokens.push(bestMatch);
  }

  const expandedTokens = expandQueryTokens(correctedTokens);
  const rebuiltText = correctedTokens.join(' ');
  return { rawTokens, correctedTokens, expandedTokens, rebuiltText, fuzzyNotes };
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const CONVERSATIONAL_RULES = [
  { kind: 'farewell', pattern: /^(bye|goodbye|see\s+(you|ya)|later|take\s+care|have\s+a\s+(great|good|nice)\s+day)\b/i },
  { kind: 'gratitude', pattern: /^(thanks|thank\s+you|thx|ty|appreciate\s+it|much\s+appreciated)\b/i },
  { kind: 'self_intro', pattern: /^(who\s+(are|r)\s+(you|u)|what\s+(are|r)\s+(you|u)|tell\s+me\s+about\s+yourself|introduce\s+yourself)\b/i },
  { kind: 'capabilities', pattern: /^(what\s+can\s+(you|u)\s+do|how\s+can\s+(you|u)\s+help|what\s+do\s+(you|u)\s+do|help(\s+me)?)\b/i },
  { kind: 'status_check', pattern: /^(how\s+(are|r)\s+(you|u)|how'?s\s+it\s+going|what'?s\s+up|whats\s+up|sup|how\s+do\s+you\s+do)\b/i },
  { kind: 'acknowledgement', pattern: /^(that'?s?\s+(interesting|cool|awesome|great|neat|nice|helpful|clear|fascinating)|interesting|cool|nice|awesome|got\s+it|okay|ok|sounds\s+good|makes\s+sense)\b/i },
  { kind: 'greeting', pattern: /^(hi|hello|hey|yo|hiya|greetings|good\s+(morning|afternoon|evening|day)|nice\s+to\s+meet\s+you)\b/i },
];

export function detectConversationalKind(input) {
  const cleaned = (input || '').trim();
  if (!cleaned) return null;
  for (const rule of CONVERSATIONAL_RULES) {
    if (rule.pattern.test(cleaned)) return rule.kind;
  }
  return null;
}

export function extractEntities(rawInput, correctedText, correctedTokens) {
  const probeStrings = [` ${rawInput.toLowerCase()} `, ` ${correctedText} `];
  const tokenSet = new Set(correctedTokens);
  const matched = [];
  const seenIds = new Set();

  for (const entry of ENTITY_PHRASES) {
    for (const phrase of entry.phrases) {
      const pattern = phrase.includes(' ') || phrase.includes('&') || phrase.includes('-')
        ? new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}([^a-z0-9]|$)`, 'i')
        : null;
      const hit = pattern ? probeStrings.some((s) => pattern.test(s)) : tokenSet.has(phrase);
      if (hit && !seenIds.has(entry.id)) {
        seenIds.add(entry.id);
        matched.push({ id: entry.id, type: entry.type, matchedPhrase: phrase });
        break;
      }
    }
  }

  const planetEntities = matched.filter((e) => e.type === 'planet').map((e) => e.id);
  const portalEntities = matched.filter((e) => e.type === 'portal').map((e) => e.id);
  const systemEntities = matched.filter((e) => e.type === 'system').map((e) => e.id);

  return { matched, planetEntities, portalEntities, systemEntities };
}

export function classifyIntent(rawInput) {
  const input = (rawInput || '').trim();
  if (!input) {
    return { intent: INTENTS.AMBIGUOUS, entities: extractEntities('', '', []), queryInfo: { rawTokens: [], correctedTokens: [], expandedTokens: [], fuzzyNotes: [] } };
  }

  const queryInfo = normalizeQueryWithFuzzy(input);
  const entities = extractEntities(input, queryInfo.rebuiltText, queryInfo.correctedTokens);
  const { planetEntities, portalEntities, systemEntities } = entities;

  if (OUT_OF_SCOPE_META_RE.test(input)) {
    return { intent: INTENTS.OUT_OF_SCOPE, entities, queryInfo, reason: 'explicit-out-of-scope-phrase' };
  }

  // Named-entity collision guard: "Who is <Person>?" must match a known Sokkaverse identity
  const whoMatch = input.match(WHO_IS_RE);
  if (whoMatch && !KNOWN_WHO_RE.test(whoMatch[2])) {
    return { intent: INTENTS.OUT_OF_SCOPE, entities: extractEntities('', '', []), queryInfo, reason: 'unknown-named-entity' };
  }

  // Visual / conceptual references to the two External Portals
  if (PORTALS_VISUAL_RE.test(input) && portalEntities.length === 0 && planetEntities.length === 0) {
    return {
      intent: INTENTS.GENERAL_INFO,
      isPortalsOverview: true,
      entities: { ...entities, systemEntities: [...entities.systemEntities, 'portals'] },
      queryInfo,
    };
  }

  if (AMBIGUOUS_QUERY_RE.test(input)) {
    return { intent: INTENTS.AMBIGUOUS, entities, queryInfo, reason: 'underspecified-or-pronoun-reference' };
  }

  if (COMPARE_RE.test(input)) {
    if (planetEntities.length >= 2 || COMPARE_RE.test(input)) {
      return { intent: INTENTS.COMPARISON, entities, queryInfo };
    }
  }

  if (RELATION_RE.test(input) && (planetEntities.length >= 1 || queryInfo.correctedTokens.some((t) => ['anthropology', 'ux', 'hci', 'ethnography', 'psychology'].includes(t)))) {
    return { intent: INTENTS.RELATIONSHIP, entities, queryInfo };
  }

  if (NAV_VERB_RE.test(input)) {
    if (planetEntities.length >= 1 || portalEntities.length >= 1) {
      return { intent: INTENTS.NAVIGATION, entities, queryInfo };
    }
    if (/\b(planet|planets|world|worlds|somewhere|particular)\b/i.test(input)) {
      return { intent: INTENTS.DIRECTORY_GUIDE, entities, queryInfo };
    }
  }

  if (GUIDE_RE.test(input) && planetEntities.length === 0 && !/\bsokkaverse\b/i.test(input)) {
    const convKind = detectConversationalKind(input);
    if (convKind === 'capabilities' && !/\b(planet|planets|world|worlds)\b/i.test(input)) {
      return { intent: INTENTS.CONVERSATIONAL, conversationalKind: convKind, entities, queryInfo };
    }
    return { intent: INTENTS.DIRECTORY_GUIDE, entities, queryInfo };
  }

  const conversationalKind = detectConversationalKind(input);
  if (
    conversationalKind &&
    planetEntities.length === 0 &&
    portalEntities.length === 0 &&
    systemEntities.length === 0 &&
    !PROJECT_RE.test(input) &&
    !ACADEMIC_TRACK_RE.test(input) &&
    !/\b(planet|planets|world|worlds|about\s+sokka)\b/i.test(input)
  ) {
    return { intent: INTENTS.CONVERSATIONAL, conversationalKind, entities, queryInfo };
  }

  if (queryInfo.correctedTokens.length === 0 && entities.matched.length === 0) {
    return { intent: INTENTS.AMBIGUOUS, entities, queryInfo, reason: 'no-substantive-tokens' };
  }

  if (/portfolio/i.test(input) && portalEntities.includes('portal-website') && planetEntities.includes('design')) {
    return { intent: INTENTS.DIRECTORY_GUIDE, entities, queryInfo };
  }

  if (PROJECT_RE.test(input) && !ACADEMIC_TRACK_RE.test(input)) {
    return { intent: INTENTS.PROJECT_DISCOVERY, entities, queryInfo };
  }

  if (planetEntities.length >= 1 || portalEntities.length >= 1) {
    return { intent: INTENTS.PLANET_INFO, entities, queryInfo };
  }

  if (systemEntities.length >= 1 || ACADEMIC_TRACK_RE.test(input) || GUIDE_RE.test(input)) {
    return { intent: INTENTS.GENERAL_INFO, entities, queryInfo };
  }

  return { intent: INTENTS.GENERAL_INFO, entities, queryInfo };
}
