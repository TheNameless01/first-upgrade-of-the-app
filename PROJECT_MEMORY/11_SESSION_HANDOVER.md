# Session Handover Summary

*Updated 2026-12-19 (End of Session 11 — Academic, Educational & Learner-Facing Content Transformation).*

## Quick Orientation
- New sessions: read `PROJECT_MEMORY/QUICK_START_FOR_NEW_SESSIONS.md` and `PROJECT_MEMORY/FILE_INDEX.md` first.

## Current Working State
- **7 live creatures**: Dog (`132` nodes, 30/30), Cat (`134` nodes, 30/30), Cow (`104` nodes, 30/30), Horse (`107` nodes, 30/30), Salmon (`39` nodes, 30/30), Frog (`74` nodes, 30/30), and **Human** (*Homo sapiens*, 7 Z-Anatomy Draco GLBs + procedural skin/female reproductive supplements, 13 sub-systems, Male/Female variants, 3 clipping planes, **1,796** entries: **34** Beginner / **118** Intermediate / **1,653** Advanced, **30 lessons (10/10/10)**, **36 adaptive quizzes (12/12/12)**).
- **Totals**: **2,322** validated anatomical structures (`0 errors | 0 warnings`; **2,386** total including supplements), **210** progressive lessons, **216** adaptive quizzes, **7** ES-imported editorial plates, **23** verified Draco GLBs (`46.87 MiB`).
- **Session 9 Optimization + Session 10 Stress-Test Summary** (`PROJECT_MEMORY/PERFORMANCE/` & `PROJECT_SKILLS/PERFORMANCE/`):
  - Entry chunk remains **775.7 KB raw / 146.2 KB gz** (-91.4% raw / -88.0% gz vs pre-Session-9).
  - Node LRU cache stress tests (using real GLB byte sizes): concurrent dedup (`5 -> 1` fetch), `slice(0)` mutation isolation, Human `18.09 MiB` fully cached in `balanced` (`24 MiB`), all 5 GLB species (`46.87 MiB`) bounded to `23.26 MiB` in `balanced` (LRU Dog evicted, MRU Human retained) and all `23` cached in `high` (`56 MiB`), dynamic shrink to `0 B` in `eco`, and clean offline retry recovery.
  - Dataset & asset checks: `0` count mismatches in `structureCounts.ts`, `23/23` valid `glTF` v2 headers, `9/9` SW `CORE_ASSETS` present, `23/23` registry GLBs present, FR/AR locale JSON integrity confirmed.
- **Session 10 Surgical Fixes Applied**:
  1. `src/i18n/I18nProvider.tsx`: Loaders return `boolean` (`loadedNew`) so cached revisits skip redundant `bundleVersion` bumps and `ExplorerView` `searchIndex` rebuilds; added `.catch()` guards for offline load failures.
  2. `src/viewer/glbLoader.ts` & `src/viewer/AnatomyViewerEngine.ts`: Tagged/disposed `ownedByGlbLoader` fallback materials in `clearActiveSpecies()`, split `syncTimerId` from `frameId`, and cleared stale `hoveredStructureId` in `setLearningLevel()`.
  3. `src/components/SettingsView.tsx`: Added `.catch()` handlers around async validation for offline resilience.
  4. `public/sw.js`: Switched HTML navigations to network-first with cached `/index.html` fallback (still precaches only shell + Draco + Dog GLBs; other species/chunks cache lazily after first online visit).
- **Session 11 Educational Transformation Summary** (`PROJECT_MEMORY/EDUCATIONAL_CONTENT/` & `PROJECT_SKILLS/EDUCATIONAL_CONTENT/`):
  1. Built `scripts/audit-educational-content.mjs` (`--strict` gate + scientific allowlist); reduced learner-facing technical-leak candidates from **833 → 0** across all 22 FR/AR locale files.
  2. Stripped raw enums (`ct-reconstructed`, `veterinary-verified`, `educational-schematic`), 156 `(modèle Z-Anatomy)` tags from `fr/human_anatomy.json`, and software/source/triangle/mesh/cache jargon from `common.json`, `anatomy.json`, and all 14 `*_learning.json` packs. Localized validation badges in `src/components/SettingsView.tsx`.
  3. Added verified academic textbook/nomenclature references to **210 / 210 lessons (100%)** in both FR and AR (replacing raw `'z-anatomy'`/`'bodyparts3d'` labels in Human).
  4. Deeply rewrote **12 flagship lessons × 2 languages = 24 entries** (`human`, `salmon`, `dog`), **10 creature profiles**, and **9 key veterinary structure descriptions**.
  5. Created **11 reusable educational skills** (`PROJECT_SKILLS/EDUCATIONAL_CONTENT/09_`–`19_`) and **10 educational memory docs** (`PROJECT_MEMORY/EDUCATIONAL_CONTENT/`).
- **Unresolved / Known Limits**:
  - **186 lessons/lang** are cleaned & referenced but still await deep storytelling rewrites (priority: Cow, Horse, Cat).
  - **90 quizzes** lack `genericWrongFeedback` (`cow` 20, `horse` 19, `dog` 18, `salmon` 18, `cat` 15); distractors across all 216 quizzes await systematic academic audit.
  - `dist/assets/draco_decoder-fzg4nYZr.js` (`702.5 KB`) is also emitted alongside `public/draco/` (low-priority follow-up).
  - Non-Dog GLBs (`37.77 MiB`) and unvisited lazy JS chunks require one prior online load before offline use.
  - No Chromium/Playwright binary exists in `/app/applet` — live FPS, FCP/LCP, draw calls, Draco WASM decode timing, and WebGL VRAM remain `unavailable`.
