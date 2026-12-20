const AMBIENT_PREFS_STORAGE_KEY = 'anatomia_ambient_life_v1';

export interface AmbientPreferences {
  enabled: boolean;
}

export const DEFAULT_AMBIENT_PREFERENCES: AmbientPreferences = {
  enabled: true,
};

export function loadAmbientPreferences(): AmbientPreferences {
  try {
    const raw = localStorage.getItem(AMBIENT_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AMBIENT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<AmbientPreferences>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
    };
  } catch {
    return { ...DEFAULT_AMBIENT_PREFERENCES };
  }
}

export function saveAmbientPreferences(prefs: AmbientPreferences): void {
  try {
    localStorage.setItem(
      AMBIENT_PREFS_STORAGE_KEY,
      JSON.stringify({
        enabled: prefs.enabled,
      }),
    );
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}
