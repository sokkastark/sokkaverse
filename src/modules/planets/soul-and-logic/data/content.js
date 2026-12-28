import { planets } from '../../../../data/planets';

const soulPlanetMeta = planets.find((planet) => planet.id === 'soul') || {
  id: 'soul',
  label: 'Soul & Logic',
  sectorCode: 'SEC-03 // SOL',
  coords3D: [-0.4, 5.8, -44.5],
  color: '#66b2ff',
  atmosphereColor: '#818cf8',
  image: '06.png',
};

export const soulFirstContactMeta = {
  vessel: 'SV-01 SOKKA EXPLORER',
  destination: 'SOUL & LOGIC',
  sectorCode: soulPlanetMeta.sectorCode,
  coords: soulPlanetMeta.coords3D.map((v) => v.toFixed(1)).join(', '),
  planetImage: `${import.meta.env.BASE_URL}${soulPlanetMeta.image}`,
  accentColor: '#818cf8',
};

export const SOUL_FIRST_CONTACT_SCENES = [
  { id: 'security', number: '01', navTitle: 'INTERCEPT', fullTitle: 'Security Interception', status: 'ACCESS DENIED', isAlert: true },
  { id: 'transmission', number: '02', navTitle: 'TRANSMISSION', fullTitle: 'Incoming Transmission', status: 'COMMS ACTIVE' },
  { id: 'intro', number: '03', navTitle: 'WORLD BRIEF', fullTitle: 'World Introduction', status: 'SIGNAL CLEAR' },
  { id: 'dimensions', number: '04', navTitle: 'DIMENSIONS', fullTitle: 'Five Dimensions', status: 'IDEAS MAPPED' },
  { id: 'decision', number: '05', navTitle: 'DECISION', fullTitle: 'Planetary Access Decision', status: 'CLEARANCE REQ' },
];

export const soulSecurityContent = {
  eyebrow: 'PLANETARY DEFENSE PROTOCOL // INTERCEPT',
  alertTitle: 'UNAUTHORIZED ENTRY DETECTED',
  restrictedTitle: 'SOUL & LOGIC — ACCESS RESTRICTED',
  lines: [
    'Your spacecraft has entered a restricted intellectual territory.',
    'Direct access to this world requires valid planetary entry credentials.',
    'Establish communication or return to your previous coordinates.',
  ],
  code: 'ERR-403 // CLEARANCE TOKEN ABSENT',
  ctaLabel: 'OPEN TRANSMISSION',
  reticleLabel: 'INTERCEPT // ACCESS DENIED',
};

export const soulTransmissionContent = {
  eyebrow: 'INCOMING TRANSMISSION // SCENE 02 OF 05',
  subLabel: 'INCOMING TRANSMISSION',
  title: 'SOUL & LOGIC',
  paragraphs: [
    'Every question opens a new possibility. Every observation reveals another connection.',
    'This is a world of ideas, philosophy, human understanding and exploration.',
    'Welcome to Soul & Logic.',
  ],
  signalLabel: 'ORIGIN // SOUL & LOGIC ORBITAL RELAY',
};

export const soulIntroContent = {
  eyebrow: 'WORLD INTRODUCTION // SCENE 03 OF 05',
  title: 'SOUL & LOGIC',
  paragraphs: [
    'Soul & Logic represents an ongoing journey of understanding life, existence and the world around us. It brings together personal observations, philosophical interpretations, research and questions about human beings, society, culture and consciousness.',
    'This is not a place of fixed answers. It is a space to explore how ideas emerge, how knowledge develops and how we arrive at what we think we know.',
  ],
  footerNote: 'INQUIRY ARCHIVE SEALED // VISITOR CLEARANCE REQUIRED FOR FULL ACCESS',
  reticleLabel: `${soulPlanetMeta.sectorCode} // THOUGHT ORBIT`,
};

export const soulDimensionsContent = {
  eyebrow: 'TRANSMISSION CONTINUES // FIVE DIMENSIONS',
  leadParagraphs: [
    'Understanding the world requires looking at it from different perspectives. Explore five interconnected spaces, each offering a different way to question, observe and understand.',
  ],
  closingLine: '',
  dimensions: [
    {
      id: 'library-of-thought',
      code: '01',
      title: 'THE LIBRARY OF THOUGHT',
      subtitle: 'Philosophy, thinkers & inquiry',
      description: 'Philosophical ideas, books, thinkers, interpretations and questions that have shaped the way we understand the world.',
      accent: 'indigo',
    },
    {
      id: 'consciousness-observatory',
      code: '02',
      title: 'CONSCIOUSNESS OBSERVATORY',
      subtitle: 'Perception, awareness & reality',
      description: 'Explore consciousness, perception, awareness, the human mind and our relationship with reality.',
      accent: 'violet',
    },
    {
      id: 'forest-of-ideas',
      code: '03',
      title: 'THE FOREST OF IDEAS',
      subtitle: 'Trunks, branches, leaves & roots',
      description: 'An interconnected landscape of personal observations, thoughts and interpretations. Ideas grow like trees: observations form trunks, interpretations become branches, questions become leaves, and roots connect them to other knowledge.',
      accent: 'cyan',
    },
    {
      id: 'human-nature',
      code: '04',
      title: 'HUMAN NATURE',
      subtitle: 'Culture, society & anthropology',
      description: 'Explore human behaviour, culture, relationships, society, traditions and anthropology.',
      accent: 'indigo',
    },
    {
      id: 'question-room',
      code: '05',
      title: 'THE QUESTION ROOM',
      subtitle: 'Thought experiments & open questions',
      description: 'A space for unanswered questions, thought experiments, contradictions and discussions. Not every question needs an immediate answer.',
      accent: 'violet',
    },
  ],
};

export const soulDecisionContent = {
  eyebrow: 'PLANETARY SECURITY SYSTEM // ACCESS DECISION',
  title: 'UNAUTHORIZED ENTRY DETECTED',
  subtitleLines: [
    'Your spacecraft does not possess valid planetary entry credentials.',
    'Direct access to Soul & Logic is restricted.',
  ],
  returnOption: {
    id: 'return',
    title: 'RETURN TO SOKKAVERSE',
    description: 'Return to the previous galaxy experience.',
  },
  applyOption: {
    id: 'apply-visa',
    title: 'APPLY FOR A PLANETARY VISA',
    description: 'Request visitor clearance from Planetary Administration.',
  },
  pendingNotice: {
    title: 'PLANETARY ADMINISTRATION // VISA REQUEST STAGED',
    body: 'New Planetary Visa Application workflow for Soul & Logic is staged for visitor clearance submission.',
    backLabel: 'Back to Decision Options',
  },
};

/* Preserved legacy export for backwards compatibility */
export const soulThemeConfig = {
  initialTimeProgress: 0.2,
  initialTheme: 'night',
  duration: 120000,
  title: 'The Digital Garden \u{1F331}',
  subtitle: 'Welcome to Soul & Logic. Explore interconnected thoughts.',
  backLabel: '\u2190 Back to Galaxy',
  dayBackground: 'linear-gradient(to top, #87CEEB 0%, #AEC6CF 100%)',
  nightBackground: 'linear-gradient(to top, #141E30 0%, #243B55 100%)',
};
