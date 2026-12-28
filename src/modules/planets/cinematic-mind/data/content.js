import { planets } from '../../../../data/planets';

const cinematicPlanetMeta = planets.find((planet) => planet.id === 'film') || {
  id: 'film',
  label: 'Cinematic Mind',
  sectorCode: 'SEC-02 // FLM',
  coords3D: [19.4, 5.0, -21.8],
  color: '#32CD32',
  atmosphereColor: '#10d898',
  image: '05.png',
};

export const cinematicFirstContactMeta = {
  vessel: 'SV-01 SOKKA EXPLORER',
  destination: 'CINEMATIC MIND',
  sectorCode: cinematicPlanetMeta.sectorCode,
  coords: cinematicPlanetMeta.coords3D.map((v) => v.toFixed(1)).join(', '),
  planetImage: `${import.meta.env.BASE_URL}${cinematicPlanetMeta.image}`,
  accentColor: '#10d898',
};

export const CINEMATIC_FIRST_CONTACT_SCENES = [
  { id: 'security', number: '01', navTitle: 'INTERCEPT', fullTitle: 'Security Interception', status: 'ACCESS DENIED', isAlert: true },
  { id: 'transmission', number: '02', navTitle: 'TRANSMISSION', fullTitle: 'Incoming Transmission', status: 'COMMS ACTIVE' },
  { id: 'intro', number: '03', navTitle: 'WORLD BRIEF', fullTitle: 'World Introduction', status: 'SIGNAL CLEAR' },
  { id: 'dimensions', number: '04', navTitle: 'DIMENSIONS', fullTitle: 'Five Creative Dimensions', status: 'SECTOR MAPPED' },
  { id: 'decision', number: '05', navTitle: 'DECISION', fullTitle: 'Planetary Access Decision', status: 'CLEARANCE REQ' },
];

export const cinematicSecurityContent = {
  eyebrow: 'PLANETARY DEFENSE PROTOCOL // INTERCEPT',
  alertTitle: 'UNAUTHORIZED ENTRY DETECTED',
  restrictedTitle: 'CINEMATIC MIND — ACCESS RESTRICTED',
  lines: [
    'Your spacecraft has entered a restricted cinematic territory.',
    'Direct access to this world requires valid planetary entry credentials.',
    'Establish communication or return to your previous coordinates.',
  ],
  code: 'ERR-403 // CLEARANCE TOKEN ABSENT',
  ctaLabel: 'OPEN TRANSMISSION',
  reticleLabel: 'INTERCEPT // ACCESS DENIED',
};

export const cinematicTransmissionContent = {
  eyebrow: 'INCOMING TRANSMISSION // SCENE 02 OF 05',
  subLabel: 'INCOMING TRANSMISSION',
  title: 'CINEMATIC MIND',
  paragraphs: [
    'Every story begins somewhere.',
    'Sometimes, it begins with a thought. Sometimes, with a moment that refuses to be forgotten.',
    'Here, imagination becomes a story. Stories become images. Images become experiences.',
    'Welcome to Cinematic Mind.',
  ],
  signalLabel: 'ORIGIN // CINEMATIC MIND ORBITAL RELAY',
};

export const cinematicIntroContent = {
  eyebrow: 'WORLD INTRODUCTION // SCENE 03 OF 05',
  title: 'CINEMATIC MIND',
  paragraphs: [
    "I don't just watch films. I imagine worlds, develop stories and explore the possibilities of cinema.",
    'Some stories are waiting to be told. Some are finding their form. And some are already becoming reality.',
    'This is a world of storytelling, filmmaking, visual exploration and creative collaboration.',
    'Every idea has the potential to become an experience. Every project has its own journey.',
    'And perhaps, a story waiting here might connect with you.',
  ],
  footerNote: 'WORLD ARCHIVE LOCKED // VISITOR CLEARANCE REQUIRED FOR FULL ACCESS',
  reticleLabel: `${cinematicPlanetMeta.sectorCode} // VORTEX LOCK`,
};

export const cinematicDimensionsContent = {
  eyebrow: 'TRANSMISSION CONTINUES // FIVE CREATIVE DIMENSIONS',
  leadParagraphs: [
    'There are different dimensions to this creative world.',
    'Each holds a different part of the filmmaking journey — from the first spark of imagination to the creation of something that can be experienced by others.',
  ],
  closingLine: '',
  dimensions: [
    {
      id: 'story-vault',
      code: 'DIM-01',
      title: 'THE STORY VAULT',
      subtitle: 'Stories waiting to be told.',
      description: 'A collection of feature film and short film ideas, story premises, characters, genres and imagined worlds.',
      accent: 'emerald',
    },
    {
      id: 'music-video',
      code: 'DIM-02',
      title: 'MUSIC VIDEO CONCEPTS',
      subtitle: 'Music transformed into visual stories.',
      description: 'Creative concepts, artistic direction, visual treatments and cinematic scene ideas inspired by music.',
      accent: 'teal',
    },
    {
      id: 'productions',
      code: 'DIM-03',
      title: 'PRODUCTIONS',
      subtitle: 'Ideas becoming reality.',
      description: 'Projects moving through development, pre-production, filming, post-production and completion.',
      accent: 'cyan',
    },
    {
      id: 'visual-experiments',
      code: 'DIM-04',
      title: 'VISUAL EXPERIMENTS',
      subtitle: 'Exploring the language of cinema.',
      description: 'Photography, camera experiments, test footage, visual references and filmmaking practice.',
      accent: 'emerald',
    },
    {
      id: 'collaboration-dock',
      code: 'DIM-05',
      title: 'THE COLLABORATION DOCK',
      subtitle: 'Where creative minds connect.',
      description: 'A meeting point for actors, cinematographers, editors, composers, writers and producers interested in creating together.',
      accent: 'teal',
    },
  ],
};

export const cinematicDecisionContent = {
  eyebrow: 'PLANETARY SECURITY SYSTEM // ACCESS DECISION',
  title: 'UNAUTHORIZED ENTRY DETECTED',
  subtitleLines: [
    'Your spacecraft does not possess valid planetary entry credentials.',
    'Direct access to Cinematic Mind is restricted.',
  ],
  returnOption: {
    id: 'return',
    title: 'RETURN TO SOKKAVERSE',
    description: 'Continue your journey through the universe.',
  },
  applyOption: {
    id: 'apply-visa',
    title: 'APPLY FOR A PLANETARY VISA',
    description: 'Request visitor clearance from Planetary Administration.',
  },
  pendingNotice: {
    title: 'PLANETARY ADMINISTRATION // VISA REQUEST STAGED',
    body: 'New Planetary Visa Application workflow for Cinematic Mind is staged for visitor clearance submission.',
    backLabel: 'Back to Decision Options',
  },
};

/* Preserved legacy Cinematic Mind exports for backwards compatibility */
export const cinematicScenes = [
  {
    id: 'scene-frame',
    className: 'scene scene-frame',
    title: 'I. The Frame (Photography)',
    description: '// Mastering light, post-processing, and visual precision.',
    hasGallery: true,
  },
  {
    id: 'scene-sequence',
    className: 'scene scene-sequence',
    title: 'II. The Sequence (Videography)',
    description: '// Storytelling through motion, rhythm, and emotion.',
    hasGallery: false,
  },
  {
    id: 'scene-vision',
    className: 'scene scene-vision',
    title: "III. The Vision (Director's Mind)",
    description: '// Where film ideas and creative consultation are born.',
    hasGallery: false,
  },
];

export const cinematicOverlayContent = {
  label: "// DIRECTOR'S NOTES",
  text: 'Scroll \u2192 to explore the cinematic world.',
  backLabel: '\u2190 Back to Galaxy',
};
