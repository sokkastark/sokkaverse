const sokkaKnowledge = {
  identity: [
    'Sokkanathan, also known as Sokka Stark, is the creator of Sokkaverse.',
    'He combines design, storytelling, film-making, and technical experimentation into one creative identity.',
  ],
  work: [
    "Sokka's core zones in this universe are Design Studio, Cinematic Mind, Soul & Logic, Learner Terminal, and Sokka Lab.",
    'His work style blends visual design, product thinking, and narrative communication.',
  ],
  personality: [
    'Sokka values curiosity, continuous learning, and expressive storytelling.',
    'He approaches projects with both structure (logic) and emotion (soul).',
  ],
  contact: [
    "You can ask for Sokka's background, skills, goals, design approach, film interests, or ongoing projects.",
  ],
};

const scopeKeywords = [
  'sokka',
  'sokkanathan',
  'stark',
  'you',
  'your',
  'design',
  'film',
  'lab',
  'learning',
  'story',
  'career',
  'goal',
  'skill',
  'project',
  'portfolio',
  'why are you',
];

function isAboutSokka(query) {
  return scopeKeywords.some((keyword) => query.includes(keyword));
}

function createResponse(message, action = 'none', target) {
  return {
    message,
    action,
    ...(target ? { target } : {}),
  };
}

export function processCommand(input) {
  const query = input.trim().toLowerCase();

  if (!query) {
    return createResponse('Ask me anything about Sokkanathan (Sokka Stark), his story, work, skills, or vision.');
  }

  if (
    query.includes('show design work') ||
    query.includes('open design') ||
    query.includes('go to design') ||
    query.includes('take me to design')
  ) {
    return createResponse(
      "Opening Design Studio. Sokka's structured design work is waiting there.",
      'navigate',
      '/design'
    );
  }

  if (
    query.includes('show film work') ||
    query.includes('open film') ||
    query.includes('go to film') ||
    query.includes('take me to film') ||
    query.includes('open cinematic')
  ) {
    return createResponse(
      'Opening Cinematic Mind. This is where Sokka explores photography, videography, and story direction.',
      'navigate',
      '/film'
    );
  }

  if (
    query.includes('open soul') ||
    query.includes('go to soul') ||
    query.includes('take me to soul') ||
    query.includes('open soul and logic')
  ) {
    return createResponse('Opening Soul & Logic. Entering the reflective side of the Sokkaverse.', 'navigate', '/soul');
  }

  if (
    query.includes('open code') ||
    query.includes('go to code') ||
    query.includes('open learner terminal') ||
    query.includes('take me to learner terminal')
  ) {
    return createResponse(
      "Opening Learner Terminal. That's where Sokka's technical learning and experiments live.",
      'navigate',
      '/code'
    );
  }

  if (
    query.includes('open lab') ||
    query.includes('go to lab') ||
    query.includes('take me to lab') ||
    query.includes('open sokka lab')
  ) {
    return createResponse('Opening Sokka Lab. This is the space for research, prototypes, and experiments.', 'navigate', '/lab');
  }

  if (!isAboutSokka(query)) {
    return createResponse(
      "I'm focused on Sokkanathan (Sokka Stark). Please ask me about his background, skills, projects, design work, film work, or goals."
    );
  }

  if (query.includes('who are you') || query.includes('about you') || query.includes('who is sokka')) {
    return createResponse(sokkaKnowledge.identity.join(' '));
  }

  if (
    query.includes('what do you do') ||
    query.includes('work') ||
    query.includes('project') ||
    query.includes('portfolio')
  ) {
    return createResponse(sokkaKnowledge.work.join(' '));
  }

  if (query.includes('personality') || query.includes('mindset') || query.includes('why') || query.includes('soul')) {
    return createResponse(sokkaKnowledge.personality.join(' '));
  }

  if (query.includes('contact') || query.includes('reach') || query.includes('connect')) {
    return createResponse(sokkaKnowledge.contact.join(' '));
  }

  if (query.includes('design')) {
    return createResponse(
      "Sokka's design approach is user-centered and system-driven. In Design Studio, he showcases structured thinking, rationale, and execution-focused creativity."
    );
  }

  if (query.includes('film') || query.includes('cinematic') || query.includes('video') || query.includes('photography')) {
    return createResponse(
      "In Cinematic Mind, Sokka explores photography, videography, and storytelling direction. He treats visual media as narrative craft, from frame composition to concept-level vision."
    );
  }

  if (query.includes('code') || query.includes('learn') || query.includes('terminal')) {
    return createResponse(
      "Learner Terminal represents Sokka's builder mindset, continuous learning, experimentation, and applying technical knowledge to creative ideas."
    );
  }

  if (query.includes('lab') || query.includes('research') || query.includes('experiment')) {
    return createResponse('Sokka Lab is his experimentation zone for deep dives, prototypes, and idea validation.');
  }

  return createResponse(
    'Great question. I can answer that in the context of Sokkanathan (Sokka Stark). Ask about his journey, design work, film-making, learning path, or future goals.'
  );
}
