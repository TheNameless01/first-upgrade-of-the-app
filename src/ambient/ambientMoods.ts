import type { MusicalMode, MusicSnapshot } from '../audio/types';
import type { PerformanceProfile } from '../services/performanceProfile';
import type {
  AmbientMoodTargets,
  AmbientPhase,
  InterpolatedAmbientMood,
} from './types';

export const BASE_MOOD_TARGETS: Record<MusicalMode, AmbientMoodTargets> = {
  discovery: {
    mode: 'discovery',
    targetButterflies: 3,
    targetFireflies: 22,
    butterflySpeedScale: 1.0,
    wingSpeedScale: 1.0,
    butterflyOpacity: 0.72,
    fireflySpeedScale: 1.0,
    fireflyGlowScale: 1.0,
    fireflyWarmth: 0.68,
    rippleIntensity: 1.0,
  },
  learning: {
    mode: 'learning',
    targetButterflies: 2,
    targetFireflies: 14,
    butterflySpeedScale: 0.62,
    wingSpeedScale: 0.72,
    butterflyOpacity: 0.58,
    fireflySpeedScale: 0.6,
    fireflyGlowScale: 0.78,
    fireflyWarmth: 0.92,
    rippleIntensity: 0.72,
  },
  'quiet-focus': {
    mode: 'quiet-focus',
    targetButterflies: 1,
    targetFireflies: 6,
    butterflySpeedScale: 0.42,
    wingSpeedScale: 0.55,
    butterflyOpacity: 0.38,
    fireflySpeedScale: 0.38,
    fireflyGlowScale: 0.46,
    fireflyWarmth: 0.82,
    rippleIntensity: 0.45,
  },
};

export function getProfileBudgetMultiplier(profile: PerformanceProfile): number {
  switch (profile) {
    case 'eco':
      return 0.55;
    case 'high':
      return 1.15;
    case 'balanced':
    default:
      return 0.9;
  }
}

export function getViewportBudgetMultiplier(width: number, height: number): number {
  const area = Math.max(1, width * height);
  // 1440x900 = 1.296M px -> 1.0x; 390x844 = 0.329M px -> ~0.55x
  const normalized = Math.sqrt(area / (1440 * 900));
  return Math.max(0.5, Math.min(1.15, normalized));
}

export function computeScaledMoodTargets(
  mode: MusicalMode,
  profile: PerformanceProfile,
  viewportWidth: number,
  viewportHeight: number,
  phase: AmbientPhase,
  musicEnabled: boolean,
  musicPaused: boolean,
): AmbientMoodTargets {
  const base = BASE_MOOD_TARGETS[mode];
  const scale =
    getProfileBudgetMultiplier(profile) *
    getViewportBudgetMultiplier(viewportWidth, viewportHeight);

  // When audio is active vs silently paused/disabled, preserve gentle visual life
  // while lightly tempering glow when music is explicitly paused.
  const quietFactor = musicEnabled && musicPaused ? 0.72 : 1.0;

  let phaseButterflyMul = 1;
  let phaseFireflyMul = 1;
  if (phase === 'fireflies-only') {
    phaseButterflyMul = 0;
    phaseFireflyMul = 1.12;
  } else if (phase === 'butterflies-only') {
    phaseButterflyMul = 1.05;
    phaseFireflyMul = 0.25;
  } else if (phase === 'calm-pause') {
    phaseButterflyMul = 0;
    phaseFireflyMul = 0.35;
  }

  const rawButterflies = Math.round(base.targetButterflies * scale * phaseButterflyMul);
  const rawFireflies = Math.round(base.targetFireflies * scale * phaseFireflyMul * quietFactor);

  return {
    ...base,
    targetButterflies:
      phaseButterflyMul > 0 && base.targetButterflies > 0
        ? Math.max(1, Math.min(4, rawButterflies))
        : 0,
    targetFireflies: Math.max(
      phase === 'calm-pause' ? 2 : 4,
      Math.min(28, rawFireflies),
    ),
    fireflyGlowScale: base.fireflyGlowScale * quietFactor,
  };
}

export function resolveEffectiveMood(snapshot: Pick<MusicSnapshot, 'activeMode' | 'targetMode' | 'status'>): MusicalMode {
  if (snapshot.status === 'crossfading' || snapshot.status === 'loading') {
    return snapshot.targetMode;
  }
  return snapshot.activeMode;
}

export function createInitialInterpolatedMood(targets: AmbientMoodTargets): InterpolatedAmbientMood {
  return {
    targetButterflies: targets.targetButterflies,
    targetFireflies: targets.targetFireflies,
    butterflySpeedScale: targets.butterflySpeedScale,
    wingSpeedScale: targets.wingSpeedScale,
    butterflyOpacity: targets.butterflyOpacity,
    fireflySpeedScale: targets.fireflySpeedScale,
    fireflyGlowScale: targets.fireflyGlowScale,
    fireflyWarmth: targets.fireflyWarmth,
    rippleIntensity: targets.rippleIntensity,
  };
}

export function interpolateMood(
  current: InterpolatedAmbientMood,
  target: AmbientMoodTargets,
  dtSeconds: number,
  rate = 1.15,
): void {
  const t = 1 - Math.exp(-Math.max(0, dtSeconds) * rate);
  current.targetButterflies += (target.targetButterflies - current.targetButterflies) * t;
  current.targetFireflies += (target.targetFireflies - current.targetFireflies) * t;
  current.butterflySpeedScale += (target.butterflySpeedScale - current.butterflySpeedScale) * t;
  current.wingSpeedScale += (target.wingSpeedScale - current.wingSpeedScale) * t;
  current.butterflyOpacity += (target.butterflyOpacity - current.butterflyOpacity) * t;
  current.fireflySpeedScale += (target.fireflySpeedScale - current.fireflySpeedScale) * t;
  current.fireflyGlowScale += (target.fireflyGlowScale - current.fireflyGlowScale) * t;
  current.fireflyWarmth += (target.fireflyWarmth - current.fireflyWarmth) * t;
  current.rippleIntensity += (target.rippleIntensity - current.rippleIntensity) * t;
}

export function pickNextAmbientPhase(
  current: AmbientPhase,
  mode: MusicalMode,
  rand = Math.random,
): { phase: AmbientPhase; durationSec: number } {
  const r = rand();
  if (mode === 'quiet-focus') {
    if (current === 'calm-pause' || r < 0.68) {
      return { phase: 'fireflies-only', durationSec: 18 + rand() * 14 };
    }
    if (r < 0.88) {
      return { phase: 'both', durationSec: 12 + rand() * 10 };
    }
    return { phase: 'calm-pause', durationSec: 10 + rand() * 8 };
  }

  if (mode === 'learning') {
    if (r < 0.5) return { phase: 'both', durationSec: 20 + rand() * 14 };
    if (r < 0.8) return { phase: 'fireflies-only', durationSec: 14 + rand() * 10 };
    if (r < 0.92) return { phase: 'butterflies-only', durationSec: 11 + rand() * 7 };
    return { phase: 'calm-pause', durationSec: 8 + rand() * 5 };
  }

  // discovery: lively mix with periodic rests
  if (r < 0.58) return { phase: 'both', durationSec: 22 + rand() * 14 };
  if (r < 0.78) return { phase: 'fireflies-only', durationSec: 12 + rand() * 8 };
  if (r < 0.92) return { phase: 'butterflies-only', durationSec: 12 + rand() * 8 };
  return { phase: 'calm-pause', durationSec: 7 + rand() * 5 };
}
