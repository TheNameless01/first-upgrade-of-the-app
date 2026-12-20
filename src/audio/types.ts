export type MusicalMode = 'discovery' | 'learning' | 'quiet-focus';

export type AudioControlMode = 'auto' | 'manual';

export type PlaybackStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'crossfading'
  | 'unavailable'
  | 'error';

export type AudioErrorReason =
  | 'asset-unavailable'
  | 'autoplay-blocked'
  | 'playback-failed';

export interface MusicTrackSpec {
  mode: MusicalMode;
  id: string;
  titleKey: string;
  subtitleKey: string;
  slug: string;
  /** Ordered audio candidates relative to origin (Opus OGG -> AAC M4A -> MP3). */
  candidateUrls: readonly string[];
  scoreUrl: string;
  specUrl: string;
  loop: boolean;
  /** Normalized per-track trim (0..1) so quiet-focus stays naturally softer. */
  gainTrim: number;
  bpm: number;
  musicalKey: string;
}

export interface AudioPreferences {
  /** Strictly false on first visit to respect autoplay policies. */
  enabled: boolean;
  /** Master volume 0.0 to 1.0 */
  volume: number;
  muted: boolean;
  controlMode: AudioControlMode;
  /** Selected mode retained for manual mode or quick restore. */
  preferredMode: MusicalMode;
}

export interface AudioContextInput {
  section:
    | 'home'
    | 'library'
    | 'detail'
    | 'explorer'
    | 'learn'
    | 'quizzes'
    | 'progress'
    | 'settings';
  isJourneyOpen?: boolean;
}

export interface MusicSnapshot {
  enabled: boolean;
  status: PlaybackStatus;
  activeMode: MusicalMode;
  targetMode: MusicalMode;
  controlMode: AudioControlMode;
  preferredMode: MusicalMode;
  volume: number;
  muted: boolean;
  userPaused: boolean;
  crossfadeProgress: number; // 0 when steady, 0..1 during transition
  lastErrorReason: AudioErrorReason | null;
}

/**
 * Minimal deck interface decoupled from DOM HTMLAudioElement so both real browser
 * playback and deterministic unit-test decks share identical crossfade/state logic.
 */
export interface AudioDeckAdapter {
  readonly id: string;
  src: string;
  loop: boolean;
  volume: number;
  muted: boolean;
  currentTime: number;
  readonly paused: boolean;
  load(url: string): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  dispose(): void;
}
