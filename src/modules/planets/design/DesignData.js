export const projectData = [
  { id: 'readme', name: 'ðŸ“„ Readme.md', type: 'file', hasViewport: false },
  { id: 'case-studies', name: 'ðŸ“ Case-Studies', type: 'folder' },
  { id: 'case1', name: 'â”œâ”€â”€ Comprehensive_Kreedo.md', type: 'file', parent: 'case-studies', hasViewport: true },
  { id: 'ui-ux', name: 'ðŸ“ UI-UX-Design', type: 'folder' },
  { id: 'ui1', name: 'â”œâ”€â”€ Kreedo_6T_Parent_App.tsx', type: 'file', parent: 'ui-ux', hasViewport: true },
  { id: 'ui2', name: 'â”œâ”€â”€ Practico_Games_App.jsx', type: 'file', parent: 'ui-ux', hasViewport: true },
  { id: 'visual', name: 'ðŸ“ Visual-Asset-Design', type: 'folder' },
  { id: 'vis1', name: 'â”œâ”€â”€ Game_Visualizations.glb', type: 'file', parent: 'visual', hasViewport: true },
  { id: 'vis2', name: 'â””â”€â”€ Visual_Style_Guide.css', type: 'file', parent: 'visual', hasViewport: true },
  { id: 'graphic', name: 'ðŸ“ Graphic-Print-Media', type: 'folder' },
  { id: 'graph1', name: 'â”œâ”€â”€ Curriculum_Book_Design.pdf', type: 'file', parent: 'graphic', hasViewport: false },
  { id: 'graph2', name: 'â””â”€â”€ Social_Media_Creatives.jpg', type: 'file', parent: 'graphic', hasViewport: true },
  { id: 'team', name: 'ðŸ“ Team-Leadership', type: 'folder' },
  { id: 'team1', name: 'â”œâ”€â”€ Functional_Lead_Process.md', type: 'file', parent: 'team', hasViewport: false },
  { id: 'team2', name: 'â””â”€â”€ Vendor_Management_Log.txt', type: 'file', parent: 'team', hasViewport: false },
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
  message: '("Yeah, I donâ€™t know the language â€” but hey, that doesnâ€™t mean Iâ€™m an idiot!");',
};
