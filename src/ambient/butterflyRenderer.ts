import type { ButterflyEntity, ButterflyMorph } from './types';

interface MorphPalette {
  outerWing: string;
  innerWing: string;
  rimDark: string;
  veinStroke: string;
  accentSpot: string;
  body: string;
  tailTip: boolean;
}

const MORPH_PALETTES: Record<ButterflyMorph, MorphPalette> = {
  'swallowtail-cream': {
    outerWing: 'rgba(232, 223, 200, 0.92)',
    innerWing: 'rgba(244, 238, 222, 0.96)',
    rimDark: 'rgba(24, 34, 48, 0.82)',
    veinStroke: 'rgba(30, 44, 62, 0.45)',
    accentSpot: 'rgba(226, 184, 107, 0.88)',
    body: 'rgba(28, 38, 50, 0.95)',
    tailTip: true,
  },
  'fritillary-ochre': {
    outerWing: 'rgba(206, 152, 86, 0.88)',
    innerWing: 'rgba(226, 184, 107, 0.94)',
    rimDark: 'rgba(28, 32, 42, 0.84)',
    veinStroke: 'rgba(40, 32, 26, 0.46)',
    accentSpot: 'rgba(243, 224, 182, 0.78)',
    body: 'rgba(30, 34, 44, 0.95)',
    tailTip: false,
  },
  'dusk-slate': {
    outerWing: 'rgba(116, 168, 170, 0.84)',
    innerWing: 'rgba(166, 208, 206, 0.9)',
    rimDark: 'rgba(18, 27, 37, 0.86)',
    veinStroke: 'rgba(22, 36, 48, 0.44)',
    accentSpot: 'rgba(226, 236, 240, 0.76)',
    body: 'rgba(20, 30, 40, 0.95)',
    tailTip: false,
  },
};

function drawSingleWingPair(
  ctx: CanvasRenderingContext2D,
  palette: MorphPalette,
  size: number,
  side: 1 | -1,
  foldFactor: number,
  sweepOffset: number,
): void {
  ctx.save();
  ctx.scale(side * foldFactor, 1);

  // Subtle wing-edge drop shadow / separation lift
  const foreGradient = ctx.createRadialGradient(
    size * 0.25,
    -size * 0.2,
    size * 0.08,
    size * 0.6,
    -size * 0.35,
    size * 0.95,
  );
  foreGradient.addColorStop(0, palette.innerWing);
  foreGradient.addColorStop(0.72, palette.outerWing);
  foreGradient.addColorStop(1, palette.rimDark);

  // Forewing contour (forward + swept upper profile)
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.08);
  ctx.bezierCurveTo(
    size * 0.38,
    -size * (0.72 + sweepOffset * 0.08),
    size * 1.02,
    -size * (0.94 + sweepOffset * 0.06),
    size * 1.06,
    -size * 0.44,
  );
  ctx.bezierCurveTo(
    size * 1.04,
    -size * 0.14,
    size * 0.66,
    size * 0.08,
    0,
    size * 0.06,
  );
  ctx.closePath();
  ctx.fillStyle = foreGradient;
  ctx.fill();

  // Delicate forewing venation
  ctx.strokeStyle = palette.veinStroke;
  ctx.lineWidth = Math.max(0.65, size * 0.032);
  ctx.beginPath();
  ctx.moveTo(size * 0.05, -size * 0.04);
  ctx.quadraticCurveTo(size * 0.48, -size * 0.46, size * 0.94, -size * 0.45);
  ctx.moveTo(size * 0.06, -size * 0.01);
  ctx.quadraticCurveTo(size * 0.45, -size * 0.24, size * 0.88, -size * 0.22);
  ctx.moveTo(size * 0.06, size * 0.02);
  ctx.quadraticCurveTo(size * 0.42, -size * 0.05, size * 0.72, -size * 0.04);
  ctx.stroke();

  // Hindwing contour
  const hindGradient = ctx.createRadialGradient(
    size * 0.18,
    size * 0.18,
    size * 0.05,
    size * 0.45,
    size * 0.45,
    size * 0.78,
  );
  hindGradient.addColorStop(0, palette.innerWing);
  hindGradient.addColorStop(0.74, palette.outerWing);
  hindGradient.addColorStop(1, palette.rimDark);

  ctx.beginPath();
  ctx.moveTo(0, size * 0.03);
  ctx.bezierCurveTo(
    size * 0.62,
    size * 0.06,
    size * 0.78,
    size * 0.42,
    size * 0.54,
    size * 0.7,
  );
  if (palette.tailTip) {
    // Graceful swallowtail extension
    ctx.quadraticCurveTo(size * 0.46, size * 0.86, size * 0.44, size * 0.98);
    ctx.quadraticCurveTo(size * 0.36, size * 0.86, size * 0.32, size * 0.76);
  }
  ctx.bezierCurveTo(
    size * 0.22,
    size * 0.78,
    size * 0.04,
    size * 0.56,
    0,
    size * 0.26,
  );
  ctx.closePath();
  ctx.fillStyle = hindGradient;
  ctx.fill();

  // Subtle hindwing veins & natural marginal eyespot accent
  ctx.strokeStyle = palette.veinStroke;
  ctx.beginPath();
  ctx.moveTo(size * 0.04, size * 0.09);
  ctx.quadraticCurveTo(size * 0.32, size * 0.32, size * 0.5, size * 0.58);
  ctx.moveTo(size * 0.03, size * 0.14);
  ctx.quadraticCurveTo(size * 0.2, size * 0.42, size * 0.28, size * 0.68);
  ctx.stroke();

  ctx.fillStyle = palette.accentSpot;
  ctx.beginPath();
  ctx.arc(size * 0.44, size * 0.56, Math.max(1, size * 0.075), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderButterfly(
  ctx: CanvasRenderingContext2D,
  butterfly: ButterflyEntity,
  globalOpacity: number,
): void {
  const alpha = Math.max(0, Math.min(1, butterfly.fadeAlpha * globalOpacity));
  if (alpha <= 0.01) return;

  const palette = MORPH_PALETTES[butterfly.morph];
  const size = butterfly.size * butterfly.depth;

  // Smooth sinusoidal beat (range ~0.18..1.0 so wings never collapse to 0 width)
  const wave = Math.sin(butterfly.flapPhase);
  const foldFactor = 0.2 + 0.8 * (0.5 + 0.5 * wave);
  const sweepOffset = wave;

  ctx.save();
  ctx.translate(butterfly.x, butterfly.y);
  // Subtle perspective bob during wingstroke
  const verticalBob = -wave * size * 0.08;
  ctx.translate(0, verticalBob);
  // Canvas local +Y points down, heading is angle from +X; align nose (local -Y) with heading
  ctx.rotate(butterfly.heading + Math.PI / 2);
  ctx.globalAlpha = alpha;

  // Soft cast shadow/ambient aura beneath specimen for crisp readability on dark slate
  ctx.save();
  ctx.globalAlpha = alpha * 0.22;
  ctx.fillStyle = '#060A0F';
  ctx.beginPath();
  ctx.ellipse(size * 0.12, size * 0.18, size * 0.55 * foldFactor, size * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Left and right wing pairs
  drawSingleWingPair(ctx, palette, size, -1, foldFactor, sweepOffset);
  drawSingleWingPair(ctx, palette, size, 1, foldFactor, sweepOffset);

  // Thorax and tapered abdomen
  ctx.fillStyle = palette.body;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.02, Math.max(1.1, size * 0.085), size * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, size * 0.25, Math.max(0.85, size * 0.06), size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate curved antennae
  ctx.strokeStyle = palette.body;
  ctx.lineWidth = Math.max(0.7, size * 0.036);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-size * 0.03, -size * 0.18);
  ctx.quadraticCurveTo(-size * 0.14, -size * 0.38, -size * 0.24, -size * 0.44);
  ctx.moveTo(size * 0.03, -size * 0.18);
  ctx.quadraticCurveTo(size * 0.14, -size * 0.38, size * 0.24, -size * 0.44);
  ctx.stroke();

  ctx.restore();
}
