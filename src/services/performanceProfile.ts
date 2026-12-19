// Performance Profile Configuration

export type PerformanceProfile = 'eco' | 'balanced' | 'high';

export interface PerformanceProfileConfig {
  id: PerformanceProfile;
  /** Maximum raw GLB ArrayBuffer bytes retained in the LRU cache (0 disables caching). */
  maxGlbCacheBytes: number;
  /** Pointermove raycast throttle interval in milliseconds. */
  hoverThrottleMs: number;
  /** Maximum concurrent lazy Human GLB module downloads/decodes. */
  humanModuleConcurrency: number;
  /** Enable smooth damping on OrbitControls (disabled automatically on software WebGL). */
  enableDamping: boolean;
  /** Preload active species learning JSON in background after opening Explorer. */
  preloadLearningPack: boolean;
}

export const PERFORMANCE_PROFILES: Record<PerformanceProfile, PerformanceProfileConfig> = {
  eco: {
    id: 'eco',
    maxGlbCacheBytes: 0,
    hoverThrottleMs: 90,
    humanModuleConcurrency: 2,
    enableDamping: false,
    preloadLearningPack: false,
  },
  balanced: {
    id: 'balanced',
    maxGlbCacheBytes: 24 * 1024 * 1024, // 24 MB raw GLB buffer cache
    hoverThrottleMs: 45,
    humanModuleConcurrency: 3,
    enableDamping: true,
    preloadLearningPack: true,
  },
  high: {
    id: 'high',
    maxGlbCacheBytes: 56 * 1024 * 1024, // 56 MB raw GLB buffer cache
    hoverThrottleMs: 24,
    humanModuleConcurrency: 6,
    enableDamping: true,
    preloadLearningPack: true,
  },
};

const STORAGE_KEY = 'anatomia_performance_profile';

export function loadPerformanceProfile(): PerformanceProfile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'eco' || saved === 'balanced' || saved === 'high') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'balanced';
}

export function savePerformanceProfile(profile: PerformanceProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, profile);
  } catch {
    // ignore storage errors
  }
}
