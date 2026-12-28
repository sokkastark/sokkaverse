/**
 * Deterministic conversational & social replies for Sokka-AI.
 * Keeps onboard companion personality warm, curious, and concise without external APIs.
 */

function buildGreeting(rawQuery = '', isFollowupGreeting = false) {
  const lower = rawQuery.toLowerCase().trim();
  if (lower.startsWith('good morning')) {
    return isFollowupGreeting
      ? 'Good morning again! Where should we head next?'
      : "Good morning! I'm Sokka-AI, your onboard companion for exploring Sokkaverse. You can ask about Sokka, discover the five worlds, or ask me to take you somewhere.";
  }
  if (lower.startsWith('good afternoon')) {
    return isFollowupGreeting
      ? 'Good afternoon! Ready for our next stop?'
      : "Good afternoon! I'm Sokka-AI. Ready to explore Sokka's worlds, projects, or set a course aboard SV-01?";
  }
  if (lower.startsWith('good evening')) {
    return isFollowupGreeting
      ? 'Good evening! Still orbiting whenever you are ready.'
      : "Good evening! Welcome aboard SV-01. I'm Sokka-AI—where would you like to explore tonight?";
  }
  if (lower.includes('nice to meet you')) {
    return "Nice to meet you too! I'm Sokka-AI, your co-pilot through Sokkaverse. What catches your curiosity first?";
  }
  if (lower.startsWith('hello')) {
    return isFollowupGreeting
      ? 'Hello again! What else can I pull up for you?'
      : "Hello! Welcome aboard the SV-01 Sokka Explorer. I'm Sokka-AI—ask me about Sokka, his five creative worlds, or tell me where you'd like to fly.";
  }
  if (lower.startsWith('hey')) {
    return isFollowupGreeting
      ? 'Hey! Still right here—what should we check out?'
      : "Hey there! Glad you're aboard. I'm Sokka-AI—we can talk about Sokka Stark, explore the planets, or chart a course somewhere.";
  }
  return isFollowupGreeting
    ? 'Hi again! Need help with another world or project?'
    : "Hi! Welcome aboard Sokkaverse. I'm Sokka-AI, your companion here. Ask about Sokka, explore the five planets, or say where you'd like to go.";
}

function getActiveTopicHint(context) {
  if (!context || context.lastTurnOutOfScope) return null;
  if (context.activeWork?.title) return context.activeWork.title;
  if (context.activePlanet?.label) return context.activePlanet.label;
  if (context.activePortal?.label) return context.activePortal.label;
  return null;
}

export function composeConversationalResponse({ rawQuery, retrieval, context }) {
  const kind = retrieval?.conversationalKind || 'greeting';
  const activeHint = getActiveTopicHint(context);
  const isFollowupGreeting = Boolean(context && context.turnCount > 1);

  switch (kind) {
    case 'greeting':
      return buildGreeting(rawQuery, isFollowupGreeting);

    case 'status_check':
      if (/what'?s\s+up|whats\s+up|sup/i.test(rawQuery || '')) {
        return "All calm across the star charts aboard SV-01! We've got five creative worlds waiting to be explored—curious to look around or head somewhere specific?";
      }
      return "Systems aboard the SV-01 Sokka Explorer are running smoothly! I'm always ready to chart a course or explore Sokka's work with you. What's on your mind?";

    case 'self_intro':
      return "I'm Sokka-AI, your onboard companion aboard the SV-01 Sokka Explorer. Think of me as your co-pilot through Sokkaverse—I can walk you through Sokka's worlds, projects, and research connections, or lock navigation to fly you straight there.";

    case 'capabilities':
      return 'I can help you get to know Sokkanathan (Sokka Stark), explore the ideas and projects across his five worlds, trace how disciplines like anthropology and design connect, or pilot SV-01 directly to any planet or external gateway. What would you like to check out?';

    case 'gratitude':
      return activeHint
        ? `You're very welcome! Whenever you want to keep exploring ${activeHint}, check connections, or head somewhere else, just say the word.`
        : "You're very welcome! Let me know what you'd like to discover next aboard Sokkaverse.";

    case 'acknowledgement':
      if (activeHint) {
        return `Glad that caught your interest! If you'd like, we can dig deeper into ${activeHint}, see how it connects to the rest of Sokkaverse, or fly there directly.`;
      }
      return 'Glad that resonates! Whenever you feel like diving into a world, a project, or taking a flight aboard SV-01, I am right here.';

    case 'farewell':
      return 'Safe travels, explorer. SV-01 will hold orbit here whenever you feel like returning to Sokkaverse.';

    default:
      return "Hey! Welcome aboard Sokkaverse. Ask me anything about Sokka's journey, the five worlds, or where you'd like to fly next.";
  }
}
