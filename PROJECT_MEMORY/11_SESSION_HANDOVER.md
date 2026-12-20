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
- **Session 11 Educational Transformation Summary — Completed** (`PROJECT_MEMORY/EDUCATIONAL_CONTENT/` & `PROJECT_SKILLS/EDUCATIONAL_CONTENT/`):
  1. Built `scripts/audit-educational-content.mjs` (`--strict` gate + scientific allowlist); reduced learner-facing technical-leak candidates from **833 → 0**, plus removed **23 additional subtle source/scan strings** across anatomy, education, and learning JSONs (`0` remaining).
  2. Stripped raw enums, 156 `(modèle Z-Anatomy)` tags, and software/source/triangle/mesh/cache jargon; localized validation badges in `src/components/SettingsView.tsx`.
  3. Added verified academic textbook/nomenclature references to **210 / 210 lessons (100%)** in both FR and AR.
  4. **210 / 210 lessons in BOTH FR & AR (420 entries)** rewritten/enriched with cohesive storytelling, species specificity, and 3-level continuity (Cow `844/551`, Horse `761/417`, Cat `644/357`, Human `682/336`, Dog `614/288`, Salmon `589/286`, Frog `572/217` avg chars).
  5. **90 / 90 missing quiz `genericWrongFeedback` entries completed** in both FR and AR (Cow `+20`, Horse `+19`, Dog `+18`, Salmon `+18`, Cat `+15`) → **`216/216` (100%) complete**, with 100% FR/AR ID parity and 4 FR/AR proofread typos fixed.
  6. Created **11 reusable educational skills** (`PROJECT_SKILLS/EDUCATIONAL_CONTENT/09_`–`19_`) and **10 educational memory docs** (`PROJECT_MEMORY/EDUCATIONAL_CONTENT/`).
- **Unresolved / Known Limits**:
  - Arabic explanations are concise relative to French on **Frog** (`AR/FR 0.38`) and **Dog/Salmon/Human** (`0.47–0.49`) — optional future expansion toward `0.55–0.65`.
  - Non-leaked individual structure descriptions (`anatomy.json` / `human_anatomy.json`) and MCQ distractors await optional editorial review; no Chromium/Playwright browser exists for live WebGL/RTL visual QA.
  - **Container Snapshot Blocker (Pre-Existing)**: Four Human paths (`src/anatomy/humanMacroSpecs.ts`, `src/viewer/humanSupplementBuilder.ts`, `src/assets/images/human_anatomy_plate_1797676140197.jpg`, `public/models/human/`) are absent from the mounted workspace snapshot, causing `tsc`, Vite build, and `validate-content.mjs` to fail until restored. None were modified during Session 11 content edits.
  - `dist/assets/draco_decoder-fzg4nYZr.js` (`702.5 KB`) is also emitted alongside `public/draco/` (low-priority follow-up).
  - Non-Dog GLBs (`37.77 MiB`) and unvisited lazy JS chunks require one prior online load before offline use.
  - No Chromium/Playwright binary exists in `/app/applet` — live FPS, FCP/LCP, draw calls, Draco WASM decode timing, and WebGL VRAM remain `unavailable`.
