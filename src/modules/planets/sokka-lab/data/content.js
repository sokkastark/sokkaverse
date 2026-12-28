import { planets } from '../../../../data/planets';

const labPlanetMeta = planets.find((planet) => planet.id === 'lab') || {
  id: 'lab',
  label: 'Sokka Lab',
  sectorCode: 'SEC-05 // LAB',
  coords3D: [-9.0, -1.6, -31.5],
  color: '#00BFFF',
  atmosphereColor: '#38bdf8',
  image: '04.png',
};

export const labFirstContactMeta = {
  vessel: 'SV-01 SOKKA EXPLORER',
  destination: 'SOKKA LAB',
  sectorCode: labPlanetMeta.sectorCode,
  coords: labPlanetMeta.coords3D.map((v) => v.toFixed(1)).join(', '),
  planetImage: `${import.meta.env.BASE_URL}${labPlanetMeta.image}`,
  accentColor: '#22d3ee',
};

export const LAB_FIRST_CONTACT_SCENES = [
  { id: 'security', number: '01', navTitle: 'INTERCEPT', fullTitle: 'Security Interception', status: 'ACCESS DENIED', isAlert: true },
  { id: 'transmission', number: '02', navTitle: 'TRANSMISSION', fullTitle: 'Incoming Transmission', status: 'COMMS ACTIVE' },
  { id: 'intro', number: '03', navTitle: 'WORLD BRIEF', fullTitle: 'World Introduction', status: 'SIGNAL CLEAR' },
  { id: 'dimensions', number: '04', navTitle: 'DIVISIONS', fullTitle: 'Five Experimental Divisions', status: 'LABS ONLINE' },
  { id: 'decision', number: '05', navTitle: 'DECISION', fullTitle: 'Planetary Access Decision', status: 'CLEARANCE REQ' },
];

export const labSecurityContent = {
  eyebrow: 'PLANETARY DEFENSE PROTOCOL // INTERCEPT',
  alertTitle: 'UNAUTHORIZED ENTRY DETECTED',
  restrictedTitle: 'SOKKA LAB — ACCESS RESTRICTED',
  lines: [
    'Your spacecraft has entered a restricted experimental territory.',
    'Direct access to this world requires valid planetary entry credentials.',
    'Establish communication or return to your previous coordinates.',
  ],
  code: 'ERR-403 // CLEARANCE TOKEN ABSENT',
  ctaLabel: 'OPEN TRANSMISSION',
  reticleLabel: 'INTERCEPT // ACCESS DENIED',
};

export const labTransmissionContent = {
  eyebrow: 'INCOMING TRANSMISSION // SCENE 02 OF 05',
  subLabel: 'INCOMING TRANSMISSION',
  title: 'SOKKA LAB',
  paragraphs: [
    'Every invention begins with a possibility. Every experiment brings us closer to discovering what can be built.',
    'This is a world where ideas become experiments, experiments become prototypes, and prototypes may become products.',
    'Welcome to Sokka Lab.',
  ],
  signalLabel: 'ORIGIN // SOKKA LAB EXPERIMENTAL RELAY',
};

export const labIntroContent = {
  eyebrow: 'WORLD INTRODUCTION // SCENE 03 OF 05',
  title: 'SOKKA LAB',
  paragraphs: [
    'Sokka Lab is where I experiment, build, test and explore possibilities.',
    'From digital products and artificial intelligence to hardware, creative technology and experimental concepts, this is where ideas move beyond imagination and enter the process of making.',
    'Not every experiment becomes a product. Not every prototype reaches completion. But every experiment offers an opportunity to discover something new.',
    'This is a living laboratory of inventions, prototypes, experiments and possibilities.',
  ],
  footerNote: 'LIFECYCLE // CONCEPT · EXPERIMENT · PROTOTYPE · DEVELOPMENT · RELEASED',
  reticleLabel: `${labPlanetMeta.sectorCode} // RIFT FACILITY`,
};

export const labDimensionsContent = {
  eyebrow: 'TRANSMISSION CONTINUES // FIVE EXPERIMENTAL DIVISIONS',
  leadParagraphs: [
    'Explore five experimental divisions. Each represents a different area of exploration, creation and technological discovery.',
  ],
  closingLine: '',
  dimensions: [
    {
      id: 'digital-innovations',
      code: '01',
      title: 'DIGITAL INNOVATIONS',
      subtitle: 'Products & application experiments',
      description: 'Discover my digital products and application experiments, including Rwive, Fluxa, Zhero, SkyCafe and ZenRide.',
      accent: 'eblue',
    },
    {
      id: 'ai-experiments',
      code: '02',
      title: 'AI EXPERIMENTS',
      subtitle: 'Local LLMs, agents & voice AI',
      description: 'Explore experiments with local large language models, AI agents, voice AI, AI-assisted workflows and intelligent interfaces.',
      accent: 'cyan',
    },
    {
      id: 'hardware-prototypes',
      code: '03',
      title: 'HARDWARE & PROTOTYPES',
      subtitle: 'Sensors, robotics & IoT concepts',
      description: 'Discover hardware experiments, sensors, devices, robotics, IoT concepts and experimental interfaces.',
      accent: 'amber',
    },
    {
      id: 'creative-technology',
      code: '04',
      title: 'CREATIVE TECHNOLOGY',
      subtitle: 'Three.js, interactive 3D & generative art',
      description: 'Explore the intersection of technology and creativity through Three.js, interactive 3D, generative art, creative coding and experimental web experiences.',
      accent: 'cyan',
    },
    {
      id: 'experimental-concepts',
      code: '05',
      title: 'EXPERIMENTAL CONCEPTS',
      subtitle: 'Unbuilt ideas & discoveries',
      description: 'Discover unbuilt product ideas, proofs of concept, failed experiments, new inventions and possibilities that may shape future projects.',
      accent: 'amber',
    },
  ],
};

export const LAB_EXPERIMENT_LIFECYCLE = [
  { code: '01', stage: 'CONCEPT', description: 'An idea worth exploring.' },
  { code: '02', stage: 'EXPERIMENT', description: 'Testing whether the idea is possible.' },
  { code: '03', stage: 'PROTOTYPE', description: 'A working initial version.' },
  { code: '04', stage: 'DEVELOPMENT', description: 'Building, improving and refining the product.' },
  { code: '05', stage: 'RELEASED', description: 'Available for people to use.' },
];

export const labDecisionContent = {
  eyebrow: 'PLANETARY SECURITY SYSTEM // ACCESS DECISION',
  title: 'UNAUTHORIZED ENTRY DETECTED',
  subtitleLines: [
    'Your spacecraft does not possess valid planetary entry credentials.',
    'Direct access to Sokka Lab is restricted.',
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
    body: 'New Planetary Visa Application workflow for Sokka Lab is staged for visitor clearance submission.',
    backLabel: 'Back to Decision Options',
  },
};

/* Preserved legacy export for backwards compatibility */
export const labPageContent = {
  title: 'Sokka Lab \u{1F9E0}',
  description: 'Your zone for research, deep dives, and experimental ideas.',
  backLabel: '\u2190 Back to Galaxy',
};
