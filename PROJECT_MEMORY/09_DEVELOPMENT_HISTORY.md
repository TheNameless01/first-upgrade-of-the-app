# Development History

## Prior Session (Pre-Import Baseline)
- Built **Anatomia Atlas** SPA with 8 views, decoupled Three.js `AnatomyViewerEngine`, local Draco + Meshopt `glbLoader`, GLSL `_fibre` tissue shader (`materials.ts`), FR/AR RTL localization, quizzes, lessons, progress tracking (`localStorage`), and Tauri packaging notes.
- Integrated **Domestic Dog** (`public/models/dog/*.glb`, 9.1 MB, 132 hierarchy nodes) and **Atlantic Salmon** (`salmonBuilder.ts` + lazy `salmonAdvancedBuilder.ts`, 39 hierarchy nodes).
- Wired `human` and `frog` placeholder slots (`awaiting-assets`).

## 2026-12-18 (Session 1 — AI Studio Migration & Verification)
- Removed `bun.lock`; normalized dependencies with npm.
- Added `host: '0.0.0.0'`, `port: 3000`, `allowedHosts: true as const` to `vite.config.ts`.
- Added `.env.example` (`GEMINI_API_KEY=`).
- Fixed runtime `ReferenceError` in `src/components/HomeView.tsx` (imported `getStructuresForLevel`).
- Fixed TypeScript signature mismatch in `src/components/LearningCenterView.tsx` (`onViewStructureIn3D` optional `LearningLevel`).
- Verified `compile_applet` and `lint_applet` pass cleanly.

## 2026-12-18 (Session 2 — Project Memory, Skills, Repo Audit & Domestic Cat Integration)
- Audited entire codebase, asset sizes, `validate-content.mjs` baseline (254 pre-existing Dog/Salmon translation errors), and all 4 external repositories via GitHub API.
- Created persistent `PROJECT_MEMORY/` (12 files) and atomic `PROJECT_SKILLS/` (13 files).
- Downloaded 4 real **Domestic Cat (*Felis catus*)** Meshopt GLBs from `Ketbome/vet-atlas` into `public/models/cat/` (7.9 MB total, 269 meshes).
- Generated editorial cat anatomical plate (`src/assets/images/cat_anatomy_plate_1797615742975.jpg`).
- Built `src/anatomy/catAssetMapping.ts`, `src/anatomy/catHierarchy.ts` (134 nodes), updated `structures.ts`, `registry.ts`, `manifest.ts`, `curriculum.ts`, `validate-content.mjs`, and generalized `AnatomyViewerEngine.ts`.

## 2026-12-18 (Session 3 — Cat Heart Fix, Anatomical Audit & 3-Level Adaptive Learning Upgrade)
- **Investigated missing visible cat heart**: Decoded `visceral.glb` via Node + Meshopt and ran 3D triangle raycast visibility checks. Proved `cat_visceral_heart` (5,002 verts / 10,000 tris) existed and was mapped accurately, but opaque illustrative lungs completely enclosed it (`0% L/R/Back/Top, 3% Front, 7% Bottom` visibility vs Dog's `43% L / 8% R / 63% F / 73% B`).
- **Audited upstream provenance**: Fetched `Ketbome/vet-atlas/scripts/ct/cat_visceral.py` and documented exact CT vs MRI vs illustrative vs missing sub-mesh status for every cat organ system.
- **Fixed heart visibility & provenance**:
  - Added default **Cardiac Window** translucency (`thoracicWindow = true`, `setThoracicWindow()`) in `AnatomyViewerEngine.ts` + `AnatomyViewport.tsx` + Explorer toggle (`explorer.cardiacWindow`) in `ExplorerView.tsx`.
  - Elevated `cat-org-stomach` to Beginner (`17` Beg) and `cat-musc-diaphragm` to Intermediate (`39` Int); corrected `cat-org-great-vessels` `accuracyStatus` to `'educational-schematic'`.
- **Fixed static plate bundling**: Converted all 3 `plateImage` fields in `src/creatures/registry.ts` to static ES imports so `dog`, `cat`, and `salmon` `.jpg` plates emit into `dist/assets/`.
- **Built genuine 3-level adaptive learning system for Cat**:
  - Extended `src/types/anatomy.ts` (`QuizQuestionType` with 8 formats, `AdaptiveTopicId`, `QuestionAttemptRecord`, `LevelProgressStats`).
  - Upgraded `src/services/progressService.ts` with backward-compatible `recordQuestionAttempt()`, level-aware `recordQuizScore()`, and `>= 80%` topic mastery tracking.
  - Authored `src/education/catLearningPath.ts` (**26 ordered learning-path modules**: 8/9/9; **24 distinct adaptive questions**: 8/8/8 across all 8 types with auto `ghostStructureIds: ['cat-org-lungs']`). Fixed `cat-a-q1` option `cat-skel-manubrium` -> `cat-skel-sternum`.
  - Created `src/i18n/locales/{fr,ar}/cat_learning.json` (100% key parity) and extended `common.json`, `education.json` (`topic-mastery` achievement), and `I18nProvider.tsx`.
  - Upgraded `LearningCenterView.tsx`, `QuizzesView.tsx`, `ProgressView.tsx`, and `App.tsx` (preserving Dog & Salmon legacy paths).
- **Added 8 atomic reusable skills** in `PROJECT_SKILLS/` (`14_*.md`–`21_*.md`).
- **Verification**: Cat integrity check **0 errors** (26 lessons, 24 quizzes, 100% FR/AR parity); `validate-content.mjs` **0 cat errors** (254 pre-existing Dog/Salmon errors, 2 warnings); `tsc --noEmit` **PASS**; `vite build` **PASS** with `dist/models/cat/*.glb`, `dist/models/dog/*.glb`, and all 3 `dist/assets/*_plate_*.jpg` confirmed. No headless browser binary available for screenshot capture.

## 2026-12-18 (Session 4 — Domestic Cow & Domestic Horse Integration + 5-Creature Regression)
- **External Repository Research**: Audited `Ketbome/vet-atlas`, `elvarofficial/teardown`, `nqwrc/3d-anatomy`, and `majidmanzarpour/threejs-procedural-animals` via GitHub API; sourced all Cow & Horse GLBs strictly from `Ketbome/vet-atlas` (CC BY 4.0 / CC BY-SA 4.0, commercial-friendly).
- **Phase 1 — Domestic Cow (*Bos taurus*)** (verified green BEFORE starting Horse):
  - Downloaded 4 GLBs (`public/models/cow/`, `6.7 MB`, 218 meshes) incl. real OVCanatomy 4-compartment stomach (`rumen`, `reticulum`, `omasum`, `abomasum`) and real Visible Heart Lab heart (`29,952` tris).
  - Generated 4:3 editorial plate (`src/assets/images/cow_anatomy_plate_1797617189138.jpg`) and statically imported into `registry.ts`.
  - Generalized `isCardiacWindowLung` (`AnatomyViewerEngine.ts`) and Explorer toggle (`ExplorerView.tsx`) to `['cat', 'cow', 'horse']` after proving cow heart was 100% occluded (`0%` all 6 sides).
  - Created `cowAssetMapping.ts`, `cowHierarchy.ts` (104 nodes: 22/52/86), `cowLearningPath.ts` (29 lessons, 24 quizzes), `{fr,ar}/cow_learning.json`, and merged all cow structures + guided tour into FR/AR `anatomy.json` & `education.json`.
- **Phase 2 — Domestic Horse (*Equus caballus*)**:
  - Downloaded 4 GLBs (`public/models/horse/`, `5.2 MB`, 249 meshes) incl. Edinburgh CT skull, UNSA-VF plastinated heart (`30,000` tris), OVCanatomy large colon (`39,750` tris), shiftstudio simple stomach (`12,000` tris), illustrative cecum/small colon, single-toed Mc/Mt III limbs & hooves, and stay-apparatus tendons.
  - Generated 4:3 editorial plate (`src/assets/images/horse_anatomy_plate_1797617488120.jpg`) and statically imported into `registry.ts`.
  - Wired `horseAssetMapping.ts` (249/249 mapped), `horseHierarchy.ts` (107 nodes: 18/53/90), `structures.ts`, `registry.ts`, `manifest.ts`, `AnatomyViewerEngine.ts`, `validate-content.mjs`, `horseLearningPath.ts` (29 lessons, 24 quizzes), `{fr,ar}/horse_learning.json`, `curriculum.ts`, `I18nProvider.tsx`, and merged all 107 horse structures + guided tour into FR/AR `anatomy.json` & `education.json`.
- **Phase 3 — 5-Creature Regression & Verification**:
  - Dog (259 meshes, 132 nodes), Cat (269 meshes, 134 nodes), Cow (218 meshes, 104 nodes), Horse (249 meshes, 107 nodes), Salmon (procedural, 39 nodes) — **0 unmapped meshes, 0 bad targets, 0 bad parents, 0 bad level resolutions**.
  - Adaptive FR/AR integrity: Cat (26/24), Cow (29/24), Horse (29/24) — **0 errors each**.
  - `validate-content.mjs`: 452 structures checked | 254 pre-existing Dog/Salmon errors | 2 Human/Frog warnings | **0 Cat/Cow/Horse errors**.
  - `compile_applet` (`vite build`) **PASS** + `lint_applet` (`tsc --noEmit`) **PASS**; verified `dist/models/{dog,cat,cow,horse}/*.glb` and all 5 `dist/assets/*_plate_*.jpg`. Disclosed no headless Chromium/Playwright binary available for automated WebGL screenshot capture.

## 2026-12-18 (Session 5 — Major Educational Content Expansion & Zero-Error Validation)
- **Closed ALL 254 Pre-Existing Dog & Salmon FR/AR Errors**: Added authentic FR & AR entries (`name`, `location`, `function`, `importance`, `levels`) for all 106 Dog and 21 Salmon missing structures in `src/i18n/locales/{fr,ar}/anatomy.json`. `node scripts/validate-content.mjs` dropped from **254 errors → 0 errors | 2 warnings**.
- **Expanded Types & i18n Schema**: Added `'species-compare'` and `'short-answer'` quiz formats, `'sensory'` topic, optional `acceptedAnswers`, rich lesson fields (`speciesFact`, `misconception`, `activityPrompt`, `summary`, `references`), quiz review/breakdown labels, and localized `quizzes.topics` in FR & AR `common.json`.
- **Full 30/30 Adaptive Courses for ALL 5 Species (150 Lessons / 150 Quizzes)**:
  - Authored `dogLearningPath.ts` + `{fr,ar}/dog_learning.json` (30 lessons 10/10/10, 30 quizzes 10/10/10).
  - Authored `salmonLearningPath.ts` + `{fr,ar}/salmon_learning.json` (30 lessons 10/10/10, 30 quizzes 10/10/10).
  - Expanded Cat (26/24 → 30/30), Cow (29/24 → 30/30), and Horse (29/24 → 30/30) with species-specific lessons, `species-compare`, and `short-answer` questions.
  - Replaced legacy Dog/Salmon entries in `src/education/curriculum.ts` and registered all 5 bundles in `I18nProvider.tsx`.
- **Upgraded Learning Center & Quizzes Views**:
  - `LearningCenterView.tsx`: added system filter (`all | skeleton | muscles | organs | skin`), `initialSpeciesId` sync, and rendered rich optional lesson cards (`speciesFact`, `misconception`, `activityPrompt`, `summary`, `references`).
  - `QuizzesView.tsx`: **fixed 6-item sequence-order truncation bug** (`dog-a-q5`, `cow-a-q4`, `horse-a-q4`), added `species-compare` & normalized `short-answer` grading (FR/AR/Latin via `normalizeSearchText`), quiz mode tabs (`modeLevel`, `modeCumulative`, `modeReviewWrong` with snapshot IDs), system filter, per-topic session breakdown (`strengths` ≥ 80%, `needsRevision` < 80%), and clickable recommended lessons wired through `App.tsx`.
- **Verification**: `validate-content.mjs` **0 errors | 2 warnings**; 5-species curriculum/i18n audit **150 lessons / 150 quizzes / 10 formats / 0 audit errors**; `compile_applet` (`vite build`) **PASS**; `lint_applet` (`tsc --noEmit`) **PASS**.

## 2026-12-18 (Session 6 — Common Frog Integration: 6th Creature)
- **Repository & Asset Audit**: Audited all 4 reference repos (`Ketbome/vet-atlas`, `elvarofficial/teardown`, `nqwrc/3d-anatomy`, `majidmanzarpour/threejs-procedural-animals`) plus GitHub/web search. Selected **Common Frog (*Rana temporaria*)** matching the existing registry slot; adapted MIT-licensed ranid morphometrics (`180°` Y-rotated to `-Z` forward / `-X` left / `+Y` up, `S = 6.5x`) and honestly tagged `format: 'procedural-ts'` / `accuracyStatus: 'educational-schematic'`.
- **3D Model & Editorial Plate**:
  - Built `src/viewer/frogBuilder.ts` (257 meshes, 62 unique sculpted leaf `structureId`s, `30,220` / `42,540` / `68,748` tris across `low`/`medium`/`high`, vertex-colored *Rana temporaria* mottled skin with golden dorsolateral folds & dark temporal mask, distinct **3-chambered heart** with 5 sub-meshes, amphibian skeleton, buccal pump, digestive/cloacal/urogenital/reproductive `[♂]`/`[♀]` homologs, and nervous system).
  - Generated museum-grade 4:3 editorial cutaway plate `src/assets/images/frog_anatomy_plate_1797618859005.jpg` (statically imported into `registry.ts`).
- **Hierarchy, Engine, Curriculum & Localization**:
  - Created `src/anatomy/frogHierarchy.ts` (74 nodes: 12 Beginner groups + 62 sculpted leaves, 100% 1-to-1 verified), wired `structures.ts`, `manifest.ts`, `registry.ts`, `AnatomyViewerEngine.ts` (added `'frog'` to `isCardiacWindowLung`), `ExplorerView.tsx`, and `scripts/validate-content.mjs`.
  - Created `src/education/frogLearningPath.ts` (30 ordered lessons 10/10/10 + 30 quizzes 10/10/10 across all 10 formats incl. 6-step `frog-a-q4` circulation sequence and lung ghosting), `{fr,ar}/frog_learning.json`, `GUIDED_TOURS.frog` (7 steps), and `guided.frog` in `{fr,ar}/education.json`.
  - Merged all **74** authentic FR & AR Frog structure translations (`name`, `location`, `function`, `importance`, `levels`) into `src/i18n/locales/{fr,ar}/anatomy.json` (total 594 structure entries).
- **Verification**: `validate-content.mjs` **526 structures checked | 0 errors | 1 warning** (only Human placeholder remains); Node 3D geometry check **PASS** (0 bad normals, `minY=-0.001`, `headZ < cloacaZ`, 62/62 leaves, 5 distinct cardiac sub-meshes); 6-species curriculum/i18n regression **180 lessons / 180 quizzes / 10 formats / 0 Frog resolution errors**; `compile_applet` (`vite build`) **PASS**; `lint_applet` (`tsc --noEmit`) **PASS**; all 6 plates + 16 GLBs verified in `dist/`. Disclosed no headless browser binary exists for automated WebGL screenshots.

