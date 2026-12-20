# File Index — Anatomia Atlas

Concise map of key directories and files. For architecture and rules, see `PROJECT_MEMORY/QUICK_START_FOR_NEW_SESSIONS.md`.

## Application Source (`src/`)
- `src/main.tsx` — React root mount & service worker registration (`/sw.js`).
- `src/App.tsx` — Top-level shell, `React.lazy()` route splitting, `performanceProfile` / `learningLevel` / `quality` state.
- `src/types/anatomy.ts` — Shared TypeScript types & interfaces for creatures, structures, levels, clipping, and viewer state.
- `src/creatures/registry.ts` — Master metadata & asset URL registry for all 7 creatures.
- `src/services/performanceProfile.ts` — `eco` | `balanced` | `high` resource profile config & `localStorage` persistence.
- `src/services/contentValidator.ts` — Async runtime validator used by `SettingsView`.

## Anatomy Data (`src/anatomy/`)
- `src/anatomy/structures.ts` — Unified catalog (2,386 structures) with O(1) Maps and memoized hierarchy/color caches.
- `src/anatomy/structureCounts.ts` — Lightweight exact counts per species/level for `HomeView` (must match `structures.ts`).
- `src/anatomy/manifest.ts` — Asset provenance, licenses, and anatomical source references.
- `src/anatomy/humanMacroSpecs.ts` — 153 Human macro/intermediate/supplement specs (reconstructed Session 12; exact `34 / 118 / 1,653` counts).
- `src/anatomy/*AssetMapping.ts` — Mesh-name → structure metadata resolvers (`dog`, `cat`, `cow`, `horse`, `human`).

## Localization (`src/i18n/`)
- `src/i18n/I18nProvider.tsx` — Lazy FR/AR loader, `dedup()`, `boolean` cache-hit guard, O(1) lesson/quiz Maps, search normalization.
- `src/i18n/locales/{fr,ar}/common.json` & `education.json` — Core UI & curriculum strings (FR eager, AR lazy).
- `src/i18n/locales/{fr,ar}/anatomy.json` — Non-human anatomy descriptions (594 entries each, lazy).
- `src/i18n/locales/{fr,ar}/human_anatomy.json` — Human descriptions (1,796 entries each, lazy).
- `src/i18n/locales/{fr,ar}/*_learning.json` — 14 per-species adaptive lesson & quiz packs (210 lessons, 216 quizzes).

## 3D Viewer (`src/viewer/`)
- `src/viewer/AnatomyViewerEngine.ts` — Core Three.js engine, active-specimen lifecycle, picking, hover fast-path, clipping, Human streaming.
- `src/viewer/glbLoader.ts` — Singleton Draco/GLTF/Meshopt loader, fetch dedup, neuter-safe bounded LRU buffer cache.
- `src/viewer/materials.ts` — `TissueMaterialCache`, `SharedAnatomyMaterialPool`, procedural bump/iris/skin textures.
- `src/viewer/frogBuilder.ts` — Procedural Frog model builder.
- `src/viewer/salmonBuilder.ts` & `src/viewer/salmonAdvancedBuilder.ts` — Procedural Salmon + lazy advanced LOD details.
- `src/viewer/humanSupplementBuilder.ts` — Procedural Human skin & female reproductive supplements (reconstructed & Z-Anatomy landmark-aligned).
- `src/viewer/proceduralCreatures.ts` — Procedural fallback helpers.

## UI Components (`src/components/`)
- `src/components/HomeView.tsx` — Landing & creature selection cards (`loading="lazy"` on below-the-fold plates).
- `src/components/ExplorerView.tsx` — 3D workspace, region tree, precomputed `searchIndex`, Human variant/subsystem/clipping controls.
- `src/components/AnatomyViewport.tsx` — React bridge to `AnatomyViewerEngine` + 3D projected labels & selected badge.
- `src/components/LearningCenterView.tsx` — Progressive lessons view (loads active species pack lazily).
- `src/components/QuizzesView.tsx` — Adaptive quizzes (`level` / `cumulative` / `review-wrong`) with embedded 3D viewport.
- `src/components/SettingsView.tsx` — Preferences, `PerformanceProfile`, asset manifest table, async validator.
- `src/components/CreatureDetailView.tsx` & `ProgressView.tsx` — Species overview and learner progress views.

## Public Assets & Build (`public/`, `scripts/`)
- `public/models/{dog,cat,cow,horse,human}/*.glb` — 23 verified `glTF` v2 GLBs (**46.87 MiB** total; Human 7 Draco GLBs + `License.txt` restored from `nqwrc/3d-anatomy`, `18.09 MiB`).
- `public/draco/` — Offline local Draco WASM decoders (`745.5 KB`).
- `public/sw.js` — Service worker (network-first HTML nav, cache-first static/assets, Dog + Draco precached).
- `public/manifest.webmanifest` & `public/icons/` — PWA manifest and app icon.
- `src/assets/images/` — 7 ES-imported JPEG creature anatomy plates (Human: `human_anatomy_plate_fullbleed_1797775725602.jpg`, 1200×896).
- `scripts/validate-content.mjs` — CLI content/locale integrity validator.
- `scripts/audit-educational-content.mjs` — Context-aware learner-facing technical-leak & quality audit (`--strict` gate).
- `vite.config.ts` — Vite config including `vendor-three` manual chunk.

## Documentation & Skills
- `PROJECT_MEMORY/11_SESSION_HANDOVER.md` — Latest session state.
- `PROJECT_MEMORY/QUICK_START_FOR_NEW_SESSIONS.md` — Fast onboarding & command reference.
- `PROJECT_MEMORY/PERFORMANCE/` — 6 performance docs (`BASELINE`, `AUDIT`, `OPTIMIZATION_LOG`, `RESOURCE_MANAGEMENT`, `BENCHMARKS`, `QUALITY_REGRESSION_CHECKLIST`).
- `PROJECT_MEMORY/EDUCATIONAL_CONTENT/` — 10 educational standards, audits, curriculum map, and improvement log.
- `PROJECT_SKILLS/PERFORMANCE/` — 8 reusable optimization/verification skill guides.
- `PROJECT_SKILLS/EDUCATIONAL_CONTENT/` — 11 reusable academic writing, storytelling, localization, and microcopy skill guides (`09_`–`19_`).
