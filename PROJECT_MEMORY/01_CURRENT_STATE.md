# Current Implementation State

*Last verified via direct codebase audit, Frog 3D Node geometry/containment check, `validate-content.mjs`, `tsc --noEmit`, `lint_applet`, and `compile_applet` on 2026-12-19 (Session 7 — Frog Realistic Organic Replacement & ResizeObserver Fix).*

## Verified Implemented Features
- **8 Application Views**: Home, Library, Creature Detail, 3D Explorer, Learning Center, Quizzes, Progress, Settings (`src/App.tsx`, `src/components/`).
- **6 Fully Integrated Available Creatures (Unified 30/30 Adaptive Courses Across ALL 6)**:
  - **Domestic Dog** (*Canis lupus familiaris*, `dog`) — CT/scan GLBs (9.1 MB, 259 meshes, 132 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Atlantic Salmon** (*Salmo salar*, `salmon`) — Procedural morphometric TS builder (39 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Domestic Cat** (*Felis catus*, `cat`) — CT/scan GLBs (7.9 MB, 269 meshes, 134 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Domestic Cow** (*Bos taurus*, `cow`) — Real 4-compartment ruminant stomach & 29,952-tri heart GLBs (6.7 MB, 218 meshes, 104 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Domestic Horse** (*Equus caballus*, `horse`) — Hindgut-fermenting tract, single-toed Mc/Mt III limbs & stay-apparatus tendons, 30,000-tri plastinated heart GLBs (5.2 MB, 249 meshes, 107 nodes, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
  - **Common Frog** (*Rana temporaria*, `frog`) — **Replaced primitive educational-schematic meshes** with an organic multi-module sculpted Frog (`src/viewer/frogSculpt.ts`, `frogLandmarks.ts`, `frogSkeleton.ts`, `frogMuscles.ts`, `frogOrgans.ts`, `frogBuilder.ts`) featuring Bishop parallel-transport lofts, welded seam normals, seeded dermal tubercle bump/roughness & golden radial eye iris `DataTexture`s (`src/viewer/materials.ts`), GLSL `_fibre`-mapped musculature, and 3-chambered amphibian viscera (**95 continuous sculpted meshes**, **62/62 leaf `structureId`s**, **74 nodes**, `63,300` / `77,736` / `103,778` tris across `low`/`medium`/`high`, `educational-schematic`, **30 lessons 10/10/10, 30 quizzes 10/10/10**).
- **Viewer Stability & Rendering Polish**:
  - **ResizeObserver Loop Fix** (`src/viewer/AnatomyViewerEngine.ts`): Coalesced resize notifications via `requestAnimationFrame`, guarded unchanged/non-positive dimensions, and passed `updateStyle=false` to `renderer.setSize`.
  - **Procedural Tissue Maps** (`src/viewer/materials.ts`): Added `'frog-skin'`, `'frog-eye'`, `'frog-membrane'`, and `'wet-organ'` surface variants with deterministic pure-byte `THREE.DataTexture` maps preserved across `cloneTissueMaterial` and disposed cleanly.
- **Major Educational Platform Upgrades**:
  - **180 ordered adaptive lessons** (30 per species = 10 Beginner / 10 Intermediate / 10 Advanced) with rich optional sections (`speciesFact`, `misconception`, `activityPrompt`, `summary`, `references`) and system filters (`all | skeleton | muscles | organs | skin`) in `LearningCenterView.tsx`.
  - **180 distinct adaptive quiz questions** (30 per species = 10/10/10) across **10 interactive formats** (`identify-3d`, `multiple-choice`, `true-false`, `match-pairs`, `sequence-order`, `fill-term`, `relationship`, `scenario`, `species-compare`, `short-answer`).
  - **Quiz Modes & Diagnostics** (`QuizzesView.tsx`): `modeLevel`, `modeCumulative`, `modeReviewWrong` (snapshot-safe so mid-session grading never shifts indices), system filter, normalized FR/AR/Latin `short-answer` grading via `normalizeSearchText`, per-topic session breakdown (`strengths` ≥ 80%, `needsRevision` < 80%), and clickable recommended lessons jumping directly to `LearningCenterView` for the matching species and level.
- **Thoracic Cardiac Window**: Generalized to `['cat', 'cow', 'horse', 'frog']` (`${speciesId}-org-lungs` translucent by default with toggle and click-through).
- **Localization**: French (`fr`, LTR) and Arabic (`ar`, RTL) with 100% parity across `anatomy.json`, `common.json`, `education.json`, and all 6 species bundles (`{dog,salmon,cat,cow,horse,frog}_learning.json`).

## Latest Verification Snapshot (2026-12-19 — Session 7)
- `node scripts/validate-content.mjs`: **526 structures checked | 0 errors | 1 warning** (only the unbundled Human GLB slot remains).
- **Frog 3D Sculpted Geometry & Containment Check (`npx tsx`)**: `low`=63,300 tris / `medium`=77,736 tris / `high`=103,778 tris across 95 meshes, 62/62 leaf `structureId`s (0 missing, 0 extra), 0 muscles missing `_fibre`, floor `minY=-0.0018..0.0016`, `0` raycast hull-containment pokes across axial skeleton, musculature, and internal organs.
- `tsc --noEmit` + `npm run lint` (`lint_applet`): **PASSED** (0 errors).
- `npm run build` (`compile_applet`): **PASSED** (all 6 editorial plates + 16 GLBs emitted into `dist/`).

## Remaining Limitations / Issues
- **External Frog GLB Availability**: Audited open-3D/CT repositories; Sketchfab returns HTTP `401`, MorphoSource uses Anubis bot challenge, NIH/Thingiverse/Poly.pizza return `403`, and Zenodo `10951411` is morphologically incompatible *Xenopus laevis* CT STLs. Frog therefore uses the organic sculpted procedural-TS asset (`accuracyStatus: 'educational-schematic'`).
- **Environment Limitation**: No headless Chromium/Playwright binary exists in this container; automated WebGL screenshot capture could not be performed here and requires manual inspection in a real browser.
- **Planned Slot**: Human (*Homo sapiens*) remains unbundled (`awaiting-assets`, 1 expected validator warning).
- **Desktop Packaging**: Tauri documented, not yet initialized (`src-tauri/` absent).
