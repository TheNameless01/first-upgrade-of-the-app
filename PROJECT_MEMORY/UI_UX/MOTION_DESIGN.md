# Anatomia Atlas — Motion Design & Accessibility (Session 16)

## Principles
- **Compositor-only**: Animate strictly `transform` and `opacity` — no layout-thrashing properties (`width`/`height`/`top`/`left` transitions avoided except progress bar fill).
- **Purposeful & calm**: Subtle museum-grade transitions that orient attention without distraction.
- **Zero WebGL interference**: No `backdrop-filter` or heavy animated overlays above the Three.js canvas.

## Motion Classes (`src/index.css`)
- `.anatomia-lang-popover` — quick scale/fade reveal for language switcher popover.
- `.atlas-view-enter` — gentle upward settle and fade on top-level view changes.
- `.atlas-toast-enter` — non-blocking entrance for journey/achievement unlock notifications (`role="status"`, auto-dismiss 4.8s).
- `.atlas-modal-backdrop` / `.atlas-modal-panel` — calm entrance for `JourneyPlayer` (`role="dialog"`, `Escape` closes).

## 3D Camera Transitions (`src/viewer/AnatomyViewerEngine.ts`)
- `setCameraPreset` and `focusStructure` lerp smoothly on hardware-accelerated WebGL.
- Both methods now check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` alongside `this.isSoftwareGl` and snap immediately when reduced motion is requested.

## Reduced Motion Support
- Global `@media (prefers-reduced-motion: reduce)` rule in `src/index.css` suppresses CSS animations and transitions cleanly.
