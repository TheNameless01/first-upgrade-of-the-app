# Quick Start for New Sessions — Anatomia Atlas

Start here before editing code. This guide points to authoritative docs instead of duplicating them.

## 1. Read First
1. `PROJECT_MEMORY/11_SESSION_HANDOVER.md` — current verified state across all 7 creatures.
2. `PROJECT_MEMORY/FILE_INDEX.md` — concise map of `src/`, `public/`, `scripts/`, docs, and skills.
3. `PROJECT_MEMORY/PERFORMANCE/PERFORMANCE_BENCHMARKS.md` — measured bundle sizes, Node stress results, and browser availability limits.
4. `PROJECT_MEMORY/PERFORMANCE/RESOURCE_MANAGEMENT.md` — GPU disposal, LRU cache budgets, and concurrency rules.

## 2. Core Architecture & Loading Flow
- **Entry (`src/App.tsx`)**: Frame-0 loads only French shell dictionaries (`common.json`, `education.json`) and `HomeView` (decoupled from Three.js and full anatomy data via `src/anatomy/structureCounts.ts`). Secondary views use `React.lazy()`.
- **Localization (`src/i18n/I18nProvider.tsx`)**: Lazy-loads Arabic UI, `anatomy.json`, `human_anatomy.json`, and 14 per-species `*_learning.json` packs with in-flight deduplication and O(1) Map caches. Loaders return `boolean` (`loadedNew`) so cached revisits do not bump `bundleVersion`.
- **Anatomy Data (`src/anatomy/`)**: `structures.ts` holds all 2,386 structures with O(1) lookup Maps and memoized hierarchy/color caches. `structureCounts.ts` mirrors exact counts per creature/level for `HomeView` (verify zero drift when editing structures).
- **3D Pipeline (`src/viewer/`)**:
  - `glbLoader.ts`: Singleton `DRACOLoader` (`/draco/`) + `GLTFLoader` (`MeshoptDecoder`), in-flight fetch dedup, neuter-safe `buffer.slice(0)` parsing, and profile-bounded LRU raw GLB cache.
  - `AnatomyViewerEngine.ts`: Active specimen only on GPU; `structureMeshesMap`, cached `visiblePickMeshes`, O(k) hover fast-path, in-place GLB `setQuality()`, batched Human module concurrency, clipping planes, and strict teardown in `clearActiveSpecies()` / `dispose()`.
  - Procedural specimens: `salmonBuilder.ts` (+ lazy `salmonAdvancedBuilder.ts`), `frogBuilder.ts`, `humanSupplementBuilder.ts` (reconstructed & Z-Anatomy landmark-aligned).
- **Assets (`public/`)**: 23 valid `glTF` v2 GLBs across `dog` (4), `cat` (4), `cow` (4), `horse` (4), `human` (7 Draco GLBs + `License.txt`, restored from `nqwrc/3d-anatomy`, `18.09 MiB`) = **46.87 MiB**; local Draco decoders (`745.5 KB`); service worker (`public/sw.js`).
- **Editorial Plates (`src/assets/images/`)**: 7 ES-imported JPEG plates bundled into `dist/assets/` (Human uses `human_anatomy_plate_fullbleed_1797775725602.jpg`, 1200×896).

## 3. Decoupled Settings
Never conflate these three independent controls:
- **`LearningLevel`** (`beginner` | `intermediate` | `advanced`): Educational detail & terminology depth.
- **`QualityLevel`** (`low` | `medium` | `high`): Visual rendering (`pixelRatio`, shadows; procedural tessellation). GLB geometry stays identical.
- **`PerformanceProfile`** (`eco` | `balanced` | `high` in `src/services/performanceProfile.ts`): Resource budgets only (`maxGlbCacheBytes`: 0 / 24 MiB / 56 MiB; `hoverThrottleMs`: 90 / 45 / 24 ms; `humanModuleConcurrency`: 2 / 3 / 6; `enableDamping`; `preloadLearningPack`). Never hides anatomical structures or removes textures.

## 4. Verification & Build Commands
```bash
npm run lint                        # TypeScript check (tsc --noEmit)
npm run build                       # Production Vite build (dist/)
node scripts/validate-content.mjs              # Anatomy/locale integrity (expect 2322 checked | 0 errors | 0 warnings)
node scripts/audit-educational-content.mjs --strict  # Learner-facing technical-leak audit (expect 0 candidates)
```
Note: In AI Studio, co-execute `compile_applet` and `lint_applet` together on final verification.

## 5. Relevant Skills & Standards
- **Performance (`PROJECT_SKILLS/PERFORMANCE/`)**: `01_performance_audit.md`–`08_quality_preserving_optimization.md`.
- **Educational Content (`PROJECT_SKILLS/EDUCATIONAL_CONTENT/` & `PROJECT_MEMORY/EDUCATIONAL_CONTENT/`)**: `09_academic_anatomy_writing.md`–`19_scientific_microcopy_and_ui_writing.md`, `ACADEMIC_WRITING_STANDARD.md`, `LEARNER_FACING_TEXT_POLICY.md`, `SCIENTIFIC_REFERENCES_POLICY.md`, `CONTENT_QUALITY_AUDIT.md`, `LOCALIZATION_QUALITY_AUDIT.md`.

## 6. Hard Rules & Known Limitations
- **Preserve quality**: Zero loss of anatomical accuracy, structures, textures, lessons (210), quizzes (216), or FR/AR + RTL localization.
- **No UI clutter**: No telemetry overlays, logs, or `backdrop-filter` blur layers over WebGL. No AI/chatbot features.
- **Offline scope (`public/sw.js`)**: Precaches app shell, Draco decoders, and **Dog GLBs only**; Cat/Cow/Horse/Human GLBs and unvisited lazy JS chunks cache only after first online load. Navigation uses network-first with cached `index.html` fallback.
- **Container limit**: No Chromium/Playwright binary exists in `/app/applet` — live FPS, FCP/LCP, draw calls, and GPU VRAM cannot be measured here and must never be fabricated.
