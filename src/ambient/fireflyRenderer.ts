import type { ClickRipple, FireflyEntity } from './types';

function mixChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

export function renderFirefly(
  ctx: CanvasRenderingContext2D,
  firefly: FireflyEntity,
  glowScale: number,
  warmth: number,
  drawTrail: boolean,
): void {
  const pulse = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(firefly.pulsePhase));
  const intensity = Math.min(
    1,
    Math.max(0, (firefly.baseAlpha * pulse + firefly.boostAlpha) * glowScale),
  );
  if (intensity <= 0.015) return;

  // Blend between pale observatory teal-gold (#7ADFD2) and warm amber-gold (#E2B86B / #F5D996)
  const effectiveWarmth = Math.max(0, Math.min(1, warmth * 0.65 + firefly.warmTint * 0.35));
  const r = mixChannel(132, 238, effectiveWarmth);
  const g = mixChannel(224, 196, effectiveWarmth);
  const b = mixChannel(208, 114, effectiveWarmth);

  const glowRadius = firefly.radius * firefly.depth * (3.6 + 2.1 * pulse + firefly.boostAlpha * 2.2);

  if (drawTrail && firefly.trail.length > 1) {
    ctx.save();
    for (let i = 0; i < firefly.trail.length - 1; i++) {
      const pt = firefly.trail[i];
      const frac = (i + 1) / firefly.trail.length;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${intensity * 0.16 * frac})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(0.7, firefly.radius * 0.55 * frac), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  const gradient = ctx.createRadialGradient(
    firefly.x,
    firefly.y,
    0,
    firefly.x,
    firefly.y,
    glowRadius,
  );
  gradient.addColorStop(0, `rgba(255, 248, 224, ${Math.min(0.95, intensity * 0.92)})`);
  gradient.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${intensity * 0.52})`);
  gradient.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${intensity * 0.14})`);
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(firefly.x, firefly.y, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // Crisp luminous core
  ctx.fillStyle = `rgba(255, 250, 232, ${Math.min(0.95, intensity)})`;
  ctx.beginPath();
  ctx.arc(firefly.x, firefly.y, Math.max(0.9, firefly.radius * 0.65 * firefly.depth), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderClickRipple(
  ctx: CanvasRenderingContext2D,
  ripple: ClickRipple,
  warmth: number,
): void {
  const progress = Math.min(1, Math.max(0, ripple.age / ripple.maxAge));
  const eased = 1 - Math.pow(1 - progress, 3);
  const radius = 10 + eased * ripple.maxRadius;
  const alpha = (1 - progress) * (1 - progress) * 0.34 * ripple.strength;
  if (alpha <= 0.008) return;

  const r = mixChannel(94, 226, warmth);
  const g = mixChannel(234, 184, warmth);
  const b = mixChannel(212, 107, warmth);

  ctx.save();
  // Subtle outer luminous halo ring
  ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  ctx.lineWidth = Math.max(0.8, 1.8 * (1 - progress));
  ctx.beginPath();
  ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Soft fading inner echo
  if (progress < 0.72) {
    const innerAlpha = alpha * 0.45 * (1 - progress / 0.72);
    ctx.strokeStyle = `rgba(255, 245, 214, ${innerAlpha})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
