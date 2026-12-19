# Skill: Performance Regression Testing

## Purpose
Verify that every optimization delivers real measured improvements without breaking content integrity, TypeScript types, production builds, or bilingual correctness.

## Verification Sequence
1. **Type Check & Production Build**:
   - Run `tsc --noEmit` (`lint_applet`) and production Vite build (`compile_applet`).
2. **Content Integrity Validation**:
   - Run `node scripts/validate-content.mjs` and confirm `0 errors | 0 warnings` and unchanged structure count (`2,322` checked / `2,386` total including supplements).
3. **Bundle Size & Leak Audit**:
   - Measure raw and gzip bytes for `dist/assets/`.
   - Confirm entry chunk (`index-*.js`) stays free of `WebGLRenderer`, inactive locale UI, and unused packages.
   - Record before/after tables in `PROJECT_MEMORY/PERFORMANCE/PERFORMANCE_BENCHMARKS.md`.
4. **Repeatable Node Micro-Benchmarks**:
   - Re-run identical timing scripts for structure search, level resolution, child/ancestor lookups, and Node RSS/heap after every data-layer change.
5. **Honest Browser Metric Reporting**:
   - When headless Chromium/Playwright is unavailable in the build container, record FPS, draw calls, shader compile time, and WebGL VRAM as `unavailable` rather than inventing estimates.
   - Provide a manual browser verification checklist (FPS during orbit, Human lazy module streaming, switching species 5× for memory stability, FR/AR + RTL rendering).
