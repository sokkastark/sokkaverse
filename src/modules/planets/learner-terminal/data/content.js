import { planets } from '../../../../data/planets';

const learnerPlanetMeta = planets.find((planet) => planet.id === 'code') || {
  id: 'code',
  label: 'Learner Terminal',
  sectorCode: 'SEC-04 // LRN',
  coords3D: [11.6, -2.8, -27.5],
  color: '#A0522D',
  atmosphereColor: '#38bdf8',
  image: '02.png',
};

export const learnerFirstContactMeta = {
  vessel: 'SV-01 SOKKA EXPLORER',
  destination: 'LEARNER TERMINAL',
  sectorCode: learnerPlanetMeta.sectorCode,
  coords: learnerPlanetMeta.coords3D.map((v) => v.toFixed(1)).join(', '),
  planetImage: `${import.meta.env.BASE_URL}${learnerPlanetMeta.image}`,
  accentColor: '#38bdf8',
};

export const LEARNER_FIRST_CONTACT_SCENES = [
  { id: 'security', number: '01', navTitle: 'INTERCEPT', fullTitle: 'Security Interception', status: 'ACCESS DENIED', isAlert: true },
  { id: 'transmission', number: '02', navTitle: 'TRANSMISSION', fullTitle: 'Incoming Transmission', status: 'COMMS ACTIVE' },
  { id: 'intro', number: '03', navTitle: 'WORLD BRIEF', fullTitle: 'World Introduction', status: 'SIGNAL CLEAR' },
  { id: 'dimensions', number: '04', navTitle: 'DIMENSIONS', fullTitle: 'Five Learning Dimensions', status: 'LABS MAPPED' },
  { id: 'decision', number: '05', navTitle: 'DECISION', fullTitle: 'Planetary Access Decision', status: 'CLEARANCE REQ' },
];

export const learnerSecurityContent = {
  eyebrow: 'PLANETARY DEFENSE PROTOCOL // INTERCEPT',
  alertTitle: 'UNAUTHORIZED ENTRY DETECTED',
  restrictedTitle: 'LEARNER TERMINAL — ACCESS RESTRICTED',
  lines: [
    'Your spacecraft has entered a restricted knowledge territory.',
    'Direct access to this world requires valid planetary entry credentials.',
    'Establish communication or return to your previous coordinates.',
  ],
  code: 'ERR-403 // CLEARANCE TOKEN ABSENT',
  ctaLabel: 'OPEN TRANSMISSION',
  reticleLabel: 'INTERCEPT // ACCESS DENIED',
};

export const learnerTransmissionContent = {
  eyebrow: 'INCOMING TRANSMISSION // SCENE 02 OF 05',
  subLabel: 'INCOMING TRANSMISSION',
  title: 'LEARNER TERMINAL',
  paragraphs: [
    'Every discovery begins with curiosity. Every new skill opens another possibility.',
    'This is a world dedicated to learning, exploration, experimentation and the continuous pursuit of knowledge.',
    'Welcome to Learner Terminal.',
  ],
  signalLabel: 'ORIGIN // LEARNER TERMINAL RESEARCH RELAY',
};

export const learnerIntroContent = {
  eyebrow: 'WORLD INTRODUCTION // SCENE 03 OF 05',
  title: 'LEARNER TERMINAL',
  paragraphs: [
    'Learner Terminal represents my continuous journey of learning and discovery.',
    'From formal education and academic research to technology, engineering and human-computer interaction, this is where I explore new subjects, acquire knowledge, experiment with ideas and develop new capabilities.',
    'Every learning experience adds another connection. Every discovery creates another opportunity to build something new.',
    'This is not simply a record of qualifications. It is a living journey of curiosity, knowledge and growth.',
  ],
  footerNote: 'LEARNING TIMELINE // START -> DISCOVERY -> APPLICATION -> PRESENT',
  reticleLabel: `${learnerPlanetMeta.sectorCode} // RESEARCH NODE`,
};

export const learnerDimensionsContent = {
  eyebrow: 'TRANSMISSION CONTINUES // FIVE LEARNING DIMENSIONS',
  leadParagraphs: [
    'Knowledge comes from many directions. Explore five research and learning environments that represent different parts of this journey.',
  ],
  closingLine: '',
  dimensions: [
    {
      id: 'academic-journey',
      code: '01',
      title: 'ACADEMIC JOURNEY',
      subtitle: 'IGNOU Anthropology & ethnography',
      description: 'Explore my formal education and academic work, including BSc Anthropology at IGNOU, anthropology subjects, assignments, examinations, research and the Gandhi Bazaar visual ethnography dissertation.',
      accent: 'blue',
    },
    {
      id: 'technology-engineering',
      code: '02',
      title: 'TECHNOLOGY & ENGINEERING',
      subtitle: 'Frontend, AI & healthcare systems',
      description: 'Discover my technical learning journey across React, Next.js, frontend development, software architecture, AI and LLMs, healthcare technology, HL7, Mirth Connect and local AI experiments.',
      accent: 'cyan',
    },
    {
      id: 'hci',
      code: '03',
      title: 'HUMAN-COMPUTER INTERACTION',
      subtitle: 'UX research, usability & cognition',
      description: 'Explore the intersection of design, technology and human understanding through UX research, human-computer interaction, user behaviour, usability, product strategy and cognitive psychology.',
      accent: 'violet',
    },
    {
      id: 'learning-expeditions',
      code: '04',
      title: 'LEARNING EXPEDITIONS',
      subtitle: 'Independent study & experiments',
      description: 'Discover knowledge gathered beyond formal education through books, courses, documentaries, emerging technologies, personal experiments and interesting discoveries.',
      accent: 'blue',
    },
    {
      id: 'knowledge-observatory',
      code: '05',
      title: 'KNOWLEDGE OBSERVATORY',
      subtitle: 'Interdisciplinary synthesis',
      description: 'Explore connections between different disciplines. Discover how anthropology connects with human behaviour, psychology, UX research and product design. See how knowledge from one field can lead to discoveries in another.',
      accent: 'cyan',
    },
  ],
};

export const learnerDecisionContent = {
  eyebrow: 'PLANETARY SECURITY SYSTEM // ACCESS DECISION',
  title: 'UNAUTHORIZED ENTRY DETECTED',
  subtitleLines: [
    'Your spacecraft does not possess valid planetary entry credentials.',
    'Direct access to Learner Terminal is restricted.',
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
    body: 'New Planetary Visa Application workflow for Learner Terminal is staged for visitor clearance submission.',
    backLabel: 'Back to Decision Options',
  },
};

/* Preserved legacy export for backwards compatibility */
export const learnerPageContent = {
  title: 'Learner Terminal \u{1F4BB}',
  description: 'The code editor where you log your learning and projects.',
  backLabel: '\u2190 Back to Galaxy',
};
