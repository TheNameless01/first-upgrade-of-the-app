import {
  computeScaledMoodTargets,
  createInitialInterpolatedMood,
  interpolateMood,
  pickNextAmbientPhase,
  resolveEffectiveMood,
} from './ambientMoods';
import type { MusicalMode, MusicSnapshot } from '../audio/types';
import type { PerformanceProfile } from '../services/performanceProfile';
import type {
  AmbientPhase,
  ButterflyEntity,
  ButterflyMorph,
  ClickRipple,
  FireflyEntity,
  InterpolatedAmbientMood,
  PointerTrackerState,
} from './types';

const MORPHS: ButterflyMorph[] = ['swallowtail-cream', 'fritillary-ochre', 'dusk-slate'];

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export interface AmbientSimulationState {
  nextId: number;
  phase: AmbientPhase;
  phaseRemainingSec: number;
  spawnCooldownSec: number;
  butterflies: ButterflyEntity[];
  fireflies: FireflyEntity[];
  ripples: ClickRipple[];
  clusters: Array<{ x: number; y: number; vx: number; vy: number }>;
  mood: InterpolatedAmbientMood;
}

export function createAmbientSimulationState(
  width: number,
  height: number,
  mode: MusicalMode,
  profile: PerformanceProfile,
  musicEnabled: boolean,
  musicPaused: boolean,
  rand = Math.random,
): AmbientSimulationState {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const targets = computeScaledMoodTargets(
    mode,
    profile,
    safeW,
    safeH,
    'both',
    musicEnabled,
    musicPaused,
  );

  const clusters = [
    { x: safeW * 0.2, y: safeH * 0.28, vx: 6, vy: 4 },
    { x: safeW * 0.78, y: safeH * 0.36, vx: -5, vy: 5 },
    { x: safeW * 0.52, y: safeH * 0.74, vx: 4, vy: -5 },
  ];

  const state: AmbientSimulationState = {
    nextId: 1,
    phase: 'both',
    phaseRemainingSec: 20 + rand() * 10,
    spawnCooldownSec: 0.4,
    butterflies: [],
    fireflies: [],
    ripples: [],
    clusters,
    mood: createInitialInterpolatedMood(targets),
  };

  // Seed initial subtle fireflies so canvas isn't blank on arrival
  for (let i = 0; i < targets.targetFireflies; i++) {
    state.fireflies.push(spawnFirefly(state, safeW, safeH, rand));
  }

  // Seed 1 initial gentle butterfly entering from the margin (unless quiet-focus eco is 0)
  if (targets.targetButterflies > 0) {
    state.butterflies.push(spawnButterfly(state, safeW, safeH, rand));
  }

  return state;
}

export function spawnButterfly(
  state: AmbientSimulationState,
  width: number,
  height: number,
  rand = Math.random,
): ButterflyEntity {
  const edge = Math.floor(rand() * 4); // 0=left, 1=right, 2=top, 3=bottom
  const pad = 34;
  let x = 0;
  let y = 0;
  let targetX = width * (0.25 + rand() * 0.5);
  let targetY = height * (0.18 + rand() * 0.64);

  if (edge === 0) {
    x = -pad;
    y = height * (0.12 + rand() * 0.76);
    targetX = width * (0.55 + rand() * 0.35);
  } else if (edge === 1) {
    x = width + pad;
    y = height * (0.12 + rand() * 0.76);
    targetX = width * (0.1 + rand() * 0.35);
  } else if (edge === 2) {
    x = width * (0.14 + rand() * 0.72);
    y = -pad;
    targetY = height * (0.45 + rand() * 0.4);
  } else {
    x = width * (0.14 + rand() * 0.72);
    y = height + pad;
    targetY = height * (0.15 + rand() * 0.4);
  }

  const heading = Math.atan2(targetY - y, targetX - x);
  const morph = MORPHS[Math.floor(rand() * MORPHS.length)];
  const depth = 0.72 + rand() * 0.4;

  return {
    id: state.nextId++,
    morph,
    x,
    y,
    vx: Math.cos(heading) * 34,
    vy: Math.sin(heading) * 34,
    heading,
    targetHeading: heading,
    baseSpeed: 32 + rand() * 24,
    size: 13 + rand() * 6,
    depth,
    flapPhase: rand() * Math.PI * 2,
    flapRate: 6.2 + rand() * 2.4,
    hoverTimer: 0,
    wanderPhase: rand() * Math.PI * 2,
    wanderFreq: 0.75 + rand() * 0.55,
    life: 0,
    maxLife: 17 + rand() * 14,
    fadeAlpha: 0,
    state: 'entering',
    scatterBoost: 0,
  };
}

export function spawnFirefly(
  state: AmbientSimulationState,
  width: number,
  height: number,
  rand = Math.random,
): FireflyEntity {
  const clusterIndex = Math.floor(rand() * state.clusters.length);
  const anchor = state.clusters[clusterIndex];
  const spreadX = Math.min(260, width * 0.32);
  const spreadY = Math.min(220, height * 0.32);
  const useCluster = rand() < 0.6;
  const x = useCluster
    ? Math.max(16, Math.min(width - 16, anchor.x + (rand() - 0.5) * 2 * spreadX))
    : rand() * width;
  const y = useCluster
    ? Math.max(16, Math.min(height - 16, anchor.y + (rand() - 0.5) * 2 * spreadY))
    : rand() * height;
  const angle = rand() * Math.PI * 2;
  const speed = 8 + rand() * 12;

  return {
    id: state.nextId++,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    depth: 0.62 + rand() * 0.48,
    radius: 1.8 + rand() * 1.6,
    pulsePhase: rand() * Math.PI * 2,
    pulseSpeed: 1.15 + rand() * 1.1,
    wanderAngle: angle,
    warmTint: rand(),
    baseAlpha: 0.28 + rand() * 0.36,
    boostAlpha: 0,
    trail: [],
    clusterAnchorIndex: clusterIndex,
  };
}

export function triggerAmbientClick(
  state: AmbientSimulationState,
  x: number,
  y: number,
): void {
  if (state.ripples.length >= 6) {
    state.ripples.shift();
  }
  state.ripples.push({
    x,
    y,
    age: 0,
    maxAge: 1.25,
    maxRadius: 115,
    strength: Math.max(0.35, state.mood.rippleIntensity),
  });

  // Nearby fireflies brighten and drift lightly toward the ripple perimeter
  for (const ff of state.fireflies) {
    const dx = x - ff.x;
    const dy = y - ff.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 260 && dist > 1) {
      const influence = 1 - dist / 260;
      ff.boostAlpha = Math.min(0.72, ff.boostAlpha + 0.48 * influence);
      const nx = dx / dist;
      const ny = dy / dist;
      ff.vx += nx * 24 * influence;
      ff.vy += ny * 24 * influence;
    }
  }

  // Nearby butterflies softly scatter/redirect away from the sudden pulse
  for (const b of state.butterflies) {
    const dx = b.x - x;
    const dy = b.y - y;
    const dist = Math.hypot(dx, dy);
    if (dist < 230) {
      const awayAngle = dist > 1 ? Math.atan2(dy, dx) : b.heading + Math.PI * 0.65;
      b.targetHeading = awayAngle;
      b.scatterBoost = Math.min(1, b.scatterBoost + 0.8);
      b.hoverTimer = 0;
    }
  }
}

export function stepAmbientSimulation(
  state: AmbientSimulationState,
  snapshot: Pick<MusicSnapshot, 'activeMode' | 'targetMode' | 'status' | 'enabled' | 'userPaused'>,
  profile: PerformanceProfile,
  pointer: PointerTrackerState,
  width: number,
  height: number,
  rawDtSec: number,
  rand = Math.random,
): void {
  const dt = Math.min(0.05, Math.max(0.001, rawDtSec));
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const activeMode = resolveEffectiveMood(snapshot);

  // Advance natural variation phase
  state.phaseRemainingSec -= dt;
  if (state.phaseRemainingSec <= 0) {
    const next = pickNextAmbientPhase(state.phase, activeMode, rand);
    state.phase = next.phase;
    state.phaseRemainingSec = next.durationSec;
  }

  const targets = computeScaledMoodTargets(
    activeMode,
    profile,
    safeW,
    safeH,
    state.phase,
    snapshot.enabled,
    snapshot.userPaused,
  );
  interpolateMood(state.mood, targets, dt, 1.35);

  // Slowly drift loose firefly cluster anchors
  for (const cluster of state.clusters) {
    cluster.x += cluster.vx * dt;
    cluster.y += cluster.vy * dt;
    if (cluster.x < safeW * 0.14 || cluster.x > safeW * 0.86) {
      cluster.vx *= -1;
      cluster.x = Math.max(safeW * 0.14, Math.min(safeW * 0.86, cluster.x));
    }
    if (cluster.y < safeH * 0.15 || cluster.y > safeH * 0.85) {
      cluster.vy *= -1;
      cluster.y = Math.max(safeH * 0.15, Math.min(safeH * 0.85, cluster.y));
    }
  }

  // Update click ripples
  for (let i = state.ripples.length - 1; i >= 0; i--) {
    state.ripples[i].age += dt;
    if (state.ripples[i].age >= state.ripples[i].maxAge) {
      state.ripples.splice(i, 1);
    }
  }

  // Manage butterfly population organically
  const desiredButterflies = Math.round(state.mood.targetButterflies);
  state.spawnCooldownSec -= dt;
  if (state.butterflies.length < desiredButterflies && state.spawnCooldownSec <= 0) {
    state.butterflies.push(spawnButterfly(state, safeW, safeH, rand));
    state.spawnCooldownSec = 2.8 + rand() * 3.8;
  }

  const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
  const pointerRecent = pointer.active;

  // Step butterflies
  for (let i = state.butterflies.length - 1; i >= 0; i--) {
    const b = state.butterflies[i];
    b.life += dt;
    b.wanderPhase += b.wanderFreq * dt;
    b.scatterBoost = Math.max(0, b.scatterBoost - dt * 0.85);

    if (b.life > b.maxLife - 3.2 || state.butterflies.length > desiredButterflies + 1) {
      b.state = 'exiting';
    } else if (b.life > 1.8 && b.state === 'entering') {
      b.state = 'cruising';
    }

    // Fade in and out gracefully
    if (b.state === 'exiting') {
      b.fadeAlpha = Math.max(0, b.fadeAlpha - dt * 0.48);
    } else {
      b.fadeAlpha = Math.min(1, b.fadeAlpha + dt * 0.65);
    }

    // Occasional gentle mid-flight hover pause
    if (b.state === 'cruising' && b.hoverTimer <= 0 && rand() < dt * 0.14) {
      b.hoverTimer = 1.4 + rand() * 1.8;
    }
    if (b.hoverTimer > 0) {
      b.hoverTimer = Math.max(0, b.hoverTimer - dt);
    }

    // Subtle spontaneous course curve
    if (b.state !== 'exiting' && rand() < dt * 0.45) {
      b.targetHeading += (rand() - 0.5) * 1.15;
    }

    // Soft interior bounds steering unless exiting
    const margin = 76;
    if (b.state !== 'exiting') {
      if (b.x < margin) b.targetHeading = normalizeAngle(0 + (rand() - 0.5) * 0.7);
      else if (b.x > safeW - margin) b.targetHeading = normalizeAngle(Math.PI + (rand() - 0.5) * 0.7);
      else if (b.y < margin) b.targetHeading = normalizeAngle(Math.PI * 0.5 + (rand() - 0.5) * 0.7);
      else if (b.y > safeH - margin) b.targetHeading = normalizeAngle(-Math.PI * 0.5 + (rand() - 0.5) * 0.7);
    }

    // Pointer interaction (gentle shy away on swift movement, or subtle curiosity arc)
    if (pointerRecent && b.state !== 'exiting') {
      const dx = b.x - pointer.x;
      const dy = b.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 185 && dist > 1) {
        if (pointerSpeed > 240 || dist < 68) {
          const awayAngle = Math.atan2(dy, dx);
          b.targetHeading = awayAngle + (rand() - 0.5) * 0.4;
          b.scatterBoost = Math.max(b.scatterBoost, 0.45);
        } else {
          // Gentle tangential circle around stationary/slow pointer
          const tangent = Math.atan2(dy, dx) + Math.PI * 0.52;
          b.targetHeading = tangent;
        }
      }
    }

    const angleDelta = normalizeAngle(b.targetHeading - b.heading);
    const turnRate = (1.6 + b.scatterBoost * 2.2) * dt;
    b.heading = normalizeAngle(b.heading + Math.max(-turnRate, Math.min(turnRate, angleDelta)));

    const wobbleHeading = b.heading + Math.sin(b.wanderPhase) * 0.28;
    const hoverFactor = b.hoverTimer > 0 ? 0.34 : 1.0;
    const targetSpeed =
      b.baseSpeed *
      state.mood.butterflySpeedScale *
      hoverFactor *
      (1 + b.scatterBoost * 0.75);

    const targetVx = Math.cos(wobbleHeading) * targetSpeed;
    const targetVy = Math.sin(wobbleHeading) * targetSpeed;
    b.vx += (targetVx - b.vx) * Math.min(1, dt * 3.4);
    b.vy += (targetVy - b.vy) * Math.min(1, dt * 3.4);

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    const flapPace =
      b.flapRate *
      state.mood.wingSpeedScale *
      (b.hoverTimer > 0 ? 0.82 : 1.0) *
      (1 + b.scatterBoost * 0.55);
    b.flapPhase += flapPace * dt;

    const offscreenFar = b.x < -110 || b.x > safeW + 110 || b.y < -110 || b.y > safeH + 110;
    if ((b.state === 'exiting' && b.fadeAlpha <= 0.02) || (b.life > 4 && offscreenFar)) {
      state.butterflies.splice(i, 1);
    }
  }

  // Adjust firefly pool cleanly
  const desiredFireflies = Math.round(state.mood.targetFireflies);
  while (state.fireflies.length < desiredFireflies) {
    state.fireflies.push(spawnFirefly(state, safeW, safeH, rand));
  }
  while (state.fireflies.length > desiredFireflies) {
    state.fireflies.pop();
  }

  const maxTrail = profile === 'eco' ? 0 : profile === 'high' ? 5 : 3;

  // Step fireflies
  for (const ff of state.fireflies) {
    ff.pulsePhase += ff.pulseSpeed * dt * (0.75 + 0.35 * state.mood.fireflySpeedScale);
    ff.boostAlpha = Math.max(0, ff.boostAlpha - dt * 0.65);

    ff.wanderAngle += (rand() - 0.5) * 2.2 * dt;
    const speedMag = (9 + ff.depth * 6) * state.mood.fireflySpeedScale;
    let ax = Math.cos(ff.wanderAngle) * speedMag;
    let ay = Math.sin(ff.wanderAngle) * speedMag;

    // Very soft pull toward drifting cluster anchor for natural grouping
    const anchor = state.clusters[ff.clusterAnchorIndex % state.clusters.length];
    const adx = anchor.x - ff.x;
    const ady = anchor.y - ff.y;
    const aDist = Math.hypot(adx, ady);
    if (aDist > 120) {
      ax += (adx / aDist) * 4.2;
      ay += (ady / aDist) * 4.2;
    }

    // Gentle cursor attraction + swirl
    if (pointerRecent) {
      const pdx = pointer.x - ff.x;
      const pdy = pointer.y - ff.y;
      const pDist = Math.hypot(pdx, pdy);
      if (pDist < 190 && pDist > 1) {
        const strength = 1 - pDist / 190;
        const nx = pdx / pDist;
        const ny = pdy / pDist;
        // Swirl perpendicular + soft attraction outside 42px
        const radialPull = pDist > 44 ? 14 : -10;
        ax += nx * radialPull * strength - ny * 11 * strength;
        ay += ny * radialPull * strength + nx * 11 * strength;
        ff.boostAlpha = Math.min(0.45, Math.max(ff.boostAlpha, strength * 0.24));
      }
    }

    // Soft boundary steer back into frame
    const edgePad = 36;
    if (ff.x < edgePad) ax += 18;
    else if (ff.x > safeW - edgePad) ax -= 18;
    if (ff.y < edgePad) ay += 18;
    else if (ff.y > safeH - edgePad) ay -= 18;

    ff.vx += (ax - ff.vx) * Math.min(1, dt * 1.9);
    ff.vy += (ay - ff.vy) * Math.min(1, dt * 1.9);

    ff.x += ff.vx * dt;
    ff.y += ff.vy * dt;

    if (maxTrail > 0) {
      const last = ff.trail[ff.trail.length - 1];
      if (!last || Math.hypot(ff.x - last.x, ff.y - last.y) > 2.2) {
        ff.trail.push({ x: ff.x, y: ff.y });
        if (ff.trail.length > maxTrail) {
          ff.trail.shift();
        }
      }
    } else if (ff.trail.length > 0) {
      ff.trail.length = 0;
    }
  }
}
