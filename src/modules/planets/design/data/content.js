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

export const designPlaceholderContent = {
  body: 'This is the rationale/code view for the selected project. ',
  note: '// Here will be the detailed case study, user flow, or technical specifications for this design.',
  viewportPrefix: ' [Image/Design Preview of ',
  viewportSuffix: ' goes here] ',
};

export const designTerminalContent = {
  title: "Sokka's Design Manifesto",
  prefix: 'const designPhilosophy = ',
  message: '("Yeah, I do not know the language - but that does not mean I am an idiot!");',
};
