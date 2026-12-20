import React, { useEffect, useRef, useState } from 'react';
import { useMusic } from '../audio/MusicProvider';
import { renderButterfly } from './butterflyRenderer';
import { renderClickRipple, renderFirefly } from './fireflyRenderer';
import {
  createAmbientSimulationState,
  stepAmbientSimulation,
  triggerAmbientClick,
  type AmbientSimulationState,
} from './ambientSimulation';
import type { PointerTrackerState } from './types';
import type { PerformanceProfile } from '../services/performanceProfile';

interface LivingObservatoryCanvasProps {
  enabled: boolean;
  performanceProfile: PerformanceProfile;
  paused?: boolean;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export const LivingObservatoryCanvas: React.FC<LivingObservatoryCanvasProps> = ({
  enabled,
  performanceProfile,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { snapshot } = useMusic();
  const prefersReducedMotion = usePrefersReducedMotion();

  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const profileRef = useRef(performanceProfile);
  profileRef.current = performanceProfile;

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const simRef = useRef<AmbientSimulationState | null>(null);

  const shouldRender = enabled && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldRender) {
      simRef.current = null;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      width = Math.max(320, window.innerWidth);
      height = Math.max(320, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    syncCanvasSize();

    simRef.current = createAmbientSimulationState(
      width,
      height,
      snapshotRef.current.activeMode,
      profileRef.current,
      snapshotRef.current.enabled,
      snapshotRef.current.userPaused,
    );

    const pointer: PointerTrackerState = {
      active: false,
      x: width * 0.5,
      y: height * 0.5,
      vx: 0,
      vy: 0,
      lastMoveAt: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(0.016, (now - (pointer.lastMoveAt || now)) / 1000);
      pointer.vx = (e.clientX - pointer.x) / dt;
      pointer.vy = (e.clientY - pointer.y) / dt;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMoveAt = now;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = e.pointerType === 'mouse';
      pointer.lastMoveAt = performance.now();
      if (simRef.current && !pausedRef.current && !document.hidden) {
        triggerAmbientClick(simRef.current, e.clientX, e.clientY);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    window.addEventListener('resize', syncCanvasSize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('mouseleave', onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);

      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (document.hidden || pausedRef.current) {
        return;
      }

      // Decay pointer activity if stationary for > 3.5s
      if (pointer.active && now - pointer.lastMoveAt > 3500) {
        pointer.active = false;
        pointer.vx = 0;
        pointer.vy = 0;
      } else {
        pointer.vx *= 0.9;
        pointer.vy *= 0.9;
      }

      const sim = simRef.current;
      if (!sim) return;

      stepAmbientSimulation(
        sim,
        snapshotRef.current,
        profileRef.current,
        pointer,
        width,
        height,
        dt,
      );

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Click ripples
      for (const ripple of sim.ripples) {
        renderClickRipple(ctx, ripple, sim.mood.fireflyWarmth);
      }

      // Fireflies (trail enabled on balanced & high profiles)
      const drawTrails = profileRef.current !== 'eco';
      for (const ff of sim.fireflies) {
        renderFirefly(
          ctx,
          ff,
          sim.mood.fireflyGlowScale,
          sim.mood.fireflyWarmth,
          drawTrails,
        );
      }

      // Butterflies sorted subtly by depth so nearer ones paint over distant ones
      const sortedButterflies =
        sim.butterflies.length > 1
          ? [...sim.butterflies].sort((a, b) => a.depth - b.depth)
          : sim.butterflies;
      for (const b of sortedButterflies) {
        renderButterfly(ctx, b, sim.mood.butterflyOpacity);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('mouseleave', onPointerLeave);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      simRef.current = null;
    };
  }, [shouldRender]);

  if (!shouldRender) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="living-observatory-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none select-none"
    />
  );
};
