import type { MusicalMode, MusicTrackSpec } from './types';

export const MUSIC_TRACK_REGISTRY: Record<MusicalMode, MusicTrackSpec> = {
  discovery: {
    mode: 'discovery',
    id: 'the-unknown',
    titleKey: 'music.tracks.discoveryTitle',
    subtitleKey: 'music.tracks.discoveryDesc',
    slug: 'discovery-mysterious-piano',
    candidateUrls: [
      '/audio/discovery-mysterious-piano/the-unknown.ogg',
      '/audio/discovery-mysterious-piano/the-unknown.m4a',
      '/audio/discovery-mysterious-piano/the-unknown.mp3',
    ],
    scoreUrl: '/audio/discovery-mysterious-piano/the-unknown.mid',
    specUrl: '/audio/discovery-mysterious-piano/the-unknown.spec.json',
    loop: true,
    gainTrim: 0.92,
    bpm: 66,
    musicalKey: 'D Dorian',
  },
  learning: {
    mode: 'learning',
    id: 'the-study',
    titleKey: 'music.tracks.learningTitle',
    subtitleKey: 'music.tracks.learningDesc',
    slug: 'learning-cozy-piano',
    candidateUrls: [
      '/audio/learning-cozy-piano/the-study.ogg',
      '/audio/learning-cozy-piano/the-study.m4a',
      '/audio/learning-cozy-piano/the-study.mp3',
    ],
    scoreUrl: '/audio/learning-cozy-piano/the-study.mid',
    specUrl: '/audio/learning-cozy-piano/the-study.spec.json',
    loop: true,
    gainTrim: 0.88,
    bpm: 56,
    musicalKey: 'F Major',
  },
  'quiet-focus': {
    mode: 'quiet-focus',
    id: 'quiet-focus',
    titleKey: 'music.tracks.quietFocusTitle',
    subtitleKey: 'music.tracks.quietFocusDesc',
    slug: 'quiet-focus-piano',
    candidateUrls: [
      '/audio/quiet-focus-piano/quiet-focus.ogg',
      '/audio/quiet-focus-piano/quiet-focus.m4a',
      '/audio/quiet-focus-piano/quiet-focus.mp3',
    ],
    scoreUrl: '/audio/quiet-focus-piano/quiet-focus.mid',
    specUrl: '/audio/quiet-focus-piano/quiet-focus.spec.json',
    loop: true,
    gainTrim: 0.72,
    bpm: 48,
    musicalKey: 'F Major / Open Fifths',
  },
};

export const MUSICAL_MODE_ORDER: readonly MusicalMode[] = [
  'discovery',
  'learning',
  'quiet-focus',
] as const;

export function getTrackForMode(mode: MusicalMode): MusicTrackSpec {
  return MUSIC_TRACK_REGISTRY[mode];
}

/**
 * Transition durations calibrated per emotional transition requirement:
 * - Discovery <-> Learning: 8.0s (6-10s smooth thematic pivot)
 * - Learning <-> Quiet Focus: 5.5s (4-7s gentle dimming)
 * - Quiet Focus <-> Discovery: 7.5s (6-10s re-opening sense of wonder)
 */
export function getTransitionDurationMs(from: MusicalMode, to: MusicalMode): number {
  if (from === to) return 0;
  if (
    (from === 'discovery' && to === 'learning') ||
    (from === 'learning' && to === 'discovery')
  ) {
    return 8000;
  }
  if (
    (from === 'learning' && to === 'quiet-focus') ||
    (from === 'quiet-focus' && to === 'learning')
  ) {
    return 5500;
  }
  if (
    (from === 'quiet-focus' && to === 'discovery') ||
    (from === 'discovery' && to === 'quiet-focus')
  ) {
    return 7500;
  }
  return 6500;
}
