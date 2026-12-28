import { planets } from '../../../../data/planets';

const designPlanetMeta = planets.find((planet) => planet.id === 'design') || {
  id: 'design',
  label: 'Design Studio',
  sectorCode: 'SEC-01 // DES',
  coords3D: [-17.2, 2.6, -17.5],
  color: '#A15B4C',
  atmosphereColor: '#59A9DE',
  image: '03.png',
};

export const designFirstContactMeta = {
  vessel: 'SV-01 SOKKA EXPLORER',
  destination: 'DESIGN STUDIO',
  sectorCode: designPlanetMeta.sectorCode,
  coords: designPlanetMeta.coords3D.map((v) => v.toFixed(1)).join(', '),
  planetImage: `${import.meta.env.BASE_URL}${designPlanetMeta.image}`,
  accentColor: designPlanetMeta.atmosphereColor,
};

export const FIRST_CONTACT_SCENES = [
  { id: 'security', number: '01', navTitle: 'INTERCEPT', fullTitle: 'Security Interception', status: 'ACCESS DENIED', isAlert: true },
  { id: 'arrival', number: '02', navTitle: 'SCAN', fullTitle: 'Planetary Scan', status: 'ORBIT LOCKED' },
  { id: 'transmission', number: '03', navTitle: 'TRANSMISSION', fullTitle: 'Incoming Transmission', status: 'COMMS ACTIVE' },
  { id: 'dimensions', number: '04', navTitle: 'DIMENSIONS', fullTitle: 'Three Dimensions', status: 'SIGNAL CLEAR' },
  { id: 'decision', number: '05', navTitle: 'DECISION', fullTitle: 'Planetary Access Decision', status: 'CLEARANCE REQ' },
];

export const arrivalSceneContent = {
  eyebrow: 'SV-01 NAVIGATION COMPUTER // ARRIVAL SEQUENCE',
  headline: 'DESIGN STUDIO',
  classification: 'CREATIVE WORLD // TERRACOTTA-HYDRO SPHERE',
  confirmation: 'Destination Confirmed — Orbital Insertion Complete',
  telemetry: [
    { label: 'SECTOR ID', value: designPlanetMeta.sectorCode },
    { label: 'COORDINATES', value: designFirstContactMeta.coords },
    { label: 'SCANNING', value: 'ATMOSPHERIC HARMONICS LOCKED' },
    { label: 'CHANNEL', value: 'INCOMING TRANSMISSION DETECTED' },
  ],
  prompt: 'Planetary signal acquired on primary band. Advance to open incoming transmission.',
  ctaLabel: 'OPEN TRANSMISSION',
};

export const transmissionSceneContent = {
  eyebrow: 'INCOMING TRANSMISSION // SCENE 03 OF 05',
  title: 'DESIGN STUDIO',
  paragraphs: [
    'Welcome, traveller.',
    "You've reached Design Studio — a creative world where imagination meets observation, where ideas become visual expressions, and where creativity evolves into meaningful products and experiences.",
  ],
  signalLabel: 'ORIGIN // DESIGN STUDIO ORBITAL RELAY',
};

export const dimensionsSceneContent = {
  eyebrow: 'WORLD BRIEFING // CREATIVE ARCHITECTURE',
  leadParagraphs: [
    'Everything here begins with curiosity. Within this world, creativity takes different forms:',
    'The Gallery holds visual expressions, creative works and artistic explorations. The Workshop is where ideas take form, evolving into projects, products and experiences. And beyond creation lies understanding — The Observatory is where people, behaviour, perception and ideas are observed, questioned and explored.',
  ],
  closingLine: 'Three dimensions. One creative world. Welcome to Design Studio.',
  dimensions: [
    {
      id: 'gallery',
      code: 'DIM-01',
      title: 'THE GALLERY',
      subtitle: 'The Art — What I create.',
      description: 'A collection of creative works and visual expressions.',
      accent: 'cyan',
    },
    {
      id: 'workshop',
      code: 'DIM-02',
      title: 'THE WORKSHOP',
      subtitle: 'The Projects — What I build.',
      description: 'A place where ideas take form through projects, products and experiences.',
      accent: 'violet',
    },
    {
      id: 'observatory',
      code: 'DIM-03',
      title: 'THE OBSERVATORY',
      subtitle: 'The Thinking — How I understand design.',
      description: 'A space dedicated to observing, questioning and understanding design, people and the world around us.',
      accent: 'magenta',
    },
  ],
};

export const securitySceneContent = {
  eyebrow: 'PLANETARY DEFENSE PROTOCOL // INTERCEPT',
  alertTitle: 'UNAUTHORIZED ENTRY DETECTED',
  restrictedTitle: 'PLANETARY ACCESS RESTRICTED',
  lines: [
    'Your spacecraft does not possess valid planetary entry credentials.',
    'Direct access to Design Studio is restricted.',
  ],
  code: 'ERR-403 // CLEARANCE TOKEN ABSENT',
  ctaLabel: 'SCAN PLANET SECTOR',
};

export const accessDecisionContent = {
  eyebrow: 'SV-01 COMMAND DECISION // CLEARANCE REQUIRED',
  title: 'PLANETARY ACCESS DECISION',
  subtitle: 'Select next course of action via holographic display or lower cockpit monitors.',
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
    body: 'New Planetary Visa Application workflow is staged for visitor clearance submission.',
    backLabel: 'Back to Decision Options',
  },
};

/* Preserved legacy Design Studio workspace exports for backwards compatibility */
export const projectData = [
  { id: 'readme', name: '\u{1F4C4} Readme.md', type: 'file', hasViewport: false },
  { id: 'case-studies', name: '\u{1F4C1} Case-Studies', type: 'folder' },
  { id: 'case1', name: '\u251C\u2500\u2500 Comprehensive_Kreedo.md', type: 'file', parent: 'case-studies', hasViewport: true },
  { id: 'ui-ux', name: '\u{1F4C1} UI-UX-Design', type: 'folder' },
  { id: 'ui1', name: '\u251C\u2500\u2500 Kreedo_6T_Parent_App.tsx', type: 'file', parent: 'ui-ux', hasViewport: true },
  { id: 'ui2', name: '\u251C\u2500\u2500 Practico_Games_App.jsx', type: 'file', parent: 'ui-ux', hasViewport: true },
  { id: 'visual', name: '\u{1F4C1} Visual-Asset-Design', type: 'folder' },
  { id: 'vis1', name: '\u251C\u2500\u2500 Game_Visualizations.glb', type: 'file', parent: 'visual', hasViewport: true },
  { id: 'vis2', name: '\u2514\u2500\u2500 Visual_Style_Guide.css', type: 'file', parent: 'visual', hasViewport: true },
  { id: 'graphic', name: '\u{1F4C1} Graphic-Print-Media', type: 'folder' },
  { id: 'graph1', name: '\u251C\u2500\u2500 Curriculum_Book_Design.pdf', type: 'file', parent: 'graphic', hasViewport: false },
  { id: 'graph2', name: '\u2514\u2500\u2500 Social_Media_Creatives.jpg', type: 'file', parent: 'graphic', hasViewport: true },
  { id: 'team', name: '\u{1F4C1} Team-Leadership', type: 'folder' },
  { id: 'team1', name: '\u251C\u2500\u2500 Functional_Lead_Process.md', type: 'file', parent: 'team', hasViewport: false },
  { id: 'team2', name: '\u2514\u2500\u2500 Vendor_Management_Log.txt', type: 'file', parent: 'team', hasViewport: false },
];

export const initialOpenFolders = {
  'case-studies': false,
  'ui-ux': false,
  visual: false,
  graphic: false,
  team: false,
};

export const designReadmeContent = {
  title: '// Welcome to the Design Studio',
  intro:
    "As a designer entering the modern interface era, I'm showcasing my projects through this VS Code-style interface. This structure reflects a commitment to organization, logic, and production-ready design thinking.",
  instruction:
    'Explore my design projects and technical categories in the **EXPLORER MENU** on the left. Click on any file to view its design rationale or preview.',
  categories:
    '// Design Categories: Case Studies, UI-UX-Design, Visual-Asset-Design, Graphic-Print-Media, Team-Leadership.',
};
