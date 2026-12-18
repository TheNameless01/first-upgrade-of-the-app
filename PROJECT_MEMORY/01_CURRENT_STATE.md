# Current Implementation State

*Last verified via direct codebase audit, 5-species curriculum/i18n QA, `validate-content.mjs`, `tsc --noEmit`, and `vite build` on 2026-12-18 (Session 5 — Major Educational Content Expansion & Zero-Error Validation).*

## Verified Implemented Features
- **8 Application Views**: Home, Library, Creature Detail, 3D Explorer, Learning Center, Quizzes, Progress, Settings (`src/App.tsx`, `src/components/`).
- **5 Fully Integrated Available Creatures (Unified 30/30 Adaptive Courses Across ALL 5)**:
  - **Domestic Dog** (*Canis lupus familiaris*, `dog`) — CT/scan GLBs (9.1 MB, 259 meshes, 132 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Atlantic Salmon** (*Salmo salar*, `salmon`) — Procedural morphometric TS builder (39 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Domestic Cat** (*Felis catus*, `cat`) — CT/scan GLBs (7.9 MB, 269 meshes, 134 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Domestic Cow** (*Bos taurus*, `cow`) — Real 4-compartment ruminant stomach & 29,952-tri heart GLBs (6.7 MB, 218 meshes, 104 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Domestic Horse** (*Equus caballus*, `horse`) — Hindgut-fermenting tract, single-toed Mc/Mt III limbs & stay-apparatus tendons, 30,000-tri plastinated heart GLBs (5.2 MB, 249 meshes, 107 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
- **Major Educational Platform Upgrades**:
  - **150 ordered adaptive lessons** (30 per species = 10 Beginner / 10 Intermediate / 10 Advanced) with rich optional sections (`speciesFact`, `misconception`, `activityPrompt`, `summary`, `references`) and system filters (`all | skeleton | muscles | organs | skin`) in `LearningCenterView.tsx`.
  - **150 distinct adaptive quiz questions** (30 per species = 10/10/10) across **10 interactive formats** (`identify-3d`, `multiple-choice`, `true-false`, `match-pairs`, `sequence-order`, `fill-term`, `relationship`, `scenario`, `species-compare`, `short-answer`).
  - **Quiz Modes & Diagnostics** (`QuizzesView.tsx`): `modeLevel`, `modeCumulative`, `modeReviewWrong` (snapshot-safe so mid-session grading never shifts indices), system filter, normalized FR/AR/Latin `short-answer` grading via `normalizeSearchText`, per-topic session breakdown (`strengths` ≥ 80%, `needsRevision` < 80%), and clickable recommended lessons jumping directly to `LearningCenterView` for the matching species and level.
  - **Sequence-Order Bug Fixed**: Replaced fixed 5-slot shuffler in `QuizzesView.tsx` with a generic index permutation preserving all elements of 6+ step pathways (`dog-a-q5`, `cow-a-q4`, `horse-a-q4`).
- **Thoracic Cardiac Window**: Generalized to `['cat', 'cow', 'horse']` (`${speciesId}-org-lungs` translucent by default with toggle and click-through).
- **Localization**: French (`fr`, LTR) and Arabic (`ar`, RTL) with 100% parity across `anatomy.json`, `common.json` (incl. `quizzes.topics`), `education.json`, and all 5 species bundles (`{dog,salmon,cat,cow,horse}_learning.json`).

## Latest Verification Snapshot (2026-12-18 — Session 5)
- `node scripts/validate-content.mjs`: **452 structures checked | 0 errors | 2 warnings** (254 pre-existing Dog/Salmon FR/AR errors fully closed; 2 warnings are unbundled Human & Frog GLB slots).
- **5-Species Adaptive Curriculum & i18n Audit (`tsx`)**: **150 lessons (30×5, 10/10/10) | 150 quizzes (30×5, 10/10/10) | 10 formats | 0 audit errors** (0 duplicate IDs, 0 missing FR/AR keys, 0 bad `focusStructureIds`, all `targetStructureId` visible at question level, all 6-step sequences verified complete).
  - Format counts: `identify-3d`: 52, `species-compare`: 18, `multiple-choice`: 14, `sequence-order`: 11, `match-pairs`: 10, `fill-term`: 10, `relationship`: 10, `scenario`: 10, `short-answer`: 10, `true-false`: 5.
- `tsc --noEmit` (`lint_applet`): **PASSED** (0 errors).
- `vite build` (`compile_applet`): **PASSED**.

## Remaining Limitations / Issues
- **Environment Limitation**: No headless Chromium/Playwright binary exists in this container; automated WebGL screenshot capture could not be performed here and requires manual inspection in a real browser.
- **Planned Slots**: Human & Frog remain unbundled (`awaiting-assets`, 2 expected validator warnings).
- **Desktop Packaging**: Tauri documented, not yet initialized (`src-tauri/` absent).
