#!/usr/bin/env npx tsx
import assert from 'node:assert/strict';
import {
  BASE_MOOD_TARGETS,
  computeScaledMoodTargets,
  createInitialInterpolatedMood,
  interpolateMood,
  pickNextAmbientPhase,
  resolveEffectiveMood,
} from '../src/ambient/ambientMoods';
import {
  createAmbientSimulationState,
  stepAmbientSimulation,
  triggerAmbientClick,
} from '../src/ambient/ambientSimulation';
import {
  DEFAULT_AMBIENT_PREFERENCES,
  loadAmbientPreferences,
  saveAmbientPreferences,
} from '../src/services/ambientPreferences';
import type { PointerTrackerState } from '../src/ambient/types';

function runTest(name: string, fn: () => void): void {
  fn();
  console.log(`PASS: ${name}`);
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

runTest('Mood scaling adapts cleanly across Discovery, Learning, and Quiet Focus', () => {
  const discovery = computeScaledMoodTargets('discovery', 'balanced', 1440, 900, 'both', true, false);
  const learning = computeScaledMoodTargets('learning', 'balanced', 1440, 900, 'both', true, false);
  const quiet = computeScaledMoodTargets('quiet-focus', 'balanced', 1440, 900, 'both', true, false);

  assert.ok(discovery.targetFireflies > learning.targetFireflies);
  assert.ok(learning.targetFireflies > quiet.targetFireflies);
  assert.ok(discovery.butterflySpeedScale > learning.butterflySpeedScale);
  assert.ok(learning.butterflySpeedScale > quiet.butterflySpeedScale);
  assert.ok(discovery.fireflyGlowScale > quiet.fireflyGlowScale);
});

runTest('Performance profile and viewport size bound particle budgets cleanly', () => {
  const desktopHigh = computeScaledMoodTargets('discovery', 'high', 1440, 900, 'both', true, false);
  const mobileEco = computeScaledMoodTargets('discovery', 'eco', 390, 844, 'both', true, false);

  assert.ok(desktopHigh.targetFireflies > mobileEco.targetFireflies);
  assert.ok(desktopHigh.targetFireflies <= 28);
  assert.ok(mobileEco.targetFireflies >= 4);
  assert.ok(desktopHigh.targetButterflies <= 4);
  assert.ok(mobileEco.targetButterflies >= 1);
});

runTest('Natural phase variations modulate presence bounds accurately', () => {
  const ffOnly = computeScaledMoodTargets('discovery', 'balanced', 1440, 900, 'fireflies-only', false, false);
  const bfOnly = computeScaledMoodTargets('discovery', 'balanced', 1440, 900, 'butterflies-only', false, false);
  const calm = computeScaledMoodTargets('learning', 'balanced', 1440, 900, 'calm-pause', false, false);

  assert.equal(ffOnly.targetButterflies, 0);
  assert.ok(ffOnly.targetFireflies >= 4);
  assert.ok(bfOnly.targetButterflies >= 1);
  assert.equal(calm.targetButterflies, 0);
  assert.ok(calm.targetFireflies >= 2 && calm.targetFireflies < ffOnly.targetFireflies);

  const next = pickNextAmbientPhase('both', 'quiet-focus', () => 0.4);
  assert.ok(next.durationSec >= 8);
});

runTest('Mood interpolation and crossfade target resolution converge smoothly', () => {
  assert.equal(
    resolveEffectiveMood({ activeMode: 'discovery', targetMode: 'learning', status: 'crossfading' }),
    'learning',
  );
  assert.equal(
    resolveEffectiveMood({ activeMode: 'discovery', targetMode: 'learning', status: 'playing' }),
    'discovery',
  );

  const current = createInitialInterpolatedMood(BASE_MOOD_TARGETS.discovery);
  for (let i = 0; i < 60; i++) {
    interpolateMood(current, BASE_MOOD_TARGETS['quiet-focus'], 0.05, 1.5);
  }
  assert.ok(Math.abs(current.butterflySpeedScale - BASE_MOOD_TARGETS['quiet-focus'].butterflySpeedScale) < 0.05);
  assert.ok(Math.abs(current.fireflyGlowScale - BASE_MOOD_TARGETS['quiet-focus'].fireflyGlowScale) < 0.05);
});

runTest('Simulation spawns bounded creatures, moves cleanly, and reacts to pointer & click ripples', () => {
  const sim = createAmbientSimulationState(1280, 800, 'discovery', 'balanced', true, false, () => 0.42);
  assert.ok(sim.fireflies.length > 0 && sim.fireflies.length <= 28);
  assert.ok(sim.butterflies.length >= 1 && sim.butterflies.length <= 4);

  const ff = sim.fireflies[0];
  ff.x = 500;
  ff.y = 400;
  ff.boostAlpha = 0;

  const butterfly = sim.butterflies[0];
  butterfly.x = 540;
  butterfly.y = 410;
  butterfly.scatterBoost = 0;

  triggerAmbientClick(sim, 515, 405);
  assert.equal(sim.ripples.length, 1);
  assert.ok(ff.boostAlpha > 0);
  assert.ok(butterfly.scatterBoost > 0);

  const pointer: PointerTrackerState = {
    active: true,
    x: 520,
    y: 410,
    vx: 12,
    vy: -8,
    lastMoveAt: 1000,
  };

  const prevBx = butterfly.x;
  const prevBy = butterfly.y;
  for (let step = 0; step < 30; step++) {
    stepAmbientSimulation(
      sim,
      { activeMode: 'learning', targetMode: 'learning', status: 'playing', enabled: true, userPaused: false },
      'balanced',
      pointer,
      1280,
      800,
      0.033,
      () => 0.5,
    );
  }

  assert.ok(Number.isFinite(butterfly.x) && Number.isFinite(butterfly.y));
  assert.ok(Math.hypot(butterfly.x - prevBx, butterfly.y - prevBy) > 0.5);
  assert.ok(sim.ripples[0].age > 0.9);
});

runTest('Ambient preferences persist cleanly in localStorage with safe default fallback', () => {
  (globalThis as unknown as { localStorage: Storage }).localStorage = createMemoryStorage();

  const initial = loadAmbientPreferences();
  assert.deepEqual(initial, DEFAULT_AMBIENT_PREFERENCES);
  assert.equal(initial.enabled, true);

  saveAmbientPreferences({ enabled: false });
  assert.equal(loadAmbientPreferences().enabled, false);

  saveAmbientPreferences({ enabled: true });
  assert.equal(loadAmbientPreferences().enabled, true);
});

console.log('\nAll ambient atmosphere engine tests passed cleanly.');
