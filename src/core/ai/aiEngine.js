import { getDefaultContextManager, resetDefaultContextManager } from './contextManager';
import { handleConversationTurn, resetConversationSession } from './conversationOrchestrator';
import { composeResponse } from './responseComposer';

const RESET_COMMAND_RE = /^(\/clear|\/reset|clear(\s+(the\s+)?(chat|conversation|session|context|history))?|reset(\s+(the\s+)?(chat|conversation|session|context))?)\.?$/i;
const UI_COMMANDS = [
  { pattern: /^(close|hide|exit|shut)\s+(the\s+)?(ai\s+)?(terminal|console)\.?$/i, action: 'ui_close', message: 'Closing the Sokka-AI console. Click AI Terminal whenever you want to reopen comms.' },
  { pattern: /^(minimize|minimise|collapse)\s+(the\s+)?(ai\s+)?(terminal|console)\.?$/i, action: 'ui_minimize', message: 'Minimizing the Sokka-AI console to the launcher bar.' },
  { pattern: /^(maximize|maximise|expand|fullscreen)\s+(the\s+)?(ai\s+)?(terminal|console)\.?$/i, action: 'ui_maximize', message: 'Expanding the Sokka-AI console to full command view.' },
  { pattern: /^(restore|unmaximize|unmaximise|normal\s+size)\s+(the\s+)?(ai\s+)?(terminal|console)\.?$/i, action: 'ui_restore', message: 'Restoring the Sokka-AI console to standard size.' },
];

export function processCommand(input, options = {}) {
  const raw = typeof input === 'string' ? input.trim() : '';
  const contextManager = options.contextManager || getDefaultContextManager();

  if (!raw) {
    return {
      message:
        'Ask me anything about Sokkanathan (Sokka Stark), the five Sokkaverse worlds, projects, learning tracks, or say "Open <destination>".',
      action: 'none',
      target: null,
      navTarget: null,
      intent: 'AMBIGUOUS',
      isSupported: true,
      needsClarification: true,
    };
  }

  for (const cmd of UI_COMMANDS) {
    if (cmd.pattern.test(raw)) {
      return {
        message: cmd.message,
        action: cmd.action,
        target: null,
        navTarget: null,
        intent: 'UI_COMMAND',
        isSupported: true,
        needsClarification: false,
      };
    }
  }

  if (RESET_COMMAND_RE.test(raw)) {
    const cleared = resetConversationSession(contextManager);
    return {
      message: 'Conversation session cleared. Ready for a fresh transmission.',
      action: 'clear',
      target: null,
      navTarget: null,
      intent: 'SYSTEM_RESET',
      isSupported: true,
      needsClarification: false,
      context: cleared,
    };
  }

  try {
    const turnResult = handleConversationTurn(raw, {
      contextManager,
      limit: options.limit || 5,
    });
    const composed = composeResponse(turnResult);

    return {
      message: composed.message,
      action: composed.action || 'none',
      target: composed.target || null,
      navTarget: composed.navTarget || null,
      intent: turnResult.retrieval.intent,
      isSupported: Boolean(turnResult.retrieval.isSupported),
      needsClarification: Boolean(turnResult.retrieval.needsClarification),
      confidence: turnResult.retrieval.confidence ?? 0,
      resolutionType: turnResult.resolution?.resolutionType || 'direct',
      resolvedQuery: turnResult.resolvedQuery,
      context: turnResult.context,
    };
  } catch {
    return {
      message:
        'Sokka-AI telemetry encountered an internal processing error. Please rephrase your question or ask about a specific Sokkaverse planet.',
      action: 'none',
      target: null,
      navTarget: null,
      intent: 'ERROR',
      isSupported: false,
      needsClarification: false,
      usedFallbackError: true,
    };
  }
}

export { getDefaultContextManager, resetConversationSession, resetDefaultContextManager };
