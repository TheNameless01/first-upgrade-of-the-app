import type { MusicalMode } from '../audio/types';

export type AmbientPhase = 'both' | 'fireflies-only' | 'butterflies-only' | 'calm-pause';

export type ButterflyMorph = 'swallowtail-cream' | 'fritillary-ochre' | 'dusk-slate';

export interface AmbientMoodTargets {
  mode: MusicalMode;
  targetButterflies: number;
  targetFireflies: number;
  butterflySpeedScale: number;
  wingSpeedScale: number;
  butterflyOpacity: number;
  fireflySpeedScale: number;
  fireflyGlowScale: number;
  fireflyWarmth: number; // 0 = cool slate-teal accent, 1 = warm gold-amber
  rippleIntensity: number;
}

export interface InterpolatedAmbientMood {
  targetButterflies: number;
  targetFireflies: number;
  butterflySpeedScale: number;
  wingSpeedScale: number;
  butterflyOpacity: number;
  fireflySpeedScale: number;
  fireflyGlowScale: number;
  fireflyWarmth: number;
  rippleIntensity: number;
}

export interface ButterflyEntity {
  id: number;
  morph: ButterflyMorph;
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  targetHeading: number;
  baseSpeed: number;
  size: number;
  depth: number; // 0.65 (far) .. 1.15 (near)
  flapPhase: number;
  flapRate: number;
  hoverTimer: number;
  wanderPhase: number;
  wanderFreq: number;
  life: number;
  maxLife: number;
  fadeAlpha: number;
  state: 'entering' | 'cruising' | 'hovering' | 'exiting';
  scatterBoost: number;
}

export interface FireflyEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number; // 0.55 .. 1.1
  radius: number;
  pulsePhase: number;
  pulseSpeed: number;
  wanderAngle: number;
  warmTint: number; // 0 .. 1
  baseAlpha: number;
  boostAlpha: number;
  trail: Array<{ x: number; y: number }>;
  clusterAnchorIndex: number;
}

export interface ClickRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxRadius: number;
  strength: number;
}

export interface PointerTrackerState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lastMoveAt: number;
}
