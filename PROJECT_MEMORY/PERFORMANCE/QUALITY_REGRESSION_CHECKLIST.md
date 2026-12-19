# Quality Regression Checklist — Anatomia Atlas

## Automated Checks (Verified in Container)
- [x] `tsc --noEmit` passes with zero errors (`lint_applet`).
- [x] Production Vite build succeeds (`compile_applet`).
- [x] `node scripts/validate-content.mjs` reports `2322 structures checked | 0 errors | 0 warnings`.
- [x] All 7 creatures remain intact (`dog: 132`, `salmon: 39`, `cat: 134`, `cow: 104`, `horse: 107`, `human: 1,796`, `frog: 74` — **2,386 total**).
- [x] All 210 lessons and 216 quizzes remain intact in lazy per-species FR/AR JSON packs.
- [x] Entry bundle (`index-*.js`) contains zero `WebGLRenderer`, zero Arabic UI strings, and zero `@google/genai`.
- [x] Educational `LearningLevel`, Visual `QualityLevel`, and Resource `PerformanceProfile` remain cleanly decoupled.
- [x] `dir="rtl"` preserved for Arabic and `dir="ltr"` preserved for French and Latin scientific names.
- [x] No UI telemetry overlays, logs, or `backdrop-filter` blur layers over WebGL were introduced.
- [x] GLB LRU cache verified in Node across `eco` (`0 B`), `balanced` (`24 MiB`), and `high` (`56 MiB`) with real disk GLB byte sizes, concurrent dedup, `slice(0)` isolation, dynamic shrink, and failure recovery.
- [x] `CREATURE_STRUCTURE_COUNTS` matches `structures.ts` with `0` mismatches across all 7 species × 3 levels.
- [x] All 23 GLBs pass `glTF` v2 header/size checks; 23/23 registry URLs and 9/9 SW `CORE_ASSETS` exist on disk.
- [x] `I18nProvider` loaders return `boolean` (`loadedNew`) so cached revisits skip redundant `bundleVersion` bumps; offline rejections caught cleanly.
- [x] `AnatomyViewerEngine` disposes `ownedByGlbLoader` fallback materials, splits `frameId`/`syncTimerId`, and clears `hoveredStructureId` on level change.
- [x] `public/sw.js` uses network-first for HTML navigations with cached `/index.html` fallback.

## Manual Live-Browser Verification (To Run on Target Devices)
- [ ] **Home First Paint**: Confirm hero Dog plate displays immediately, creature cards show exact structure counts, and `HomeView` opens without downloading Three.js.
- [ ] **Language Switch (`FR ↔ AR`)**: Verify Arabic UI, RTL layout, and Latin names load cleanly on switch with zero missing keys.
- [ ] **Human 3D Exploration**: Open Human, verify Male/Female variant toggle, 13 subsystem filter, clipping planes (`sagittal`/`coronal`/`axial`), lazy `joints`/`lymphatic` streaming, and persistent selected badge.
- [ ] **Hover & Selection Responsiveness**: Hover rapidly across Human muscles/skeleton and confirm instant highlight with smooth orbit and accurate 3D leader-line pins.
- [ ] **Visual Quality Switch (GLB Species)**: Toggle `low ↔ medium ↔ high` on Dog/Cat/Cow/Horse/Human and verify pixel ratio & shadow update instantaneously with **no GLB reload flash**.
- [ ] **Performance Profile Switch**: Change `eco ↔ balanced ↔ high` in Settings, reload page to verify `localStorage` persistence, and confirm `eco` retains zero cached GLB buffers.
- [ ] **Multi-Species Memory Stability**: Switch between Human, Dog, Cat, Cow, Horse, Salmon, and Frog 5× and verify no WebGL context loss or unbounded memory growth.
- [ ] **Offline Draco Verification**: Reload Human while offline/throttled to verify `/draco/` local WASM decoders work without network access.
- [ ] **Quizzes & Learning Center**: Open lessons and quizzes for each species in FR and AR to confirm lazy learning packs populate prompts, feedback, and `identify-3d` without leaking answers.
