import type { AudioPreferences } from './types';

const AUDIO_PREFS_STORAGE_KEY = 'anatomia_audio_preferences_v1';

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  enabled: false,
  volume: 0.55,
  muted: false,
  controlMode: 'auto',
  preferredMode: 'discovery',
};

function clampVolume(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_AUDIO_PREFERENCES.volume;
  }
  return Math.max(0, Math.min(1, value));
}

export function loadAudioPreferences(): AudioPreferences {
  try {
    const raw = localStorage.getItem(AUDIO_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
    return {
      enabled: parsed.enabled === true,
      volume: clampVolume(parsed.volume),
      muted: parsed.muted === true,
      controlMode: parsed.controlMode === 'manual' ? 'manual' : 'auto',
      preferredMode:
        parsed.preferredMode === 'learning' || parsed.preferredMode === 'quiet-focus'
          ? parsed.preferredMode
          : 'discovery',
    };
  } catch {
    return { ...DEFAULT_AUDIO_PREFERENCES };
  }
}

export function saveAudioPreferences(prefs: AudioPreferences): void {
  try {
    localStorage.setItem(
      AUDIO_PREFS_STORAGE_KEY,
      JSON.stringify({
        enabled: prefs.enabled,
        volume: clampVolume(prefs.volume),
        muted: prefs.muted,
        controlMode: prefs.controlMode,
        preferredMode: prefs.preferredMode,
      }),
    );
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}
