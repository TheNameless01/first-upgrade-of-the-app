import type { AudioContextInput, MusicalMode } from './types';

/**
 * Explicit context-to-musical-mode mapping backed by typed route & overlay state
 * (never relies on brittle URL substrings).
 *
 * Returns `null` when the current context must preserve the previously active
 * musical mode (e.g., Settings).
 */
export function resolveMusicalModeForContext(
  ctx: AudioContextInput,
): MusicalMode | null {
  if (ctx.isJourneyOpen) {
    return 'discovery';
  }

  switch (ctx.section) {
    case 'home':
    case 'library':
    case 'detail':
    case 'explorer':
      return 'discovery';
    case 'learn':
    case 'progress':
      return 'learning';
    case 'quizzes':
      return 'quiet-focus';
    case 'settings':
      return null;
  }
}
