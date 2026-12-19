# Current Implementation State

*Last verified via direct codebase audit, `validate-content.mjs`, Human QA Node checks, `lint_applet`, and `compile_applet` on 2026-12-19 (Session 8 — Human Quality Upgrade: Profile Plate, 3D Labels/Leader Lines, Clipping Raycasts, FR/AR Terminology Repair & 30/36 Curriculum).*

## Verified Implemented Features

- **7 Fully Integrated Creatures (`CREATURES` in `src/creatures/registry.ts`)**:
  - **Dog** (*Canis lupus familiaris*): 4 Vet Atlas GLBs, 259 meshes / 132 nodes, 30 lessons / 30 quizzes.
  - **Cat** (*Felis catus*): 4 Vet Atlas GLBs, 269 meshes / 134 nodes, 30 lessons / 30 quizzes.
  - **Cow** (*Bos taurus*): 4 Vet Atlas GLBs, 218 meshes / 104 nodes, 30 lessons / 30 quizzes.
  - **Horse** (*Equus caballus*): 4 Vet Atlas GLBs, 249 meshes / 107 nodes, 30 lessons / 30 quizzes.
  - **Salmon** (*Salmo salar*): procedural multi-layer morphometric builder, 39 nodes, 30 lessons / 30 quizzes.
  - **Frog** (*Rana temporaria*): sculpted multi-module organic procedural builder (`frogBuilder.ts`), 95 meshes / 62 leaves / 74 nodes, 30 lessons / 30 quizzes.
  - **Human** (*Homo sapiens*): 7 Z-Anatomy Draco GLB modules (`public/models/human/*.glb`, 19 MB, 2,827 raw mesh nodes, 0 unmapped) + procedural skin & female reproductive supplements (`humanSupplementBuilder.ts`), 13 sub-systems, Male/Female variants, 3 clipping planes (sagittal/coronal/axial) with wireframe cut-plane outline & clipping-aware raycasting, **1,796** total hierarchy entries (**34** Beginner / **118** Intermediate / **1,653** Advanced), **30 lessons (10/10/10)** and **36 adaptive quizzes (12/12/12)** across all 10 interactive formats.
- **Total Content**: **2,322** validated anatomical structures (`0 errors | 0 warnings`), **210** progressive lessons, **216** distinct adaptive quizzes, **7** ES-imported editorial plates bundled into `dist/assets/`.
- **3D Viewer & Selection UX (`AnatomyViewerEngine.ts`, `AnatomyViewport.tsx`, `ExplorerView.tsx`)**:
  - Clipped-half raycast filtering (`clipPlane.distanceToPoint(hit.point) < -0.0005`) so picking on Human cross-sections hits visible internal structures.
  - Subtle `LineLoop` cutting-plane frame outline shown when Human clipping is active.
  - SVG leader-line layer connecting real 3D anchors (`anchorX`, `anchorY`) to safe-margin clamped label cards; selected label is never dropped during rotation, zoom, pan, resize, or slicing.
  - Persistent RTL-safe top-start Selected Structure readout badge (gated by `showSelectedBadge` so `QuizzesView` never leaks answers before submission).
  - Top-end hover/tour banner positioned clear of the top-start selected badge; quick focus/re-center button in Inspector; auto-loading backing GLB modules (`joints`, `lymphatic`) if explicitly selected from Beginner mode.
  - `HomeView` hero plate updated from dev-only `/src/assets/...` path to ES-imported `getCreatureById('dog')?.plateImage`.
  - Complete FR/AR `human_anatomy.json` cleanup: 0 regex-corrupted French tokens (fixed 1,193 occurrences across 761 entries), 0 unbalanced parentheses across FR/AR/catalog (fixed 67 names + 19 catalog `scientificName`s), 0 dictionary noise tokens (`*`, `//`, `''`, `Lat_Fis`, `interm_prim`), and 28 AR bronchus mistranslations (`قصبة هوائية` → `شعبة هوائية`).
- **Verification Limitations**: No headless browser (`chromium`, `google-chrome`, `playwright`) is installed in this container. All checks above are code/CLI/Node/build/lint verified; interactive WebGL screenshot QA remains pending in a desktop browser.
