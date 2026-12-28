import { getRouteForPlanet } from '../navigation/navigationEngine';
import { externalPortals } from '../../data/externalPortals';
import { planets } from '../../data/planets';
import {
  cinematicDimensionsContent,
  cinematicFirstContactMeta,
  cinematicIntroContent,
  cinematicTransmissionContent,
} from '../../modules/planets/cinematic-mind/data/content';
import {
  designFirstContactMeta,
  designReadmeContent,
  dimensionsSceneContent as designDimensionsContent,
  projectData as designLegacyProjectData,
  transmissionSceneContent as designTransmissionContent,
} from '../../modules/planets/design-studio/data/content';
import {
  LAB_EXPERIMENT_LIFECYCLE,
  labDimensionsContent,
  labFirstContactMeta,
  labIntroContent,
  labTransmissionContent,
} from '../../modules/planets/sokka-lab/data/content';
import {
  learnerDimensionsContent,
  learnerFirstContactMeta,
  learnerIntroContent,
  learnerTransmissionContent,
} from '../../modules/planets/learner-terminal/data/content';
import {
  soulDimensionsContent,
  soulFirstContactMeta,
  soulIntroContent,
  soulTransmissionContent,
} from '../../modules/planets/soul-and-logic/data/content';

function extractNamedProjectsFromText(text) {
  const match = text?.match(/including\s+([^.]+)/i);
  if (!match) return [];
  return match[1]
    .split(/,|\band\b/i)
    .map((item) => item.trim())
    .filter(Boolean);
}

function adaptDesignLegacyFiles(rawItems) {
  return rawItems
    .filter((item) => item.type === 'file' && item.id !== 'readme')
    .map((item) => {
      const isCaseStudy = item.parent === 'case-studies' || item.parent === 'ui-ux';
      return {
        id: item.id,
        title: item.name.replace(/^[^\w]+/, '').trim(),
        category: item.parent || 'general',
        workKind: isCaseStudy ? 'case-study' : 'supporting-asset',
      };
    });
}

export function adaptPlanetModules() {
  const metaById = Object.fromEntries(planets.map((p) => [p.id, p]));

  const specs = [
    {
      id: 'design',
      sourceModule: 'src/modules/planets/design-studio/data/content.js',
      firstContactMeta: designFirstContactMeta,
      transmission: designTransmissionContent.paragraphs,
      intro: [designReadmeContent.intro, designReadmeContent.categories],
      dimensions: designDimensionsContent.dimensions,
      dimensionsLead: designDimensionsContent.leadParagraphs,
      closingLine: designDimensionsContent.closingLine,
      namedWork: adaptDesignLegacyFiles(designLegacyProjectData),
      lifecycle: [],
      accessRestriction:
        'First Contact Stage: direct gallery pieces, full workshop project inventories, and detailed case-study files require Planetary Visa clearance.',
      aliases: ['design', 'design studio', 'studio', 'sec-01', 'gallery', 'workshop', 'observatory', 'ux', 'ui', 'kreedo', 'practico'],
    },
    {
      id: 'film',
      sourceModule: 'src/modules/planets/cinematic-mind/data/content.js',
      firstContactMeta: cinematicFirstContactMeta,
      transmission: cinematicTransmissionContent.paragraphs,
      intro: cinematicIntroContent.paragraphs,
      dimensions: cinematicDimensionsContent.dimensions,
      dimensionsLead: cinematicDimensionsContent.leadParagraphs,
      closingLine: '',
      namedWork: [],
      lifecycle: [],
      accessRestriction:
        'Story Vault Access Sealed: individual unreleased story titles, scripts, music video treatments, and specific production names remain withheld behind Planetary Visa clearance.',
      aliases: ['film', 'cinematic', 'cinematic mind', 'sec-02', 'cinema', 'filmmaking', 'story vault', 'music video', 'productions', 'collaboration dock'],
    },
    {
      id: 'soul',
      sourceModule: 'src/modules/planets/soul-and-logic/data/content.js',
      firstContactMeta: soulFirstContactMeta,
      transmission: soulTransmissionContent.paragraphs,
      intro: soulIntroContent.paragraphs,
      dimensions: soulDimensionsContent.dimensions,
      dimensionsLead: soulDimensionsContent.leadParagraphs,
      closingLine: '',
      namedWork: [],
      lifecycle: [],
      accessRestriction:
        'Inquiry Archive Sealed: deeper philosophical essays and discussion rooms require Planetary Visa clearance.',
      aliases: ['soul', 'logic', 'soul and logic', 'soul & logic', 'sec-03', 'philosophy', 'consciousness', 'forest of ideas', 'human nature', 'question room'],
    },
    {
      id: 'code',
      sourceModule: 'src/modules/planets/learner-terminal/data/content.js',
      firstContactMeta: learnerFirstContactMeta,
      transmission: learnerTransmissionContent.paragraphs,
      intro: learnerIntroContent.paragraphs,
      dimensions: learnerDimensionsContent.dimensions,
      dimensionsLead: learnerDimensionsContent.leadParagraphs,
      closingLine: '',
      namedWork: [
        {
          id: 'ignou-anthro',
          title: 'BSc Anthropology (IGNOU) & Gandhi Bazaar Visual Ethnography',
          category: 'academic-journey',
          workKind: 'academic-work',
        },
        {
          id: 'tech-stack',
          title: 'React, Next.js, AI/LLMs, Healthcare Tech, HL7 & Mirth Connect',
          category: 'technology-engineering',
          workKind: 'learning-track',
        },
        {
          id: 'hci-research',
          title: 'UX Research, Human-Computer Interaction & Cognitive Psychology',
          category: 'hci',
          workKind: 'learning-track',
        },
      ],
      lifecycle: [],
      accessRestriction:
        'Research Node Locked: full detailed study logs and timelines require Planetary Visa clearance.',
      aliases: ['code', 'learner', 'learner terminal', 'sec-04', 'ignou', 'anthropology', 'gandhi bazaar', 'ethnography', 'react', 'nextjs', 'hl7', 'mirth', 'hci', 'ux research'],
    },
    {
      id: 'lab',
      sourceModule: 'src/modules/planets/sokka-lab/data/content.js',
      firstContactMeta: labFirstContactMeta,
      transmission: labTransmissionContent.paragraphs,
      intro: labIntroContent.paragraphs,
      dimensions: labDimensionsContent.dimensions,
      dimensionsLead: labDimensionsContent.leadParagraphs,
      closingLine: '',
      namedWork: extractNamedProjectsFromText(
        labDimensionsContent.dimensions.find((d) => d.id === 'digital-innovations')?.description || ''
      ).map((title) => ({
        id: `lab-${title.toLowerCase()}`,
        title,
        category: 'digital-innovations',
        workKind: 'project',
      })),
      lifecycle: LAB_EXPERIMENT_LIFECYCLE,
      accessRestriction:
        'Lab Divisions Restricted: interactive prototype demos and unreleased builds require Planetary Visa clearance.',
      aliases: ['lab', 'sokka lab', 'sec-05', 'experiments', 'prototypes', 'inventions', 'rwive', 'fluxa', 'zhero', 'skycafe', 'zenride', 'robotics', 'iot', 'threejs', 'voice ai', 'agents'],
    },
  ];

  return specs.map((spec) => {
    const base = metaById[spec.id] || {};
    return {
      ...spec,
      label: base.label || spec.firstContactMeta?.destination || spec.id,
      tagline: base.tagline || '',
      description: base.description || '',
      sectorCode: base.sectorCode || spec.firstContactMeta?.sectorCode || '',
      coords3D: base.coords3D || [],
      route: getRouteForPlanet(spec.id),
      theme: base.theme || '',
    };
  });
}

export function adaptExternalPortalModules() {
  return externalPortals.map((portal) => ({
    id: portal.id,
    label: portal.label,
    tagline: portal.tagline,
    description: portal.description,
    externalUrl: portal.externalUrl,
    destinationHost: portal.destinationHost,
    classification: portal.classification,
    sectorCode: portal.sectorCode,
    sourceModule: 'src/data/externalPortals.js',
    aliases:
      portal.id === 'portal-website'
        ? ['website', 'starks website', 'personal website', 'portfolio website', 'aura360', 'ext-01']
        : ['linkedin', 'linkedin network', 'professional network', 'ext-02'],
  }));
}

export function adaptCrossPlanetConnections() {
  return [
    {
      id: 'conn-anthropology-ux',
      title: 'Anthropology, Human Nature & UX Research Bridge',
      relatedEntities: ['code', 'soul', 'design'],
      factType: 'inferred',
      sourceModule: 'src/modules/planets/learner-terminal/data/content.js + soul-and-logic/data/content.js + design-studio/data/content.js',
      summary:
        'Learner Terminal directly connects Sokka Stark’s BSc Anthropology (IGNOU) and Gandhi Bazaar visual ethnography work with Human-Computer Interaction, cognitive psychology, UX research, and product design.',
      details:
        'Soul & Logic reinforces this via its Human Nature dimension (human behaviour, culture, and anthropology), while Design Studio applies those observations inside The Observatory and The Workshop to turn human understanding into products and experiences.',
      aliases: ['anthropology', 'ux', 'ux research', 'hci', 'ethnography', 'gandhi bazaar', 'human nature', 'psychology', 'observatory', 'connection', 'bridge'],
    },
    {
      id: 'conn-creative-tech-3d',
      title: 'Creative Technology & Interactive 3D Engineering',
      relatedEntities: ['lab', 'design', 'code'],
      factType: 'inferred',
      sourceModule: 'src/modules/planets/sokka-lab/data/content.js + learner-terminal/data/content.js + design-studio/data/content.js',
      summary:
        'Sokka Lab’s Creative Technology and AI Experiments divisions combine Three.js, interactive 3D, local LLMs, and AI agents with React/Next.js frontend architecture from Learner Terminal and visual systems from Design Studio.',
      details:
        'This multidisciplinary stack powers interactive digital products and Sokkaverse itself aboard the SV-01 Sokka Explorer.',
      aliases: ['threejs', '3d', 'react', 'nextjs', 'frontend', 'creative coding', 'ai', 'llm', 'tech stack'],
    },
    {
      id: 'conn-story-design',
      title: 'Storytelling, Visual Media & Product Design Alignment',
      relatedEntities: ['film', 'design', 'portal-website'],
      factType: 'inferred',
      sourceModule: 'src/modules/planets/cinematic-mind/data/content.js + design-studio/data/content.js + data/externalPortals.js',
      summary:
        'Cinematic Mind treats visual framing and narrative as emotional experiences, complementing Design Studio’s visual expressions in The Gallery and product experiences in The Workshop.',
      details:
        'Together they reflect Sokkanathan’s blend of structured logic and expressive storytelling, with Starks Website serving as the external digital flagship.',
      aliases: ['storytelling', 'visual', 'film', 'design', 'portfolio', 'narrative', 'cinema'],
    },
  ];
}
