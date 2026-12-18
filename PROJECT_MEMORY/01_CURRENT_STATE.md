# Current Implementation State

*Last verified via direct codebase audit, 5-creature regression, `tsc --noEmit`, and `vite build` on 2026-12-18 (Session 4 — Domestic Cow & Domestic Horse Integrated + 5-Creature Regression Green).*

## Verified Implemented Features
- **8 Application Views**: Home, Library, Creature Detail, 3D Explorer, Learning Center, Quizzes, Progress, Settings (`src/App.tsx`, `src/components/`).
- **5 Fully Integrated Available Creatures**:
  - **Domestic Dog** (*Canis lupus familiaris*, `dog`) — CT/scan GLBs (9.1 MB, 259 meshes, 132 nodes).
  - **Domestic Cat** (*Felis catus*, `cat`) — CT/scan GLBs (7.9 MB, 269 meshes, 134 nodes, 26 adaptive lessons, 24 quizzes).
  - **Domestic Cow** (*Bos taurus*, `cow`) — Real 4-compartment ruminant stomach & 29,952-tri heart GLBs (6.7 MB, 218 meshes, 104 nodes, 29 adaptive lessons, 24 quizzes).
  - **Domestic Horse** (*Equus caballus*, `horse`) — Hindgut-fermenting tract (simple stomach + cecum + 39,750-tri large colon + small colon), single-toed Mc/Mt III limbs & stay-apparatus tendons, 30,000-tri plastinated heart GLBs (5.2 MB, 249 meshes, 107 nodes, 29 adaptive lessons, 24 quizzes).
  - **Atlantic Salmon** (*Salmo salar*, `salmon`) — Procedural morphometric TS builder (39 nodes).
- **Thoracic Cardiac Window** (`src/viewer/AnatomyViewerEngine.ts`, `src/components/ExplorerView.tsx`): Generalized to `['cat', 'cow', 'horse']` (`${speciesId}-org-lungs` rendered translucent by default with toggle and raycast click-through so enclosed heart scans remain visible and selectable from every side).
- **3 Progressive Learning Levels** (`beginner`, `intermediate`, `advanced`): Hierarchical rollup (`resolveStructureForLevel`), dedicated species adaptive learning paths & 8-format quiz banks for Cat (26/24), Cow (29/24), and Horse (29/24), plus preserved Dog & Salmon legacy content.
- **Localization**: French (`fr`, LTR) and Arabic (`ar`, RTL) with `anatomia-viewport-ltr` preserving 3D orientation. Dedicated atomic learning JSONs: `{cat,cow,horse}_learning.json`.
- **Progress Persistence**: Backward-compatible `localStorage` tracking explored structures, guided stages, lessons, per-question attempts, per-level accuracy stats, and `>= 80%` topic mastery.

## Latest Verification Snapshot (2026-12-18 — Session 4)
- **5-Creature Mesh & Hierarchy Regression (`tsx`)**:
  - `dog` | 132 structs | B/I/A: 15/43/102 | badParent: 0 | badResolve: 0 | 259 meshes (unmapped: 0, badTarget: 0)
  - `cat` | 134 structs | B/I/A: 17/39/106 | badParent: 0 | badResolve: 0 | 269 meshes (unmapped: 0, badTarget: 0)
  - `cow` | 104 structs | B/I/A: 22/52/86 | badParent: 0 | badResolve: 0 | 218 meshes (unmapped: 0, badTarget: 0)
  - `horse` | 107 structs | B/I/A: 18/53/90 | badParent: 0 | badResolve: 0 | 249 meshes (unmapped: 0, badTarget: 0)
  - `salmon` | 39 structs | B/I/A: 10/22/33 | badParent: 0 | badResolve: 0 | procedural
- **Adaptive Learning & Quiz FR/AR Integrity**:
  - `cat`: 26 lessons / 24 quizzes / **0 errors**
  - `cow`: 29 lessons / 24 quizzes / **0 errors**
  - `horse`: 29 lessons / 24 quizzes / **0 errors**
- `node scripts/validate-content.mjs`: **452 structures checked | 254 errors | 2 warnings** — **0 errors referencing Cat, Cow, or Horse** (254 errors are pre-existing missing Dog/Salmon FR/AR `anatomy.json` entries; 2 warnings are unbundled Human & Frog GLB slots).
- `tsc --noEmit` (`lint_applet`): **PASSED** (0 errors).
- `vite build` (`compile_applet`): **PASSED**; `dist/models/{dog,cat,cow,horse}/*.glb` (`9.1M`, `7.9M`, `6.7M`, `5.2M`) and all 5 editorial plates in `dist/assets/*_plate_*.jpg` confirmed.

## Remaining Limitations / Issues
- **Pre-existing**: `validate-content.mjs` reports 254 missing Dog/Salmon FR/AR `anatomy.json` entries and 2 unbundled Human/Frog slots.
- **Environment Limitation**: No headless Chromium/Playwright binary exists in this container; automated WebGL screenshot capture could not be performed here and requires manual inspection in a real browser.
- **Desktop Packaging**: Tauri documented, not yet initialized (`src-tauri/` absent).
