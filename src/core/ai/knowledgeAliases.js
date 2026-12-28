/** Lightweight normalization, synonym expansion, and typo correction for mobile-friendly indexing. */

export const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'does', 'for', 'from',
  'here', 'how', 'i', 'in', 'is', 'it', 'me', 'more', 'my', 'of', 'on', 'or', 'some',
  'tell', 'that', 'the', 'there', 'this', 'to', 'what', 'where', 'which', 'who', 'with',
  'you', 'your', 'about',
]);

export const MISSPELLING_CORRECTIONS = Object.freeze({
  sokaverse: 'sokkaverse',
  sokavrse: 'sokkaverse',
  sokaverce: 'sokkaverse',
  sokaa: 'sokka',
  desgin: 'design',
  desing: 'design',
  dsign: 'design',
  studoi: 'studio',
  studo: 'studio',
  cinmatic: 'cinematic',
  cinemtic: 'cinematic',
  filmamking: 'filmmaking',
  filmaking: 'filmmaking',
  pholosophy: 'philosophy',
  philosopy: 'philosophy',
  anthropolgy: 'anthropology',
  anthorpology: 'anthropology',
  ethnografy: 'ethnography',
  learing: 'learning',
  lerner: 'learner',
  termianl: 'terminal',
  terminl: 'terminal',
  prototpes: 'prototypes',
  prototye: 'prototype',
  experments: 'experiments',
  experimnts: 'experiments',
  portolio: 'portfolio',
  portfolo: 'portfolio',
  websit: 'website',
  linkdin: 'linkedin',
  linkedn: 'linkedin',
  reasearch: 'research',
  reserach: 'research',
  usablity: 'usability',
  cognition: 'cognitive',
  rwiv: 'rwive',
  flxa: 'fluxa',
  zhro: 'zhero',
  kreed: 'kreedo',
  logc: 'logic',
  observatry: 'observatory',
  navigaton: 'navigation',
  gide: 'guide',
});

export const CONCEPT_SYNONYMS = Object.freeze({
  ux: ['user experience', 'hci', 'human-computer interaction', 'usability', 'research'],
  ui: ['user interface', 'design', 'visual', 'frontend'],
  hci: ['human-computer interaction', 'ux', 'usability', 'cognitive', 'psychology'],
  anthro: ['anthropology', 'ethnography', 'culture', 'human nature', 'ignou'],
  anthropology: ['ignou', 'ethnography', 'human nature', 'culture', 'society', 'ux', 'hci'],
  film: ['cinematic mind', 'cinema', 'filmmaking', 'storytelling', 'video', 'music video'],
  cinema: ['cinematic mind', 'film', 'story', 'productions'],
  movie: ['cinematic mind', 'film', 'story vault', 'productions'],
  photography: ['cinematic mind', 'visual experiments', 'camera'],
  philosophy: ['soul & logic', 'thought', 'consciousness', 'questions'],
  consciousness: ['soul & logic', 'awareness', 'perception', 'mind'],
  coding: ['learner terminal', 'react', 'nextjs', 'frontend', 'engineering', 'software'],
  programming: ['learner terminal', 'react', 'nextjs', 'software architecture', 'ai'],
  healthcare: ['learner terminal', 'hl7', 'mirth connect', 'engineering'],
  ai: ['sokka lab', 'llm', 'llms', 'agents', 'voice ai', 'local ai', 'learner terminal'],
  llm: ['ai experiments', 'local large language models', 'sokka lab', 'learner terminal'],
  hardware: ['sokka lab', 'sensors', 'robotics', 'iot', 'prototypes'],
  experiments: ['sokka lab', 'prototypes', 'inventions', 'concepts'],
  projects: ['design studio', 'sokka lab', 'digital innovations', 'workshop', 'rwive', 'fluxa', 'zhero', 'skycafe', 'zenride'],
  portfolio: ['design studio', 'starks website', 'portal-website', 'showcase'],
  website: ['starks website', 'portal-website', 'external gateway'],
  linkedin: ['linkedin network', 'portal-linkedin', 'career', 'network'],
  social: ['linkedin', 'starks website', 'external gateway'],
  creator: ['sokkanathan', 'sokka stark', 'founder', 'designer'],
  spaceship: ['sv-01', 'sokka explorer', 'navigation', 'cockpit'],
  sv01: ['spaceship', 'sokka explorer', 'flight', 'cockpit'],
});

export function normalizeWord(word) {
  const cleaned = word.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!cleaned) return '';
  return MISSPELLING_CORRECTIONS[cleaned] || cleaned;
}

export function tokenizeNormalized(text, { dropStopWords = true } = {}) {
  if (!text || typeof text !== 'string') return [];
  const rawParts = text.toLowerCase().replace(/['’]s\b/g, '').replace(/['’]/g, '').split(/[^a-z0-9-]+/);
  const tokens = [];
  const seen = new Set();

  for (const part of rawParts) {
    const token = normalizeWord(part);
    if (!token || (dropStopWords && STOP_WORDS.has(token))) continue;
    if (!seen.has(token)) {
      seen.add(token);
      tokens.push(token);
    }
  }
  return tokens;
}

export function expandQueryTokens(tokens) {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    const relatedList = CONCEPT_SYNONYMS[token];
    if (!relatedList) continue;
    for (const phrase of relatedList) {
      for (const subToken of tokenizeNormalized(phrase)) {
        expanded.add(subToken);
      }
    }
  }
  return Array.from(expanded);
}
